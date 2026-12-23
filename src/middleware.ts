import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { hardened } from "@/lib/supabase/cookies";

// Protege o estúdio (/admin). Renova a sessão do Supabase nos cookies e:
//  - sem login do dono → manda para /admin/login
//  - com senha temporária → manda para /admin/conta até trocar
//  - já logado e abrindo /admin/login → manda para /admin

function owner() {
  return process.env.OWNER_EMAIL?.trim().toLowerCase() || "";
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL)!,
    (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_PUBLISHABLE_KEY)!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(list: { name: string; value: string; options: CookieOptions }[]) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, hardened(options)));
        }
      }
    }
  );

  const {
    data: { user }
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isOwner = !!user?.email && !!owner() && user.email.toLowerCase() === owner();
  const mustChange = isOwner && user?.app_metadata?.must_change_password === true;

  const redirect = (to: string) => {
    const url = request.nextUrl.clone();
    url.pathname = to;
    url.search = "";
    const res = NextResponse.redirect(url);
    response.cookies.getAll().forEach((c) => res.cookies.set(c));
    return res;
  };

  if (path === "/admin/login") {
    if (isOwner) return redirect(mustChange ? "/admin/conta" : "/admin");
    return response;
  }

  if (!isOwner) return redirect("/admin/login");
  if (mustChange && path !== "/admin/conta") return redirect("/admin/conta");

  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"]
};
