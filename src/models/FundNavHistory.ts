import mongoose, { Schema, Document } from "mongoose";

export interface IFundNavHistory extends Document {
  schemeCode: number;
  nav: number;
  date: string;
  createdAt: Date;
}

const fundNavHistorySchema = new Schema<IFundNavHistory>({
  schemeCode: {
    type: Number,
    required: true,
    index: true,
  },
  nav: {
    type: Number,
    required: true,
  },
  date: {
    type: String,
    required: true,
    index: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

fundNavHistorySchema.index({ schemeCode: 1, date: 1 }, { unique: true });

export default mongoose.model<IFundNavHistory>(
  "FundNavHistory",
  fundNavHistorySchema
);
