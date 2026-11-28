import express from "express";

import {
  registerFarmer,
  loginFarmer,
  updateFarmerProfile,
  getFarmerProfile,
} from "../controller/farmerController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/register", registerFarmer);
router.post("/login", loginFarmer);

router.get(
  "/profile",
  authMiddleware,
  roleMiddleware("farmer"),
  getFarmerProfile
);

router.put(
  "/profile",
  authMiddleware,
  roleMiddleware("farmer"),
  updateFarmerProfile
);

export default router;