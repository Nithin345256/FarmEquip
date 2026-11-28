import express from "express";
import {
  getDemandAnalytics,
  getDemandByLocation,
  getSeasonalDemand,
  checkDateConflicts,
} from "../controller/demandController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/analytics", authMiddleware, getDemandAnalytics);
router.get("/by-location", authMiddleware, getDemandByLocation);
router.get("/seasonal", authMiddleware, getSeasonalDemand);
router.get("/conflicts/:machineId", authMiddleware, checkDateConflicts);

export default router;
