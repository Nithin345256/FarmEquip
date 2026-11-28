import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

import Farmer from "./models/Farmer.js";
import Owner from "./models/Owner.js";
import Machine from "./models/Machine.js";
import MachineCategory from "./models/MachineCategory.js";
import Booking from "./models/Booking.js";
import Admin from "./models/Admin.js";
import Crop from "./models/Crop.js";

dotenv.config({ path: fileURLToPath(new URL("./.env", import.meta.url)) });

const seedDatabase = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing. Add it to backend/.env before running the seed script.");
    }

    const connection = await mongoose.connect(process.env.MONGO_URI);
    console.log(`Connected to MongoDB database: ${connection.connection.name}`);

    // Clear existing data
    await Promise.all([
      Farmer.deleteMany({}),
      Owner.deleteMany({}),
      Machine.deleteMany({}),
      MachineCategory.deleteMany({}),
      Booking.deleteMany({}),
      Admin.deleteMany({}),
      Crop.deleteMany({}),
    ]);
    console.log("Cleared existing data");

    // Create Admin
    const hashedAdminPass = await bcrypt.hash("admin123", 10);
    await Admin.create({
      username: "admin",
      email: "admin@farmequip.com",
      password: hashedAdminPass,
    });
    console.log("Admin created (email: admin@farmequip.com, pass: admin123)");

    // Create Machine Categories
    const categories = await MachineCategory.insertMany([
      {
        name: "Tractor",
        description: "Multi-purpose farming tractor for plowing, tilling, and hauling",
        icon: "🚜",
        suitable_tasks: ["Plowing", "Tilling", "Hauling", "Land Preparation"],
      },
      {
        name: "Harvester",
        description: "Combine harvester for crop harvesting and threshing",
        icon: "🌾",
        suitable_tasks: ["Harvesting", "Threshing", "Crop Cutting"],
      },
      {
        name: "Rotavator",
        description: "Rotary tiller for soil preparation",
        icon: "⚙️",
        suitable_tasks: ["Tilling", "Soil Preparation", "Mixing"],
      },
      {
        name: "Seed Drill",
        description: "Precision seed planting equipment",
        icon: "🌱",
        suitable_tasks: ["Sowing", "Seed Planting", "Fertilizer Application"],
      },
      {
        name: "Sprayer",
        description: "Agricultural sprayer for pesticide and fertilizer application",
        icon: "💧",
        suitable_tasks: ["Spraying", "Pesticide Application", "Fertilizer Spraying"],
      },
      {
        name: "Thresher",
        description: "Machine for separating grain from stalks",
        icon: "🌿",
        suitable_tasks: ["Threshing", "Grain Separation"],
      },
    ]);
    console.log("Machine categories created");

    // Create Crops
    await Crop.insertMany([
      { name: "Rice", suitable_machine_types: [categories[0]._id, categories[1]._id, categories[3]._id] },
      { name: "Wheat", suitable_machine_types: [categories[0]._id, categories[1]._id, categories[3]._id] },
      { name: "Sugarcane", suitable_machine_types: [categories[0]._id, categories[1]._id] },
      { name: "Cotton", suitable_machine_types: [categories[0]._id, categories[4]._id] },
      { name: "Maize", suitable_machine_types: [categories[0]._id, categories[1]._id, categories[3]._id] },
    ]);

    // Create Farmers (with coordinates around Bangalore, India area)
    const hashedPass = await bcrypt.hash("pass123", 10);

    const farmers = await Farmer.insertMany([
      {
        username: "Ramesh Kumar",
        phone: "9876543210",
        password: hashedPass,
        location: "Bangalore Rural",
        farm_size: 5,
        crop_type: "Rice",
        coordinates: { type: "Point", coordinates: [77.5946, 12.9716] },
      },
      {
        username: "Suresh Reddy",
        phone: "9876543211",
        password: hashedPass,
        location: "Tumkur",
        farm_size: 12,
        crop_type: "Wheat",
        coordinates: { type: "Point", coordinates: [77.1018, 13.3409] },
      },
      {
        username: "Manjunath",
        phone: "9876543212",
        password: hashedPass,
        location: "Mysore",
        farm_size: 8,
        crop_type: "Sugarcane",
        coordinates: { type: "Point", coordinates: [76.6394, 12.2958] },
      },
    ]);
    console.log("Farmers created");

    // Create Owners
    const owners = await Owner.insertMany([
      {
        name: "Venkatesh Machinery",
        contact: "9988776601",
        password: hashedPass,
        location: "Bangalore South",
        coordinates: { type: "Point", coordinates: [77.5720, 12.9010] },
      },
      {
        name: "Krishna Agri Services",
        contact: "9988776602",
        password: hashedPass,
        location: "Mandya",
        coordinates: { type: "Point", coordinates: [76.8958, 12.5220] },
      },
      {
        name: "Ravi Farm Equipment",
        contact: "9988776603",
        password: hashedPass,
        location: "Hassan",
        coordinates: { type: "Point", coordinates: [76.0996, 13.0070] },
      },
    ]);
    console.log("Owners created");

    // Create Machines with geospatial data
    const machines = await Machine.insertMany([
      {
        owner_id: owners[0]._id,
        name: "John Deere 5050D Tractor",
        description: "50HP tractor suitable for medium farms, excellent fuel efficiency",
        type: categories[0]._id,
        price: 1500,
        location: "Bangalore South",
        coordinates: { type: "Point", coordinates: [77.5720, 12.9010] },
        suitable_crops: ["Rice", "Wheat", "Maize", "Cotton"],
        suitable_tasks: ["Plowing", "Tilling", "Hauling", "Land Preparation"],
        min_land_size: 2,
        max_land_size: 20,
        horsepower: 50,
        fuel_type: "Diesel",
        year: 2022,
        availability: true,
        verified: true,
      },
      {
        owner_id: owners[0]._id,
        name: "Mahindra 575 DI Tractor",
        description: "45HP tractor perfect for small to medium operations",
        type: categories[0]._id,
        price: 1200,
        location: "Bangalore South",
        coordinates: { type: "Point", coordinates: [77.5800, 12.9100] },
        suitable_crops: ["Rice", "Wheat", "Sugarcane"],
        suitable_tasks: ["Plowing", "Tilling", "Hauling"],
        min_land_size: 1,
        max_land_size: 15,
        horsepower: 45,
        fuel_type: "Diesel",
        year: 2021,
        availability: true,
        verified: true,
      },
      {
        owner_id: owners[1]._id,
        name: "Claas Crop Tiger 30 Harvester",
        description: "High-capacity combine harvester for paddy and wheat",
        type: categories[1]._id,
        price: 5000,
        location: "Mandya",
        coordinates: { type: "Point", coordinates: [76.8958, 12.5220] },
        suitable_crops: ["Rice", "Wheat", "Maize"],
        suitable_tasks: ["Harvesting", "Threshing"],
        min_land_size: 5,
        max_land_size: 100,
        horsepower: 90,
        fuel_type: "Diesel",
        year: 2023,
        availability: true,
        verified: true,
      },
      {
        owner_id: owners[1]._id,
        name: "Shaktiman Rotavator 6ft",
        description: "Heavy duty rotavator for soil preparation",
        type: categories[2]._id,
        price: 800,
        location: "Mandya",
        coordinates: { type: "Point", coordinates: [76.9100, 12.5300] },
        suitable_crops: ["Rice", "Wheat", "Sugarcane", "Cotton"],
        suitable_tasks: ["Tilling", "Soil Preparation", "Mixing"],
        min_land_size: 1,
        max_land_size: 25,
        horsepower: 45,
        fuel_type: "Diesel",
        year: 2022,
        availability: true,
        verified: true,
      },
      {
        owner_id: owners[2]._id,
        name: "Dasmesh 9100 Seed Drill",
        description: "Multi-crop seed drill with precise seed placement",
        type: categories[3]._id,
        price: 600,
        location: "Hassan",
        coordinates: { type: "Point", coordinates: [76.0996, 13.0070] },
        suitable_crops: ["Wheat", "Rice", "Maize"],
        suitable_tasks: ["Sowing", "Seed Planting", "Fertilizer Application"],
        min_land_size: 2,
        max_land_size: 50,
        year: 2021,
        availability: true,
        verified: true,
      },
      {
        owner_id: owners[2]._id,
        name: "Aspee HTP Power Sprayer",
        description: "High pressure sprayer for large field coverage",
        type: categories[4]._id,
        price: 400,
        location: "Hassan",
        coordinates: { type: "Point", coordinates: [76.1100, 13.0150] },
        suitable_crops: ["Cotton", "Rice", "Sugarcane", "Maize"],
        suitable_tasks: ["Spraying", "Pesticide Application", "Fertilizer Spraying"],
        min_land_size: 1,
        max_land_size: 30,
        year: 2023,
        availability: true,
        verified: true,
      },
      {
        owner_id: owners[0]._id,
        name: "Rajkumar Agro Thresher",
        description: "Multi-crop thresher for efficient grain separation",
        type: categories[5]._id,
        price: 700,
        location: "Bangalore South",
        coordinates: { type: "Point", coordinates: [77.5650, 12.8900] },
        suitable_crops: ["Rice", "Wheat", "Maize"],
        suitable_tasks: ["Threshing", "Grain Separation"],
        min_land_size: 3,
        max_land_size: 40,
        year: 2020,
        availability: true,
        verified: true,
      },
    ]);
    console.log("Machines created");

    // Create sample bookings
    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    const nextMonth = new Date(today);
    nextMonth.setDate(today.getDate() + 30);

    await Booking.insertMany([
      {
        farmer_id: farmers[0]._id,
        machine_id: machines[0]._id,
        farming_task: "Plowing",
        crop_type: "Rice",
        required_date: nextWeek,
        end_date: new Date(nextWeek.getTime() + 2 * 24 * 60 * 60 * 1000),
        num_days: 3,
        status: "Completed",
        price: 1500,
        total_price: 4500,
        farmer_location: "Bangalore Rural",
        farmer_coordinates: [77.5946, 12.9716],
      },
      {
        farmer_id: farmers[1]._id,
        machine_id: machines[2]._id,
        farming_task: "Harvesting",
        crop_type: "Wheat",
        required_date: nextMonth,
        end_date: new Date(nextMonth.getTime() + 4 * 24 * 60 * 60 * 1000),
        num_days: 5,
        status: "Pending",
        price: 5000,
        total_price: 25000,
        farmer_location: "Tumkur",
        farmer_coordinates: [77.1018, 13.3409],
      },
      {
        farmer_id: farmers[2]._id,    
        machine_id: machines[3]._id,
        farming_task: "Tilling",
        crop_type: "Sugarcane",
        required_date: today,
        end_date: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000),
        num_days: 2,
        status: "Accepted",
        price: 800,
        total_price: 1600,
        farmer_location: "Mysore",
        farmer_coordinates: [76.6394, 12.2958],
      },
    ]);
    console.log("Bookings created");

    console.log("\n✅ Database seeded successfully!");
    console.log("Collections created: farmers, owners, machines, machinecategories, bookings, admins, crops");
    console.log("\n📋 Login Credentials:");
    console.log("Admin:  admin@farmequip.com / admin123");
    console.log("Farmer: 9876543210 / pass123");
    console.log("Owner:  9988776601 / pass123");

    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error.message);
    process.exit(1);
  }
};

seedDatabase();
