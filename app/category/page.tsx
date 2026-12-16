"use client";
import { useState } from "react";
import Sidebar from "../components/Sidebar";
import useStoredList from "../lib/useStoredList";

export default function Category() {
  const [list, setList] = useStoredList("karobar_categories", ["Mobiles", "Chargers"]);
  const [name, setName] = useState("");

  const add = (e) => {
    e.preventDefault();
    if (!name) return;
    setList([...list, name]);
    setName("");
  };

  const remove = (indexToRemove) => {
    setList(list.filter((_, i) => i !== indexToRemove));
  };

  return (
    <div className="flex flex-col md:flex-row bg-slate-100 min-h-screen">
      <Sidebar />
      <main className="p-6 flex-1">
        <h1 className="text-2xl font-bold mb-4 text-black">Categories</h1>
        <form onSubmit={add} className="flex flex-wrap gap-2 mb-4">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Category Name" className="border border-slate-300 p-2.5 rounded-lg bg-white text-sm outline-none focus:border-blue-600" />
          <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 rounded-lg text-sm">Add</button>
        </form>
        <ul className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2 text-sm text-black">
          {list.map((item, i) => (
            <li key={i} className="border-b border-slate-100 pb-2 flex items-center justify-between text-black">
              <span className="font-semibold text-black">{item}</span>
              <button onClick={() => remove(i)} className="text-red-600 font-semibold text-xs hover:underline">
                Delete
              </button>
            </li>
          ))}
          {list.length === 0 && <li className="text-center font-semibold text-black py-4">Abhi koi category nahi hai.</li>}
        </ul>
      </main>
    </div>
  );
}
