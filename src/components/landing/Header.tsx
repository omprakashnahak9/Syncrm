'use client'

import Link from 'next/link'

export function Header() {
  return (
    <header className="w-full bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="text-2xl font-bold text-[#111111]">
              Twenty
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link href="/docs" className="text-[#111111] hover:text-gray-600 font-medium transition-colors">
              Docs
            </Link>
            <span className="text-gray-400">|</span>
            <Link href="/pricing" className="text-[#111111] hover:text-gray-600 font-medium transition-colors">
              Pricing
            </Link>
            <span className="text-gray-400">|</span>
            <Link href="/updates" className="text-[#111111] hover:text-gray-600 font-medium transition-colors">
              Updates
            </Link>
            <span className="text-gray-400">|</span>
            <Link href="/github" className="text-[#111111] hover:text-gray-600 font-medium transition-colors">
              GitHub
            </Link>
          </nav>

          {/* Auth Buttons */}
          <div className="flex items-center space-x-4">
            <Link href="/auth/signin" className="text-[#111111] hover:text-gray-600 font-medium transition-colors">
              Sign In
            </Link>
            <Link 
              href="/auth/signup" 
              className="px-6 py-2 bg-white border-2 border-[#111111] text-[#111111] font-semibold rounded-xl hover:bg-gray-50 transition-colors shadow-[2px_2px_0px_0px_#111111]"
            >
              Get Started
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}