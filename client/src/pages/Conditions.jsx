import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Bone,
  Brain,
  Calendar,
  CheckCircle2,
  Hand,
  MessageCircle,
  Search,
  Sparkles,
} from "lucide-react";
import { conditionCategories } from "../data/conditionsData";

const categoryIcons = {
  neurological: Brain,
  "motor-balance": Activity,
  "hand-sensory": Hand,
  "attention-behavior": Sparkles,
  "speech-feeding": MessageCircle,
  orthopedic: Bone,
};

const accentStyles = {
  blue: {
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    icon: "bg-blue-50 text-blue-600",
    check: "text-blue-600",
  },
  emerald: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: "bg-emerald-50 text-emerald-600",
    check: "text-emerald-600",
  },
  violet: {
    badge: "bg-violet-50 text-violet-700 border-violet-200",
    icon: "bg-violet-50 text-violet-600",
    check: "text-violet-600",
  },
  amber: {
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    icon: "bg-amber-50 text-amber-600",
    check: "text-amber-600",
  },
  rose: {
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    icon: "bg-rose-50 text-rose-600",
    check: "text-rose-600",
  },
  cyan: {
    badge: "bg-cyan-50 text-cyan-700 border-cyan-200",
    icon: "bg-cyan-50 text-cyan-600",
    check: "text-cyan-600",
  },
};

export default function Conditions() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const filteredCategories = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return conditionCategories
      .filter(
        (cat) => selectedCategory === "all" || cat.id === selectedCategory
      )
      .map((cat) => {
        if (!normalized) return cat;
        const matchedItems = cat.items.filter((item) =>
          item.toLowerCase().includes(normalized)
        );
        return { ...cat, items: matchedItems };
      })
      .filter((cat) => cat.items.length > 0);
  }, [query, selectedCategory]);

  return (
    <section className="min-h-screen bg-slate-50 py-14 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="max-w-3xl mx-auto text-center mb-10">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.25em] text-blue-600 mb-3">
            Pediatric Care & Rehabilitation
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">
            Conditions We Treat
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            Evidence-based physiotherapy, occupational therapy, speech therapy,
            and early intervention programs tailored to your child’s needs.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs mb-10 space-y-4">
          <div className="relative max-w-xl mx-auto">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search conditions (e.g. Cerebral Palsy, Autism, Speech Delay)..."
              aria-label="Search conditions we treat"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                selectedCategory === "all"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              All Categories
            </button>
            {conditionCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                  selectedCategory === cat.id
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {cat.shortTitle}
              </button>
            ))}
          </div>
        </div>

        {/* Category Cards */}
        {filteredCategories.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <p className="text-slate-700 font-semibold">
              No matching conditions found for &ldquo;{query}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCategory("all");
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-blue-50 text-blue-700 text-sm font-semibold hover:bg-blue-100 transition"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {filteredCategories.map((cat) => {
              const Icon = categoryIcons[cat.id] || Activity;
              const style = accentStyles[cat.accent] || accentStyles.blue;

              return (
                <article
                  key={cat.id}
                  id={cat.id}
                  className="scroll-mt-24 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 mb-6 border-b border-slate-100">
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${style.icon}`}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                          {cat.title}
                        </h2>
                        <p className="text-sm text-slate-500 mt-1">
                          {cat.summary}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${style.badge}`}
                    >
                      {cat.items.length}{" "}
                      {cat.items.length === 1 ? "Condition" : "Conditions"}
                    </span>
                  </div>

                  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {cat.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50/80 border border-slate-100 text-sm font-medium text-slate-800"
                      >
                        <CheckCircle2
                          className={`w-4 h-4 mt-0.5 shrink-0 ${style.check}`}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        )}

        {/* Bottom CTA */}
        <div className="mt-12 bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-8 sm:p-10 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-md">
          <div>
            <h2 className="text-2xl font-bold">
              Not sure where to start for your child?
            </h2>
            <p className="text-blue-100 mt-2 max-w-2xl text-sm sm:text-base">
              Book a comprehensive developmental assessment with our specialists
              at Sector 46, Noida to get a personalized therapy plan.
            </p>
          </div>
          <Link
            to="/appointment"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-blue-700 font-semibold text-sm hover:bg-blue-50 transition shrink-0 shadow-xs"
          >
            <Calendar className="w-4 h-4" />
            <span>Book Assessment</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
