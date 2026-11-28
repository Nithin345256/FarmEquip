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
  const owners = await Owner.find({});
  for(let owner of owners) {
     const ownerMachines = await Machine.find({ owner_id: owner._id }).select("_id");
     if(ownerMachines.length > 0) {
       console.log("Owner with machines:", owner._id, "Count:", ownerMachines.length);
       const machineIds = ownerMachines.map(m => m._id);
       const bookings = await Booking.find({ machine_id: { $in: machineIds } })
          .populate("machine_id", "name type price location")
          .populate("farmer_id", "username phone location farm_size")
          .sort({ createdAt: -1 });
       console.log("Bookings for this owner:", bookings.length);
       console.log(bookings);
     }
  }
  process.exit(0);
};

run();
