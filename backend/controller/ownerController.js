import Owner from "../models/Owner.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const registerOwner = async (req, res) => {
  try {
    const { name, contact, password, location, latitude, longitude } =
      req.body;

    if (!name || !contact || !password || !location) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const existingOwner = await Owner.findOne({ contact });

    if (existingOwner) {
      return res.status(400).json({
        message: "Owner already registered with this contact",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const owner = await Owner.create({
      name,
      contact,
      password: hashedPassword,
      location,
      coordinates: {
        type: "Point",
        coordinates: [
          parseFloat(longitude) || 0,
          parseFloat(latitude) || 0,
        ],
      },
    });

    res.status(201).json({
      message: "Owner registered successfully",
      owner: {
        id: owner._id,
        name: owner.name,
        contact: owner.contact,
        location: owner.location,
        coordinates: owner.coordinates,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const loginOwner = async (req, res) => {
  try {
    const { contact, password } = req.body;

    if (!contact || !password) {
      return res.status(400).json({
        message: "Contact and password are required",
      });
    }

    const owner = await Owner.findOne({ contact });

    if (!owner) {
      return res.status(401).json({
        message: "Invalid contact or password",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      owner.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid contact or password",
      });
    }

    const token = jwt.sign(
      {
        id: owner._id,
        role: "owner",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    res.status(200).json({
      message: "Owner login successful",
      token,
      owner: {
        id: owner._id,
        name: owner.name,
        contact: owner.contact,
        location: owner.location,
        coordinates: owner.coordinates,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const getOwnerProfile = async (req, res) => {
  try {
    const owner = await Owner.findById(req.user.id).select("-password");
    if (!owner) {
      return res.status(404).json({ message: "Owner not found" });
    }
    res.json(owner);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const updateOwnerProfile = async (req, res) => {
  try {
    const { name, location, latitude, longitude } = req.body;
    const updateData = {};
    if (name) updateData.name = name;
    if (location) updateData.location = location;
    if (latitude && longitude) {
      updateData.coordinates = {
        type: "Point",
        coordinates: [parseFloat(longitude), parseFloat(latitude)],
      };
    }

    const owner = await Owner.findByIdAndUpdate(req.user.id, updateData, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!owner) {
      return res.status(404).json({ message: "Owner not found" });
    }

    res.json({
      message: "Profile updated successfully",
      owner: {
        id: owner._id,
        name: owner.name,
        contact: owner.contact,
        location: owner.location,
        coordinates: owner.coordinates,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};