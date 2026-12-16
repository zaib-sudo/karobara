import Purchase from "../../models/Purchase";
import { createCrudHandlers } from "../../lib/crudRoute";

// Note: Products mein stock field nahi hai (sirf name + price), is liye
// purchase par stock update applicable nahi — sirf purchase save hoti hai.
export const { GET, POST, PUT, DELETE } = createCrudHandlers(
  Purchase,
  ["date", "supplier", "product", "qty", "rate", "total", "paid"],
  { createdAt: -1 }
);
