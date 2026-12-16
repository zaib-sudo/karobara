"use client";

import React, { useState } from "react";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);

  // Form inputs state
  const [customerName, setCustomerName] = useState("");
  const [productName, setProductName] = useState("");
  const [amount, setAmount] = useState("");

  // Summary Stats Data
  const stats = [
    { id: 1, title: "Total Revenue", value: "Rs. 485,200", badge: "+14% this month", color: "text-emerald-600" },
    { id: 2, title: "Total Orders", value: "128", badge: "+8 today", color: "text-blue-600" },
    { id: 3, title: "Products in Stock", value: "54", badge: "6 low stock", color: "text-amber-600" },
    { id: 4, title: "Active Customers", value: "312", badge: "+22 new", color: "text-indigo-600" },
  ];

  // Orders List State
  const [orders, setOrders] = useState([
    { id: "#ORD-101", customer: "Ali Ahmed", product: "Samsung Galaxy A55", amount: "Rs. 134,999", status: "Delivered" },
    { id: "#ORD-102", customer: "Sara Khan", product: "iPhone 15 Pro Max", amount: "Rs. 485,000", status: "Pending" },
    { id: "#ORD-103", customer: "Usman Tariq", product: "Redmi Note 13 Pro", amount: "Rs. 74,999", status: "Processing" },
    { id: "#ORD-104", customer: "Bilal Raza", product: "25W Fast Charger", amount: "Rs. 3,200", status: "Delivered" },
  ]);

  // Add new order handler
  const handleAddOrder = (e) => {
    e.preventDefault();
    if (!customerName || !productName || !amount) return;

    const newOrder = {
      id: `#ORD-${101 + orders.length}`,
      customer: customerName,
      product: productName,
      amount: `Rs. ${amount}`,
      status: "Pending",
    };

    setOrders([newOrder, ...orders]);
    setCustomerName("");
    setProductName("");
    setAmount("");
    setShowForm(false);
  };

  // Search filter
  const filteredOrders = orders.filter(
    (order) =>
      order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusStyle = (status) => {
    switch (status) {
      case "Delivered":
        return "bg-emerald-100 text-emerald-700";
      case "Pending":
        return "bg-amber-100 text-amber-700";
      case "Processing":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-red-100 text-red-700";
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row font-sans text-slate-800">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-white flex flex-col justify-between p-5">
        <div>
          <h2 className="text-xl font-extrabold text-sky-400 tracking-tight mb-8">
            📊 Alsyed <span className="text-white">Admin</span>
          </h2>

          <nav className="space-y-2">
            {["Overview", "Orders", "Products", "Customers", "Settings"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold transition ${
                  activeTab === tab
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-8 pt-4 border-t border-slate-800 text-xs text-slate-400">
          Logged in as <strong className="text-white">Syed Shahzaib</strong>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {/* Top Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">{activeTab} Dashboard</h1>
            <p className="text-sm text-slate-500">Client-side interactive store management panel.</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-5 py-2.5 rounded-lg shadow-sm transition self-start sm:self-auto"
          >
            {showForm ? "✕ Close Form" : "+ New Order"}
          </button>
        </header>

        {/* Add New Order Form */}
        {showForm && (
          <form
            onSubmit={handleAddOrder}
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm mb-8 grid grid-cols-1 sm:grid-cols-4 gap-4"
          >
            <input
              type="text"
              placeholder="Customer Name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
              className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:border-blue-600"
            />
            <input
              type="text"
              placeholder="Product Name"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              required
              className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:border-blue-600"
            />
            <input
              type="text"
              placeholder="Amount (e.g. 45,000)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:border-blue-600"
            />
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-2 rounded-lg transition"
            >
              Save Order
            </button>
          </form>
        )}

        {/* Stats Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {stats.map((item) => (
            <div key={item.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-xs font-bold uppercase text-slate-400">{item.title}</p>
              <h3 className="text-2xl font-extrabold text-slate-900 mt-2">{item.value}</h3>
              <span className={`inline-block text-xs font-semibold mt-2 ${item.color}`}>
                {item.badge}
              </span>
            </div>
          ))}
        </section>

        {/* Recent Orders Table */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h2 className="text-lg font-bold text-slate-900">Recent Orders</h2>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search order, customer, or product..."
              className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm w-full sm:w-72 outline-none focus:border-blue-600"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3.5 px-5 font-bold">Order ID</th>
                  <th className="py-3.5 px-5 font-bold">Customer</th>
                  <th className="py-3.5 px-5 font-bold">Product</th>
                  <th className="py-3.5 px-5 font-bold">Amount</th>
                  <th className="py-3.5 px-5 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50 transition">
                      <td className="py-3.5 px-5 font-bold text-blue-600">{order.id}</td>
                      <td className="py-3.5 px-5 font-medium text-slate-900">{order.customer}</td>
                      <td className="py-3.5 px-5 text-slate-600">{order.product}</td>
                      <td className="py-3.5 px-5 font-semibold text-slate-800">{order.amount}</td>
                      <td className="py-3.5 px-5">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getStatusStyle(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="py-6 text-center text-slate-400">
                      No matching orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
