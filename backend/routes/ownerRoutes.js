import express from "express";

import {
  registerOwner,
  loginOwner,
  getOwnerProfile,
  updateOwnerProfile,
} from "../controller/ownerController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/register", registerOwner);
router.post("/login", loginOwner);

router.get(
  "/profile",
  authMiddleware,
  roleMiddleware("owner"),
  getOwnerProfile
);

router.put(
  "/profile",
  authMiddleware,
  roleMiddleware("owner"),
  updateOwnerProfile
);

export default router;