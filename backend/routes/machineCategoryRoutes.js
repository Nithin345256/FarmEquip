import express from "express";
import { getAllCategories, createCategory } from "../controller/machineCategoryController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/").get(getAllCategories).post(createCategory);

export default router;
