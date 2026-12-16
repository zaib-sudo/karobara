"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { showError, showSuccess } from "../lib/swal";

// Default login credentials (demo ke liye)
const DEFAULT_EMAIL = "admin@karobar.com";
const DEFAULT_PASSWORD = "123456";

export default function LoginPage() {
  const router = useRouter();
  // Credentials pehle se filled hain, sirf Login button dabana hai
  const [email, setEmail] = useState(DEFAULT_EMAIL);
  const [password, setPassword] = useState(DEFAULT_PASSWORD);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Agar pehle se login hai to seedha dashboard bhej do
  useEffect(() => {
    if (localStorage.getItem("karobar_user")) {
      router.push("/dashboard");
    }
  }, [router]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (email.trim().toLowerCase() === DEFAULT_EMAIL && password === DEFAULT_PASSWORD) {
      localStorage.setItem(
        "karobar_user",
        JSON.stringify({ name: "Admin", email: DEFAULT_EMAIL })
      );
      await showSuccess("Login Successful", "Welcome back, Admin!");
      router.push("/dashboard");
    } else {
      const msg = "Galat email ya password hai. Neeche diye gaye default credentials use karo.";
      setError(msg);
      await showError("Login Failed", msg);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link href="/" className="block text-center text-sm font-semibold text-blue-600 mb-4">
          ← Wapis Home
        </Link>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-2xl font-extrabold text-slate-900 text-center">
            <span className="text-blue-600">Karobar</span>App Login
          </h1>
          <p className="text-sm font-medium text-slate-700 text-center mt-1 mb-6">
            Dashboard me janay ke liye login karo
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 bg-white"
                placeholder="admin@karobar.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-1">
                Password
              </label>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 bg-white"
                placeholder="123456"
              />
              <label className="flex items-center gap-2 mt-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                />
                Password dikhao
              </label>
            </div>

            {error && (
              <p className="bg-red-50 border border-red-200 text-red-600 text-sm font-semibold px-3.5 py-2.5 rounded-lg">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm py-3 rounded-lg transition"
            >
              Login
            </button>
          </form>

          <div className="mt-6 bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm">
            <p className="font-bold text-slate-700 mb-1">Default Credentials (demo)</p>
            <p className="text-slate-600">
              Email: <strong className="text-slate-900">admin@karobar.com</strong>
            </p>
            <p className="text-slate-600">
              Password: <strong className="text-slate-900">123456</strong>
            </p>
            <p className="text-xs font-semibold text-slate-600 mt-1">
              Ye credentials pehle se filled hain — bas Login button dabao.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
