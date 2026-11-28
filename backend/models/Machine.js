import mongoose from "mongoose";

const machineSchema = new mongoose.Schema(
  {
    owner_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Owner",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    type: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MachineCategory",
      required: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    coordinates: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [0, 0],
      },
    },

    availability: {
      type: Boolean,
      default: true,
    },

    // Crop types this machine is suitable for
    suitable_crops: [
      {
        type: String,
        trim: true,
      },
    ],

    // Farming tasks this machine can perform
    suitable_tasks: [
      {
        type: String,
        trim: true,
      },
    ],

    // Land size range (in acres)
    min_land_size: {
      type: Number,
      default: 0,
    },
    max_land_size: {
      type: Number,
      default: 1000,
    },

    // Specifications
    horsepower: {
      type: Number,
    },
    fuel_type: {
      type: String,
      trim: true,
    },
    year: {
      type: Number,
    },

    image_url: {
      type: String,
      default: "",
    },

    avg_rating: {
      type: Number,
      default: 0,
    },
    total_ratings: {
      type: Number,
      default: 0,
    },

    verified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

machineSchema.index({ coordinates: "2dsphere" });

const Machine = mongoose.model("Machine", machineSchema);

export default Machine;