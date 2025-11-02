import { Suspense } from "react"
import { SigninForm } from "@/components/auth/signin-form"
import { Zap } from "lucide-react"
import Link from "next/link"

function SigninContent() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-6">
        {/* Logo */}
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-full">
              <Zap className="text-primary h-5 w-5" />
            </div>
            <span className="text-2xl font-bold">SyncRM</span>
          </Link>
        </div>

        {/* Sign in form */}
        <Suspense fallback={<div className="text-center">Loading...</div>}>
          <SigninForm />
        </Suspense>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function SigninPage() {
  return <SigninContent />
}