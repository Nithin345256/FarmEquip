import express from "express";
import { getRecommendations } from "../controller/recommendationController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  roleMiddleware("farmer"),
  getRecommendations
);

export default router;
