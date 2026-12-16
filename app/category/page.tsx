"use client";
import { useCallback, useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { apiCreate, apiDelete, apiList, apiUpdate } from "../lib/api";
import { confirmDelete, showError, showSuccess } from "../lib/swal";

export default function Category() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [message, setMessage] = useState(null);
  // Edit mode: jis category ki id yahan hogi, form usi ko update karega
  const [editingId, setEditingId] = useState(null);

  const load = useCallback(async () => {
    try {
      setList(await apiList("/api/categories"));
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
    setEditingId(null);
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setName(item.name || "");
    setMessage({
      type: "info",
      text: `Edit mode: "${item.name}" form mein aa gayi hai. Theek karke Update Category dabao.`,
    });
  };

  const cancelEdit = () => {
    resetForm();
    setMessage(null);
  };

  const add = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      await showError("Validation", "Category Name lazmi bharo.");
      return;
    }
    try {
      if (editingId !== null) {
        await apiUpdate("/api/categories", { id: editingId, name: name.trim() });
        await showSuccess("Updated", `Category update ho gayi: ${name.trim()}.`);
      } else {
        await apiCreate("/api/categories", { name: name.trim() });
        await showSuccess("Added", `Category add ho gayi: ${name.trim()}.`);
      }
      resetForm();
      await load();
    } catch (err) {
      // API helper error SweetAlert se dikha chuka hai
    }
  };

  const remove = async (id) => {
    const ok = await confirmDelete("Ye category hamesha ke liye delete ho jayegi.");
    if (!ok) return;
    try {
      if (id === editingId) resetForm();
      await apiDelete("/api/categories", id);
      await showSuccess("Deleted", "Category delete ho gayi.");
      await load();
    } catch (err) {
      // API helper error SweetAlert se dikha chuka hai
    }
  };

  return (
    <div className="flex flex-col md:flex-row bg-slate-100 min-h-screen">
      <Sidebar />
      <main className="p-6 flex-1 min-w-0">
        <h1 className="text-2xl font-bold mb-4 text-black">Categories</h1>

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
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Category Name" className="border border-slate-300 p-2.5 rounded-lg bg-white text-sm outline-none focus:border-blue-600" />
          <button
            type="submit"
            className={`text-white font-bold px-4 py-2.5 rounded-lg text-sm ${
              editingId !== null
                ? "bg-amber-600 hover:bg-amber-700"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {editingId !== null ? "Update Category" : "Add Category"}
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
        <ul className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2 text-sm text-black">
          {loading && (
            <li className="text-center font-semibold text-black py-4">
              Loading... Database se data aa raha hai.
            </li>
          )}
          {!loading &&
            list.map((item) => (
              <li
                key={item.id}
                className={`border-b border-slate-100 pb-2 flex items-center justify-between text-black ${
                  editingId === item.id ? "bg-amber-50" : ""
                }`}
              >
                <span className="font-semibold text-black">{item.name}</span>
                <span>
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="mr-3 text-blue-600 font-semibold text-xs hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    className="text-red-600 font-semibold text-xs hover:underline"
                  >
                    Delete
                  </button>
                </span>
              </li>
            ))}
          {!loading && list.length === 0 && (
            <li className="text-center font-semibold text-black py-4">Abhi koi category nahi hai.</li>
          )}
        </ul>
      </main>
    </div>
  );
}
