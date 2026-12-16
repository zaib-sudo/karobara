import Customer from "../../models/Customer";
import Sale from "../../models/Sale";
import { createCrudHandlers } from "../../lib/crudRoute";

export const { GET, POST, PUT, DELETE } = createCrudHandlers(
  Customer,
  ["name", "phone"],
  { createdAt: -1 },
  {
    // Customer ka naam badlay to purani sales par bhi naya naam laga do,
    // taake Baqi Udhar ka hisaab sahi customer se juda rahe
    beforeUpdate: async (existing, data) => {
      if (data.name && data.name.trim() !== existing.name) {
        await Sale.updateMany(
          { customer: existing.name },
          { customer: data.name.trim() }
        ).exec();
      }
    },
  }
);
