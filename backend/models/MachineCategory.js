import mongoose from "mongoose";

const machineCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    icon: {
      type: String,
      default: "🚜",
    },

    suitable_tasks: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  {
    timestamps: true,
  }
);

const MachineCategory = mongoose.model(
  "MachineCategory",
  machineCategorySchema
);

export default MachineCategory;