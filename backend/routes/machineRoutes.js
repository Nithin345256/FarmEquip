import express from "express";
import {
  addMachine,
  getOwnerMachines,
  updateMachine,
  deleteMachine,
  getAllMachines,
  getNearbyMachines,
  searchMachines,
  getMachineById,
} from "../controller/machineController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, getAllMachines);
router.get("/nearby", authMiddleware, getNearbyMachines);
router.get("/search", authMiddleware, searchMachines);
router.get("/owner", authMiddleware, roleMiddleware("owner"), getOwnerMachines);
router.get("/:id", authMiddleware, getMachineById);
router.post("/", authMiddleware, roleMiddleware("owner"), addMachine);
router.put("/:id", authMiddleware, roleMiddleware("owner"), updateMachine);
router.delete("/:id", authMiddleware, roleMiddleware("owner"), deleteMachine);

export default router;
