import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { auth } from "@/lib/auth"

export default auth((req) => {
  // Check if the request is for a protected dashboard route
  if (req.nextUrl.pathname.startsWith("/dashboard")) {
    // If no session, redirect to signin
    if (!req.auth) {
      const signInUrl = new URL("/auth/signin", req.url)
      signInUrl.searchParams.set("callbackUrl", req.url)
      return NextResponse.redirect(signInUrl)
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/dashboard/:path*"]
}