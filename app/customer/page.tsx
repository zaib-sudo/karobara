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

  // WhatsApp link: 0 se shuru hone wale number ko 92 mein badal kar wa.me par bhejo,
  // aur customer ka naam + baqi udhar wala message auto likha aaye
  const whatsappHref = (customer, baqi) => {
    let digits = (customer.phone || "").replace(/\D/g, "");
    if (digits.startsWith("0")) digits = `92${digits.slice(1)}`;
    else if (digits.startsWith("3") && digits.length === 10) digits = `92${digits}`;
    if (digits.length < 11) return null;
    const msg = `Assalam-o-Alaikum ${customer.name}, aap ka bakaya hisab Rs. ${baqi} hai.Meharbani kar k jald ada kr dein. karobarApp`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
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
                const waHref = whatsappHref(c, baqi);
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
                      {waHref && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="WhatsApp par message bhejo"
                          aria-label={`WhatsApp ${c.name}`}
                          className="inline-flex items-center justify-center align-middle mr-3 w-7 h-7 rounded-full bg-green-500 hover:bg-green-600 text-white"
                        >
                          <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                          </svg>
                        </a>
                      )}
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
