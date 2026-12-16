"use client";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Sidebar from "../components/Sidebar";
import { apiList } from "../lib/api";
import { formatRs } from "../lib/useStoredList";

function subscribe(callback) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getUserNameSnapshot() {
  try {
    const user = JSON.parse(localStorage.getItem("karobar_user") || "{}");
    return user.name || "Admin";
  } catch {
    return "Admin";
  }
}

function getServerUserNameSnapshot() {
  return "Admin";
}

export default function Dashboard() {
  const userName = useSyncExternalStore(
    subscribe,
    getUserNameSnapshot,
    getServerUserNameSnapshot
  );

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const load = useCallback(async () => {
    try {
      setStats(await apiList("/api/dashboard"));
      setLoadError(null);
    } catch (err) {
      setLoadError(`Database se data nahi mila: ${err.message}`);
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

  const totalPurchase = stats?.totalPurchase || 0;
  const totalSale = stats?.totalSale || 0;
  // Munafa = Total Sale - Total Purchase
  const totalMunafa = stats?.totalMunafa ?? totalSale - totalPurchase;
  // Udhar = Pending sales ka total (customer ko kitna dena hai)
  const totalUdhar = stats?.totalUdhar || 0;
  const customersCount = stats?.totalCustomers || 0;
  const suppliersCount = stats?.totalSuppliers || 0;
  const products = stats?.products || [];

  // Sab cards ka container design aik jaisa hai — sirf top bar aur
  // icon ka background color har card ki pehchan ke liye alag hai.
  const sections = [
    {
      href: "/purchase",
      icon: "🛒",
      title: "Purchase",
      label: "Total Purchase",
      value: formatRs(totalPurchase),
      bar: "bg-blue-500",
      iconBg: "bg-blue-100",
    },
    {
      href: "/sale",
      icon: "💰",
      title: "Sale",
      label: "Total Sale",
      value: formatRs(totalSale),
      bar: "bg-emerald-500",
      iconBg: "bg-emerald-100",
    },
    {
      href: "/sale",
      icon: "📈",
      title: "Munafa (Sale - Purchase)",
      label: "Total Munafa",
      value: formatRs(totalMunafa),
      bar: "bg-teal-500",
      iconBg: "bg-teal-100",
      valueClass: totalMunafa < 0 ? "text-red-600" : "text-emerald-600",
    },
    {
      href: "/sale",
      icon: "🧾",
      title: "Udhar (Pending Sale)",
      label: "Total Udhar",
      value: formatRs(totalUdhar),
      bar: "bg-amber-500",
      iconBg: "bg-amber-100",
      valueClass: totalUdhar > 0 ? "text-amber-600" : "text-slate-900",
    },
    {
      href: "/customer",
      icon: "👥",
      title: "Customers",
      label: "Total Customers",
      value: customersCount,
      bar: "bg-violet-500",
      iconBg: "bg-violet-100",
    },
    {
      href: "/supplier",
      icon: "🏭",
      title: "Suppliers",
      label: "Total Suppliers",
      value: suppliersCount,
      bar: "bg-indigo-500",
      iconBg: "bg-indigo-100",
    },
  ];

  const recentPurchases = stats?.recentPurchases || [];
  const recentSales = stats?.recentSales || [];

  return (
    <div className="flex flex-col md:flex-row bg-slate-100 min-h-screen">
      <Sidebar />
      <main className="p-6 flex-1">
        <h1 className="text-2xl font-bold mb-1">Dashboard</h1>
        <p className="text-sm font-medium text-slate-800 mb-6">
          Welcome, {userName}! Purchase, Sale, Customers aur Suppliers yahan se manage karo.
          <br />
          <span className="font-medium text-slate-700">Munafa = Total Sale − Total Purchase • Udhar = Pending sale ka total</span>
        </p>

        {loading && (
          <p className="mb-6 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 px-4 py-2.5 text-sm font-semibold">
            Loading... Database se data aa raha hai.
          </p>
        )}
        {loadError && (
          <p className="mb-6 rounded-lg border border-red-200 bg-red-50 text-red-600 px-4 py-2.5 text-sm font-semibold">
            {loadError}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {sections.map((s) => (
            <Link
              key={s.label}
              href={s.href}
              className="block h-full overflow-hidden rounded-2xl border-2 border-slate-300 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-lg"
            >
              <span className={`block h-1.5 w-full ${s.bar}`} />
              <div className="p-5">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${s.iconBg}`}
                >
                  {s.icon}
                </div>
                <p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-700">
                  {s.label}
                </p>
                <h3
                  className={`mt-1 text-2xl font-extrabold ${s.valueClass || "text-slate-900"}`}
                >
                  {s.value}
                </h3>
                <p className="mt-3 border-t border-slate-100 pt-3 text-sm font-semibold text-blue-600">
                  {s.title} kholo →
                </p>
              </div>
            </Link>
          ))}
        </div>

        <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-4">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Products</h2>
            <Link href="/products" className="text-sm font-semibold text-blue-600">
              Sab dekho →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-black">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-black">
                  <th className="p-3">ID</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">SKU</th>
                  <th className="p-3">Category ID</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Current Quantity</th>
                </tr>
              </thead>
              <tbody>
                {products.length > 0 ? (
                  products.map((p, i) => (
                    <tr key={p.id || i} className="border-b border-slate-100">
                      <td className="p-3">{p.id}</td>
                      <td className="p-3">{p.name}</td>
                      <td className="p-3">{p.sku || "-"}</td>
                      <td className="p-3">{p.categoryId || "-"}</td>
                      <td className="p-3">{formatRs(p.price)}</td>
                      <td className="p-3 font-semibold">{p.currentQuantity ?? 0}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="p-4 text-center font-semibold text-black">
                      Abhi koi product nahi hai.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-bold text-slate-900">Recent Purchases</h2>
              <Link href="/purchase" className="text-sm font-semibold text-blue-600">
                Sab dekho →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-black">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-black">
                    <th className="p-3">Supplier</th>
                    <th className="p-3">Product</th>
                    <th className="p-3">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPurchases.length > 0 ? (
                    recentPurchases.map((p, i) => (
                      <tr key={p.id || i} className="border-b border-slate-100">
                        <td className="p-3">{p.supplier}</td>
                        <td className="p-3">{p.product}</td>
                        <td className="p-3 font-semibold">{formatRs(p.total)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="p-4 text-center font-semibold text-black">
                        Abhi koi purchase nahi hai.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-bold text-slate-900">Recent Sales</h2>
              <Link href="/sale" className="text-sm font-semibold text-blue-600">
                Sab dekho →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-black">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-black">
                    <th className="p-3">Customer</th>
                    <th className="p-3">Product</th>
                    <th className="p-3">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {recentSales.length > 0 ? (
                    recentSales.map((s, i) => (
                      <tr key={s.id || i} className="border-b border-slate-100">
                        <td className="p-3">{s.customer}</td>
                        <td className="p-3">{s.product}</td>
                        <td className="p-3 font-semibold">{formatRs(s.total)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="p-4 text-center font-semibold text-black">
                        Abhi koi sale nahi hai.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
