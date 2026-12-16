"use client";
import { useState } from "react";
import Sidebar from "../components/Sidebar";
import useStoredList, { formatRs } from "../lib/useStoredList";

export default function Product() {
  const [list, setList] = useStoredList("karobar_products", [
    { name: "iPhone 15", price: "450000" },
  ]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");

  const add = (e) => {
    e.preventDefault();
    if (!name || !price) return;
    setList([{ id: Date.now(), name, price }, ...list]);
    setName("");
    setPrice("");
  };

  const remove = (indexToRemove) => {
    setList(list.filter((_, i) => i !== indexToRemove));
  };

  return (
    <div className="flex flex-col md:flex-row bg-slate-100 min-h-screen">
      <Sidebar />
      <main className="p-6 flex-1">
        <h1 className="text-2xl font-bold mb-4">Products</h1>
        <form onSubmit={add} className="flex flex-wrap gap-2 mb-4">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Product Name" className="border border-slate-300 p-2.5 rounded-lg bg-white text-sm outline-none focus:border-blue-600" />
          <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price" type="number" min="0" className="border border-slate-300 p-2.5 rounded-lg bg-white text-sm outline-none focus:border-blue-600" />
          <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 rounded-lg text-sm">Add</button>
        </form>
        <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-sm">
          <table className="w-full text-left text-sm text-black">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-black">
                <th className="p-3">Product</th>
                <th className="p-3">Price</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {list.map((p, i) => (
                <tr key={p.id || i} className="border-b border-slate-100">
                  <td className="p-3">{p.name}</td>
                  <td className="p-3">{formatRs(p.price)}</td>
                  <td className="p-3">
                    <button onClick={() => remove(i)} className="text-red-600 font-semibold text-xs hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <p className="p-6 text-center font-semibold text-black text-sm">Abhi koi product nahi hai.</p>}
        </div>
      </main>
    </div>
  );
}
