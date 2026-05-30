import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const { pathname } = req.nextUrl;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return req.cookies.getAll(); },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            req.cookies.set(name, value);
            res.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const { data: { session } } = await supabase.auth.getSession();

  // Pas connecté → redirige vers login
  if (!session) {
    if (pathname.startsWith("/dashboard") || pathname.startsWith("/parent")) {
      const url = req.nextUrl.clone();
      url.pathname = "/auth/login";
      return NextResponse.redirect(url);
    }
    return res;
  }

  // Connecté + page auth → redirige vers dashboard par défaut
  // La page register/login se charge de rediriger vers le bon dashboard selon le rôle
  if (pathname.startsWith("/auth")) {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  // Toutes les autres routes protégées → laisser passer
  // La redirection selon le rôle est gérée dans les pages elles-mêmes
  return res;
}

export const config = {
  matcher: ["/dashboard/:path*", "/parent/:path*", "/auth/:path*"],
};