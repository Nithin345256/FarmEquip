import mongoose from "mongoose";

const cropSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    suitable_machine_types: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "MachineCategory",
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Crop = mongoose.model("Crop", cropSchema);

export default Crop;