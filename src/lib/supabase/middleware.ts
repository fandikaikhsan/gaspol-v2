import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            request.cookies.set(name, value),
          )
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  // Public routes
  const isAuthRoute =
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/reset-password") ||
    pathname.startsWith("/update-password")
  const isAuthCallback = pathname.startsWith("/auth/")
  const isPublicRoute = pathname === "/" || isAuthRoute || isAuthCallback
  const isApiRoute = pathname.startsWith("/api/")

  // If no user and trying to access protected route
  if (!user && !isPublicRoute && !isApiRoute) {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    return NextResponse.redirect(url)
  }

  // If user is logged in and on auth route, redirect to plan
  if (user && isAuthRoute) {
    const url = request.nextUrl.clone()
    url.pathname = "/plan"
    return NextResponse.redirect(url)
  }

  // If user is logged in, check role and phase
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    const { data: userState } = await supabase
      .from("user_state")
      .select("current_phase")
      .eq("user_id", user.id)
      .single()

    const isAdminRoute = pathname.startsWith("/admin")
    const isStudentRoute =
      pathname.startsWith("/plan") ||
      pathname.startsWith("/drill") ||
      pathname.startsWith("/review") ||
      pathname.startsWith("/analytics") ||
      pathname.startsWith("/settings")
    const isOnboarding = pathname.startsWith("/onboarding")

    // Admin route protection
    if (isAdminRoute && profile?.role !== "admin") {
      const url = request.nextUrl.clone()
      url.pathname = "/plan"
      return NextResponse.redirect(url)
    }

    // Student route: if still onboarding, redirect to onboarding
    if (
      isStudentRoute &&
      userState?.current_phase === "ONBOARDING" &&
      !isOnboarding
    ) {
      const url = request.nextUrl.clone()
      url.pathname = "/onboarding"
      return NextResponse.redirect(url)
    }

    // If on onboarding but already past onboarding phase
    if (
      isOnboarding &&
      userState?.current_phase &&
      userState.current_phase !== "ONBOARDING"
    ) {
      const url = request.nextUrl.clone()
      url.pathname = "/plan"
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}
