import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    farmer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farmer",
      required: true,
    },

    machine_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Machine",
      required: true,
    },

    farming_task: {
      type: String,
      required: true,
      trim: true,
    },

    crop_type: {
      type: String,
      trim: true,
    },

    required_date: {
      type: Date,
      required: true,
    },

    end_date: {
      type: Date,
      required: true,
    },

    num_days: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Accepted",
        "Rejected",
        "Cancelled",
        "Completed",
      ],
      default: "Pending",
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    total_price: {
      type: Number,
      required: true,
      min: 0,
    },

    farmer_location: {
      type: String,
      trim: true,
    },

    farmer_coordinates: {
      type: [Number],
      default: [0, 0],
    },

    machine_coordinates: {
      type: [Number], // [longitude, latitude]
      default: [],
    },

    tracking_active: {
      type: Boolean,
      default: false,
    },

    location_updated_at: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
