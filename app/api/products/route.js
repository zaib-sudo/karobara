import Product from "../../models/Product";
import { createCrudHandlers } from "../../lib/crudRoute";

export const { GET, POST, PUT, DELETE } = createCrudHandlers(
  Product,
  ["name", "sku", "categoryId", "price", "currentQuantity"],
  { createdAt: -1 }
);
