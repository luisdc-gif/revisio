"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ClipboardPaste,
  Sparkles,
  BookOpen,
  Users,
  ShieldCheck,
  BarChart2,
  Check,
  ArrowRight,
  Menu,
  X,
  Star,
  Zap,
  Trophy,
  Brain,
} from "lucide-react";

/* ── NAVBAR ─────────────────────────────────── */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-white/95 backdrop-blur-xl shadow-sm border-b border-slate-100"
          : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="text-[1.3rem] font-bold tracking-tight text-blue-600 select-none"
        >
          Revisio
        </Link>

        {/* Desktop */}
        <div className="hidden sm:flex items-center gap-2">
          <Link
            href="/auth/register"
            className="rounded-full px-5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
          >
            Connexion
          </Link>
          <Link
            href="/auth/register"
            className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 active:scale-95 transition-all shadow-lg shadow-blue-500/30"
          >
            Essai gratuit →
          </Link>
        </div>

        {/* Mobile burger */}
        <button
          className="sm:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {menuOpen && (
        <div className="sm:hidden bg-white border-t border-slate-100 px-6 py-4 flex flex-col gap-3">
          <Link
            href="/auth/register"
            className="w-full text-center rounded-xl py-3 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Connexion
          </Link>
          <Link
            href="/auth/register"
            className="w-full text-center rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Essai gratuit
          </Link>
        </div>
      )}
    </header>
  );
}

/* ── MARQUEE ─────────────────────────────────── */
const marqueeItems = [
  "✦ Fiches en 30 secondes",
  "✦ Exercices adaptatifs",
  "✦ Suivi parents en temps réel",
  "✦ 100% basé sur ton cours",
  "✦ Toutes les matières",
  "✦ Collège & Lycée",
  "✦ Sans tricher",
  "✦ RGPD conforme",
];

