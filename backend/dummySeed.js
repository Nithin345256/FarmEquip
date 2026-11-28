import mongoose from "mongoose";
import dotenv from "dotenv";
import connectDB from "./utils/db.js";
import bcrypt from "bcryptjs";
import Farmer from "./models/Farmer.js";
import Owner from "./models/Owner.js";
import MachineCategory from "./models/MachineCategory.js";
import Machine from "./models/Machine.js";
import Booking from "./models/Booking.js";

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();
    console.log("Connected to DB...");

    // Clear existing
    await Farmer.deleteMany({});
    await Owner.deleteMany({});
    await MachineCategory.deleteMany({});
    await Machine.deleteMany({});
    await Booking.deleteMany({});
    
    // Passwords
    const password = await bcrypt.hash("password123", 10);

    console.log("Generating Users...");
    
    // Create Farmers
    const farmers = await Farmer.insertMany([
      { username: "Rajesh Kumar", phone: "9876543210", password, location: "Punjab, India", farm_size: 15 },
      { username: "Manoj Singh", phone: "9988776655", password, location: "Haryana, India", farm_size: 25 },
      { username: "Amit Patel", phone: "9123456780", password, location: "Gujarat, India", farm_size: 10 },
      { username: "Suresh Reddy", phone: "9345678901", password, location: "Andhra Pradesh, India", farm_size: 30 }
    ]);

    // Create Owners
    const owners = await Owner.insertMany([
      { name: "AgriTech Solutions", contact: "8877665544", password, location: "Punjab, India" },
      { name: "Kisan Rentals", contact: "8123456789", password, location: "Gujarat, India" },
      { name: "Green Field Equipments", contact: "8999888777", password, location: "Haryana, India" }
    ]);

    console.log("Generating Categories...");
    const categories = await MachineCategory.insertMany([
      { name: "Tractor", description: "Heavy duty vehicles for farm tasks", base_price: 1000 },
      { name: "Harvester", description: "Crop harvesting machinery", base_price: 3000 },
      { name: "Seeder", description: "Seed planting equipment", base_price: 800 },
      { name: "Plow", description: "Earth turning tool", base_price: 500 }
    ]);

    console.log("Generating Machines...");
    const machines = await Machine.insertMany([
      { owner_id: owners[0]._id, name: "Mahindra 575 DI", type: categories[0]._id, price: 1200, location: "Punjab, India", availability: true },
      { owner_id: owners[0]._id, name: "John Deere Harvester", type: categories[1]._id, price: 3500, location: "Punjab, India", availability: true },
      { owner_id: owners[1]._id, name: "Swaraj 744", type: categories[0]._id, price: 1100, location: "Gujarat, India", availability: true },
      { owner_id: owners[1]._id, name: "Automatic Seeder X1", type: categories[2]._id, price: 850, location: "Gujarat, India", availability: true },
      { owner_id: owners[2]._id, name: "Heavy Duty Plow", type: categories[3]._id, price: 550, location: "Haryana, India", availability: true },
      { owner_id: owners[2]._id, name: "Massey Ferguson 241", type: categories[0]._id, price: 1300, location: "Haryana, India", availability: true },
    ]);

    console.log("Generating Bookings...");
    await Booking.insertMany([
      { farmer_id: farmers[0]._id, machine_id: machines[0]._id, farming_task: "Plowing Field", required_date: new Date(Date.now() + 86400000 * 2), price: 1200, status: "Pending" },
      { farmer_id: farmers[1]._id, machine_id: machines[1]._id, farming_task: "Wheat Harvesting", required_date: new Date(Date.now() + 86400000 * 5), price: 3500, status: "Accepted" },
      { farmer_id: farmers[2]._id, machine_id: machines[2]._id, farming_task: "Land Leveling", required_date: new Date(Date.now() - 86400000 * 2), price: 1100, status: "Completed" }
    ]);

    console.log("Seeding complete! Use phone '9876543210' for Farmer and contact '8877665544' for Owner. Password: password123");
    process.exit(0);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

seedData();
