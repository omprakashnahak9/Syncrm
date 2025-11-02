'use client'

import Image from 'next/image'
import Link from 'next/link'

export function HeroSection() {
  return (
    <section className="w-full py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto text-center">
        {/* Subheading */}
        <div className="mb-6">
          <span className="inline-block px-4 py-2 bg-gradient-to-r from-[#E9D5FF] to-[#C084FC] text-[#111111] font-semibold rounded-full border-2 border-[#111111] shadow-[2px_2px_0px_0px_#111111]">
            The #1 AI - Powered Calling CRM Solution
          </span>
        </div>

        {/* Main Heading */}
        <h1 className="text-5xl md:text-7xl font-comic font-bold text-[#7C3AED] mb-8 leading-tight">
          SynCRM<br />
          Where AI Talks, Deals Close.
        </h1>

        {/* Subtext */}
        <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
          Revolutionize your sales with AI-powered calling automation. 
          Close more deals, boost conversions, and streamline your entire sales process.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
          <Link href="/auth/signup" className="px-8 py-4 bg-[#111111] text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors shadow-[3px_3px_0px_0px_#666666] text-lg">
            Get Started
          </Link>
          <Link href="/dashboard" className="px-8 py-4 bg-white border-2 border-[#111111] text-[#111111] font-semibold rounded-xl hover:bg-gray-50 transition-colors shadow-[3px_3px_0px_0px_#111111] text-lg">
            Try it out
          </Link>
        </div>

        {/* Dashboard Preview */}
        <div className="relative max-w-5xl mx-auto">
          <div className="bg-white border-2 border-[#111111] rounded-2xl shadow-[4px_4px_0px_0px_#111111] p-6 transform rotate-1">
            <div className="bg-gray-50 border-2 border-gray-300 rounded-xl p-4 min-h-[400px] relative overflow-hidden">
              {/* Mock Dashboard Content */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-full">
                {/* Left Column - Contact List */}
                <div className="bg-white border border-gray-200 rounded-lg p-3">
                  <div className="text-sm font-semibold mb-3 text-gray-700">Contacts</div>
                  <div className="space-y-2">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded">
                        <div className="w-6 h-6 bg-gradient-to-r from-[#BBF7D0] to-[#86EFAC] rounded-full border border-gray-300"></div>
                        <div className="text-xs text-gray-600">Contact {i}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Middle Column - Details */}
                <div className="bg-white border border-gray-200 rounded-lg p-3">
                  <div className="text-sm font-semibold mb-3 text-gray-700">Details</div>
                  <div className="space-y-3">
                    <div className="h-4 bg-gray-200 rounded"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    <div className="mt-4">
                      <div className="text-xs text-gray-500 mb-1">Status</div>
                      <div className="inline-block px-2 py-1 bg-[#FEF08A] border border-gray-300 rounded text-xs">Active</div>
                    </div>
                  </div>
                </div>

                {/* Right Column - Activity */}
                <div className="bg-white border border-gray-200 rounded-lg p-3">
                  <div className="text-sm font-semibold mb-3 text-gray-700">Activity</div>
                  <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="p-2 bg-gray-50 rounded text-xs text-gray-600">
                        Activity item {i}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}