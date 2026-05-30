import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Client admin qui bypasse le RLS
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, email, prenom, role, plan, niveau, code_liaison } = body;

    if (!id || !email || !role) {
      return NextResponse.json({ error: "Données manquantes." }, { status: 400 });
    }

    const { error } = await supabaseAdmin
      .from("profiles")
      .upsert({
        id,
        email,
        prenom,
        role,
        plan: plan || "gratuit",
        ...(role === "eleve" ? { niveau, code_liaison } : {}),
      });

    if (error) {
      console.error("Erreur insert profil:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Erreur route create-profile:", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}