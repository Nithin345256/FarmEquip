import mongoose from "mongoose";

const demandHistorySchema = new mongoose.Schema(
  {
    machine_type: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MachineCategory",
      required: true,
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },

    season: {
      type: String,
      required: true,
      trim: true,
    },

    bookings: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

const DemandHistory = mongoose.model(
  "DemandHistory",
  demandHistorySchema
);

export default DemandHistory;