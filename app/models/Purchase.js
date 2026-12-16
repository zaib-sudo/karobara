import mongoose from "mongoose";

const purchaseSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, trim: true },
    supplier: { type: String, required: true, trim: true },
    product: { type: String, required: true, trim: true },
    qty: { type: Number, required: true, min: 0 },
    rate: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    // Supplier ko di gayi raqam — khaali ho to 0 (Pending)
    paid: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

purchaseSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.models.Purchase ||
  mongoose.model("Purchase", purchaseSchema);
