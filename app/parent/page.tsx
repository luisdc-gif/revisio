"use client";
import { useState, useEffect, useCallback } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import {
  Users, FileText, Clock, TrendingUp, LogOut,
  Plus, X, Check, Loader2, ChevronRight,
  AlertCircle, BookOpen, Zap, Settings,
  BarChart2, Menu,
} from "lucide-react";

/* ── TYPES ───────────────────────────────────── */
type View = "dashboard" | "enfants" | "parametres";

interface Eleve {
  id: string;
  prenom: string;
  niveau: string;
  code_liaison: string;
  nb_fiches: number;
  derniere_activite: string | null;
  fiches_recentes: {
    id: string;
    matiere: string;
    date: string;
  }[];
}

interface ParentProfile {
  prenom: string;
  email: string;
  plan: string;
}

/* ── SIDEBAR ─────────────────────────────────── */
function Sidebar({
  view, setView, profile, onLogout, mobile, onClose,
}: {
  view: View;
  setView: (v: View) => void;
  profile: ParentProfile;
  onLogout: () => void;
  mobile?: boolean;
  onClose?: () => void;
}) {
  const links: { id: View; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard",   label: "Vue d'ensemble", icon: <BarChart2 size={18} /> },
    { id: "enfants",     label: "Mes enfants",     icon: <Users size={18} /> },
    { id: "parametres",  label: "Paramètres",      icon: <Settings size={18} /> },
  ];

  return (
    <aside className={`flex flex-col bg-white border-r border-slate-100 ${mobile ? "w-full h-full" : "w-64 hidden md:flex"}`}>
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
        <span className="text-lg font-bold text-blue-600">Revisio</span>
        <span className="text-[10px] font-bold bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">Parent</span>
        {mobile && (
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 ml-2">
            <X size={18} className="text-slate-500" />
          </button>
        )}
      </div>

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

      <div className="p-3 border-t border-slate-100">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
            {profile.prenom?.[0]?.toUpperCase() || "P"}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-800 truncate">{profile.prenom || "Parent"}</div>
            <div className="text-[10px] text-slate-400 truncate">{profile.email}</div>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="flex items-center gap-3 w-full px-3.5 py-2 text-sm text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
        >
          <LogOut size={16} />
          Déconnexion
        </button>
      </div>
    </aside>
  );
}

/* ── MODAL LIER UN ENFANT ────────────────────── */
function LierEnfantModal({
  onClose, onSuccess, parentId,
}: {
  onClose: () => void;
  onSuccess: () => void;
  parentId: string;
}) {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const [code, setCode]       = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const [success, setSuccess] = useState(false);

  const handleLink = async () => {
    if (code.trim().length < 6) {
      setError("Le code doit contenir 6 caractères.");
      return;
    }
    setLoading(true);
    setError("");

    // Chercher l'élève avec ce code
    const { data: eleve, error: findError } = await supabase
      .from("profiles")
      .select("id, prenom, role")
      .eq("code_liaison", code.trim().toUpperCase())
      .eq("role", "eleve")
      .single();

    if (findError || !eleve) {
      setError("Code introuvable. Vérifie le code avec ton enfant.");
      setLoading(false);
      return;
    }

    // Vérifier que la liaison n'existe pas déjà
    const { data: existing } = await supabase
      .from("liaisons")
      .select("id")
      .eq("parent_id", parentId)
      .eq("eleve_id", eleve.id)
      .single();

    if (existing) {
      setError("Cet enfant est déjà lié à ton compte.");
      setLoading(false);
      return;
    }

    // Créer la liaison
    const { error: linkError } = await supabase
      .from("liaisons")
      .insert({ parent_id: parentId, eleve_id: eleve.id });

    if (linkError) {
      setError("Erreur lors de la liaison. Réessaie.");
      setLoading(false);
      return;
    }

    setSuccess(true);
    setTimeout(() => { onSuccess(); onClose(); }, 1500);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 z-10">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-bold text-slate-900">Lier un enfant</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100">
            <X size={18} className="text-slate-500" />
          </button>
        </div>

        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-5">
          <p className="text-xs text-blue-700 leading-relaxed">
            <strong>Comment obtenir le code ?</strong><br />
            Demande à ton enfant d&apos;aller dans son dashboard Revisio → Paramètres → son code de liaison apparaît en haut.
          </p>
        </div>

        <label className="block text-xs font-semibold text-slate-600 mb-2">
          Code de liaison de l&apos;enfant
        </label>
        <input
          type="text"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="EX: A3F8K2"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-lg font-bold tracking-[.3em] text-slate-900 outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 uppercase"
        />

        {error && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-red-50 border border-red-100 px-3 py-2.5 text-xs text-red-700">
            <AlertCircle size={14} className="shrink-0 mt-0.5" />
            {error}
          </div>
        )}

        {success && (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-100 px-3 py-2.5 text-xs text-emerald-700 font-semibold">
            <Check size={14} /> Enfant lié avec succès !
          </div>
        )}

        <button
          onClick={handleLink}
          disabled={loading || success || code.length < 6}
          className="mt-4 w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors shadow shadow-blue-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
          {loading ? "Vérification..." : success ? "Lié !" : "Lier l'enfant"}
        </button>
      </div>
    </div>
  );
}

