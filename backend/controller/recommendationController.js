import Machine from "../models/Machine.js";
import Booking from "../models/Booking.js";

/**
 * Smart Recommendation Engine
 * 
 * Weighted scoring factors:
 *  - Distance (25%): Closer machines score higher
 *  - Availability (15%): Available machines get full marks
 *  - Crop Suitability (20%): Machine suitable for the farmer's crop type
 *  - Task Compatibility (20%): Machine can perform the required farming task
 *  - Land-Size Compatibility (10%): Machine suitable for farmer's land size
 *  - Price (10%): Lower price per day scores higher
 */

const WEIGHTS = {
  distance: 0.25,
  availability: 0.15,
  cropSuitability: 0.20,
  taskCompatibility: 0.20,
  landSizeCompatibility: 0.10,
  price: 0.10,
};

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

function scoreDistance(distanceKm, maxRadiusKm = 100) {
  if (distanceKm <= 0) return 1.0;
  if (distanceKm >= maxRadiusKm) return 0.0;
  return 1.0 - distanceKm / maxRadiusKm;
}

function scoreAvailability(isAvailable) {
  return isAvailable ? 1.0 : 0.0;
}

function scoreCropSuitability(machineCrops, farmerCrop) {
  if (!farmerCrop || !machineCrops || machineCrops.length === 0) return 0.5;
  const normalizedCrops = machineCrops.map((c) => c.toLowerCase().trim());
  return normalizedCrops.includes(farmerCrop.toLowerCase().trim())
    ? 1.0
    : 0.2;
}

function scoreTaskCompatibility(machineTasks, requiredTask) {
  if (!requiredTask || !machineTasks || machineTasks.length === 0) return 0.5;
  const normalizedTasks = machineTasks.map((t) => t.toLowerCase().trim());
  const normalizedRequired = requiredTask.toLowerCase().trim();
  if (normalizedTasks.includes(normalizedRequired)) return 1.0;
  // Partial match
  const partialMatch = normalizedTasks.some(
    (t) => t.includes(normalizedRequired) || normalizedRequired.includes(t)
  );
  return partialMatch ? 0.7 : 0.1;
}

function scoreLandSize(minLand, maxLand, farmerLandSize) {
  if (!farmerLandSize) return 0.5;
  if (farmerLandSize >= minLand && farmerLandSize <= maxLand) return 1.0;
  // Partial compatibility
  const diff = Math.min(
    Math.abs(farmerLandSize - minLand),
    Math.abs(farmerLandSize - maxLand)
  );
  return Math.max(0, 1.0 - diff / 50);
}

function scorePrice(price, maxPrice) {
  if (!maxPrice || maxPrice === 0) return 0.5;
  return Math.max(0, 1.0 - price / maxPrice);
}

// @desc    Get smart recommendations for a farmer
// @route   POST /api/recommendations
// @access  Private/Farmer
export const getRecommendations = async (req, res) => {
  try {
    const {
      latitude,
      longitude,
      crop_type,
      farming_task,
      land_size,
      radius = 100,
      required_date,
      num_days = 1,
    } = req.body;

    if (!latitude || !longitude) {
      return res
        .status(400)
        .json({ message: "Location coordinates are required" });
    }

    // Get all available machines within radius
    const radiusInMeters = parseFloat(radius) * 1000;

    let machines;
    try {
      machines = await Machine.find({
        availability: true,
        coordinates: {
          $nearSphere: {
            $geometry: {
              type: "Point",
              coordinates: [parseFloat(longitude), parseFloat(latitude)],
            },
            $maxDistance: radiusInMeters,
          },
        },
      })
        .populate("type", "name icon suitable_tasks")
        .populate("owner_id", "name contact location");
    } catch (geoErr) {
      // Fallback if geo index not available
      machines = await Machine.find({ availability: true })
        .populate("type", "name icon suitable_tasks")
        .populate("owner_id", "name contact location");
    }

    if (machines.length === 0) {
      return res.json({
        best: null,
        alternatives: [],
        message: "No machines found within the specified radius.",
      });
    }

    // Find max price for normalization
    const maxPrice = Math.max(...machines.map((m) => m.price));

    // Check for booking conflicts if date is provided
    let bookedMachineIds = new Set();
    if (required_date) {
      const startDate = new Date(required_date);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + parseInt(num_days) - 1);

      const conflictingBookings = await Booking.find({
        status: { $in: ["Pending", "Accepted"] },
        required_date: { $lte: endDate },
        end_date: { $gte: startDate },
      });

      conflictingBookings.forEach((b) => {
        bookedMachineIds.add(b.machine_id.toString());
      });
    }

    // Score each machine
    const scoredMachines = machines.map((machine) => {
      const machineObj = machine.toObject();

      const dist = calculateDistance(
        parseFloat(latitude),
        parseFloat(longitude),
        machine.coordinates.coordinates[1],
        machine.coordinates.coordinates[0]
      );

      const isBooked = bookedMachineIds.has(machine._id.toString());

      const scores = {
        distance: scoreDistance(dist, parseFloat(radius)),
        availability: isBooked ? 0.0 : scoreAvailability(machine.availability),
        cropSuitability: scoreCropSuitability(
          machine.suitable_crops,
          crop_type
        ),
        taskCompatibility: scoreTaskCompatibility(
          [
            ...machine.suitable_tasks,
            ...(machine.type?.suitable_tasks || []),
          ],
          farming_task
        ),
        landSizeCompatibility: scoreLandSize(
          machine.min_land_size,
          machine.max_land_size,
          land_size ? parseFloat(land_size) : null
        ),
        price: scorePrice(machine.price, maxPrice),
      };

      const totalScore =
        scores.distance * WEIGHTS.distance +
        scores.availability * WEIGHTS.availability +
        scores.cropSuitability * WEIGHTS.cropSuitability +
        scores.taskCompatibility * WEIGHTS.taskCompatibility +
        scores.landSizeCompatibility * WEIGHTS.landSizeCompatibility +
        scores.price * WEIGHTS.price;

      return {
        ...machineObj,
        distance: Math.round(dist * 10) / 10,
        scores,
        totalScore: Math.round(totalScore * 1000) / 1000,
        isBooked,
      };
    });

    // Sort by total score
    scoredMachines.sort((a, b) => b.totalScore - a.totalScore);

    const best = scoredMachines[0] || null;
    const alternatives = scoredMachines.slice(1, 6); // Top 5 alternatives

    res.json({
      best,
      alternatives,
      totalFound: scoredMachines.length,
      weights: WEIGHTS,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};
