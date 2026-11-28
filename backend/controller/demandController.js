import Booking from "../models/Booking.js";
import Machine from "../models/Machine.js";

/**
 * Demand and Scheduling Module
 * 
 * Aggregates historical bookings by machine category, month, season, and location.
 * Classifies expected demand as High, Medium, or Low using threshold-based classification.
 */

function getSeason(month) {
  if (month >= 3 && month <= 5) return "Spring";
  if (month >= 6 && month <= 8) return "Summer/Kharif";
  if (month >= 9 && month <= 11) return "Autumn/Rabi";
  return "Winter";
}

function classifyDemand(bookingCount, thresholds = { high: 10, medium: 5 }) {
  if (bookingCount >= thresholds.high) return "High";
  if (bookingCount >= thresholds.medium) return "Medium";
  return "Low";
}

// @desc    Get demand analytics by month and category
// @route   GET /api/demand/analytics
// @access  Private/Admin or Owner
export const getDemandAnalytics = async (req, res) => {
  try {
    // Aggregate bookings by month and machine type
    const analytics = await Booking.aggregate([
      {
        $lookup: {
          from: "machines",
          localField: "machine_id",
          foreignField: "_id",
          as: "machine",
        },
      },
      { $unwind: "$machine" },
      {
        $group: {
          _id: {
            month: { $month: "$required_date" },
            year: { $year: "$required_date" },
            machineType: "$machine.type",
          },
          totalBookings: { $sum: 1 },
          totalRevenue: { $sum: "$total_price" },
          avgPrice: { $avg: "$price" },
        },
      },
      {
        $lookup: {
          from: "machinecategories",
          localField: "_id.machineType",
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          month: "$_id.month",
          year: "$_id.year",
          categoryName: { $ifNull: ["$category.name", "Unknown"] },
          totalBookings: 1,
          totalRevenue: 1,
          avgPrice: { $round: ["$avgPrice", 2] },
          season: 1,
        },
      },
      { $sort: { year: -1, month: -1 } },
    ]);

    // Add season and demand classification
    const enrichedAnalytics = analytics.map((item) => ({
      ...item,
      season: getSeason(item.month),
      demandLevel: classifyDemand(item.totalBookings),
    }));

    res.json(enrichedAnalytics);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// @desc    Get demand by location
// @route   GET /api/demand/by-location
// @access  Private/Admin or Owner
export const getDemandByLocation = async (req, res) => {
  try {
    const analytics = await Booking.aggregate([
      {
        $group: {
          _id: "$farmer_location",
          totalBookings: { $sum: 1 },
          totalRevenue: { $sum: "$total_price" },
        },
      },
      { $sort: { totalBookings: -1 } },
      { $limit: 20 },
    ]);

    const enriched = analytics
      .filter((a) => a._id)
      .map((item) => ({
        location: item._id,
        totalBookings: item.totalBookings,
        totalRevenue: item.totalRevenue,
        demandLevel: classifyDemand(item.totalBookings),
      }));

    res.json(enriched);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// @desc    Get seasonal demand summary
// @route   GET /api/demand/seasonal
// @access  Private/Admin or Owner
export const getSeasonalDemand = async (req, res) => {
  try {
    const analytics = await Booking.aggregate([
      {
        $group: {
          _id: { $month: "$required_date" },
          totalBookings: { $sum: 1 },
          totalRevenue: { $sum: "$total_price" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];

    const result = analytics.map((item) => ({
      month: months[item._id - 1] || "Unknown",
      monthNumber: item._id,
      season: getSeason(item._id),
      totalBookings: item.totalBookings,
      totalRevenue: item.totalRevenue,
      demandLevel: classifyDemand(item.totalBookings),
    }));

    res.json(result);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// @desc    Check date conflicts for a machine
// @route   GET /api/demand/conflicts/:machineId
// @access  Private
export const checkDateConflicts = async (req, res) => {
  try {
    const { machineId } = req.params;
    const { start_date, num_days = 1 } = req.query;

    if (!start_date) {
      return res
        .status(400)
        .json({ message: "Start date is required" });
    }

    const startDate = new Date(start_date);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + parseInt(num_days) - 1);

    const conflicts = await Booking.find({
      machine_id: machineId,
      status: { $in: ["Pending", "Accepted"] },
      $or: [
        {
          required_date: { $lte: endDate },
          end_date: { $gte: startDate },
        },
      ],
    }).populate("farmer_id", "username");

    res.json({
      hasConflict: conflicts.length > 0,
      conflictCount: conflicts.length,
      conflicts: conflicts.map((c) => ({
        id: c._id,
        startDate: c.required_date,
        endDate: c.end_date,
        farmer: c.farmer_id?.username,
        status: c.status,
      })),
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};
