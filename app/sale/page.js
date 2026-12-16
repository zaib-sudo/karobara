"use client";

import { useState } from "react";
import Sidebar from "../components/Sidebar";
import useStoredList, { formatRs, todayDate } from "../lib/useStoredList";

export default function SalePage() {
  const [list, setList] = useStoredList("karobar_sales", []);
  const [customers] = useStoredList("karobar_customers", [
    { name: "Ali Ahmed", phone: "0300-1234567" },
  ]);

  const [customer, setCustomer] = useState("");
  const [product, setProduct] = useState("");
  const [qty, setQty] = useState("");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState("Paid");
  const [message, setMessage] = useState(null);

  // Agar user ne koi customer nahi likha to pehla customer use hoga.
  // Customer type bhi kiya ja sakta hai (datalist se purane naam suggest honge).
  const selectedCustomer = customer || customers[0]?.name || "";

  const total = (Number(qty) || 0) * (Number(price) || 0);
  const grandTotal = list.reduce((sum, s) => sum + (Number(s.total) || 0), 0);

  const add = (e) => {
    e.preventDefault();
    if (!selectedCustomer.trim() || !product.trim() || !qty || !price) {
      setMessage({
        type: "error",
        text: "Customer, Product Name, Quantity aur Price — sab lazmi bharein.",
      });
      return;
    }
    setList([
      {
        id: Date.now(),
        date: todayDate(),
        customer: selectedCustomer.trim(),
        product: product.trim(),
        qty: Number(qty),
        price: Number(price),
        total,
        status,
      },
      ...list,
    ]);
    setMessage({
      type: "success",
      text: `Sale add ho gayi: ${product.trim()} (${qty} × ${formatRs(price)} = ${formatRs(total)}). Neeche table mein show ho rahi hai.`,
    });
    setCustomer("");
    setProduct("");
    setQty("");
    setPrice("");
    setStatus("Paid");
  };

  const remove = (id) => setList(list.filter((s) => s.id !== id));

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
          <button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 rounded-lg text-sm">
            Add Sale {total > 0 && `• ${formatRs(total)}`}
          </button>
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
              {list.length > 0 ? (
                list.map((s) => (
                  <tr key={s.id} className="border-b border-slate-100 text-black">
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
                    <td className="p-3">
                      <button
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
