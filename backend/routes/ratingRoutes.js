import express from "express";
import {
  addRating,
  getMachineRatings,
} from "../controller/ratingController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  roleMiddleware("farmer"),
  addRating
);

router.get("/:machineId", getMachineRatings);

export default router;
