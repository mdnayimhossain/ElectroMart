import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, unique: true, sparse: true },
  description: { type: String, default: "" },
  category: { type: String, required: true, index: true },
  brand: { type: String, default: "" },
  price: { type: Number, required: true, min: 0 },
  compareAtPrice: { type: Number, default: 0, min: 0 },
  image: { type: String, default: "" },
  stock: { type: Number, default: 0, min: 0 },
  featured: { type: Boolean, default: false },
  rating: { type: Number, default: 4.8, min: 0, max: 5 }
}, { timestamps: true });

productSchema.index({ name: "text", description: "text", brand: "text" });
export default mongoose.model("Product", productSchema);
