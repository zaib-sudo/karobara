"use client";
import { useCallback, useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { apiCreate, apiDelete, apiList, apiUpdate } from "../lib/api";
import { formatRs } from "../lib/useStoredList";
import { confirmDelete, showError, showSuccess } from "../lib/swal";

export default function Product() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [currentQuantity, setCurrentQuantity] = useState("");
  const [message, setMessage] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const load = useCallback(async () => {
    try {
      setList(await apiList("/api/products"));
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
    setName("");
    setSku("");
    setCategoryId("");
    setPrice("");
    setCurrentQuantity("");
    setEditingId(null);
  };

  const startEdit = (p) => {
    setEditingId(p.id);
    setName(p.name || "");
    setSku(p.sku || "");
    setCategoryId(p.categoryId || "");
    setPrice(String(p.price ?? ""));
    setCurrentQuantity(String(p.currentQuantity ?? ""));
    setMessage({
      type: "info",
      text: `Edit mode: "${p.name}" form mein aa gaya hai. Theek karke Update Product dabao.`,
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
    if (!name.trim() || !sku.trim() || !categoryId.trim() || price === "" || currentQuantity === "") {
      await showError(
        "Validation",
        "Product Name, SKU, Category, Price aur Current Quantity — sab lazmi bharein."
      );
      return;
    }
    try {
      if (editingId !== null) {
        await apiUpdate("/api/products", {
          id: editingId,
          name: name.trim(),
          sku: sku.trim(),
          categoryId: categoryId.trim(),
          price: Number(price),
          currentQuantity: Number(currentQuantity),
        });
        await showSuccess("Updated", `Product update ho gaya: ${name.trim()}.`);
      } else {
        await apiCreate("/api/products", {
          name: name.trim(),
          sku: sku.trim(),
          categoryId: categoryId.trim(),
          price: Number(price),
          currentQuantity: Number(currentQuantity),
        });
        await showSuccess("Added", `Product add ho gaya: ${name.trim()}.`);
      }
      resetForm();
      await load();
    } catch (err) {
      // API helper error SweetAlert se dikha chuka hai
    }
  };

  const remove = async (id) => {
    const ok = await confirmDelete("Ye product hamesha ke liye delete ho jayega.");
    if (!ok) return;
    try {
      if (id === editingId) resetForm();
      await apiDelete("/api/products", id);
      await showSuccess("Deleted", "Product delete ho gaya.");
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
        <h1 className="text-2xl font-bold mb-4 text-black">Products</h1>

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
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Product Name" className={inputClass} />
          <input value={sku} onChange={(e) => setSku(e.target.value)} placeholder="SKU" className={inputClass} />
          <input value={categoryId} onChange={(e) => setCategoryId(e.target.value)} placeholder="Category ID" className={inputClass} />
          <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price" type="number" min="0" className={inputClass} />
          <input value={currentQuantity} onChange={(e) => setCurrentQuantity(e.target.value)} placeholder="Current Quantity" type="number" min="0" className={inputClass} />
          <button
            type="submit"
            className={`text-white font-bold px-4 py-2.5 rounded-lg text-sm ${
              editingId !== null
                ? "bg-amber-600 hover:bg-amber-700"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {editingId !== null ? "Update Product" : "Add Product"}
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
                <th className="p-3">ID</th>
                <th className="p-3">Product</th>
                <th className="p-3">SKU</th>
                <th className="p-3">Category ID</th>
                <th className="p-3">Price</th>
                <th className="p-3">Current Quantity</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={7} className="p-6 text-center font-semibold text-black text-sm">
                    Loading... Database se data aa raha hai.
                  </td>
                </tr>
              )}
              {!loading &&
                list.map((p) => (
                  <tr
                    key={p.id}
                    className={`border-b border-slate-100 text-black ${
                      editingId === p.id ? "bg-amber-50" : ""
                    }`}
                  >
                    <td className="p-3">{p.id}</td>
                    <td className="p-3">{p.name}</td>
                    <td className="p-3">{p.sku || "-"}</td>
                    <td className="p-3">{p.categoryId || "-"}</td>
                    <td className="p-3">{formatRs(p.price)}</td>
                    <td className="p-3">{p.currentQuantity ?? 0}</td>
                    <td className="p-3 whitespace-nowrap">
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
                ))}
            </tbody>
          </table>
          {!loading && list.length === 0 && <p className="p-6 text-center font-semibold text-black text-sm">Abhi koi product nahi hai.</p>}
        </div>
      </main>
    </div>
  );
}
