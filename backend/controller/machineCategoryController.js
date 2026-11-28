import MachineCategory from "../models/MachineCategory.js";

// @desc    Get all machine categories
// @route   GET /api/machine-categories
// @access  Public
export const getAllCategories = async (req, res) => {
  try {
    const categories = await MachineCategory.find({});
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Create a new machine category (Admin or for seeding)
// @route   POST /api/machine-categories
// @access  Public (for demo purposes)
export const createCategory = async (req, res) => {
  try {
    const { name, description, icon, suitable_tasks } = req.body;
    
    const categoryExists = await MachineCategory.findOne({ name });
    if (categoryExists) {
      return res.status(400).json({ message: "Category already exists" });
    }

    const category = await MachineCategory.create({
      name,
      description,
      icon: icon || "🚜",
      suitable_tasks: suitable_tasks || [],
    });

    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
