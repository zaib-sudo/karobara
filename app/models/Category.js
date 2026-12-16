import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

// API response mein _id ke saath saath id bhi bhejo taake frontend
// purana p.id wala code waisa hi chalay
categorySchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.models.Category ||
  mongoose.model("Category", categorySchema);
