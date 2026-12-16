import mongoose from "mongoose";

const saleSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, trim: true },
    customer: { type: String, required: true, trim: true },
    product: { type: String, required: true, trim: true },
    qty: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["Paid", "Pending"],
      default: "Paid",
    },
  },
  { timestamps: true }
);

saleSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.models.Sale || mongoose.model("Sale", saleSchema);
