import mongoose from "mongoose";

const supplierSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

supplierSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.models.Supplier ||
  mongoose.model("Supplier", supplierSchema);
