import Booking from "../models/Booking.js";
import Machine from "../models/Machine.js";

// @desc    Create a new booking request
// @route   POST /api/bookings
// @access  Private/Farmer
export const createBooking = async (req, res) => {
  try {
    const {
      machine_id,
      farming_task,
      crop_type,
      required_date,
      end_date,
      num_days,
      price,
      farmer_location,
      farmer_lat,
      farmer_lng,
    } = req.body;

    if (!machine_id || !farming_task || !required_date || !price || !num_days) {
      return res
        .status(400)
        .json({ message: "All fields are required" });
    }

    const machine = await Machine.findById(machine_id);
    if (!machine) {
      return res.status(404).json({ message: "Machine not found" });
    }

    const days = parseInt(num_days) || 1;
    const totalPrice = price * days;

    // Calculate end date if not provided
    const startDate = new Date(required_date);
    let calcEndDate;
    if (end_date) {
      calcEndDate = new Date(end_date);
    } else {
      calcEndDate = new Date(startDate);
      calcEndDate.setDate(calcEndDate.getDate() + days - 1);
    }

    const booking = await Booking.create({
      farmer_id: req.user.id,
      machine_id,
      farming_task,
      crop_type: crop_type || "",
      required_date: startDate,
      end_date: calcEndDate,
      num_days: days,
      price,
      total_price: totalPrice,
      status: "Pending",
      farmer_location: farmer_location || "",
      farmer_coordinates:
        farmer_lat && farmer_lng
          ? [parseFloat(farmer_lng), parseFloat(farmer_lat)]
          : [0, 0],
    });

    res.status(201).json(booking);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all bookings for a farmer
// @route   GET /api/bookings/farmer
// @access  Private/Farmer
export const getFarmerBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ farmer_id: req.user.id })
      .populate({
        path: "machine_id",
        select: "name type price location coordinates image_url",
        populate: { path: "type", select: "name icon" },
      })
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all bookings for owner's machines
// @route   GET /api/bookings/owner
// @access  Private/Owner
export const getOwnerBookings = async (req, res) => {
  try {
    const ownerMachines = await Machine.find({
      owner_id: req.user.id,
    }).select("_id");
    const machineIds = ownerMachines.map((m) => m._id);

    const bookings = await Booking.find({
      machine_id: { $in: machineIds },
    })
      .populate({
        path: "machine_id",
        select: "name type price location",
        populate: { path: "type", select: "name" },
      })
      .populate(
        "farmer_id",
        "username phone location farm_size crop_type"
      )
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// @desc    Update booking status (accept, reject, complete)
// @route   PUT /api/bookings/:id/status
// @access  Private/Owner or Farmer (Farmer can cancel)
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const bookingId = req.params.id;

    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    const booking = await Booking.findById(bookingId).populate(
      "machine_id"
    );

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (req.user.role === "owner") {
      if (
        booking.machine_id.owner_id.toString() !== req.user.id
      ) {
        return res.status(401).json({
          message: "Not authorized to update this booking",
        });
      }
      if (
        !["Accepted", "Rejected", "Completed"].includes(status)
      ) {
        return res.status(400).json({
          message: "Invalid status update for owner",
        });
      }
    } else if (req.user.role === "farmer") {
      if (booking.farmer_id.toString() !== req.user.id) {
        return res.status(401).json({
          message: "Not authorized to update this booking",
        });
      }
      if (status !== "Cancelled") {
        return res.status(400).json({
          message: "Farmers can only cancel bookings",
        });
      }
    }

    booking.status = status;
    if (status === "Completed" || status === "Cancelled" || status === "Rejected") {
      booking.tracking_active = false;
    }
    await booking.save();

    res.json(booking);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// @route PUT /api/bookings/:id/tracking
export const updateBookingTracking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate("machine_id");
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (req.user.role !== "owner" || booking.machine_id.owner_id.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to share this location" });
    }
    if (booking.status !== "Accepted") {
      return res.status(400).json({ message: "Live tracking is available for accepted bookings" });
    }

    const { active, latitude, longitude } = req.body;
    if (typeof active !== "boolean") return res.status(400).json({ message: "Tracking state is required" });
    if (active) {
      const lat = Number(latitude);
      const lng = Number(longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        return res.status(400).json({ message: "A valid GPS location is required" });
      }
      booking.machine_coordinates = [lng, lat];
      booking.location_updated_at = new Date();
    }
    booking.tracking_active = active;
    await booking.save();
    res.json({ tracking_active: booking.tracking_active, machine_coordinates: booking.machine_coordinates, location_updated_at: booking.location_updated_at });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @route PUT /api/bookings/:id/location
export const updateBookingLocation = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate("machine_id");
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    if (req.user.role !== "owner" || booking.machine_id.owner_id.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to update this location" });
    }
    if (booking.status !== "Accepted" || !booking.tracking_active) {
      return res.status(400).json({ message: "Live tracking is not active for this booking" });
    }
    const latitude = Number(req.body.latitude);
    const longitude = Number(req.body.longitude);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return res.status(400).json({ message: "A valid GPS location is required" });
    }
    booking.machine_coordinates = [longitude, latitude];
    booking.location_updated_at = new Date();
    await booking.save();
    res.json({ machine_coordinates: booking.machine_coordinates, location_updated_at: booking.location_updated_at });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all bookings (admin)
// @route   GET /api/bookings/all
// @access  Private/Admin
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({})
      .populate({
        path: "machine_id",
        select: "name type price location",
        populate: { path: "type", select: "name" },
      })
      .populate("farmer_id", "username phone location")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};
