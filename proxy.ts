import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";

export async function proxy(request: NextRequest) {
  const response = await updateSession(request);
  const protectedPrefixes = [
    "/dashboard",
    "/clients",
    "/requests",
    "/templates",
    "/schedules",
    "/documents",
    "/reminders",
    "/communications",
    "/analytics",
    "/notifications",
    "/settings",
  ];
  const isProtected = protectedPrefixes.some((prefix) =>
    request.nextUrl.pathname === prefix ||
    request.nextUrl.pathname.startsWith(`${prefix}/`)
  );
  if (!isProtected) return response;

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
