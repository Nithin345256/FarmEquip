import Machine from "../models/Machine.js";

// @desc    Add a new machine
// @route   POST /api/machines
// @access  Private/Owner
export const addMachine = async (req, res) => {
  try {
    const {
      name,
      description,
      type,
      price,
      location,
      availability,
      suitable_crops,
      suitable_tasks,
      min_land_size,
      max_land_size,
      horsepower,
      fuel_type,
      year,
      image_url,
      latitude,
      longitude,
    } = req.body;

    const machine = await Machine.create({
      owner_id: req.user.id,
      name,
      description: description || "",
      type,
      price,
      location,
      availability: availability !== undefined ? availability : true,
      suitable_crops: suitable_crops || [],
      suitable_tasks: suitable_tasks || [],
      min_land_size: min_land_size || 0,
      max_land_size: max_land_size || 1000,
      horsepower,
      fuel_type,
      year,
      image_url: image_url || "",
      coordinates: {
        type: "Point",
        coordinates: [
          parseFloat(longitude) || 0,
          parseFloat(latitude) || 0,
        ],
      },
    });

    res.status(201).json(machine);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get owner's machines
// @route   GET /api/machines/owner
// @access  Private/Owner
export const getOwnerMachines = async (req, res) => {
  try {
    const machines = await Machine.find({ owner_id: req.user.id }).populate(
      "type",
      "name icon"
    );
    res.json(machines);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all available machines (for farmers)
// @route   GET /api/machines
// @access  Private/Farmer
export const getAllMachines = async (req, res) => {
  try {
    const machines = await Machine.find({ availability: true })
      .populate("type", "name icon")
      .populate("owner_id", "name contact location coordinates");
    res.json(machines);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get machines near a location (within radius km)
// @route   GET /api/machines/nearby?lat=X&lng=Y&radius=100
// @access  Private/Farmer
export const getNearbyMachines = async (req, res) => {
  try {
    const { lat, lng, radius = 100 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        message: "Latitude and longitude are required",
      });
    }

    const radiusInMeters = parseFloat(radius) * 1000;

    const machines = await Machine.find({
      availability: true,
      coordinates: {
        $nearSphere: {
          $geometry: {
            type: "Point",
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: radiusInMeters,
        },
      },
    })
      .populate("type", "name icon")
      .populate("owner_id", "name contact location coordinates");

    // Calculate distance for each machine
    const machinesWithDistance = machines.map((m) => {
      const machineObj = m.toObject();
      const dist = calculateDistance(
        parseFloat(lat),
        parseFloat(lng),
        m.coordinates.coordinates[1],
        m.coordinates.coordinates[0]
      );
      machineObj.distance = Math.round(dist * 10) / 10;
      return machineObj;
    });

    res.json(machinesWithDistance);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Search machines with filters
// @route   GET /api/machines/search
// @access  Private/Farmer
export const searchMachines = async (req, res) => {
  try {
    const {
      lat,
      lng,
      radius = 100,
      type,
      minPrice,
      maxPrice,
      task,
      crop,
    } = req.query;

    let query = { availability: true };

    if (type) query.type = type;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }
    if (task) query.suitable_tasks = { $in: [task] };
    if (crop) query.suitable_crops = { $in: [crop] };

    let machines;

    if (lat && lng) {
      const radiusInMeters = parseFloat(radius) * 1000;
      query.coordinates = {
        $nearSphere: {
          $geometry: {
            type: "Point",
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: radiusInMeters,
        },
      };

      machines = await Machine.find(query)
        .populate("type", "name icon")
        .populate("owner_id", "name contact location coordinates");

      machines = machines.map((m) => {
        const machineObj = m.toObject();
        const dist = calculateDistance(
          parseFloat(lat),
          parseFloat(lng),
          m.coordinates.coordinates[1],
          m.coordinates.coordinates[0]
        );
        machineObj.distance = Math.round(dist * 10) / 10;
        return machineObj;
      });
    } else {
      machines = await Machine.find(query)
        .populate("type", "name icon")
        .populate("owner_id", "name contact location coordinates");
    }

    res.json(machines);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get a single machine by ID
// @route   GET /api/machines/:id
// @access  Private
export const getMachineById = async (req, res) => {
  try {
    const machine = await Machine.findById(req.params.id)
      .populate("type", "name icon")
      .populate("owner_id", "name contact location coordinates");

    if (!machine) {
      return res.status(404).json({ message: "Machine not found" });
    }

    res.json(machine);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update a machine
// @route   PUT /api/machines/:id
// @access  Private/Owner
export const updateMachine = async (req, res) => {
  try {
    const machine = await Machine.findById(req.params.id);

    if (!machine) {
      return res.status(404).json({ message: "Machine not found" });
    }

    if (machine.owner_id.toString() !== req.user.id) {
      return res
        .status(401)
        .json({ message: "Not authorized to update this machine" });
    }

    // Handle coordinate updates
    if (req.body.latitude && req.body.longitude) {
      req.body.coordinates = {
        type: "Point",
        coordinates: [
          parseFloat(req.body.longitude),
          parseFloat(req.body.latitude),
        ],
      };
    }

    const updatedMachine = await Machine.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedMachine);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete a machine
// @route   DELETE /api/machines/:id
// @access  Private/Owner
export const deleteMachine = async (req, res) => {
  try {
    const machine = await Machine.findById(req.params.id);

    if (!machine) {
      return res.status(404).json({ message: "Machine not found" });
    }

    if (machine.owner_id.toString() !== req.user.id) {
      return res
        .status(401)
        .json({ message: "Not authorized to delete this machine" });
    }

    await machine.deleteOne();

    res.json({ message: "Machine removed" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Haversine distance calculation (returns km)
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
