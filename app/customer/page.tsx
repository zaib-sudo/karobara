"use client";
import { useCallback, useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { apiCreate, apiDelete, apiList, apiUpdate } from "../lib/api";
import { formatRs } from "../lib/useStoredList";
import { confirmDelete, showError, showSuccess } from "../lib/swal";

export default function Customer() {
  const [list, setList] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState(null);
  // Edit mode: jis customer ki id yahan hogi, form usi entry ko update karega
  const [editingId, setEditingId] = useState(null);

  const load = useCallback(async () => {
    try {
      const [customers, allSales] = await Promise.all([
        apiList("/api/customers"),
        apiList("/api/sales"),
      ]);
      setList(customers);
      setSales(allSales);
    } catch (err) {
      setMessage({
        type: "error",
        text: `Database se data nahi mila: ${err.message}`,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!cancelled) await load();
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  // Har customer ka Baqi Udhar = uski Pending sales ka total
  const baqiOf = (customerName) =>
    sales
      .filter(
        (s) =>
          s.status === "Pending" &&
          (s.customer || "").trim().toLowerCase() ===
            (customerName || "").trim().toLowerCase()
      )
      .reduce((sum, s) => sum + (Number(s.total) || 0), 0);

  const totalBaqi = list.reduce((sum, c) => sum + baqiOf(c.name), 0);

  const resetForm = () => {
    setName("");
    setPhone("");
    setEditingId(null);
  };

  const startEdit = (c) => {
    setEditingId(c.id);
    setName(c.name || "");
    setPhone(c.phone || "");
    setMessage({
      type: "info",
      text: `Edit mode: "${c.name}" form mein aa gaya hai. Ghalti theek karke Update Customer dabao.`,
    });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const cancelEdit = () => {
    resetForm();
    setMessage(null);
  };

  const add = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      await showError("Validation", "Customer Name aur Phone — dono lazmi bharein.");
      return;
    }
    try {
      if (editingId !== null) {
        const oldName =
          list.find((c) => c.id === editingId)?.name || "";
        const newName = name.trim();
        const currentBaqi = baqiOf(oldName);
        // Naam badalne par purani sales ke naam API route server par update kar deta hai
        await apiUpdate("/api/customers", {
          id: editingId,
          name: newName,
          phone: phone.trim(),
        });
        await showSuccess(
          "Updated",
          `Customer update ho gaya: ${newName} — Baqi Udhar: ${formatRs(currentBaqi)}.`
        );
      } else {
        await apiCreate("/api/customers", {
          name: name.trim(),
          phone: phone.trim(),
        });
        await showSuccess("Added", `Customer add ho gaya: ${name.trim()}.`);
      }
      resetForm();
      await load();
    } catch (err) {
      // API helper error SweetAlert se dikha chuka hai
    }
  };

  const remove = async (id) => {
    const ok = await confirmDelete("Ye customer hamesha ke liye delete ho jayega.");
    if (!ok) return;
    try {
      if (id === editingId) resetForm();
      await apiDelete("/api/customers", id);
      await showSuccess("Deleted", "Customer delete ho gaya.");
      await load();
    } catch (err) {
      // API helper error SweetAlert se dikha chuka hai
    }
  };

  const inputClass =
    "border border-slate-300 p-2.5 rounded-lg bg-white text-sm outline-none focus:border-blue-600";

  return (
    <div className="flex flex-col md:flex-row bg-slate-100 min-h-screen">
      <Sidebar />
      <main className="p-6 flex-1 min-w-0">
        <h1 className="text-2xl font-bold mb-4 text-black">Customers</h1>

        {message && (
          <p
            className={`mb-3 rounded-lg border px-4 py-2.5 text-sm font-semibold ${
              message.type === "error"
                ? "border-red-200 bg-red-50 text-red-600"
                : message.type === "info"
                  ? "border-blue-200 bg-blue-50 text-blue-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            {message.text}
          </p>
        )}

        <form onSubmit={add} className="flex flex-wrap gap-2 mb-4">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Customer Name" className={inputClass} />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className={inputClass} />
          <button
            type="submit"
            className={`text-white font-bold px-4 py-2.5 rounded-lg text-sm ${
              editingId !== null
                ? "bg-amber-600 hover:bg-amber-700"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {editingId !== null ? "Update Customer" : "Add Customer"}
          </button>
          {editingId !== null && (
            <button
              type="button"
              onClick={cancelEdit}
              className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold px-4 py-2.5 rounded-lg text-sm"
            >
              Cancel
            </button>
          )}
        </form>
        <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-sm">
          <table className="w-full text-left text-sm text-black">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-black">
                <th className="p-3 whitespace-nowrap">Name</th>
                <th className="p-3 whitespace-nowrap">Phone</th>
                <th className="p-3 whitespace-nowrap">Baqi Udhar</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={4} className="p-6 text-center font-semibold text-black text-sm">
                    Loading... Database se data aa raha hai.
                  </td>
                </tr>
              )}
              {!loading &&
                list.map((c, i) => {
                const baqi = baqiOf(c.name);
                return (
                  <tr
                    key={c.id || i}
                    className={`border-b border-slate-100 text-black ${
                      editingId === i ? "bg-amber-50" : ""
                    }`}
                  >
                    <td className="p-3 font-semibold">{c.name}</td>
                    <td className="p-3 whitespace-nowrap">{c.phone}</td>
                    <td
                      className={`p-3 font-bold whitespace-nowrap ${
                        baqi > 0 ? "text-red-600" : "text-black"
                      }`}
                    >
                      {formatRs(baqi)}
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => startEdit(c)}
                        className="mr-3 text-blue-600 font-semibold text-xs hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(c.id)}
                        className="text-red-600 font-semibold text-xs hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            {list.length > 0 && (
              <tfoot>
                <tr className="bg-slate-50 font-bold text-black">
                  <td colSpan={2} className="p-3 text-right">
                    Total Baqi Udhar
                  </td>
                  <td className="p-3 whitespace-nowrap text-red-600">
                    {formatRs(totalBaqi)}
                  </td>
                  <td className="p-3"></td>
                </tr>
              </tfoot>
            )}
          </table>
          {!loading && list.length === 0 && (
            <p className="p-6 text-center font-semibold text-black text-sm">
              Abhi koi customer nahi hai.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
