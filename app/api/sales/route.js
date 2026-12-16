import Sale from "../../models/Sale";
import { createCrudHandlers } from "../../lib/crudRoute";

// Note: Products mein stock field nahi hai (sirf name + price), is liye
// sale par stock update applicable nahi — sirf sale save hoti hai.
export const { GET, POST, PUT, DELETE } = createCrudHandlers(
  Sale,
  ["date", "customer", "product", "qty", "price", "total", "status"],
  { createdAt: -1 }
);
