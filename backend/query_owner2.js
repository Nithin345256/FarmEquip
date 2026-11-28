import mongoose from "mongoose";
import dotenv from "dotenv";
import Machine from "./models/Machine.js";
import Booking from "./models/Booking.js";
import Farmer from "./models/Farmer.js";
import Owner from "./models/Owner.js";
import connectDB from "./utils/db.js";

dotenv.config();

const run = async () => {
  await connectDB();
  const reqUserId = "6ac0d1609a273de43c04c97c"; // Replace with actual test owner if needed, but let's just find first owner
  const owner = await Owner.findOne({});
  
  if(!owner) { console.log("No owner found"); process.exit(0); }
  
  console.log("Checking for owner:", owner._id);
  
  const ownerMachines = await Machine.find({ owner_id: owner._id }).select("_id");
  console.log("Owner machines count:", ownerMachines.length);
  
  const machineIds = ownerMachines.map(m => m._id);
  
  const bookings = await Booking.find({ machine_id: { $in: machineIds } })
    .populate("machine_id", "name type price location")
    .populate("farmer_id", "username phone location farm_size")
    .sort({ createdAt: -1 });
    
  console.log("Bookings fetched:", bookings.length);
  console.log(bookings);
  
  process.exit(0);
};

run();
