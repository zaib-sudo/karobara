import Link from "next/link";

const cards = [
  {
    icon: "🛒",
    title: "Purchase",
    desc: "Supplier se maal khareedo — quantity, rate aur total apne aap calculate hoga.",
  },
  {
    icon: "💰",
    title: "Sale",
    desc: "Customer ko maal becho — sale ki entries, payment status aur total revenue rakho.",
  },
  {
    icon: "👥",
    title: "Customers & Suppliers",
    desc: "Apne tamam customers aur suppliers ki list banao aur manage karo.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800">
      <header className="bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between">
          <span className="text-xl font-extrabold tracking-tight">
            <span className="text-sky-400">Karobar</span>App
          </span>
          <Link
            href="/login"
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-5 py-2.5 rounded-lg transition"
          >
            Login
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-14">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900">
            Apne Karobar ka sarra hisaab, <span className="text-blue-600">aik jagah</span>
          </h1>
          <p className="text-slate-800 font-medium mt-4 max-w-2xl mx-auto">
            Purchase, Sale, Customers aur Suppliers — sab kuch manage karo aik hi dashboard se.
            Shuru karne ke liye neeche Login button dabao.
          </p>
          <Link
            href="/login"
            className="inline-block mt-7 bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3.5 rounded-lg shadow-sm transition"
          >
            Login Karo →
          </Link>
          <p className="text-sm font-semibold text-slate-700 mt-4">
            Default:{" "}
            <span className="font-bold text-slate-900">
              admin@karobar.com / 123456
            </span>{" "}
            (pehle se filled hoga)
          </p>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {cards.map((card) => (
            <div
              key={card.title}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6"
            >
              <div className="text-4xl mb-4">{card.icon}</div>
              <h2 className="text-lg font-extrabold text-slate-900">{card.title}</h2>
              <p className="text-sm font-medium text-slate-800 mt-2">{card.desc}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-xs font-semibold text-slate-600">
        KarobarApp — Purchase • Sale • Customers • Suppliers
      </footer>
    </div>
  );
}
