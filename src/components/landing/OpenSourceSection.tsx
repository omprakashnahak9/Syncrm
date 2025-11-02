'use client'

import { Users, Map, Shield } from 'lucide-react'

export function OpenSourceSection() {
  const benefits = [
    {
      title: 'Thriving Community',
      description: 'Join thousands of developers building the future of CRM together',
      icon: Users,
      color: 'from-[#E9D5FF] to-[#C084FC]',
      borderColor: 'border-purple-400'
    },
    {
      title: 'Open Roadmap',
      description: 'Transparent development process with community-driven features',
      icon: Map,
      color: 'from-[#BFDBFE] to-[#93C5FD]',
      borderColor: 'border-blue-400'
    },
    {
      title: 'Secured by Design',
      description: 'Open source means security through transparency and peer review',
      icon: Shield,
      color: 'from-[#BBF7D0] to-[#86EFAC]',
      borderColor: 'border-green-400'
    }
  ]

  return (
    <section className="w-full py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-[#111111] mb-6 leading-tight">
            The Power of<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C084FC] to-[#E9D5FF]">
              Open Source
            </span>
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            You own, not rent, the software.
          </p>
        </div>

        {/* Benefits Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {benefits.map((benefit, index) => {
            const IconComponent = benefit.icon
            return (
              <div
                key={index}
                className={`bg-gradient-to-br ${benefit.color} border-2 ${benefit.borderColor} rounded-2xl p-8 shadow-[4px_4px_0px_0px_#111111] transform hover:scale-105 transition-transform duration-200`}
              >
                {/* Icon Container */}
                <div className="mb-6">
                  <div className="w-20 h-20 bg-white border-2 border-[#111111] rounded-2xl flex items-center justify-center shadow-[3px_3px_0px_0px_#111111] transform -rotate-3">
                    <IconComponent className="w-10 h-10 text-[#111111]" />
                  </div>
                </div>

                {/* Content */}
                <h3 className="text-2xl font-bold text-[#111111] mb-4">
                  {benefit.title}
                </h3>
                <p className="text-gray-700 text-lg leading-relaxed">
                  {benefit.description}
                </p>
              </div>
            )
          })}
        </div>

        {/* Additional Visual Element */}
        <div className="mt-16 text-center">
          <div className="inline-block bg-white border-2 border-[#111111] rounded-2xl p-8 shadow-[4px_4px_0px_0px_#111111] transform rotate-1">
            <div className="flex items-center justify-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-[#E9D5FF] to-[#C084FC] border-2 border-[#111111] rounded-full flex items-center justify-center">
                <span className="text-xl">🚀</span>
              </div>
              <div className="text-2xl font-bold text-[#111111]">100% Open Source</div>
            </div>
            <p className="text-gray-600 max-w-md">
              Every line of code is available on GitHub. Fork it, modify it, make it yours.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}