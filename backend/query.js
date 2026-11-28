import mongoose from "mongoose";
import dotenv from "dotenv";
import Machine from "./models/Machine.js";
import Booking from "./models/Booking.js";
import connectDB from "./utils/db.js";

dotenv.config();

const run = async () => {
  await connectDB();
  const bookings = await Booking.find({});
  console.log("Bookings:", bookings);
  const machines = await Machine.find({});
  console.log("Machines:", machines);
  process.exit(0);
};

run();
