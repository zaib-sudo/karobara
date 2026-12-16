import Supplier from "../../models/Supplier";
import Purchase from "../../models/Purchase";
import { createCrudHandlers } from "../../lib/crudRoute";

export const { GET, POST, PUT, DELETE } = createCrudHandlers(
  Supplier,
  ["company", "phone"],
  { createdAt: -1 },
  {
    // Supplier ka naam badlay to purani purchases par bhi naya naam laga do
    beforeUpdate: async (existing, data) => {
      if (data.company && data.company.trim() !== existing.company) {
        await Purchase.updateMany(
          { supplier: existing.company },
          { supplier: data.company.trim() }
        ).exec();
      }
    },
  }
);
