"use client";
import { useState } from "react";
import Sidebar from "../components/Sidebar";
import useStoredList, { formatRs } from "../lib/useStoredList";

export default function Customer() {
  const [list, setList] = useStoredList("karobar_customers", [
    { name: "Ali Ahmed", phone: "0300-1234567" },
  ]);
  const [sales, setSales] = useStoredList("karobar_sales", []);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState(null);
  // Edit mode: jis customer ka index yahan hoga, form usi entry ko update karega
  const [editingIndex, setEditingIndex] = useState(null);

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
    setEditingIndex(null);
  };

  const startEdit = (c, index) => {
    setEditingIndex(index);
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

  const add = (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setMessage({
        type: "error",
        text: "Customer Name aur Phone — dono lazmi bharein.",
      });
      return;
    }
    if (editingIndex !== null) {
      const oldName = list[editingIndex]?.name || "";
      const newName = name.trim();
      const currentBaqi = baqiOf(oldName);
      setList(
        list.map((c, i) =>
          i === editingIndex ? { ...c, name: newName, phone: phone.trim() } : c
        )
      );
      // Naam badla hai to purani sales par bhi naya naam laga do,
      // taake Baqi Udhar ka hisaab sahi customer se juda rahe
      if (newName.toLowerCase() !== oldName.trim().toLowerCase()) {
        setSales(
          sales.map((s) =>
            (s.customer || "").trim().toLowerCase() ===
            oldName.trim().toLowerCase()
              ? { ...s, customer: newName }
              : s
          )
        );
      }
      setMessage({
        type: "success",
        text: `Customer update ho gaya: ${newName} — Baqi Udhar: ${formatRs(currentBaqi)}.`,
      });
    } else {
      setList([{ id: Date.now(), name: name.trim(), phone: phone.trim() }, ...list]);
      setMessage({
        type: "success",
        text: `Customer add ho gaya: ${name.trim()}.`,
      });
    }
    resetForm();
  };

  const remove = (indexToRemove) => {
    if (editingIndex !== null) {
      if (indexToRemove === editingIndex) {
        cancelEdit();
      } else if (indexToRemove < editingIndex) {
        setEditingIndex(editingIndex - 1);
      }
    }
    setList(list.filter((_, i) => i !== indexToRemove));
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
              editingIndex !== null
                ? "bg-amber-600 hover:bg-amber-700"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {editingIndex !== null ? "Update Customer" : "Add Customer"}
          </button>
          {editingIndex !== null && (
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
              {list.map((c, i) => {
                const baqi = baqiOf(c.name);
                return (
                  <tr
                    key={c.id || i}
                    className={`border-b border-slate-100 text-black ${
                      editingIndex === i ? "bg-amber-50" : ""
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
                        onClick={() => startEdit(c, i)}
                        className="mr-3 text-blue-600 font-semibold text-xs hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(i)}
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
          {list.length === 0 && (
            <p className="p-6 text-center font-semibold text-black text-sm">
              Abhi koi customer nahi hai.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
