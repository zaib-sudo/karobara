"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/purchase", label: "Purchase" },
  { href: "/sale", label: "Sale" },
  { href: "/customer", label: "Customers" },
  { href: "/supplier", label: "Suppliers" },
  { href: "/products", label: "Products" },
  { href: "/category", label: "Categories" },
];

function subscribe(callback) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getUserSnapshot() {
  try {
    return localStorage.getItem("karobar_user") ?? "none";
  } catch {
    return "none";
  }
}

function getServerUserSnapshot() {
  return "loading";
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const rawUser = useSyncExternalStore(
    subscribe,
    getUserSnapshot,
    getServerUserSnapshot
  );

  // Login nahi hai to dashboard pages par aane hi mat do, login par bhej do
  useEffect(() => {
    if (rawUser === "none") {
      router.push("/login");
    }
  }, [rawUser, router]);

  const logout = () => {
    localStorage.removeItem("karobar_user");
    router.push("/login");
  };

  if (rawUser === "loading" || rawUser === "none") {
    return (
      <aside className="w-full md:w-64 bg-slate-900 text-white p-5 shrink-0">
        <p className="text-sm text-slate-300">Loading...</p>
      </aside>
    );
  }

  let user = { name: "Admin" };
  try {
    user = JSON.parse(rawUser);
  } catch {
    user = { name: "Admin" };
  }

  return (
    <aside className="w-full md:w-64 bg-slate-900 text-white flex flex-col justify-between p-5 shrink-0">
      <div>
        <Link href="/dashboard" className="block text-xl font-extrabold tracking-tight mb-8">
          <span className="text-sky-400">Karobar</span>App
        </Link>

        <nav className="flex flex-row flex-wrap md:flex-col gap-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition ${
                pathname === link.href
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="mt-8 pt-4 border-t border-slate-800">
        <p className="text-xs text-slate-400">
          Logged in as <strong className="text-white">{user?.name || "Admin"}</strong>
        </p>
        <button
          onClick={logout}
          className="mt-3 w-full bg-red-600 hover:bg-red-700 text-white text-sm font-bold px-4 py-2.5 rounded-lg transition"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}
