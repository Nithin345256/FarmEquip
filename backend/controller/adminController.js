import Admin from "../models/Admin.js";
import Farmer from "../models/Farmer.js";
import Owner from "../models/Owner.js";
import Machine from "../models/Machine.js";
import Booking from "../models/Booking.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// @desc    Register admin
// @route   POST /api/admin/register
export const registerAdmin = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ message: "All fields are required" });
    }

    const existing = await Admin.findOne({
      $or: [{ email }, { username }],
    });
    if (existing) {
      return res
        .status(400)
        .json({ message: "Admin already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const admin = await Admin.create({
      username,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "Admin registered successfully",
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
      },
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// @desc    Login admin
// @route   POST /api/admin/login
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res
        .status(401)
        .json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: admin._id, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Admin login successful",
      token,
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        role: "admin",
      },
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalFarmers,
      totalOwners,
      totalMachines,
      totalBookings,
      pendingBookings,
      completedBookings,
      recentBookings,
    ] = await Promise.all([
      Farmer.countDocuments(),
      Owner.countDocuments(),
      Machine.countDocuments(),
      Booking.countDocuments(),
      Booking.countDocuments({ status: "Pending" }),
      Booking.countDocuments({ status: "Completed" }),
      Booking.find({})
        .populate("farmer_id", "username")
        .populate({
          path: "machine_id",
          select: "name",
        })
        .sort({ createdAt: -1 })
        .limit(10),
    ]);

    // Calculate total revenue from completed bookings
    const revenueResult = await Booking.aggregate([
      { $match: { status: "Completed" } },
      { $group: { _id: null, total: { $sum: "$total_price" } } },
    ]);
    const totalRevenue =
      revenueResult.length > 0 ? revenueResult[0].total : 0;

    res.json({
      totalFarmers,
      totalOwners,
      totalMachines,
      totalBookings,
      pendingBookings,
      completedBookings,
      totalRevenue,
      recentBookings,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all farmers
// @route   GET /api/admin/farmers
export const getAllFarmers = async (req, res) => {
  try {
    const farmers = await Farmer.find({})
      .select("-password")
      .sort({ createdAt: -1 });
    res.json(farmers);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all owners
// @route   GET /api/admin/owners
export const getAllOwners = async (req, res) => {
  try {
    const owners = await Owner.find({})
      .select("-password")
      .sort({ createdAt: -1 });
    res.json(owners);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all machines (admin)
// @route   GET /api/admin/machines
export const getAllMachinesAdmin = async (req, res) => {
  try {
    const machines = await Machine.find({})
      .populate("type", "name")
      .populate("owner_id", "name contact location")
      .sort({ createdAt: -1 });
    res.json(machines);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// @desc    Verify a farmer
// @route   PUT /api/admin/verify/farmer/:id
export const verifyFarmer = async (req, res) => {
  try {
    const farmer = await Farmer.findByIdAndUpdate(
      req.params.id,
      { verified: true },
      { new: true }
    ).select("-password");
    if (!farmer)
      return res
        .status(404)
        .json({ message: "Farmer not found" });
    res.json({ message: "Farmer verified", farmer });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// @desc    Verify an owner
// @route   PUT /api/admin/verify/owner/:id
export const verifyOwner = async (req, res) => {
  try {
    const owner = await Owner.findByIdAndUpdate(
      req.params.id,
      { verified: true },
      { new: true }
    ).select("-password");
    if (!owner)
      return res
        .status(404)
        .json({ message: "Owner not found" });
    res.json({ message: "Owner verified", owner });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// @desc    Verify a machine
// @route   PUT /api/admin/verify/machine/:id
export const verifyMachine = async (req, res) => {
  try {
    const machine = await Machine.findByIdAndUpdate(
      req.params.id,
      { verified: true },
      { new: true }
    );
    if (!machine)
      return res
        .status(404)
        .json({ message: "Machine not found" });
    res.json({ message: "Machine verified", machine });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete a user (farmer or owner)
// @route   DELETE /api/admin/user/:type/:id
export const deleteUser = async (req, res) => {
  try {
    const { type, id } = req.params;
    if (type === "farmer") {
      await Farmer.findByIdAndDelete(id);
    } else if (type === "owner") {
      await Owner.findByIdAndDelete(id);
    } else {
      return res
        .status(400)
        .json({ message: "Invalid user type" });
    }
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};
