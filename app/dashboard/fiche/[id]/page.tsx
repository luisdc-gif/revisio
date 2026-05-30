"use client";
import { useState, useEffect, useCallback } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Printer, Download, Sparkles, Clock,
  BookOpen, Brain, Check, Loader2, ChevronRight,
} from "lucide-react";

interface Fiche {
  id: string;
  contenu: string;
  created_at: string;
  cours: {
    titre: string;
    matiere: string;
    contenu: string;
  } | null;
  profiles: {
    prenom: string;
    niveau: string;
  } | null;
}

interface Exercice {
  question: string;
  reponse: string;
  indice?: string;
}

function ExerciceCard({ index, question, reponse, indice }: {
  index: number; question: string; reponse: string; indice?: string;
}) {
  const [answer, setAnswer]     = useState("");
  const [revealed, setRevealed] = useState(false);
  const [hint, setHint]         = useState(false);

  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-5">
      <p className="text-sm font-semibold text-slate-800 mb-3">
        Q{index + 1}. {question}
      </p>
      <textarea
        className="w-full text-sm bg-white border border-slate-200 rounded-lg p-3 resize-none outline-none focus:ring-2 focus:ring-blue-300 text-slate-700"
        rows={2}
        placeholder="Ta réponse..."
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
      />
      <div className="flex gap-2 mt-2 flex-wrap">
        {indice && (
          <button
            onClick={() => setHint(!hint)}
            className="text-xs text-amber-600 font-medium px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 transition-colors"
          >
            {hint ? "Cacher l'indice" : "💡 Indice"}
          </button>
        )}
        <button
          onClick={() => setRevealed(!revealed)}
          className="text-xs text-blue-600 font-medium px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors ml-auto"
        >
          {revealed ? "Cacher la correction" : "Voir la correction"}
        </button>
      </div>
      {hint && indice && (
        <div className="mt-2 text-xs text-amber-700 bg-amber-50 rounded-lg p-3 border border-amber-100">
          💡 {indice}
        </div>
      )}
      {revealed && (
        <div className="mt-2 text-xs text-emerald-700 bg-emerald-50 rounded-lg p-3 border border-emerald-100 leading-relaxed">
          <span className="font-bold">Correction :</span> {reponse}
        </div>
      )}
    </div>
  );
}

/* ── FORMAT MARKDOWN SIMPLE ──────────────────── */
function FicheContent({ contenu }: { contenu: string }) {
  const lines = contenu.split("\n");
  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        if (line.startsWith("## ")) {
          return (
            <h2 key={i} className="text-base font-bold text-slate-900 mt-5 mb-2 first:mt-0">
              {line.replace("## ", "")}
            </h2>
          );
        }
        if (line.startsWith("### ")) {
          return (
            <h3 key={i} className="text-sm font-bold text-slate-800 mt-3 mb-1">
              {line.replace("### ", "")}
            </h3>
          );
        }
        if (line.startsWith("- ") || line.startsWith("• ")) {
          return (
            <div key={i} className="flex items-start gap-2 text-sm text-slate-700 leading-relaxed py-0.5">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
              <span>{line.replace(/^[-•] /, "")}</span>
            </div>
          );
        }
        if (line.startsWith("**") && line.endsWith("**")) {
          return (
            <p key={i} className="text-sm font-bold text-slate-800 mt-2">
              {line.replace(/\*\*/g, "")}
            </p>
          );
        }
        if (line.trim() === "") {
          return <div key={i} className="h-2" />;
        }
        return (
          <p key={i} className="text-sm text-slate-700 leading-relaxed">
            {line}
          </p>
        );
      })}
    </div>
  );
}

