import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import farmerRoutes from "./routes/farmerRoutes.js";
import ownerRoutes from "./routes/ownerRoutes.js";
import machineCategoryRoutes from "./routes/machineCategoryRoutes.js";
import machineRoutes from "./routes/machineRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";
import ratingRoutes from "./routes/ratingRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import demandRoutes from "./routes/demandRoutes.js";
import connectDB from "./utils/db.js";
import { fileURLToPath } from "node:url";

dotenv.config({ path: fileURLToPath(new URL("./.env", import.meta.url)) });

const app = express();

const port = process.env.PORT || 5000;

// Connect MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/farmer", farmerRoutes);
app.use("/api/owner", ownerRoutes);
app.use("/api/machine-categories", machineCategoryRoutes);
app.use("/api/machines", machineRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/ratings", ratingRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/demand", demandRoutes);

// Start server
app.listen(port, "0.0.0.0", () => {
  console.log(`Server is listening on port ${port} on all network interfaces`);
});
