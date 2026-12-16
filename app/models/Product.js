import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, trim: true, unique: true },
    categoryId: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    currentQuantity: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

productSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.models.Product ||
  mongoose.model("Product", productSchema);
