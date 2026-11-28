import Rating from "../models/Rating.js";
import Machine from "../models/Machine.js";
import Booking from "../models/Booking.js";

// @desc    Add a rating for a machine
// @route   POST /api/ratings
// @access  Private/Farmer
export const addRating = async (req, res) => {
  try {
    const { machine_id, rating, review } = req.body;

    if (!machine_id || !rating) {
      return res
        .status(400)
        .json({ message: "Machine ID and rating are required" });
    }

    if (rating < 1 || rating > 5) {
      return res
        .status(400)
        .json({ message: "Rating must be between 1 and 5" });
    }

    // Check if farmer has a completed booking for this machine
    const completedBooking = await Booking.findOne({
      farmer_id: req.user.id,
      machine_id,
      status: "Completed",
    });

    if (!completedBooking) {
      return res.status(400).json({
        message:
          "You can only rate machines from completed bookings",
      });
    }

    // Check if already rated
    const existingRating = await Rating.findOne({
      farmer_id: req.user.id,
      machine_id,
    });

    if (existingRating) {
      existingRating.rating = rating;
      existingRating.review = review || "";
      await existingRating.save();
    } else {
      await Rating.create({
        farmer_id: req.user.id,
        machine_id,
        rating,
        review: review || "",
      });
    }

    // Update machine average rating
    const allRatings = await Rating.find({ machine_id });
    const avgRating =
      allRatings.reduce((sum, r) => sum + r.rating, 0) /
      allRatings.length;

    await Machine.findByIdAndUpdate(machine_id, {
      avg_rating: Math.round(avgRating * 10) / 10,
      total_ratings: allRatings.length,
    });

    res.json({ message: "Rating submitted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// @desc    Get ratings for a machine
// @route   GET /api/ratings/:machineId
// @access  Public
export const getMachineRatings = async (req, res) => {
  try {
    const ratings = await Rating.find({
      machine_id: req.params.machineId,
    })
      .populate("farmer_id", "username")
      .sort({ createdAt: -1 });

    res.json(ratings);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};
