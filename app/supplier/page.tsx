"use client";
import { useCallback, useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { apiCreate, apiDelete, apiList, apiUpdate } from "../lib/api";
import { confirmDelete, showError, showSuccess } from "../lib/swal";

export default function Supplier() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const load = useCallback(async () => {
    try {
      setList(await apiList("/api/suppliers"));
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
    setCompany("");
    setPhone("");
    setEditingId(null);
  };

  const startEdit = (s) => {
    setEditingId(s.id);
    setCompany(s.company || "");
    setPhone(s.phone || "");
    setMessage({
      type: "info",
      text: `Edit mode: "${s.company}" form mein aa gaya hai. Theek karke Update Supplier dabao.`,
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
    if (!company.trim() || !phone.trim()) {
      await showError("Validation", "Company Name aur Phone — dono lazmi bharein.");
      return;
    }
    try {
      if (editingId !== null) {
        await apiUpdate("/api/suppliers", {
          id: editingId,
          company: company.trim(),
          phone: phone.trim(),
        });
        await showSuccess("Updated", `Supplier update ho gaya: ${company.trim()}.`);
      } else {
        await apiCreate("/api/suppliers", {
          company: company.trim(),
          phone: phone.trim(),
        });
        await showSuccess("Added", `Supplier add ho gaya: ${company.trim()}.`);
      }
      resetForm();
      await load();
    } catch (err) {
      // API helper error SweetAlert se dikha chuka hai
    }
  };

  const remove = async (id) => {
    const ok = await confirmDelete("Ye supplier hamesha ke liye delete ho jayega.");
    if (!ok) return;
    try {
      if (id === editingId) resetForm();
      await apiDelete("/api/suppliers", id);
      await showSuccess("Deleted", "Supplier delete ho gaya.");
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
        <h1 className="text-2xl font-bold mb-4 text-black">Suppliers</h1>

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
          <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company Name" className={inputClass} />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className={inputClass} />
          <button
            type="submit"
            className={`text-white font-bold px-4 py-2.5 rounded-lg text-sm ${
              editingId !== null
                ? "bg-amber-600 hover:bg-amber-700"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {editingId !== null ? "Update Supplier" : "Add Supplier"}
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
                <th className="p-3">Company</th>
                <th className="p-3">Phone</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={3} className="p-6 text-center font-semibold text-black text-sm">
                    Loading... Database se data aa raha hai.
                  </td>
                </tr>
              )}
              {!loading &&
                list.map((s) => (
                  <tr
                    key={s.id}
                    className={`border-b border-slate-100 text-black ${
                      editingId === s.id ? "bg-amber-50" : ""
                    }`}
                  >
                    <td className="p-3">{s.company}</td>
                    <td className="p-3">{s.phone}</td>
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
                ))}
            </tbody>
          </table>
          {!loading && list.length === 0 && <p className="p-6 text-center font-semibold text-black text-sm">Abhi koi supplier nahi hai.</p>}
        </div>
      </main>
    </div>
  );
}
