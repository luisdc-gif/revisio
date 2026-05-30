import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const { contenu, matiere, niveau } = await req.json();

    if (!contenu || !matiere || !niveau) {
      return NextResponse.json(
        { error: "Contenu, matière et niveau sont requis." },
        { status: 400 }
      );
    }

    if (contenu.length < 20) {
      return NextResponse.json(
        { error: "Le cours est trop court pour générer une fiche." },
        { status: 400 }
      );
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 1500,
      messages: [
        {
          role: "system",
          content: `Tu es un assistant pédagogique expert qui aide les élèves français à réviser.
Tu génères des fiches de révision structurées, claires et adaptées au niveau de l'élève.
RÈGLES ABSOLUES :
- Tu te bases UNIQUEMENT sur le contenu du cours fourni par l'élève. Tu n'inventes rien.
- Si une information n'est pas dans le cours, tu ne l'ajoutes pas.
- Tu utilises le programme officiel de l'Éducation Nationale française comme référence de structure.
- Tu écris en français simple et accessible pour un élève de ${niveau}.
- Tu ne fais jamais les devoirs à la place de l'élève : tu structures, tu expliques, tu résumes.`,
        },
        {
          role: "user",
          content: `Génère une fiche de révision complète pour un élève de ${niveau} en ${matiere}.

Voici le contenu de son cours :
---
${contenu}
---

La fiche doit contenir exactement ces sections :

## 📌 Points clés à retenir
(liste des 3 à 7 points essentiels du cours)

## 📖 Définitions importantes
(les termes clés avec leur définition, basés uniquement sur le cours)

## 🗂 Résumé structuré
(résumé clair et organisé du cours en 5 à 10 lignes)

## ⚠️ Points souvent mal compris
(2 à 3 points sur lesquels les élèves font souvent des erreurs)

## 💡 Astuce mémo
(une astuce courte pour retenir l'essentiel)

Utilise un langage simple, adapté à un élève de ${niveau}. Sois précis et concis.`,
        },
      ],
    });

    const ficheContenu = completion.choices[0]?.message?.content;

    if (!ficheContenu) {
      return NextResponse.json(
        { error: "L'IA n'a pas pu générer de fiche." },
        { status: 500 }
      );
    }

    return NextResponse.json({ contenu: ficheContenu });
  } catch (error: unknown) {
    console.error("Erreur API generer-fiche:", error);
    const message =
      error instanceof Error ? error.message : "Erreur inconnue";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}