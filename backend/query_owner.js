import mongoose from "mongoose";
import dotenv from "dotenv";
import Machine from "./models/Machine.js";
import Booking from "./models/Booking.js";
import connectDB from "./utils/db.js";

dotenv.config();

const run = async () => {
  await connectDB();
  const reqUserId = "6ac0d1609a273de43c04c97c";
  
  const ownerMachines = await Machine.find({ owner_id: reqUserId }).select("_id");
  console.log("Owner machines:", ownerMachines);
  
  const machineIds = ownerMachines.map(m => m._id);
  console.log("Machine IDs:", machineIds);
  
  const bookings = await Booking.find({ machine_id: { $in: machineIds } })
    .populate("machine_id", "name type price location")
    .populate("farmer_id", "username phone location farm_size")
    .sort({ createdAt: -1 });
    
  console.log("Bookings fetched:", bookings);
  
  process.exit(0);
};

run();