function Marquee() {
  const doubled = [...marqueeItems, ...marqueeItems];
  return (
    <div className="overflow-hidden bg-blue-600 py-3">
      <div
        className="flex w-max"
        style={{ animation: "marquee 28s linear infinite" }}
      >
        {doubled.map((item, i) => (
          <span
            key={i}
            className="px-8 text-sm font-medium text-blue-100 whitespace-nowrap"
          >
            {item}
          </span>
        ))}
      </div>
      <style>{`@keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
    </div>
  );
}

/* ── HERO ───────────────────────────────────── */
function Hero() {
  return (
    <section className="relative overflow-hidden bg-white">
      {/* Glow blobs */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[500px] -z-10"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(59,130,246,0.10) 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-20 -right-20 w-72 h-72 rounded-full -z-10"
        style={{
          background: "rgba(139,92,246,0.06)",
          filter: "blur(60px)",
        }}
      />

      <div className="mx-auto max-w-4xl px-6 pt-20 pb-12 text-center sm:pt-28">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-50 to-violet-50 border border-blue-100 px-4 py-1.5 text-xs font-semibold text-blue-700 mb-8 shadow-sm">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-500" />
          </span>
          Bêta disponible maintenant — 100% gratuit
        </div>

        {/* Headline */}
        <h1 className="text-4xl font-bold leading-[1.08] tracking-[-1.5px] text-slate-900 sm:text-5xl md:text-[3.8rem]">
          Tes cours deviennent{" "}
          <span className="relative">
            <span className="relative z-10 text-blue-600">
              des fiches parfaites
            </span>
            <svg
              className="absolute -bottom-2 left-0 w-full"
              viewBox="0 0 300 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M2 9 Q75 2 150 8 Q225 14 298 6"
                stroke="#3b82f6"
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.4"
              />
            </svg>
          </span>
          <br />
          en 30 secondes.
        </h1>

        <p className="mx-auto mt-7 max-w-xl text-lg leading-relaxed text-slate-500">
          L&apos;IA qui t&apos;aide à comprendre et mémoriser — sans tricher,
          sans inventer. Conçu pour les élèves français du{" "}
          <strong className="text-slate-700 font-semibold">collège</strong> au{" "}
          <strong className="text-slate-700 font-semibold">lycée</strong>.
        </p>

        {/* Social proof inline */}
        <div className="mt-6 flex items-center justify-center gap-3">
          <div className="flex -space-x-2">
            {["bg-blue-400", "bg-violet-400", "bg-emerald-400", "bg-amber-400"].map(
              (c, i) => (
                <div
                  key={i}
                  className={`w-8 h-8 rounded-full border-2 border-white ${c} flex items-center justify-center text-white text-[10px] font-bold`}
                >
                  {["L", "M", "S", "T"][i]}
                </div>
              )
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={13}
                  className="text-amber-400 fill-amber-400"
                />
              ))}
            </div>
            <span className="text-sm text-slate-500">
              <strong className="text-slate-800">4,8/5</strong> · 10 000+ élèves
            </span>
          </div>
        </div>

        {/* CTAs */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/auth/register"
            className="group flex items-center gap-2 rounded-full bg-blue-600 px-9 py-4 text-[15px] font-semibold text-white shadow-xl shadow-blue-500/30 hover:bg-blue-700 hover:-translate-y-1 active:translate-y-0 transition-all duration-200"
          >
            Commencer gratuitement
            <ArrowRight
              size={16}
              className="group-hover:translate-x-1 transition-transform"
            />
          </Link>
          <Link
            href="/auth/register"
            className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-8 py-4 text-[15px] font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 hover:-translate-y-0.5 transition-all duration-200 shadow-sm"
          >
            Voir la démo
          </Link>
        </div>

        <p className="mt-4 text-xs text-slate-400">
          Sans carte bancaire · RGPD conforme · Données élèves sécurisées
        </p>
      </div>

      <ProductPreview />
    </section>
  );
}

/* ── PRODUCT PREVIEW ────────────────────────── */
function ProductPreview() {
  return (
    <div className="mx-auto max-w-2xl px-6 pb-16">
      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-200/70 overflow-hidden">
        {/* Window chrome */}
        <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/80 px-4 py-3">
          <span className="h-3 w-3 rounded-full bg-red-400" />
          <span className="h-3 w-3 rounded-full bg-yellow-400" />
          <span className="h-3 w-3 rounded-full bg-green-400" />
          <span className="ml-3 text-xs text-slate-400">
            Revisio — Nouvelle fiche
          </span>
          <span className="ml-auto flex items-center gap-1.5 text-[10px] text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            IA active
          </span>
        </div>

        <div className="p-6">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Ton cours
          </label>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500 leading-relaxed mb-4">
            La photosynthèse est le processus par lequel les plantes utilisent
            la lumière du soleil, l&apos;eau et le CO₂ pour produire du glucose
            et de l&apos;oxygène. Elle se déroule dans les chloroplastes...
          </div>

          <Link
            href="/auth/register"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors shadow-md shadow-blue-200"
          >
            <Sparkles size={14} />
            Générer ma fiche
          </Link>

          {/* Result */}
          <div className="mt-5 pt-5 border-t border-slate-100">
            <div className="flex items-center gap-2 mb-4">
              <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                ✓ Fiche générée
              </span>
              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                SVT · 4ème
              </span>
              <span className="ml-auto text-xs text-slate-400">28 sec</span>
            </div>
            <div className="space-y-2.5">
              {[100, 72, 88, 55, 80].map((w, i) => (
                <div
                  key={i}
                  className="h-2.5 rounded-full"
                  style={{
                    width: `${w}%`,
                    background:
                      i === 0
                        ? "#dbeafe"
                        : i === 1
                        ? "#e0e7ff"
                        : "#f1f5f9",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── STATS ─────────────────────────────────── */
function Stats() {
  const stats = [
    { value: "10 000+", label: "Élèves aidés", icon: "🎓" },
    { value: "4,8/5", label: "Note moyenne parents", icon: "⭐" },
    { value: "2 min", label: "Pour une fiche complète", icon: "⚡" },
    { value: "−60%", label: "vs cours particuliers", icon: "💰" },
  ];
  return (
    <section className="border-y border-slate-100 bg-gradient-to-b from-slate-50 to-white">
      <div className="mx-auto max-w-4xl px-6 py-10 grid grid-cols-2 sm:grid-cols-4 gap-0">
        {stats.map(({ value, label, icon }, i) => (
          <div
            key={label}
            className={`text-center py-6 px-4 ${
              i < 3 ? "border-r border-slate-100" : ""
            }`}
          >
            <div className="text-2xl mb-1">{icon}</div>
            <div className="text-2xl font-bold text-slate-900 tracking-tight">
              {value}
            </div>
            <div className="mt-1 text-xs text-slate-500">{label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── HOW IT WORKS ───────────────────────────── */
function HowItWorks() {
  const steps = [
    {
      number: "01",
      icon: ClipboardPaste,
      title: "Colle ton cours",
      description:
        "PDF, texte ou notes manuscrites. N'importe quel format — Revisio comprend tout en quelques secondes.",
      color: "bg-blue-50 text-blue-600",
      hover: "hover:border-blue-200 hover:shadow-blue-50",
    },
    {
      number: "02",
      icon: Brain,
      title: "L'IA synthétise",
      description:
        "Points-clés, définitions, résumé structuré. Généré depuis ton cours uniquement. Jamais inventé.",
      color: "bg-violet-50 text-violet-600",
      hover: "hover:border-violet-200 hover:shadow-violet-50",
    },
    {
      number: "03",
      icon: Trophy,
      title: "Révise et réussis",
      description:
        "Exercices ciblés, corrections détaillées, suivi de ta progression. Tu es prêt pour le contrôle.",
      color: "bg-emerald-50 text-emerald-600",
      hover: "hover:border-emerald-200 hover:shadow-emerald-50",
    },
  ];
  return (
    <section className="mx-auto max-w-5xl px-6 py-20 sm:py-28">
      <div className="mb-14 text-center">
        <p className="text-xs font-bold uppercase tracking-[.12em] text-blue-600 mb-3">
          Comment ça marche
        </p>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Trois étapes. Zéro stress.
        </h2>
        <p className="mx-auto mt-4 max-w-md text-slate-500">
          En moins de 2 minutes, ton cours devient une fiche complète et des
          exercices sur-mesure.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        {steps.map(({ number, icon: Icon, title, description, color, hover }) => (
          <div
            key={title}
            className={`group relative rounded-2xl border border-slate-200 bg-white p-7 transition-all duration-300 hover:shadow-xl ${hover} cursor-default`}
          >
            <div className="mb-5 flex items-center justify-between">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${color} group-hover:scale-110 transition-transform duration-300`}
              >
                <Icon size={22} strokeWidth={1.8} />
              </div>
              <span className="text-4xl font-black text-slate-100 group-hover:text-slate-200 transition-colors select-none">
                {number}
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">{title}</h3>
            <p className="text-sm leading-relaxed text-slate-500">
              {description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── FEATURES ───────────────────────────────── */
function Features() {
  const feats = [
    {
      icon: Sparkles,
      title: "Fiches 100% personnalisées",
      description:
        "Générées exclusivement depuis ton cours. Pas de contenu générique — chaque fiche correspond exactement à ce que ton prof a enseigné.",
      accent: "bg-violet-50 text-violet-600",
      tag: "Le plus utilisé",
    },
    {
      icon: BarChart2,
      title: "Exercices adaptatifs",
      description:
        "Facile, moyen, difficile. Revisio analyse tes erreurs et ajuste automatiquement le niveau pour une progression optimale.",
      accent: "bg-emerald-50 text-emerald-600",
      tag: null,
    },
    {
      icon: Users,
      title: "Dashboard parents",
      description:
        "Les parents suivent révisions, scores et progression en temps réel — sans déranger l'élève, sans voir son contenu privé.",
      accent: "bg-orange-50 text-orange-600",
      tag: "Exclusif",
    },
    {
      icon: ShieldCheck,
      title: "Fiable et sécurisé",
      description:
        "L'IA ne répond qu'à partir du cours fourni. Zéro invention, zéro hors-sujet. Données des mineurs protégées (RGPD).",
      accent: "bg-blue-50 text-blue-600",
      tag: null,
    },
  ];
  return (
    <section className="border-t border-slate-100 bg-slate-50">
      <div className="mx-auto max-w-5xl px-6 py-20 sm:py-28">
        <div className="mb-14 text-center">
          <p className="text-xs font-bold uppercase tracking-[.12em] text-blue-600 mb-3">
            Fonctionnalités
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Tout ce dont tu as besoin pour réussir.
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {feats.map(({ icon: Icon, title, description, accent, tag }) => (
            <div
              key={title}
              className="group relative rounded-2xl border border-slate-200 bg-white p-7 hover:border-slate-300 hover:shadow-lg transition-all duration-200 cursor-default"
            >
              {tag && (
                <span className="absolute top-5 right-5 text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                  {tag}
                </span>
              )}
              <div
                className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl ${accent} group-hover:scale-110 transition-transform duration-200`}
              >
                <Icon size={21} strokeWidth={1.8} />
              </div>
              <h3 className="text-[15px] font-bold text-slate-900 mb-2">
                {title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-500">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── TESTIMONIALS ───────────────────────────── */
function Testimonials() {
  const testimonials = [
    {
      text: "Ma fille a eu 16/20 à son contrôle de SVT. Elle avait utilisé Revisio la veille pour créer ses fiches. Je n'aurais pas cru que ça marcherait aussi vite.",
      name: "Sophie L.",
      role: "Maman d'une élève de 4ème",
      initials: "SL",
      color: "from-blue-400 to-blue-600",
    },
    {
      text: "J'avais du mal à faire des fiches moi-même. Avec Revisio, je colle mon cours et en 2 minutes j'ai tout ce qu'il faut pour réviser. C'est vraiment utile.",
      name: "Thomas M.",
      role: "Élève en Terminale",
      initials: "TM",
      color: "from-emerald-400 to-emerald-600",
    },
    {
      text: "On payait 40€/heure de cours particuliers. Revisio fait le même travail de révision pour 10€/mois. Mes deux enfants l'utilisent maintenant.",
      name: "Marc D.",
      role: "Papa de deux collégiens",
      initials: "MD",
      color: "from-amber-400 to-orange-500",
    },
    {
      text: "Les fiches sont basées sur MON cours, pas sur des trucs génériques. C'est exactement ce dont j'avais besoin pour préparer le bac.",
      name: "Léa K.",
      role: "Élève en Première",
      initials: "LK",
      color: "from-violet-400 to-violet-600",
    },
  ];

  return (
    <section className="mx-auto max-w-5xl px-6 py-20 sm:py-28 border-t border-slate-100">
      <div className="mb-14 text-center">
        <p className="text-xs font-bold uppercase tracking-[.12em] text-blue-600 mb-3">
          Témoignages
        </p>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Ce que disent les familles.
        </h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {testimonials.map(({ text, name, role, initials, color }) => (
          <div
            key={name}
            className="rounded-2xl border border-slate-200 bg-white p-6 hover:shadow-lg hover:border-slate-300 transition-all duration-200"
          >
            <div className="flex gap-0.5 mb-4">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={14}
                  className="text-amber-400 fill-amber-400"
                />
              ))}
            </div>
            <p className="text-[14px] leading-relaxed text-slate-600 mb-5">
              &ldquo;{text}&rdquo;
            </p>
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${color} text-xs font-bold text-white shadow-md`}
              >
                {initials}
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">{name}</div>
                <div className="text-xs text-slate-400">{role}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── PRICING ─────────────────────────────────── */
function Pricing() {
  const plans = [
    {
      name: "Gratuit",
      price: "0€",
      period: "/mois",
      description: "Pour découvrir Revisio",
      feats: [
        "3 fiches de révision par mois",
        "10 exercices par mois",
        "Toutes les matières",
        "Collège & lycée",
      ],
      cta: "Commencer gratuitement",
      featured: false,
    },
    {
      name: "Essentiel",
      price: "9,99€",
      period: "/mois",
      badge: "Le plus populaire",
      description: "Pour vraiment réussir ses révisions",
      feats: [
        "Fiches illimitées",
        "Exercices illimités",
        "Dashboard parents en temps réel",
        "Préparation brevet & bac",
        "Suivi de progression détaillé",
      ],
      cta: "Démarrer l'essai gratuit",
      featured: true,
    },
  ];

  return (
    <section className="border-t border-slate-100 bg-slate-50">
      <div className="mx-auto max-w-3xl px-6 py-20 sm:py-28">
        <div className="mb-14 text-center">
          <p className="text-xs font-bold uppercase tracking-[.12em] text-blue-600 mb-3">
            Tarifs
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Simple et transparent.
          </h2>
          <p className="mt-3 text-slate-500">
            Pas d&apos;engagement. Annule quand tu veux.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 max-w-2xl mx-auto">
          {plans.map(
            ({ name, price, period, badge, description, feats, cta, featured }) => (
              <div
                key={name}
                className={`relative rounded-2xl p-8 transition-all duration-200 ${
                  featured
                    ? "border-2 border-blue-600 bg-white shadow-2xl shadow-blue-100/50"
                    : "border border-slate-200 bg-white hover:shadow-lg"
                }`}
              >
                {badge && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap">
                    <span className="rounded-full bg-gradient-to-r from-blue-600 to-blue-700 px-5 py-1.5 text-xs font-bold text-white shadow-lg shadow-blue-300/50">
                      {badge}
                    </span>
                  </div>
                )}

                <div className="mb-1 text-sm font-bold text-slate-900">
                  {name}
                </div>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-4xl font-black tracking-tight text-slate-900">
                    {price}
                  </span>
                  <span className="text-sm text-slate-400">{period}</span>
                </div>
                <p className="text-xs text-slate-400 mb-6">{description}</p>

                <ul className="space-y-3 mb-8">
                  {feats.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2.5 text-sm text-slate-600"
                    >
                      <Check
                        size={15}
                        className="text-blue-500 shrink-0 mt-0.5"
                        strokeWidth={2.5}
                      />
                      {f}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/auth/register"
                  className={`block w-full text-center rounded-xl py-3.5 text-sm font-bold transition-all duration-150 ${
                    featured
                      ? "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-200 active:scale-[.98]"
                      : "border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                  }`}
                >
                  {cta}
                </Link>
              </div>
            )
          )}
        </div>

        <p className="mt-8 text-center text-xs text-slate-400">
          💳 Sans carte bancaire pour le plan gratuit · Paiement sécurisé par
          Stripe
        </p>
      </div>
    </section>
  );
}

/* ── CTA FINAL ───────────────────────────────── */
function CtaFinal() {
  return (
    <section className="relative overflow-hidden border-t border-slate-100">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 100%, rgba(59,130,246,0.07) 0%, transparent 70%)",
        }}
      />
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 mb-6">
          <Zap size={16} className="text-amber-400 fill-amber-400" />
          Rejoins 10 000+ élèves qui révisent mieux
        </div>
        <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 leading-tight mb-5">
          Prêt à réviser{" "}
          <span className="text-blue-600">autrement ?</span>
        </h2>
        <p className="text-lg text-slate-500 max-w-md mx-auto mb-10">
          La fiche de révision parfaite, les exercices ciblés, le suivi en
          temps réel. Tout ça pour moins cher qu&apos;une heure de cours
          particuliers.
        </p>
        <Link
          href="/auth/register"
          className="group inline-flex items-center gap-2 rounded-full bg-blue-600 px-10 py-4 text-[15px] font-bold text-white shadow-xl shadow-blue-500/30 hover:bg-blue-700 hover:-translate-y-1 active:translate-y-0 transition-all duration-200"
        >
          Commencer gratuitement
          <ArrowRight
            size={16}
            className="group-hover:translate-x-1 transition-transform"
          />
        </Link>
        <p className="mt-4 text-xs text-slate-400">
          Sans carte bancaire · Annulable à tout moment · Données sécurisées
        </p>
      </div>
    </section>
  );
}

/* ── FOOTER ─────────────────────────────────── */
function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-white">
      <div className="mx-auto max-w-6xl px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="text-base font-bold text-blue-600">Revisio</span>
        <div className="flex items-center gap-6 text-xs text-slate-400">
          <button className="hover:text-slate-600 transition-colors">CGU</button>
          <button className="hover:text-slate-600 transition-colors">
            Confidentialité
          </button>
          <button className="hover:text-slate-600 transition-colors">
            Contact
          </button>
          <span>© 2025 Revisio</span>
        </div>
      </div>
    </footer>
  );
}

/* ── PAGE ROOT ───────────────────────────────── */
export default function Home() {
  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased">
      <Navbar />
      <Marquee />
      <main>
        <Hero />
        <Stats />
        <HowItWorks />
        <Features />
        <Testimonials />
        <Pricing />
        <CtaFinal />
      </main>
      <Footer />
    </div>
  );
}