"use client";

import { useCallback, useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { apiCreate, apiDelete, apiList, apiUpdate } from "../lib/api";
import { formatRs, todayDate } from "../lib/useStoredList";
import { confirmDelete, showError, showSuccess } from "../lib/swal";

export default function SalePage() {
  const [list, setList] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [customer, setCustomer] = useState("");
  const [product, setProduct] = useState("");
  const [qty, setQty] = useState("");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState("Paid");
  const [message, setMessage] = useState(null);
  // Edit mode: jis sale ki id yahan hogi, form usi entry ko update karega
  const [editingId, setEditingId] = useState(null);
  const [editingDate, setEditingDate] = useState(null);

  // Agar user ne koi customer nahi likha to pehla customer use hoga.
  // Customer type bhi kiya ja sakta hai (datalist se purane naam suggest honge).
  const selectedCustomer = customer || customers[0]?.name || "";

  const total = (Number(qty) || 0) * (Number(price) || 0);
  const grandTotal = list.reduce((sum, s) => sum + (Number(s.total) || 0), 0);

  const load = useCallback(async () => {
    try {
      const [sales, allCustomers] = await Promise.all([
        apiList("/api/sales"),
        apiList("/api/customers"),
      ]);
      setList(sales);
      setCustomers(allCustomers);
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

  const resetForm = () => {
    setCustomer("");
    setProduct("");
    setQty("");
    setPrice("");
    setStatus("Paid");
    setEditingId(null);
    setEditingDate(null);
  };

  const startEdit = (s) => {
    setEditingId(s.id);
    setEditingDate(s.date || todayDate());
    setCustomer(s.customer || "");
    setProduct(s.product || "");
    setQty(String(s.qty ?? ""));
    setPrice(String(s.price ?? ""));
    setStatus(s.status || "Paid");
    setMessage({
      type: "info",
      text: `Edit mode: "${s.product}" form mein aa gayi hai. Ghalti theek karke Update Sale dabao.`,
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
    if (!selectedCustomer.trim() || !product.trim() || !qty || !price) {
      await showError("Validation", "Customer, Product Name, Quantity aur Price — sab lazmi bharein.");
      return;
    }
    try {
      if (editingId !== null) {
        await apiUpdate("/api/sales", {
          id: editingId,
          date: editingDate || todayDate(),
          customer: selectedCustomer.trim(),
          product: product.trim(),
          qty: Number(qty),
          price: Number(price),
          total,
          status,
        });
        await showSuccess(
          "Updated",
          `Sale update ho gayi: ${product.trim()} (${qty} × ${formatRs(price)} = ${formatRs(total)}).`
        );
      } else {
        await apiCreate("/api/sales", {
          date: todayDate(),
          customer: selectedCustomer.trim(),
          product: product.trim(),
          qty: Number(qty),
          price: Number(price),
          total,
          status,
        });
        await showSuccess(
          "Added",
          `Sale add ho gayi: ${product.trim()} (${qty} × ${formatRs(price)} = ${formatRs(total)}).`
        );
      }
      resetForm();
      await load();
    } catch (err) {
      // API helper error SweetAlert se dikha chuka hai
    }
  };

  const remove = async (id) => {
    const ok = await confirmDelete("Ye sale hamesha ke liye delete ho jayegi.");
    if (!ok) return;
    try {
      if (id === editingId) resetForm();
      await apiDelete("/api/sales", id);
      await showSuccess("Deleted", "Sale delete ho gayi.");
      await load();
    } catch (err) {
      // API helper error SweetAlert se dikha chuka hai
    }
  };

  const inputClass =
    "border border-slate-300 p-2.5 rounded-lg bg-white text-sm outline-none focus:border-blue-600 w-full";

  return (
    <div className="flex flex-col md:flex-row bg-slate-100 min-h-screen">
      <Sidebar />
      <main className="p-6 flex-1 min-w-0">
        <h1 className="text-2xl font-bold mb-1 text-black">Sale 💰</h1>
        <p className="text-sm font-medium text-slate-800 mb-4">
          Customer ko maal becho — total apne aap calculate hoga.
        </p>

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

        <form
          onSubmit={add}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm mb-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
        >
          <input
            value={selectedCustomer}
            onChange={(e) => setCustomer(e.target.value)}
            placeholder="Customer Name"
            list="customer-names"
            required
            className={inputClass}
          />
          <input
            value={product}
            onChange={(e) => setProduct(e.target.value)}
            placeholder="Product Name"
            required
            className={inputClass}
          />
          <input
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            placeholder="Quantity"
            type="number"
            min="1"
            required
            className={inputClass}
          />
          <input
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Price per item (Rs.)"
            type="number"
            min="0"
            required
            className={inputClass}
          />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
          </select>
          <div className="flex gap-2">
            <button
              type="submit"
              className={`flex-1 font-bold px-4 rounded-lg text-sm text-white ${
                editingId !== null
                  ? "bg-amber-600 hover:bg-amber-700"
                  : "bg-emerald-600 hover:bg-emerald-700"
              }`}
            >
              {editingId !== null ? "Update Sale" : "Add Sale"}{" "}
              {total > 0 && `• ${formatRs(total)}`}
            </button>
            {editingId !== null && (
              <button
                type="button"
                onClick={cancelEdit}
                className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold px-4 rounded-lg text-sm"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
        <datalist id="customer-names">
          {customers.map((c, i) => (
            <option key={i} value={c.name} />
          ))}
        </datalist>

        <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-sm">
          <table className="w-full text-left text-sm text-black">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-black">
                <th className="p-3">Date</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Product</th>
                <th className="p-3">Qty</th>
                <th className="p-3">Price</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="p-6 text-center font-semibold text-black">
                    Loading... Database se data aa raha hai.
                  </td>
                </tr>
              ) : list.length > 0 ? (
                list.map((s) => (
                  <tr
                    key={s.id}
                    className={`border-b border-slate-100 text-black ${
                      editingId === s.id ? "bg-amber-50" : ""
                    }`}
                  >
                    <td className="p-3">{s.date}</td>
                    <td className="p-3">{s.customer}</td>
                    <td className="p-3">{s.product}</td>
                    <td className="p-3">{s.qty}</td>
                    <td className="p-3">{formatRs(s.price)}</td>
                    <td className="p-3 font-semibold">{formatRs(s.total)}</td>
                    <td className="p-3">
                      <span
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-bold shadow-sm ${
                          s.status === "Paid"
                            ? "bg-emerald-100 text-emerald-700 border-emerald-300"
                            : "bg-yellow-100 text-red-600 border-yellow-300"
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {s.status}
                      </span>
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => startEdit(s)}
                        className="mr-3 text-blue-600 font-semibold text-xs hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(s.id)}
                        className="text-red-600 font-semibold text-xs hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="p-6 text-center font-semibold text-black">
                    Abhi koi sale nahi hai. Upar form se pehli sale add karo.
                  </td>
                </tr>
              )}
            </tbody>
            {list.length > 0 && (
              <tfoot>
                <tr className="bg-slate-50 font-bold text-black">
                  <td colSpan="5" className="p-3 text-right">
                    Grand Total
                  </td>
                  <td colSpan="3" className="p-3">
                    {formatRs(grandTotal)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </main>
    </div>
  );
}
