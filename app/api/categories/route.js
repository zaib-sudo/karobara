import Category from "../../models/Category";
import { createCrudHandlers } from "../../lib/crudRoute";

// Categories purani list ki tarah purane se naye order mein dikhao
export const { GET, POST, PUT, DELETE } = createCrudHandlers(
  Category,
  ["name"],
  { createdAt: 1 }
);
