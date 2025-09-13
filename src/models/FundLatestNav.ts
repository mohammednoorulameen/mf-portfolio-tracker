import mongoose, { Schema, Document } from "mongoose";

export interface IFundLatestNav extends Document {
  schemeCode: number;
  nav: number;
  date: string;
  updatedAt: Date;
}

const fundLatestNavSchema = new Schema<IFundLatestNav>({
  schemeCode: {
    type: Number,
    required: true,
    unique: true,
    index: true,
  },
  nav: {
    type: Number,
    required: true,
  },
  date: {
    type: String,
    required: true,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model<IFundLatestNav>(
  "FundLatestNav",
  fundLatestNavSchema
);
