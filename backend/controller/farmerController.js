import Farmer from "../models/Farmer.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const registerFarmer = async (req, res) => {
  try {
    const {
      username,
      phone,
      password,
      location,
      farm_size,
      crop_type,
      latitude,
      longitude,
    } = req.body;

    if (
      !username ||
      !phone ||
      !password ||
      !location ||
      farm_size === undefined
    ) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const existingFarmer = await Farmer.findOne({ phone });

    if (existingFarmer) {
      return res.status(400).json({
        message: "Farmer already registered with this phone number",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const farmer = await Farmer.create({
      username,
      phone,
      password: hashedPassword,
      location,
      farm_size,
      crop_type: crop_type || "",
      coordinates: {
        type: "Point",
        coordinates: [
          parseFloat(longitude) || 0,
          parseFloat(latitude) || 0,
        ],
      },
    });

    res.status(201).json({
      message: "Farmer registered successfully",
      farmer: {
        id: farmer._id,
        username: farmer.username,
        phone: farmer.phone,
        location: farmer.location,
        farm_size: farmer.farm_size,
        crop_type: farmer.crop_type,
        coordinates: farmer.coordinates,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const loginFarmer = async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({
        message: "Phone and password are required",
      });
    }

    const farmer = await Farmer.findOne({ phone });

    if (!farmer) {
      return res.status(401).json({
        message: "Invalid phone number or password",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      farmer.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid phone number or password",
      });
    }

    const token = jwt.sign(
      {
        id: farmer._id,
        role: "farmer",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    res.status(200).json({
      message: "Farmer login successful",
      token,
      farmer: {
        id: farmer._id,
        username: farmer.username,
        phone: farmer.phone,
        location: farmer.location,
        farm_size: farmer.farm_size,
        crop_type: farmer.crop_type,
        coordinates: farmer.coordinates,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const updateFarmerProfile = async (req, res) => {
  try {
    const { username, location, farm_size, crop_type, latitude, longitude } =
      req.body;

    const updateData = {};
    if (username) updateData.username = username;
    if (location) updateData.location = location;
    if (farm_size !== undefined) updateData.farm_size = farm_size;
    if (crop_type !== undefined) updateData.crop_type = crop_type;
    if (latitude && longitude) {
      updateData.coordinates = {
        type: "Point",
        coordinates: [parseFloat(longitude), parseFloat(latitude)],
      };
    }

    const farmer = await Farmer.findByIdAndUpdate(req.user.id, updateData, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!farmer) {
      return res.status(404).json({ message: "Farmer not found" });
    }

    res.json({
      message: "Profile updated successfully",
      farmer: {
        id: farmer._id,
        username: farmer.username,
        phone: farmer.phone,
        location: farmer.location,
        farm_size: farmer.farm_size,
        crop_type: farmer.crop_type,
        coordinates: farmer.coordinates,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getFarmerProfile = async (req, res) => {
  try {
    const farmer = await Farmer.findById(req.user.id).select("-password");
    if (!farmer) {
      return res.status(404).json({ message: "Farmer not found" });
    }
    res.json(farmer);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};