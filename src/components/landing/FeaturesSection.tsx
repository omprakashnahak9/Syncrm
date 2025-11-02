'use client'

import { CheckSquare, Kanban, FileText, Mail, Workflow, Moon, Sparkles, Zap } from 'lucide-react'

export function FeaturesSection() {
  const features = [
    {
      title: 'Tasks',
      description: 'Organize and track everything',
      icon: CheckSquare,
      color: 'from-[#FEF08A] to-[#FDE047]',
      label: null
    },
    {
      title: 'Kanban views',
      description: 'Visual project management',
      icon: Kanban,
      color: 'from-[#BFDBFE] to-[#93C5FD]',
      label: null
    },
    {
      title: 'Notes',
      description: 'Capture important details',
      icon: FileText,
      color: 'from-[#BBF7D0] to-[#86EFAC]',
      label: 'New Feature'
    },
    {
      title: 'Email',
      description: 'Integrated communication',
      icon: Mail,
      color: 'from-[#FED7D7] to-[#FCA5A5]',
      label: null
    },
    {
      title: 'Automations',
      description: 'Smart workflows',
      icon: Workflow,
      color: 'from-[#E9D5FF] to-[#C084FC]',
      label: 'Beta'
    },
    {
      title: 'Dark mode',
      description: 'Easy on the eyes',
      icon: Moon,
      color: 'from-[#D1D5DB] to-[#9CA3AF]',
      label: null
    }
  ]

  return (
    <section className="w-full py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Section Title */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-[#111111] mb-6 leading-tight">
            Plus all the features<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C084FC] to-[#E9D5FF]">
              of a great CRM
            </span>
          </h2>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const IconComponent = feature.icon
            return (
              <div
                key={index}
                className={`relative bg-gradient-to-br ${feature.color} border-2 border-[#111111] rounded-2xl p-6 shadow-[3px_3px_0px_0px_#111111] transform hover:scale-105 transition-transform duration-200`}
              >
                {/* Label */}
                {feature.label && (
                  <div className="absolute -top-2 -right-2 bg-[#111111] text-white px-3 py-1 rounded-full text-xs font-semibold transform rotate-12 shadow-[2px_2px_0px_0px_#666666]">
                    {feature.label}
                  </div>
                )}

                {/* Icon */}
                <div className="mb-4">
                  <div className="w-12 h-12 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
                    <IconComponent className="w-6 h-6 text-[#111111]" />
                  </div>
                </div>

                {/* Content */}
                <h3 className="text-xl font-bold text-[#111111] mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            )
          })}
        </div>

        {/* Additional Feature Showcase */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left - Mock Interface */}
          <div className="bg-white border-2 border-[#111111] rounded-2xl p-6 shadow-[4px_4px_0px_0px_#111111] transform -rotate-1">
            <div className="bg-gray-50 border border-gray-300 rounded-xl p-4 min-h-[300px]">
              <div className="flex items-center justify-between mb-4">
                <div className="text-sm font-semibold text-gray-700">Pipeline View</div>
                <div className="flex space-x-1">
                  <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 h-full">
                {['Leads', 'Qualified', 'Closed'].map((stage, i) => (
                  <div key={i} className="bg-white border border-gray-200 rounded-lg p-3">
                    <div className="text-xs font-semibold mb-2 text-gray-600">{stage}</div>
                    <div className="space-y-2">
                      {[1, 2].map((item) => (
                        <div key={item} className="p-2 bg-gradient-to-r from-[#E9D5FF] to-[#C084FC] border border-purple-300 rounded text-xs">
                          Deal {item}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right - Feature List */}
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-[#BBF7D0] to-[#86EFAC] border-2 border-green-400 rounded-2xl p-6 shadow-[3px_3px_0px_0px_#111111]">
              <div className="flex items-center space-x-3 mb-3">
                <Sparkles className="w-6 h-6 text-[#111111]" />
                <h4 className="text-lg font-bold text-[#111111]">Smart Insights</h4>
              </div>
              <p className="text-gray-700">AI-powered analytics to understand your customers better</p>
            </div>

            <div className="bg-gradient-to-r from-[#BFDBFE] to-[#93C5FD] border-2 border-blue-400 rounded-2xl p-6 shadow-[3px_3px_0px_0px_#111111]">
              <div className="flex items-center space-x-3 mb-3">
                <Zap className="w-6 h-6 text-[#111111]" />
                <h4 className="text-lg font-bold text-[#111111]">Lightning Fast</h4>
              </div>
              <p className="text-gray-700">Built for speed with modern web technologies</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}