/* ── PAGE PRINCIPALE ─────────────────────────── */
export default function FicheDetailPage() {
  const router  = useRouter();
  const params  = useParams();
  const id      = params?.id as string;

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [fiche, setFiche]           = useState<Fiche | null>(null);
  const [exercices, setExercices]   = useState<Exercice[]>([]);
  const [loadingEx, setLoadingEx]   = useState(false);
  const [tab, setTab]               = useState<"fiche" | "exercices">("fiche");
  const [loading, setLoading]       = useState(true);
  const [notFound, setNotFound]     = useState(false);

  const loadFiche = useCallback(async () => {
    const { data, error } = await supabase
      .from("fiches")
      .select(`
        id, contenu, created_at,
        cours ( titre, matiere, contenu ),
        profiles ( prenom, niveau )
      `)
      .eq("id", id)
      .single();

    if (error || !data) {
      setNotFound(true);
    } else {
      setFiche(data as unknown as Fiche);
    }
    setLoading(false);
  }, [id, supabase]);

  useEffect(() => { loadFiche(); }, [loadFiche]);

  const handleGenerateExercices = async () => {
    if (!fiche?.cours) return;
    setLoadingEx(true);
    try {
      const res = await fetch("/api/generer-exercices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contenu: fiche.cours.contenu,
          matiere: fiche.cours.matiere,
          niveau:  fiche.profiles?.niveau || "3ème",
          difficulte: "moyen",
        }),
      });
      const data = await res.json();
      if (data.exercices) setExercices(data.exercices);
    } catch {
      // silently fail
    }
    setLoadingEx(false);
  };

  const handlePrint = () => window.print();

  /* Loading */
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-4">
            <Loader2 size={22} className="text-blue-600 animate-spin" />
          </div>
          <p className="text-sm text-slate-500">Chargement de la fiche...</p>
        </div>
      </div>
    );
  }

  /* 404 */
  if (notFound) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6">
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <BookOpen size={24} className="text-slate-400" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 mb-2">Fiche introuvable</h2>
          <p className="text-sm text-slate-500 mb-6">Cette fiche n&apos;existe pas ou tu n&apos;y as pas accès.</p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft size={15} /> Retour au dashboard
          </Link>
        </div>
      </div>
    );
  }

  const dateStr = fiche
    ? new Date(fiche.created_at).toLocaleDateString("fr-FR", {
        weekday: "long", day: "numeric", month: "long", year: "numeric",
      })
    : "";

  return (
    <>
      {/* Style impression */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-content { box-shadow: none !important; border: none !important; }
          body { background: white !important; }
        }
      `}</style>

      <div className="min-h-screen bg-slate-50">
        {/* Header */}
        <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-slate-100 shadow-sm">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-3.5">
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors"
              >
                <ArrowLeft size={16} />
                <span className="hidden sm:block">Dashboard</span>
              </Link>
              <ChevronRight size={14} className="text-slate-300" />
              <span className="text-sm font-semibold text-slate-700 truncate max-w-[200px]">
                {fiche?.cours?.titre || "Fiche"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200"
              >
                <Printer size={15} />
                <span className="hidden sm:block">Imprimer</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-4xl px-6 py-8">
          {/* Breadcrumb info */}
          <div className="mb-6">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {fiche?.cours?.matiere || "—"}
              </span>
              <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                {fiche?.profiles?.niveau || "—"}
              </span>
              <span className="flex items-center gap-1 text-xs text-slate-400 ml-auto">
                <Clock size={11} /> {dateStr}
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-900">
              {fiche?.cours?.titre || "Fiche de révision"}
            </h1>
          </div>

          {/* Tabs */}
          <div className="no-print flex gap-1 bg-slate-100 p-1 rounded-xl mb-6 w-fit">
            <button
              onClick={() => setTab("fiche")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                tab === "fiche"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <Sparkles size={14} /> Fiche
            </button>
            <button
              onClick={() => { setTab("exercices"); if (exercices.length === 0) handleGenerateExercices(); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                tab === "exercices"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <Brain size={14} /> Exercices
              {exercices.length > 0 && (
                <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {exercices.length}
                </span>
              )}
            </button>
          </div>

          {/* Contenu fiche */}
          {tab === "fiche" && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm print-content">
              {/* Header de la fiche */}
              <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100">
                <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                  <Sparkles size={17} className="text-blue-600" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">Fiche de révision</div>
                  <div className="text-xs text-slate-400">Générée par Revisio IA</div>
                </div>
                <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                  <Check size={11} /> Vérifiée
                </span>
              </div>

              {/* Corps */}
              <div className="p-6 sm:p-8">
                <FicheContent contenu={fiche?.contenu || ""} />
              </div>

              {/* Footer */}
              <div className="no-print px-6 py-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl flex items-center justify-between flex-wrap gap-3">
                <p className="text-xs text-slate-400">
                  Basé sur ton cours · Revisio IA
                </p>
                <button
                  onClick={() => { setTab("exercices"); if (exercices.length === 0) handleGenerateExercices(); }}
                  className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-blue-700 transition-colors shadow shadow-blue-200"
                >
                  <Brain size={13} /> Générer des exercices
                </button>
              </div>
            </div>
          )}

          {/* Exercices */}
          {tab === "exercices" && (
            <div className="space-y-4">
              {loadingEx ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 flex flex-col items-center text-center shadow-sm">
                  <div className="relative mb-5">
                    <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center">
                      <Brain size={24} className="text-blue-600" />
                    </div>
                    <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
                      <Loader2 size={11} className="text-white animate-spin" />
                    </div>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mb-2">Génération des exercices...</h3>
                  <p className="text-xs text-slate-400">L&apos;IA prépare 5 exercices basés sur ta fiche.</p>
                </div>
              ) : exercices.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 flex flex-col items-center text-center shadow-sm">
                  <div className="w-14 h-14 rounded-2xl bg-violet-50 flex items-center justify-center mx-auto mb-4">
                    <Brain size={24} className="text-violet-500" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mb-2">Pas encore d&apos;exercices</h3>
                  <p className="text-xs text-slate-500 mb-5">Génère des exercices basés sur ta fiche pour t&apos;entraîner.</p>
                  <button
                    onClick={handleGenerateExercices}
                    className="flex items-center gap-2 bg-violet-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-violet-700 transition-colors shadow shadow-violet-200"
                  >
                    <Brain size={15} /> Générer les exercices
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-base font-bold text-slate-900">
                      {exercices.length} exercices
                    </h2>
                    <button
                      onClick={handleGenerateExercices}
                      className="text-xs text-blue-600 font-semibold hover:underline"
                    >
                      Régénérer
                    </button>
                  </div>
                  {exercices.map((ex, i) => (
                    <ExerciceCard
                      key={i}
                      index={i}
                      question={ex.question}
                      reponse={ex.reponse}
                      indice={ex.indice}
                    />
                  ))}
                </>
              )}
            </div>
          )}
        </main>
      </div>
    </>
  );
}