/* ── CARTE ENFANT ────────────────────────────── */
function EnfantCard({ eleve }: { eleve: Eleve }) {
  const matiereColors: Record<string, string> = {
    "Mathématiques": "bg-blue-50 text-blue-700",
    "Français": "bg-violet-50 text-violet-700",
    "SVT": "bg-emerald-50 text-emerald-700",
    "Histoire-Géographie": "bg-amber-50 text-amber-700",
    "Physique-Chimie": "bg-orange-50 text-orange-700",
    "Anglais": "bg-pink-50 text-pink-700",
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all duration-200">
      {/* Header enfant */}
      <div className="flex items-center gap-4 px-5 py-4 border-b border-slate-100">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-400 to-violet-500 flex items-center justify-center text-white font-bold text-base shrink-0">
          {eleve.prenom?.[0]?.toUpperCase() || "E"}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-bold text-slate-900">{eleve.prenom}</div>
          <div className="text-xs text-slate-400">{eleve.niveau}</div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-lg font-black text-slate-900">{eleve.nb_fiches}</div>
          <div className="text-[10px] text-slate-400">fiche{eleve.nb_fiches > 1 ? "s" : ""}</div>
        </div>
      </div>

      {/* Stats rapides */}
      <div className="grid grid-cols-3 divide-x divide-slate-100 border-b border-slate-100">
        {[
          { label: "Fiches", value: String(eleve.nb_fiches), icon: <FileText size={13} className="text-blue-500" /> },
          { label: "Ce mois", value: String(eleve.fiches_recentes.length), icon: <TrendingUp size={13} className="text-emerald-500" /> },
          { label: "Actif", value: eleve.derniere_activite ? "Oui" : "Non", icon: <Zap size={13} className="text-amber-500" /> },
        ].map(({ label, value, icon }) => (
          <div key={label} className="flex flex-col items-center py-3 px-2">
            <div className="flex items-center gap-1 mb-1">{icon}</div>
            <div className="text-sm font-bold text-slate-800">{value}</div>
            <div className="text-[10px] text-slate-400">{label}</div>
          </div>
        ))}
      </div>

      {/* Dernières fiches */}
      <div className="p-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
          Dernières fiches
        </p>
        {eleve.fiches_recentes.length === 0 ? (
          <div className="text-center py-4">
            <BookOpen size={18} className="text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-400">Aucune fiche pour l&apos;instant</p>
          </div>
        ) : (
          <div className="space-y-2">
            {eleve.fiches_recentes.slice(0, 4).map((f) => (
              <div key={f.id} className="flex items-center gap-3">
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${matiereColors[f.matiere] || "bg-slate-100 text-slate-600"}`}>
                  {f.matiere}
                </span>
                <span className="text-[11px] text-slate-400 ml-auto flex items-center gap-1">
                  <Clock size={10} /> {f.date}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dernière activité */}
      {eleve.derniere_activite && (
        <div className="px-4 pb-4">
          <p className="text-[11px] text-slate-400 flex items-center gap-1">
            <Clock size={11} />
            Dernière activité : {eleve.derniere_activite}
          </p>
        </div>
      )}
    </div>
  );
}

/* ── VUE DASHBOARD ───────────────────────────── */
function DashboardView({
  eleves, setView, onLierEnfant,
}: {
  eleves: Eleve[];
  setView: (v: View) => void;
  onLierEnfant: () => void;
}) {
  const totalFiches = eleves.reduce((acc, e) => acc + e.nb_fiches, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Vue d&apos;ensemble 👨‍👩‍👧</h1>
        <p className="text-sm text-slate-500 mt-1">Suivez la progression de vos enfants en temps réel.</p>
      </div>

      {/* Stats globales */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { icon: <Users size={16} className="text-blue-500" />, value: String(eleves.length), label: "Enfant(s) suivi(s)", bg: "bg-blue-50" },
          { icon: <FileText size={16} className="text-violet-500" />, value: String(totalFiches), label: "Fiches créées", bg: "bg-violet-50" },
          { icon: <TrendingUp size={16} className="text-emerald-500" />, value: eleves.length > 0 ? "Actif" : "—", label: "Statut", bg: "bg-emerald-50" },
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

      {/* Pas d'enfants */}
      {eleves.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-4">
            <Users size={24} className="text-blue-400" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 mb-2">Aucun enfant lié</h3>
          <p className="text-xs text-slate-400 mb-6 max-w-xs mx-auto">
            Liez le compte de votre enfant pour suivre sa progression. Demandez-lui son code de liaison dans ses paramètres Revisio.
          </p>
          <button
            onClick={onLierEnfant}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors shadow shadow-blue-200"
          >
            <Plus size={15} /> Lier mon enfant
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {eleves.map((e) => <EnfantCard key={e.id} eleve={e} />)}
        </div>
      )}
    </div>
  );
}

/* ── VUE ENFANTS ─────────────────────────────── */
function EnfantsView({
  eleves, onLierEnfant, onDelierEnfant,
}: {
  eleves: Eleve[];
  onLierEnfant: () => void;
  onDelierEnfant: (id: string) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Mes enfants</h2>
          <p className="text-sm text-slate-500 mt-0.5">{eleves.length} enfant{eleves.length > 1 ? "s" : ""} lié{eleves.length > 1 ? "s" : ""}</p>
        </div>
        <button
          onClick={onLierEnfant}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors shadow shadow-blue-200"
        >
          <Plus size={15} /> Lier un enfant
        </button>
      </div>

      {eleves.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <Users size={24} className="text-slate-400" />
          </div>
          <h3 className="text-sm font-bold text-slate-700 mb-2">Aucun enfant lié</h3>
          <p className="text-xs text-slate-400 mb-5">Utilisez le code de liaison de votre enfant pour le connecter.</p>
          <button onClick={onLierEnfant} className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors">
            <Plus size={15} /> Lier mon enfant
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {eleves.map((e) => (
            <div key={e.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-400 to-violet-500 flex items-center justify-center text-white font-bold shrink-0">
                {e.prenom?.[0]?.toUpperCase() || "E"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-slate-900">{e.prenom}</div>
                <div className="text-xs text-slate-400">{e.niveau} · {e.nb_fiches} fiche{e.nb_fiches > 1 ? "s" : ""}</div>
              </div>
              <button
                onClick={() => onDelierEnfant(e.id)}
                className="text-xs text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-lg border border-red-100 hover:border-red-200 transition-all font-medium"
              >
                Délier
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── VUE PARAMETRES ──────────────────────────── */
function ParametresView({ profile }: { profile: ParentProfile }) {
  const [prenom, setPrenom] = useState(profile.prenom);
  const [saved, setSaved]   = useState(false);
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const handleSave = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("profiles").update({ prenom }).eq("id", user.id);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-bold text-slate-900">Paramètres</h2>
        <p className="text-sm text-slate-500 mt-0.5">Gérez votre profil parent</p>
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
            <button onClick={handleSave}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-colors shadow shadow-blue-100 ${saved ? "bg-emerald-500 text-white" : "bg-blue-600 text-white hover:bg-blue-700"}`}>
              <Check size={14} /> {saved ? "Sauvegardé !" : "Sauvegarder"}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-1">Abonnement</h3>
          <p className="text-xs text-slate-400 mb-4">Plan actuel : <span className="font-semibold text-slate-600 capitalize">{profile.plan}</span></p>
          <div className="rounded-xl bg-gradient-to-r from-blue-50 to-violet-50 border border-blue-100 p-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-blue-800">Plan Essentiel</div>
              <div className="text-xs text-blue-600 mt-0.5">Fiches illimitées pour votre enfant · 9,99€/mois</div>
            </div>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-blue-700 transition-colors shadow shadow-blue-200 shrink-0">
              Souscrire
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── PAGE ROOT ───────────────────────────────── */
export default function ParentDashboard() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const router = useRouter();

  const [view, setView]           = useState<View>("dashboard");
  const [eleves, setEleves]       = useState<Eleve[]>([]);
  const [profile, setProfile]     = useState<ParentProfile>({ prenom: "", email: "", plan: "gratuit" });
  const [parentId, setParentId]   = useState("");
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [mobileOpen, setMobile]   = useState(false);

  const loadData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/auth/login"); return; }

    setParentId(user.id);

    // Charger le profil parent
    const { data: prof } = await supabase
      .from("profiles")
      .select("prenom, plan")
      .eq("id", user.id)
      .single();

    setProfile({
      prenom: prof?.prenom || "",
      email: user.email || "",
      plan: prof?.plan || "gratuit",
    });

    // Charger les liaisons + données élèves
    const { data: liaisons } = await supabase
      .from("liaisons")
      .select("eleve_id")
      .eq("parent_id", user.id);

    if (!liaisons || liaisons.length === 0) {
      setEleves([]);
      setLoading(false);
      return;
    }

    const eleveIds = liaisons.map((l: { eleve_id: string }) => l.eleve_id);

    // Charger les profils élèves
    const { data: elevesData } = await supabase
      .from("profiles")
      .select("id, prenom, niveau")
      .in("id", eleveIds);

    // Charger les fiches de chaque élève
    const { data: fichesData } = await supabase
      .from("fiches")
      .select("id, eleve_id, created_at, cours(matiere)")
      .in("eleve_id", eleveIds)
      .order("created_at", { ascending: false });

    const elevesFormates: Eleve[] = (elevesData || []).map((e: { id: string; prenom: string; niveau: string }) => {
      const fichesEleve = (fichesData || []).filter((f: { eleve_id: string }) => f.eleve_id === e.id);
      const fichesMois  = fichesEleve.filter((f: { created_at: string; eleve_id: string; id: string; cours: { matiere: string }[] | null }) => {
        const d = new Date(f.created_at);
        const now = new Date();
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      });

      return {
        id: e.id,
        prenom: e.prenom || "Élève",
        niveau: e.niveau || "—",
        code_liaison: "",
        nb_fiches: fichesEleve.length,
        derniere_activite: fichesEleve[0]
          ? new Date(fichesEleve[0].created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })
          : null,
        fiches_recentes: fichesMois.slice(0, 5).map((f: { id: string; cours: unknown; created_at: string }) => ({
          id: f.id,
          matiere: (() => {
            if (!f.cours) return "—";
            if (Array.isArray(f.cours)) return (f.cours as { matiere: string }[])[0]?.matiere || "—";
            return (f.cours as { matiere: string }).matiere || "—";
          })(),
          date: new Date(f.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }),
        })),
      };
    });

    setEleves(elevesFormates);
    setLoading(false);
  }, [supabase, router]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const handleDelierEnfant = async (eleveId: string) => {
    await supabase
      .from("liaisons")
      .delete()
      .eq("parent_id", parentId)
      .eq("eleve_id", eleveId);
    setEleves((prev) => prev.filter((e) => e.id !== eleveId));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-4">
            <Loader2 size={22} className="text-blue-600 animate-spin" />
          </div>
          <p className="text-sm text-slate-500">Chargement de votre espace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar view={view} setView={setView} profile={profile} onLogout={handleLogout} />

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setMobile(false)} />
          <div className="relative w-72 h-full bg-white z-10">
            <Sidebar view={view} setView={setView} profile={profile} onLogout={handleLogout} mobile onClose={() => setMobile(false)} />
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
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center text-white text-xs font-bold">
            {profile.prenom?.[0]?.toUpperCase() || "P"}
          </div>
        </div>

        <main className="flex-1 p-5 sm:p-8 overflow-auto">
          {view === "dashboard" && (
            <DashboardView eleves={eleves} setView={setView} onLierEnfant={() => setShowModal(true)} />
          )}
          {view === "enfants" && (
            <EnfantsView eleves={eleves} onLierEnfant={() => setShowModal(true)} onDelierEnfant={handleDelierEnfant} />
          )}
          {view === "parametres" && <ParametresView profile={profile} />}
        </main>
      </div>

      {showModal && (
        <LierEnfantModal
          parentId={parentId}
          onClose={() => setShowModal(false)}
          onSuccess={() => { loadData(); }}
        />
      )}
    </div>
  );
}