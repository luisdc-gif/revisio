"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { Sparkles, Eye, EyeOff, Check } from "lucide-react";

type Role = "eleve" | "parent";

const NIVEAUX = [
  "6ème","5ème","4ème","3ème","2nde","1ère","Terminale",
] as const;

function generateCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export default function RegisterPage() {
  const router = useRouter();
  const supabase = useMemo(() => createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  ), []);

  const [fullName, setFullName]   = useState("");
  const [email, setEmail]         = useState("");
  const [password, setPassword]   = useState("");
  const [showPwd, setShowPwd]     = useState(false);
  const [role, setRole]           = useState<Role>("eleve");
  const [niveau, setNiveau]       = useState<string>(NIVEAUX[0]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState<string | null>(null);
  const [info, setInfo]           = useState<string | null>(null);

  const pwdStrength = password.length === 0 ? 0 : password.length < 8 ? 1 : password.length < 12 ? 2 : 3;
  const pwdColors   = ["", "bg-red-400", "bg-amber-400", "bg-emerald-500"];
  const pwdLabels   = ["", "Trop court", "Correct", "Fort"];

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    // 1 — Créer le compte auth
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          role,
          ...(role === "eleve" ? { niveau } : {}),
        },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    if (!data.user) {
      setInfo("Vérifie tes emails pour confirmer ton compte.");
      setLoading(false);
      return;
    }

    // 2 — Générer le code de liaison pour les élèves
    const codeLiaison = role === "eleve" ? generateCode() : null;

    // 3 — Insérer le profil via une route API dédiée
    // pour contourner le RLS côté client
    try {
      const res = await fetch("/api/create-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: data.user.id,
          email: email.toLowerCase().trim(),
          prenom: fullName.trim(),
          role,
          plan: "gratuit",
          ...(role === "eleve" ? { niveau, code_liaison: codeLiaison } : {}),
        }),
      });

      const result = await res.json();
      if (!res.ok) {
        console.error("Erreur création profil:", result.error);
      }
    } catch (err) {
      console.error("Erreur fetch:", err);
    }

    setInfo("Inscription réussie ! Redirection...");
    setTimeout(() => {
      router.push(role === "parent" ? "/parent" : "/dashboard");
      router.refresh();
    }, 1200);
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="border-b border-slate-100">
        <div className="mx-auto flex max-w-lg items-center justify-between px-6 py-4">
          <Link href="/" className="text-xl font-bold tracking-tight text-blue-600">
            Revisio
          </Link>
          <Link href="/auth/login" className="text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors">
            Déjà un compte →
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-50 mb-4">
              <Sparkles size={22} className="text-blue-600" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Créer ton compte</h1>
            <p className="mt-2 text-sm text-slate-500">Rejoins Revisio et transforme tes cours en fiches parfaites.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Nom complet</label>
              <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                placeholder="Marie Dupont" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Adresse e-mail</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                placeholder="marie@exemple.fr" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Mot de passe</label>
              <div className="relative">
                <input type={showPwd ? "text" : "password"} required minLength={8}
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-11 text-sm text-slate-900 outline-none transition focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  placeholder="8 caractères minimum" />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {password.length > 0 && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= pwdStrength ? pwdColors[pwdStrength] : "bg-slate-200"}`} />
                    ))}
                  </div>
                  <p className={`text-[11px] font-medium ${pwdStrength === 1 ? "text-red-500" : pwdStrength === 2 ? "text-amber-500" : "text-emerald-600"}`}>
                    {pwdLabels[pwdStrength]}
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">Je suis</label>
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                {[
                  { value: "eleve" as const, label: "Élève", emoji: "🎒" },
                  { value: "parent" as const, label: "Parent", emoji: "👨‍👩‍👧" },
                ].map((option) => (
                  <label key={option.value}
                    className={`cursor-pointer rounded-lg py-2.5 text-center text-sm font-semibold transition-all ${
                      role === option.value ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                    }`}>
                    <input type="radio" name="role" value={option.value}
                      checked={role === option.value} onChange={() => setRole(option.value)} className="sr-only" />
                    {option.emoji} {option.label}
                  </label>
                ))}
              </div>
            </div>

            {role === "eleve" && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Niveau scolaire</label>
                <select value={niveau} onChange={(e) => setNiveau(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:bg-white focus:border-blue-500">
                  {NIVEAUX.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            )}

            {role === "parent" && (
              <div className="rounded-xl bg-orange-50 border border-orange-100 px-4 py-3 text-xs text-orange-700 leading-relaxed">
                <strong>Compte parent :</strong> après inscription, liez le compte de votre enfant depuis votre dashboard via son code de liaison.
              </div>
            )}

            {role === "eleve" && (
              <div className="rounded-xl bg-blue-50 border border-blue-100 px-4 py-3 text-xs text-blue-700 leading-relaxed">
                <strong>Compte élève :</strong> un code de liaison sera généré automatiquement pour vos parents.
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">{error}</div>
            )}
            {info && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-100 px-4 py-3 text-sm text-emerald-700 flex items-center gap-2">
                <Check size={15} /> {info}
              </div>
            )}

            <button type="submit" disabled={loading || pwdStrength < 1}
              className="w-full rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-500/25 transition hover:-translate-y-0.5 hover:bg-blue-700 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0">
              {loading ? "Création en cours..." : "Créer mon compte"}
            </button>

            <p className="text-center text-xs text-slate-400">
              En créant un compte, tu acceptes nos{" "}
              <span className="underline cursor-pointer hover:text-slate-600">CGU</span>
              {" "}et notre{" "}
              <span className="underline cursor-pointer hover:text-slate-600">politique de confidentialité</span>.
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}