"use client";

import { useCallback, useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { apiCreate, apiDelete, apiList, apiUpdate } from "../lib/api";
import { formatRs, todayDate } from "../lib/useStoredList";
import { confirmDelete, showError, showSuccess } from "../lib/swal";

export default function PurchasePage() {
  const [list, setList] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [supplier, setSupplier] = useState("");
  const [product, setProduct] = useState("");
  const [qty, setQty] = useState("");
  const [rate, setRate] = useState("");
  // Supplier ko kitni raqam di gayi — khaali chorha to 0 (Pending)
  const [paid, setPaid] = useState("");
  const [message, setMessage] = useState(null);
  // Edit mode: jis purchase ki id yahan hogi, form usi entry ko update karega
  const [editingId, setEditingId] = useState(null);
  const [editingDate, setEditingDate] = useState(null);
  // Search: product (ya supplier) ke naam se purani entry dhoondne ke liye
  const [search, setSearch] = useState("");

  // Agar user ne koi supplier select nahi kiya to pehla supplier use hoga.
  // Supplier type bhi kiya ja sakta hai (datalist se purane naam suggest honge).
  const selectedSupplier = supplier || suppliers[0]?.company || "";

  const total = (Number(qty) || 0) * (Number(rate) || 0);

  // Search filter: naam mein query kahin bhi ho to entry show ho jati hai
  const query = search.trim().toLowerCase();
  const filtered = query
    ? list.filter(
        (p) =>
          (p.product || "").toLowerCase().includes(query) ||
          (p.supplier || "").toLowerCase().includes(query)
      )
    : list;
  const filteredTotal = filtered.reduce(
    (sum, p) => sum + (Number(p.total) || 0),
    0
  );
  const filteredPaidTotal = filtered.reduce(
    (sum, p) => sum + (Number(p.paid) || 0),
    0
  );
  const filteredBaqiTotal = filteredTotal - filteredPaidTotal;

  // Kisi entry ki payment ki tafseel: di gayi raqam, baqi raqam aur status
  const paymentOf = (p) => {
    const paidAmt = Number(p.paid) || 0;
    const baqi = Math.max((Number(p.total) || 0) - paidAmt, 0);
    const status = baqi === 0 ? "Paid" : paidAmt > 0 ? "Partial" : "Pending";
    return { paidAmt, baqi, status };
  };

  const paidAmount = Number(paid) || 0;

  const load = useCallback(async () => {
    try {
      const [purchases, allSuppliers] = await Promise.all([
        apiList("/api/purchases"),
        apiList("/api/suppliers"),
      ]);
      setList(purchases);
      setSuppliers(allSuppliers);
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
    setSupplier("");
    setProduct("");
    setQty("");
    setRate("");
    setPaid("");
    setEditingId(null);
    setEditingDate(null);
  };

  const startEdit = (p) => {
    setEditingId(p.id);
    setEditingDate(p.date || todayDate());
    setSupplier(p.supplier || "");
    setProduct(p.product || "");
    setQty(String(p.qty ?? ""));
    setRate(String(p.rate ?? ""));
    setPaid(String(p.paid ?? ""));
    setMessage({
      type: "info",
      text: `Edit mode: "${p.product}" form mein aa gayi hai. Ghalti theek karke Update Purchase dabao.`,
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
    if (!selectedSupplier.trim() || !product.trim() || !qty || !rate) {
      await showError("Validation", "Supplier, Product Name, Quantity aur Rate — sab lazmi bharein.");
      return;
    }
    if (paidAmount > total) {
      await showError(
        "Validation",
        `Paid Amount (${formatRs(paidAmount)}) total (${formatRs(total)}) se zyada nahi ho sakti.`
      );
      return;
    }
    try {
      if (editingId !== null) {
        // Edit mode: wohi entry update karo, nayi entry na banao
        await apiUpdate("/api/purchases", {
          id: editingId,
          date: editingDate || todayDate(),
          supplier: selectedSupplier.trim(),
          product: product.trim(),
          qty: Number(qty),
          rate: Number(rate),
          total,
          paid: paidAmount,
        });
        await showSuccess(
          "Updated",
          `Purchase update ho gayi: ${product.trim()} (${qty} × ${formatRs(rate)} = ${formatRs(total)}). Paid: ${formatRs(paidAmount)}, Baqi: ${formatRs(total - paidAmount)}.`
        );
      } else {
        await apiCreate("/api/purchases", {
          date: todayDate(),
          supplier: selectedSupplier.trim(),
          product: product.trim(),
          qty: Number(qty),
          rate: Number(rate),
          total,
          paid: paidAmount,
        });
        await showSuccess(
          "Added",
          `Purchase add ho gayi: ${product.trim()} (${qty} × ${formatRs(rate)} = ${formatRs(total)}). Paid: ${formatRs(paidAmount)}, Baqi: ${formatRs(total - paidAmount)}.`
        );
      }
      resetForm();
      await load();
    } catch (err) {
      // API helper error SweetAlert se dikha chuka hai
    }
  };

  const remove = async (id) => {
    const ok = await confirmDelete("Ye purchase hamesha ke liye delete ho jayegi.");
    if (!ok) return;
    try {
      if (id === editingId) resetForm();
      await apiDelete("/api/purchases", id);
      await showSuccess("Deleted", "Purchase delete ho gayi.");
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
        <h1 className="text-2xl font-bold mb-1">Purchase 🛒</h1>
        <p className="text-sm font-medium text-slate-800 mb-4">
          Supplier se maal khareedo — total apne aap calculate hoga.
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
            value={selectedSupplier}
            onChange={(e) => setSupplier(e.target.value)}
            placeholder="Supplier Name"
            list="supplier-names"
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
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            placeholder="Rate per item (Rs.)"
            type="number"
            min="0"
            required
            className={inputClass}
          />
          <input
            value={paid}
            onChange={(e) => setPaid(e.target.value)}
            placeholder="Paid Amount (Rs.)"
            title="Supplier ko kitni raqam di gayi — khaali chorha to Pending rahega, baqi Total mein se khud nikal aayegi"
            type="number"
            min="0"
            className={inputClass}
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className={`flex-1 font-bold px-4 rounded-lg text-sm text-white ${
                editingId !== null
                  ? "bg-amber-600 hover:bg-amber-700"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {editingId !== null ? "Update Purchase" : "Add Purchase"}{" "}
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
        <datalist id="supplier-names">
          {suppliers.map((s, i) => (
            <option key={i} value={s.company} />
          ))}
        </datalist>

        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search — Product ka naam likho, purani entry mil jayegi..."
            type="search"
            className={inputClass}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="shrink-0 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold px-4 py-2.5 rounded-lg text-sm"
            >
              Clear ✕
            </button>
          )}
        </div>
        {query && (
          <p className="mb-3 text-sm font-semibold text-slate-600">
            &ldquo;{search.trim()}&rdquo; se {filtered.length} entries mili
            hain (Total: {formatRs(filteredTotal)})
          </p>
        )}

        <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-sm">
          <table className="w-full text-left text-sm text-black">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-black">
                <th className="p-3">Date</th>
                <th className="p-3">Supplier</th>
                <th className="p-3">Product</th>
                <th className="p-3">Qty</th>
                <th className="p-3 whitespace-nowrap">Rate</th>
                <th className="p-3 whitespace-nowrap">Total</th>
                <th className="p-3 whitespace-nowrap">Paid</th>
                <th className="p-3 whitespace-nowrap">Baqi</th>
                <th className="p-3 whitespace-nowrap">Status</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="10" className="p-6 text-center font-semibold text-black">
                    Loading... Database se data aa raha hai.
                  </td>
                </tr>
              ) : filtered.length > 0 ? (
                filtered.map((p) => {
                  const { paidAmt, baqi, status } = paymentOf(p);
                  return (
                    <tr
                      key={p.id}
                      className={`border-b border-slate-100 text-black ${
                        editingId === p.id ? "bg-amber-50" : ""
                      }`}
                    >
                      <td className="p-3">{p.date}</td>
                      <td className="p-3">{p.supplier}</td>
                      <td className="p-3">{p.product}</td>
                      <td className="p-3">{p.qty}</td>
                      <td className="p-3 whitespace-nowrap">{formatRs(p.rate)}</td>
                      <td className="p-3 font-semibold whitespace-nowrap">{formatRs(p.total)}</td>
                      <td className="p-3 whitespace-nowrap">{formatRs(paidAmt)}</td>
                      <td className="p-3 font-semibold whitespace-nowrap">{formatRs(baqi)}</td>
                      <td className="p-3">
                        <span
                          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-bold shadow-sm ${
                            status === "Paid"
                              ? "bg-emerald-100 text-emerald-700 border-emerald-300"
                              : status === "Partial"
                                ? "bg-amber-100 text-amber-700 border-amber-300"
                                : "bg-yellow-100 text-red-600 border-yellow-300"
                          }`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {status}
                        </span>
                      </td>
                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => startEdit(p)}
                          className="mr-3 text-blue-600 font-semibold text-xs hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(p.id)}
                          className="text-red-600 font-semibold text-xs hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="10" className="p-6 text-center font-semibold text-black">
                    {list.length === 0
                      ? "Abhi koi purchase nahi hai. Upar form se pehli purchase add karo."
                      : `"${search.trim()}" naam ki koi purchase nahi mili. Doosra naam try karo.`}
                  </td>
                </tr>
              )}
            </tbody>
            {filtered.length > 0 && (
              <tfoot>
                <tr className="bg-slate-50 font-bold text-black">
                  <td colSpan="5" className="p-3 text-right">
                    {query ? "Search Total" : "Grand Total"}
                  </td>
                  <td className="p-3 whitespace-nowrap">{formatRs(filteredTotal)}</td>
                  <td className="p-3 whitespace-nowrap">{formatRs(filteredPaidTotal)}</td>
                  <td className="p-3 whitespace-nowrap">{formatRs(filteredBaqiTotal)}</td>
                  <td colSpan="2" className="p-3"></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </main>
    </div>
  );
}
