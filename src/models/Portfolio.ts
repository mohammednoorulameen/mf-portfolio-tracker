import mongoose, { Schema, Document } from "mongoose";

export interface IPortfolio extends Document {
  userId: mongoose.Types.ObjectId;
  schemeCode: number;
  units: number;
  purchaseDate: Date;
  createdAt: Date;
}

const protflioSchjema = new Schema<IPortfolio>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  schemeCode: {
    type: Number,
    required: true,
  },
  units: {
    type: Number,
    required: true,
  },
  purchaseDate: {
    type: Date,
    default: Date.now,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model<IPortfolio>("Portfolio", protflioSchjema);
