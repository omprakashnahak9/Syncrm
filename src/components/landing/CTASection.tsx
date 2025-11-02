'use client'

import Link from 'next/link'

export function CTASection() {
  const integrationTags = [
    { name: 'Slack', color: 'from-[#E9D5FF] to-[#C084FC]', rotation: 'rotate-12' },
    { name: 'Gmail', color: 'from-[#FED7D7] to-[#FCA5A5]', rotation: '-rotate-6' },
    { name: 'Zapier', color: 'from-[#FEF08A] to-[#FDE047]', rotation: 'rotate-3' },
    { name: 'Stripe', color: 'from-[#BFDBFE] to-[#93C5FD]', rotation: '-rotate-12' },
    { name: 'HubSpot', color: 'from-[#BBF7D0] to-[#86EFAC]', rotation: 'rotate-6' },
    { name: 'Salesforce', color: 'from-[#E9D5FF] to-[#C084FC]', rotation: '-rotate-3' },
    { name: 'Notion', color: 'from-[#D1D5DB] to-[#9CA3AF]', rotation: 'rotate-9' },
    { name: 'Airtable', color: 'from-[#FED7D7] to-[#FCA5A5]', rotation: '-rotate-9' }
  ]

  return (
    <section className="w-full py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        {/* Main CTA */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-6xl font-bold text-[#111111] mb-8 leading-tight">
            Take Control —<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C084FC] to-[#E9D5FF]">
              Own your CRM
            </span>
          </h2>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <Link href="/auth/signup" className="px-8 py-4 bg-[#111111] text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors shadow-[4px_4px_0px_0px_#666666] text-lg">
              Get Started
            </Link>
            <Link href="/dashboard" className="px-8 py-4 bg-white border-2 border-[#111111] text-[#111111] font-semibold rounded-xl hover:bg-gray-50 transition-colors shadow-[4px_4px_0px_0px_#111111] text-lg">
              Try it out
            </Link>
          </div>
        </div>

        {/* Integration Tags - Scattered Layout */}
        <div className="relative h-64 mb-16">
          {integrationTags.map((tag, index) => (
            <div
              key={index}
              className={`absolute bg-gradient-to-r ${tag.color} border-2 border-[#111111] rounded-xl px-4 py-2 shadow-[2px_2px_0px_0px_#111111] transform ${tag.rotation} font-semibold text-[#111111]`}
              style={{
                left: `${10 + (index * 12) % 80}%`,
                top: `${20 + (index * 15) % 60}%`,
              }}
            >
              {tag.name}
            </div>
          ))}
        </div>

        {/* Additional Features Highlight */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white border-2 border-[#111111] rounded-2xl p-8 shadow-[4px_4px_0px_0px_#111111] transform rotate-1">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-[#BBF7D0] to-[#86EFAC] border-2 border-[#111111] rounded-xl flex items-center justify-center text-xl">
                🔧
              </div>
              <h3 className="text-xl font-bold text-[#111111]">Self-Hosted</h3>
            </div>
            <p className="text-gray-700">
              Deploy on your own infrastructure. Complete control over your data and privacy.
            </p>
          </div>

          <div className="bg-white border-2 border-[#111111] rounded-2xl p-8 shadow-[4px_4px_0px_0px_#111111] transform -rotate-1">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-[#E9D5FF] to-[#C084FC] border-2 border-[#111111] rounded-xl flex items-center justify-center text-xl">
                ⚡
              </div>
              <h3 className="text-xl font-bold text-[#111111]">Lightning Fast</h3>
            </div>
            <p className="text-gray-700">
              Built with modern technologies for blazing fast performance and smooth user experience.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}