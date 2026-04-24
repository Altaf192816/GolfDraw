import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Missing Supabase environment variables.");
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  const protectedRoutes = [
    "/dashboard",
    "/admin",
    "/donate",
    "/draws",
    "/subscribe",
  ];
  const authRoutes = ["/login", "/signup"];
  const publicOnlyRoutes = ["/"];

  const isProtectedRoute = protectedRoutes.some((r) => pathname.startsWith(r));
  const isAuthRoute = authRoutes.some((r) => pathname.startsWith(r));
  const isPublicOnly = publicOnlyRoutes.includes(pathname);

  // Not logged in + protected route → login
  if (!user && isProtectedRoute) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Not logged in + auth route → stay (show login/signup)
  if (!user && isAuthRoute) {
    return supabaseResponse;
  }

  // Logged in user — check role
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    const isAdmin = profile?.role === "admin";

    // Admin trying to visit homepage, login, signup, or user dashboard
    // redirect to admin dashboard
    if (
      isAdmin &&
      (isPublicOnly || isAuthRoute || pathname.startsWith("/dashboard"))
    ) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }

    // Regular user trying to visit homepage or auth routes
    // redirect to dashboard
    if (!isAdmin && (isPublicOnly || isAuthRoute)) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    // Regular user trying to visit admin routes dashboard
    if (!isAdmin && pathname.startsWith("/admin")) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
