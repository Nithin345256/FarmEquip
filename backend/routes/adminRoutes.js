import express from "express";
import {
  registerAdmin,
  loginAdmin,
  getDashboardStats,
  getAllFarmers,
  getAllOwners,
  getAllMachinesAdmin,
  verifyFarmer,
  verifyOwner,
  verifyMachine,
  deleteUser,
} from "../controller/adminController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/register", registerAdmin);
router.post("/login", loginAdmin);

// Protected admin routes
router.get(
  "/stats",
  authMiddleware,
  roleMiddleware("admin"),
  getDashboardStats
);
router.get(
  "/farmers",
  authMiddleware,
  roleMiddleware("admin"),
  getAllFarmers
);
router.get(
  "/owners",
  authMiddleware,
  roleMiddleware("admin"),
  getAllOwners
);
router.get(
  "/machines",
  authMiddleware,
  roleMiddleware("admin"),
  getAllMachinesAdmin
);
router.put(
  "/verify/farmer/:id",
  authMiddleware,
  roleMiddleware("admin"),
  verifyFarmer
);
router.put(
  "/verify/owner/:id",
  authMiddleware,
  roleMiddleware("admin"),
  verifyOwner
);
router.put(
  "/verify/machine/:id",
  authMiddleware,
  roleMiddleware("admin"),
  verifyMachine
);
router.delete(
  "/user/:type/:id",
  authMiddleware,
  roleMiddleware("admin"),
  deleteUser
);

export default router;
