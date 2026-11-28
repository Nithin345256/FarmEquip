import express from "express";
import {
  createBooking,
  getFarmerBookings,
  getOwnerBookings,
  updateBookingStatus,
  getAllBookings,
  updateBookingTracking,
  updateBookingLocation,
} from "../controller/bookingController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

// Routes for Farmers
router.post("/", authMiddleware, roleMiddleware("farmer"), createBooking);
router.get(
  "/farmer",
  authMiddleware,
  roleMiddleware("farmer"),
  getFarmerBookings
);

// Routes for Owners
router.get(
  "/owner",
  authMiddleware,
  roleMiddleware("owner"),
  getOwnerBookings
);

// Route for both (updating status)
router.put("/:id/status", authMiddleware, updateBookingStatus);
router.put("/:id/tracking", authMiddleware, roleMiddleware("owner"), updateBookingTracking);
router.put("/:id/location", authMiddleware, roleMiddleware("owner"), updateBookingLocation);

// Admin route
router.get(
  "/all",
  authMiddleware,
  roleMiddleware("admin"),
  getAllBookings
);

export default router;
