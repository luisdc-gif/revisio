import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const { contenu, matiere, niveau, difficulte = "moyen" } = await req.json();

    if (!contenu || !matiere || !niveau) {
      return NextResponse.json(
        { error: "Contenu, matière et niveau sont requis." },
        { status: 400 }
      );
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 1200,
      messages: [
        {
          role: "system",
          content: `Tu es un professeur expert qui crée des exercices de révision pour des élèves français.
RÈGLES ABSOLUES :
- Les exercices sont basés UNIQUEMENT sur le contenu du cours fourni. Tu n'inventes rien.
- Tu réponds UNIQUEMENT en JSON valide. Aucun texte avant ou après le JSON. Aucun markdown.
- Les questions doivent vraiment aider l'élève à comprendre et mémoriser, pas juste réciter.`,
        },
        {
          role: "user",
          content: `Crée 5 exercices de niveau ${difficulte} pour un élève de ${niveau} en ${matiere}.

Cours :
---
${contenu}
---

Réponds UNIQUEMENT avec ce JSON (rien d'autre) :
{
  "exercices": [
    {
      "question": "La question claire et précise",
      "type": "redaction",
      "reponse": "La réponse détaillée et pédagogique",
      "indice": "Un petit indice si l'élève bloque"
    }
  ]
}

Les types possibles : "redaction", "vrai_faux", "definition".
Assure-toi que le JSON est valide et complet.`,
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content || "";

    let exercices;
    try {
      const clean = raw
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();
      exercices = JSON.parse(clean);
    } catch {
      return NextResponse.json(
        { error: "L'IA a retourné un format invalide. Réessaie." },
        { status: 500 }
      );
    }

    return NextResponse.json(exercices);
  } catch (error: unknown) {
    console.error("Erreur API generer-exercices:", error);
    const message =
      error instanceof Error ? error.message : "Erreur inconnue";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}