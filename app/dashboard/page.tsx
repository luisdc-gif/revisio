"use client";
import { useState, useEffect, useCallback } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard, BookOpen, History, Settings, LogOut,
  Sparkles, Clipboard, Brain, Trophy, ChevronRight, Plus,
  Clock, TrendingUp, Zap, FileText, X, Check, Loader2, Menu,
} from "lucide-react";

/* ── TYPES ───────────────────────────────────── */
type View = "dashboard" | "fiches" | "historique" | "parametres";
type Step = "idle" | "loading" | "result";
type Difficulty = "facile" | "moyen" | "difficile";

interface Fiche {
  id: string;
  titre: string;
  matiere: string;
  niveau: string;
  date: string;
  contenu: string;
}

interface UserProfile {
  prenom: string;
  email: string;
  niveau: string;
}

const MATIERES = [
  "Mathématiques","Français","Histoire-Géographie","SVT",
  "Physique-Chimie","Anglais","Espagnol","Philosophie","Autre",
];
const NIVEAUX = ["6ème","5ème","4ème","3ème","Seconde","Première","Terminale"];

/* ── SIDEBAR ─────────────────────────────────── */
function Sidebar({
  view, setView, mobile, onClose, profile, fichesCount, onLogout,
}: {
  view: View;
  setView: (v: View) => void;
  mobile?: boolean;
  onClose?: () => void;
  profile: UserProfile;
  fichesCount: number;
  onLogout: () => void;
}) {
  const links: { id: View; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard",   label: "Dashboard",   icon: <LayoutDashboard size={18} /> },
    { id: "fiches",      label: "Mes Fiches",  icon: <BookOpen size={18} /> },
    { id: "historique",  label: "Historique",  icon: <History size={18} /> },
    { id: "parametres",  label: "Paramètres",  icon: <Settings size={18} /> },
  ];

  const usedPct = Math.min(Math.round((fichesCount / 3) * 100), 100);

  return (
    <aside className={`flex flex-col bg-white border-r border-slate-100 ${mobile ? "w-full h-full" : "w-64 hidden md:flex"}`}>
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
        <span className="text-lg font-bold text-blue-600">Revisio</span>
        {mobile && (
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100">
            <X size={18} className="text-slate-500" />
          </button>
        )}
      </div>

      {/* Plan badge */}
      <div className="mx-4 mt-4 rounded-xl bg-gradient-to-br from-blue-50 to-violet-50 border border-blue-100 p-3">
        <div className="flex items-center gap-2 mb-1">
          <Zap size={13} className="text-blue-600" />
          <span className="text-xs font-bold text-blue-700">Plan Gratuit</span>
        </div>
        <div className="w-full bg-blue-100 rounded-full h-1.5 mb-1.5">
          <div className="bg-blue-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${usedPct}%` }} />
        </div>
        <p className="text-[10px] text-blue-600">{fichesCount}/3 fiches utilisées ce mois</p>
        <button className="mt-2 w-full text-center text-[11px] font-bold text-blue-700 bg-blue-100 hover:bg-blue-200 rounded-lg py-1.5 transition-colors">
          Passer à l&apos;Essentiel →
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 mt-4 space-y-1">
        {links.map(({ id, label, icon }) => (
          <button
            key={id}
            onClick={() => { setView(id); onClose?.(); }}
            className={`flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
              view === id
                ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            {icon}
            {label}
            {view === id && <ChevronRight size={14} className="ml-auto" />}
          </button>
        ))}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-slate-100">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-violet-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
            {profile.prenom?.[0]?.toUpperCase() || "E"}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-800 truncate">{profile.prenom || "Élève"}</div>
            <div className="text-[10px] text-slate-400 truncate">{profile.email}</div>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="flex items-center gap-3 w-full px-3.5 py-2 text-sm text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all duration-150"
        >
          <LogOut size={16} />
          Déconnexion
        </button>
      </div>
    </aside>
  );
}

/* ── GENERATE CARD ───────────────────────────── */
function GenerateCard({
  onFicheCreated, userId,
}: {
  onFicheCreated: (f: Fiche) => void;
  userId: string;
}) {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const [courseText, setCourseText]   = useState("");
  const [matiere, setMatiere]         = useState("");
  const [niveau, setNiveau]           = useState("");
  const [difficulte, setDifficulte]   = useState<Difficulty>("moyen");
  const [step, setStep]               = useState<Step>("idle");
  const [result, setResult]           = useState("");
  const [tab, setTab]                 = useState<"fiche" | "exercices">("fiche");
  const [exercices, setExercices]     = useState<{ question: string; reponse: string; indice?: string }[]>([]);
  const [saving, setSaving]           = useState(false);
  const [saved, setSaved]             = useState(false);

  const canGenerate = courseText.trim().length > 20 && matiere && niveau;

  const handleGenerate = async () => {
    if (!canGenerate) return;
    setStep("loading");
    setResult("");
    setExercices([]);

    try {
      // Sauvegarder le cours en base
      const { data: coursData } = await supabase
        .from("cours")
        .insert({ eleve_id: userId, titre: `Cours ${matiere}`, matiere, contenu: courseText })
        .select()
        .single();

      // Générer la fiche via l'API
      const res = await fetch("/api/generer-fiche", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contenu: courseText, matiere, niveau }),
      });
      const data = await res.json();

      if (data.error) throw new Error(data.error);

      setResult(data.contenu);
      setStep("result");

      // Sauvegarder la fiche en base
      const { data: ficheData } = await supabase
        .from("fiches")
        .insert({
          cours_id: coursData?.id,
          eleve_id: userId,
          contenu: data.contenu,
        })
        .select()
        .single();

      const nouvelleFiche: Fiche = {
        id: ficheData?.id || String(Date.now()),
        titre: `Fiche ${matiere}`,
        matiere,
        niveau,
        date: "À l'instant",
        contenu: data.contenu,
      };
      onFicheCreated(nouvelleFiche);

      // Générer les exercices en parallèle
      const resEx = await fetch("/api/generer-exercices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contenu: courseText, matiere, niveau, difficulte }),
      });
      const dataEx = await resEx.json();
      if (dataEx.exercices) setExercices(dataEx.exercices);

    } catch (err) {
      setResult("Une erreur est survenue. Vérifie ta connexion et réessaie.");
      setStep("result");
    }
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 600));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    setStep("idle");
    setResult("");
    setCourseText("");
    setMatiere("");
    setNiveau("");
    setExercices([]);
    setSaved(false);
  };

  /* Loading */
  if (step === "loading") {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 flex flex-col items-center justify-center text-center shadow-sm">
        <div className="relative mb-6">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center">
            <Sparkles size={28} className="text-blue-600" />
          </div>
          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
            <Loader2 size={12} className="text-white animate-spin" />
          </div>
        </div>
        <h3 className="text-base font-bold text-slate-900 mb-2">L&apos;IA analyse ton cours...</h3>
        <p className="text-sm text-slate-500 max-w-xs">Extraction des points-clés, définitions et structure. Environ 20 secondes.</p>
        <div className="mt-6 w-48 bg-slate-100 rounded-full h-1.5 overflow-hidden">
          <div className="h-full bg-blue-500 rounded-full animate-pulse" style={{ width: "70%" }} />
        </div>
      </div>
    );
  }

  /* Result */
  if (step === "result") {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="flex border-b border-slate-100 px-6 pt-5 gap-4">
          <button
            onClick={() => setTab("fiche")}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${tab === "fiche" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-400 hover:text-slate-600"}`}
          >
            <span className="flex items-center gap-1.5"><FileText size={14} />Fiche de révision</span>
          </button>
          <button
            onClick={() => setTab("exercices")}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${tab === "exercices" ? "border-blue-600 text-blue-600" : "border-transparent text-slate-400 hover:text-slate-600"}`}
          >
            <span className="flex items-center gap-1.5"><Brain size={14} />Exercices ({exercices.length})</span>
          </button>
        </div>

        {tab === "fiche" ? (
          <div className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                <Check size={11} /> Fiche générée
              </span>
              <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                {matiere} · {niveau}
              </span>
            </div>
            <div className="bg-slate-50 rounded-xl border border-slate-100 p-5 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap max-h-72 overflow-y-auto">
              {result}
            </div>
            <div className="mt-4 flex gap-2 justify-end">
              <button
                onClick={handleReset}
                className="px-4 py-2 rounded-xl text-sm font-medium border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Nouveau cours
              </button>
              <button
                onClick={handleSave}
                disabled={saving || saved}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors shadow shadow-blue-100 ${
                  saved ? "bg-emerald-500 text-white" : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : saved ? <Check size={14} /> : <FileText size={14} />}
                {saving ? "Sauvegarde..." : saved ? "Sauvegardée !" : "Sauvegarder"}
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6">
            {exercices.length === 0 ? (
              <div className="text-center py-8">
                <Loader2 size={20} className="animate-spin text-blue-400 mx-auto mb-2" />
                <p className="text-sm text-slate-400">Génération des exercices...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {exercices.map((ex, i) => (
                  <ExerciceCard key={i} index={i} question={ex.question} reponse={ex.reponse} indice={ex.indice} />
                ))}
              </div>
            )}
            <button onClick={handleReset} className="mt-4 w-full text-center text-sm font-medium text-slate-500 hover:text-slate-700">
              ← Nouveau cours
            </button>
          </div>
        )}
      </div>
    );
  }

  /* Idle */
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles size={16} className="text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900">Générer une fiche de révision</h2>
        </div>
        <p className="text-xs text-slate-400">Colle ton cours, choisis la matière et laisse l&apos;IA faire le reste.</p>
      </div>

      <div className="p-6 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Matière</label>
            <select value={matiere} onChange={(e) => setMatiere(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent">
              <option value="">Choisir...</option>
              {MATIERES.map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Niveau</label>
            <select value={niveau} onChange={(e) => setNiveau(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent">
              <option value="">Choisir...</option>
              {NIVEAUX.map((n) => <option key={n}>{n}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
            <Clipboard size={13} className="text-blue-500" />
            Ton cours
          </label>
          <textarea
            className="w-full h-52 p-4 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-300 focus:border-transparent outline-none transition-all resize-none text-sm text-slate-700 placeholder:text-slate-400"
            placeholder="Exemple : La Révolution française commence en 1789 avec la prise de la Bastille..."
            value={courseText}
            onChange={(e) => setCourseText(e.target.value)}
          />
          <div className="flex justify-between mt-1.5">
            <span className="text-[11px] text-slate-400">
              {courseText.length === 0 ? "Minimum 20 caractères" : courseText.length < 20 ? "Ajoute un peu plus de texte..." : "✓ Prêt à générer"}
            </span>
            <span className="text-[11px] text-slate-400">{courseText.length} caractères</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-2">Niveau des exercices</label>
          <div className="flex gap-2">
            {(["facile", "moyen", "difficile"] as Difficulty[]).map((d) => (
              <button key={d} onClick={() => setDifficulte(d)}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${
                  difficulte === d
                    ? d === "facile" ? "bg-emerald-500 text-white shadow-sm"
                      : d === "moyen" ? "bg-blue-500 text-white shadow-sm"
                      : "bg-violet-500 text-white shadow-sm"
                    : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                }`}>
                {d}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-6 pb-6">
        <button
          onClick={handleGenerate}
          disabled={!canGenerate}
          className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm transition-all duration-200 ${
            canGenerate
              ? "bg-blue-600 text-white shadow-lg shadow-blue-200 hover:bg-blue-700 hover:-translate-y-0.5 active:translate-y-0"
              : "bg-slate-100 text-slate-400 cursor-not-allowed"
          }`}
        >
          <Sparkles size={16} />
          Générer ma fiche
        </button>
        <p className="mt-3 text-center text-[11px] text-slate-400">
          L&apos;IA analyse ton cours et génère une fiche structurée · ~20 secondes
        </p>
      </div>
    </div>
  );
}

/* ── EXERCICE CARD ───────────────────────────── */
function ExerciceCard({ index, question, reponse, indice }: {
  index: number; question: string; reponse: string; indice?: string;
}) {
  const [answer, setAnswer]       = useState("");
  const [revealed, setRevealed]   = useState(false);
  const [hintVisible, setHint]    = useState(false);

  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
      <p className="text-sm font-semibold text-slate-800 mb-3">Q{index + 1}. {question}</p>
      <textarea
        className="w-full text-sm bg-white border border-slate-200 rounded-lg p-2.5 resize-none outline-none focus:ring-2 focus:ring-blue-300 text-slate-700"
        rows={2}
        placeholder="Ta réponse..."
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
      />
      <div className="flex gap-2 mt-2">
        {indice && !revealed && (
          <button onClick={() => setHint(!hintVisible)}
            className="text-xs text-amber-600 hover:text-amber-700 font-medium px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 transition-colors">
            {hintVisible ? "Cacher l'indice" : "💡 Indice"}
          </button>
        )}
        <button onClick={() => setRevealed(!revealed)}
          className="text-xs text-blue-600 hover:text-blue-700 font-medium px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors ml-auto">
          {revealed ? "Cacher la correction" : "Voir la correction"}
        </button>
      </div>
      {hintVisible && indice && (
        <div className="mt-2 text-xs text-amber-700 bg-amber-50 rounded-lg p-2.5 border border-amber-100">
          💡 {indice}
        </div>
      )}
      {revealed && (
        <div className="mt-2 text-xs text-emerald-700 bg-emerald-50 rounded-lg p-2.5 border border-emerald-100 leading-relaxed">
          <span className="font-bold">Correction :</span> {reponse}
        </div>
      )}
    </div>
  );
}

/* ── STATS ROW ───────────────────────────────── */
function StatsRow({ fichesCount }: { fichesCount: number }) {
  return (
    <div className="grid grid-cols-3 gap-4 mb-6">
      {[
        { icon: <FileText size={16} className="text-blue-500" />, value: String(fichesCount), label: fichesCount > 1 ? "Fiches créées" : "Fiche créée", bg: "bg-blue-50" },
        { icon: <Brain size={16} className="text-violet-500" />, value: "—", label: "Exercices faits", bg: "bg-violet-50" },
        { icon: <Trophy size={16} className="text-amber-500" />, value: "—", label: "Score moyen", bg: "bg-amber-50" },
      ].map(({ icon, value, label, bg }) => (
        <div key={label} className="bg-white rounded-2xl border border-slate-100 p-4 flex items-center gap-3 shadow-sm">
          <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center shrink-0`}>{icon}</div>
          <div>
            <div className="text-lg font-bold text-slate-900 leading-none">{value}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── RECENT FICHES ───────────────────────────── */
function RecentFiches({ fiches, onViewAll }: { fiches: Fiche[]; onViewAll: () => void }) {
  const router = useRouter();
  if (fiches.length === 0) return null;
  return (
    <div className="mt-6 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <h3 className="text-sm font-bold text-slate-800">Fiches récentes</h3>
        <button onClick={onViewAll} className="text-xs text-blue-600 font-medium hover:underline">Voir tout →</button>
      </div>
      <div className="divide-y divide-slate-50">
        {fiches.slice(0, 4).map((f) => (
          <div key={f.id} onClick={() => router.push(`/dashboard/fiche/${f.id}`)} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors cursor-pointer group">
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
              <FileText size={16} className="text-blue-500" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-slate-800 truncate">{f.titre}</div>
              <div className="text-xs text-slate-400 mt-0.5">{f.matiere} · {f.niveau}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] text-slate-400 hidden sm:block">{f.date}</span>
              <ChevronRight size={14} className="text-slate-300 group-hover:text-slate-500 transition-colors" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── FICHES VIEW ─────────────────────────────── */
function FichesView({ fiches, setView }: { fiches: Fiche[]; setView: (v: View) => void }) {
  const router = useRouter();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Mes fiches</h2>
          <p className="text-sm text-slate-500 mt-0.5">{fiches.length} fiche{fiches.length > 1 ? "s" : ""} créée{fiches.length > 1 ? "s" : ""}</p>
        </div>
        <button onClick={() => setView("dashboard")} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow shadow-blue-200">
          <Plus size={15} /> Nouvelle fiche
        </button>
      </div>

      {fiches.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <BookOpen size={24} className="text-slate-400" />
          </div>
          <h3 className="text-sm font-bold text-slate-700 mb-2">Aucune fiche pour l&apos;instant</h3>
          <p className="text-xs text-slate-400">Génère ta première fiche depuis le dashboard.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {fiches.map((f) => (
            <div key={f.id} onClick={() => router.push(`/dashboard/fiche/${f.id}`)}
              className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-blue-200 hover:shadow-md transition-all cursor-pointer group">
              <div className="flex items-start justify-between mb-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                  <FileText size={16} className="text-blue-500" />
                </div>
                <span className="text-[11px] text-slate-400 flex items-center gap-1"><Clock size={11} />{f.date}</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-2">{f.titre}</h3>
              <div className="flex gap-1.5 mb-3">
                <span className="text-[10px] font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{f.matiere}</span>
                <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{f.niveau}</span>
              </div>
              <p className="text-xs text-slate-400 line-clamp-2">{f.contenu?.substring(0, 100)}...</p>
              <div className="mt-3 pt-3 border-t border-slate-100">
                <span className="text-xs text-blue-600 font-semibold group-hover:underline">Voir la fiche →</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── HISTORIQUE VIEW ─────────────────────────── */
function HistoriqueView({ fiches }: { fiches: Fiche[] }) {
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-bold text-slate-900">Historique</h2>
        <p className="text-sm text-slate-500 mt-0.5">Toutes tes activités de révision</p>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        {fiches.length === 0 ? (
          <div className="p-16 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
              <History size={20} className="text-slate-400" />
            </div>
            <p className="text-sm text-slate-500">Aucune activité pour l&apos;instant</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {fiches.map((f) => (
              <div key={f.id} className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50 transition-colors">
                <div className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-semibold text-slate-800">{f.titre}</span>
                  <span className="text-xs text-slate-400 ml-2">· Fiche générée</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400 shrink-0">
                  <Clock size={12} />{f.date}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── CODE LIAISON ───────────────────────────── */
function CodeLiaison({ userId }: { userId: string }) {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const [code, setCode]       = useState<string | null>(null);
  const [copied, setCopied]   = useState(false);

  useEffect(() => {
    const fetchCode = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("profiles")
        .select("code_liaison")
        .eq("id", user.id)
        .single();
      setCode(data?.code_liaison || null);
    };
    fetchCode();
  }, [supabase]);

  const handleCopy = () => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!code) return (
    <div className="flex items-center gap-2 text-xs text-slate-400">
      <Loader2 size={13} className="animate-spin" /> Chargement du code...
    </div>
  );

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-center">
        <span className="text-2xl font-black tracking-[.25em] text-slate-900">{code}</span>
      </div>
      <button
        onClick={handleCopy}
        className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${
          copied ? "bg-emerald-500 text-white" : "bg-blue-600 text-white hover:bg-blue-700"
        }`}
      >
        {copied ? <><Check size={14} /> Copié !</> : "Copier"}
      </button>
    </div>
  );
}

/* ── PARAMETRES VIEW ─────────────────────────── */
function ParametresView({ profile, onSave }: {
  profile: UserProfile;
  onSave: (p: Partial<UserProfile>) => void;
}) {
  const [prenom, setPrenom]       = useState(profile.prenom);
  const [niveauDef, setNiveauDef] = useState(profile.niveau || "3ème");
  const [saved, setSaved]         = useState(false);

  const handleSave = async () => {
    onSave({ prenom, niveau: niveauDef });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-bold text-slate-900">Paramètres</h2>
        <p className="text-sm text-slate-500 mt-0.5">Gère ton profil et tes préférences</p>
      </div>

      <div className="space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-4">Mon profil</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Prénom</label>
              <input value={prenom} onChange={(e) => setPrenom(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Email</label>
              <input value={profile.email} disabled
                className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-400 cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Niveau par défaut</label>
              <select value={niveauDef} onChange={(e) => setNiveauDef(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-300">
                {NIVEAUX.map((n) => <option key={n}>{n}</option>)}
              </select>
            </div>
            <button onClick={handleSave}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow shadow-blue-100 ${saved ? "bg-emerald-500 text-white" : "bg-blue-600 text-white hover:bg-blue-700"}`}>
              <Check size={14} /> {saved ? "Sauvegardé !" : "Sauvegarder"}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-1">Mon abonnement</h3>
          <p className="text-xs text-slate-400 mb-4">Plan actuel : Gratuit</p>
          <div className="rounded-xl bg-gradient-to-r from-blue-50 to-violet-50 border border-blue-100 p-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-blue-800">Plan Essentiel</div>
              <div className="text-xs text-blue-600 mt-0.5">Fiches illimitées · Dashboard parents · 9,99€/mois</div>
            </div>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-blue-700 transition-colors shadow shadow-blue-200 shrink-0">
              Passer au Pro
            </button>
          </div>
        </div>

        {/* Code de liaison pour les parents */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-1">Code de liaison parent</h3>
          <p className="text-xs text-slate-400 mb-4">Donne ce code à tes parents pour qu&apos;ils puissent suivre ta progression depuis leur espace Revisio.</p>
          <CodeLiaison userId={profile.email} />
        </div>

        <div className="bg-white rounded-2xl border border-red-100 p-6 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-1">Zone dangereuse</h3>
          <p className="text-xs text-slate-400 mb-4">Ces actions sont irréversibles.</p>
          <button className="text-sm font-semibold text-red-500 hover:text-red-700 hover:bg-red-50 px-4 py-2 rounded-xl transition-all border border-red-100 hover:border-red-200">
            Supprimer mon compte
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── DASHBOARD VIEW ──────────────────────────── */
function DashboardView({
  fiches, onFicheCreated, userId, profile, setView,
}: {
  fiches: Fiche[];
  onFicheCreated: (f: Fiche) => void;
  userId: string;
  profile: UserProfile;
  setView: (v: View) => void;
}) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : "Bonsoir";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {greeting} {profile.prenom || ""} 👋
          </h1>
          <p className="text-sm text-slate-500 mt-1">Prêt à transformer ton cours en fiche parfaite ?</p>
        </div>
        <StatsRow fichesCount={fiches.length} />
        <GenerateCard onFicheCreated={onFicheCreated} userId={userId} />
        <RecentFiches fiches={fiches} onViewAll={() => setView("fiches")} />
      </div>

      <div className="space-y-4">
        <div className="bg-gradient-to-br from-blue-600 to-violet-600 rounded-2xl p-5 text-white">
          <div className="flex items-center gap-2 mb-3">
            <Zap size={16} className="text-blue-200" />
            <span className="text-xs font-bold text-blue-100">Conseil du jour</span>
          </div>
          <h3 className="text-sm font-bold mb-2">La méthode Pomodoro + Revisio = combo parfait</h3>
          <p className="text-xs text-blue-100 leading-relaxed">
            25 min de révision avec ta fiche, 5 min de pause. Répète 4 fois. Tu mémoriseras 2× plus vite.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={15} className="text-blue-500" />
            <span className="text-sm font-bold text-slate-800">Progression</span>
          </div>
          <div className="space-y-3">
            {fiches.slice(0, 3).map((f, i) => {
              const colors = ["bg-blue-500", "bg-emerald-500", "bg-violet-500"];
              const pcts   = [75, 50, 30];
              return (
                <div key={f.id}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-700 truncate">{f.matiere}</span>
                    <span className="text-slate-400 ml-2">{pcts[i] || 40}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className={`h-2 rounded-full ${colors[i] || "bg-blue-500"}`} style={{ width: `${pcts[i] || 40}%` }} />
                  </div>
                </div>
              );
            })}
            {fiches.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-2">Génère ta première fiche pour voir ta progression</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-sm">
          <div className="text-xs font-bold text-blue-700 mb-1">🎯 Plan Gratuit</div>
          <div className="text-lg font-black text-slate-900 mb-0.5">{fiches.length} / 3 fiches</div>
          <p className="text-xs text-slate-400 mb-3">Il te reste {Math.max(0, 3 - fiches.length)} fiche{Math.max(0, 3 - fiches.length) > 1 ? "s" : ""} ce mois-ci.</p>
          <div className="w-full bg-slate-100 rounded-full h-2 mb-3">
            <div className="bg-blue-500 h-2 rounded-full transition-all duration-500" style={{ width: `${Math.min((fiches.length / 3) * 100, 100)}%` }} />
          </div>
          <button className="w-full text-center text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl py-2.5 transition-colors">
            Passer à l&apos;Essentiel — 9,99€/mois →
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── PAGE ROOT ───────────────────────────────── */
export default function Dashboard() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const router    = useRouter();

  const [view, setView]           = useState<View>("dashboard");
  const [fiches, setFiches]       = useState<Fiche[]>([]);
  const [mobileOpen, setMobile]   = useState(false);
  const [userId, setUserId]       = useState("");
  const [profile, setProfile]     = useState<UserProfile>({ prenom: "", email: "", niveau: "3ème" });
  const [loading, setLoading]     = useState(true);

  /* Charger l'utilisateur et ses fiches */
  const loadData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/auth/register"); return; }

    setUserId(user.id);
    setProfile((p) => ({ ...p, email: user.email || "" }));

    /* Charger le profil */
    const { data: prof } = await supabase
      .from("profiles")
      .select("prenom, niveau")
      .eq("id", user.id)
      .single();
    if (prof) setProfile({ prenom: prof.prenom || "", email: user.email || "", niveau: prof.niveau || "3ème" });

    /* Charger les fiches */
    const { data: fichesData } = await supabase
      .from("fiches")
      .select("id, contenu, created_at, cours(matiere, titre)")
      .eq("eleve_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20);

    if (fichesData) {
      const mapped: Fiche[] = fichesData.map((f: any) => ({
        id: f.id,
        titre: f.cours?.titre || "Fiche sans titre",
        matiere: f.cours?.matiere || "—",
        niveau: prof?.niveau || "—",
        date: new Date(f.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }),
        contenu: f.contenu || "",
      }));
      setFiches(mapped);
    }
    setLoading(false);
  }, [supabase, router]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleFicheCreated = (f: Fiche) => setFiches((prev) => [f, ...prev]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const handleProfileSave = async (updates: Partial<UserProfile>) => {
    setProfile((p) => ({ ...p, ...updates }));
    await supabase.from("profiles").update(updates).eq("id", userId);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-4">
            <Loader2 size={22} className="text-blue-600 animate-spin" />
          </div>
          <p className="text-sm text-slate-500">Chargement de ton espace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar view={view} setView={setView} profile={profile} fichesCount={fiches.length} onLogout={handleLogout} />

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setMobile(false)} />
          <div className="relative w-72 h-full bg-white z-10">
            <Sidebar view={view} setView={setView} mobile onClose={() => setMobile(false)} profile={profile} fichesCount={fiches.length} onLogout={handleLogout} />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile topbar */}
        <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-slate-100">
          <button onClick={() => setMobile(true)} className="p-2 rounded-lg hover:bg-slate-100">
            <Menu size={20} className="text-slate-600" />
          </button>
          <span className="text-base font-bold text-blue-600">Revisio</span>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-violet-500 flex items-center justify-center text-white text-xs font-bold">
            {profile.prenom?.[0]?.toUpperCase() || "E"}
          </div>
        </div>

        <main className="flex-1 p-5 sm:p-8 overflow-auto">
          {view === "dashboard"  && <DashboardView fiches={fiches} onFicheCreated={handleFicheCreated} userId={userId} profile={profile} setView={setView} />}
          {view === "fiches"     && <FichesView fiches={fiches} setView={setView} />}
          {view === "historique" && <HistoriqueView fiches={fiches} />}
          {view === "parametres" && <ParametresView profile={profile} onSave={handleProfileSave} />}
        </main>
      </div>
    </div>
  );
}