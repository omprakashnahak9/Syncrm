'use client'

import { Upload, Database, Zap } from 'lucide-react'

export function OperatingSystemSection() {
  const features = [
    {
      title: 'Import',
      description: 'Bring all your data from any source',
      icon: Upload,
      color: 'from-[#BBF7D0] to-[#86EFAC]',
      borderColor: 'border-green-400'
    },
    {
      title: 'Centralize',
      description: 'One place for all customer information',
      icon: Database,
      color: 'from-[#BFDBFE] to-[#93C5FD]',
      borderColor: 'border-blue-400'
    },
    {
      title: 'Automate',
      description: 'Smart workflows that work for you',
      icon: Zap,
      color: 'from-[#E9D5FF] to-[#C084FC]',
      borderColor: 'border-purple-400'
    }
  ]

  return (
    <section className="w-full py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        {/* Section Title */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-[#111111] mb-6 leading-tight">
            An Operating System<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C084FC] to-[#E9D5FF]">
              for your customer data
            </span>
          </h2>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const IconComponent = feature.icon
            return (
              <div
                key={index}
                className={`bg-gradient-to-br ${feature.color} border-2 ${feature.borderColor} rounded-2xl p-8 shadow-[4px_4px_0px_0px_#111111] transform hover:scale-105 transition-transform duration-200`}
              >
                {/* Icon */}
                <div className="mb-6">
                  <div className="w-16 h-16 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
                    <IconComponent className="w-8 h-8 text-[#111111]" />
                  </div>
                </div>

                {/* Content */}
                <h3 className="text-2xl font-bold text-[#111111] mb-4">
                  {feature.title}
                </h3>
                <p className="text-gray-700 text-lg leading-relaxed">
                  {feature.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}