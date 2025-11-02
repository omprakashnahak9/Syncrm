import { Header } from '@/components/landing/Header'
import { Footer } from '@/components/landing/Footer'
import { Calendar, Tag, Users, Zap } from 'lucide-react'

export default function UpdatesPage() {
  const updates = [
    {
      version: 'v2.4.0',
      date: 'November 1, 2024',
      type: 'Major Release',
      color: 'from-[#E9D5FF] to-[#C084FC]',
      borderColor: 'border-purple-400',
      features: [
        'New Kanban board view for deals',
        'Advanced email templates',
        'Bulk contact import improvements',
        'Performance optimizations'
      ],
      bugFixes: [
        'Fixed contact search issues',
        'Resolved email sync problems',
        'Improved mobile responsiveness'
      ]
    },
    {
      version: 'v2.3.2',
      date: 'October 15, 2024',
      type: 'Bug Fix',
      color: 'from-[#BBF7D0] to-[#86EFAC]',
      borderColor: 'border-green-400',
      features: [
        'Enhanced automation triggers',
        'New dashboard widgets'
      ],
      bugFixes: [
        'Fixed data export functionality',
        'Resolved calendar sync issues',
        'Improved error handling'
      ]
    },
    {
      version: 'v2.3.0',
      date: 'September 28, 2024',
      type: 'Feature Release',
      color: 'from-[#BFDBFE] to-[#93C5FD]',
      borderColor: 'border-blue-400',
      features: [
        'Dark mode support',
        'Custom field types',
        'API rate limiting',
        'Webhook improvements'
      ],
      bugFixes: [
        'Fixed user permission issues',
        'Resolved notification problems',
        'Improved data validation'
      ]
    },
    {
      version: 'v2.2.1',
      date: 'September 10, 2024',
      type: 'Hotfix',
      color: 'from-[#FED7D7] to-[#FCA5A5]',
      borderColor: 'border-red-400',
      features: [],
      bugFixes: [
        'Critical security patch',
        'Fixed database migration issues',
        'Resolved login problems'
      ]
    }
  ]

  const roadmapItems = [
    {
      title: 'Mobile App',
      status: 'In Progress',
      color: 'from-[#FEF08A] to-[#FDE047]',
      description: 'Native iOS and Android applications'
    },
    {
      title: 'Advanced Analytics',
      status: 'Planned',
      color: 'from-[#E9D5FF] to-[#C084FC]',
      description: 'Detailed reporting and insights'
    },
    {
      title: 'AI Assistant',
      status: 'Research',
      color: 'from-[#BFDBFE] to-[#93C5FD]',
      description: 'AI-powered customer insights'
    }
  ]

  return (
    <div className="min-h-screen bg-white font-['Poppins',sans-serif] text-[#111111]">
      <Header />
      
      <main className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <div className="mb-6">
              <span className="inline-block px-4 py-2 bg-gradient-to-r from-[#BFDBFE] to-[#93C5FD] text-[#111111] font-semibold rounded-full border-2 border-[#111111] shadow-[2px_2px_0px_0px_#111111]">
                Updates & Changelog
              </span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-[#111111] mb-8 leading-tight">
              What's new in<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C084FC] to-[#E9D5FF]">
                Twenty
              </span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Stay up to date with the latest features, improvements, and bug fixes.
            </p>
          </div>

          {/* Latest Update Highlight */}
          <div className="bg-gradient-to-r from-[#E9D5FF] to-[#C084FC] border-2 border-purple-400 rounded-2xl p-8 mb-16 shadow-[4px_4px_0px_0px_#111111] transform -rotate-1">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
                <Zap className="w-6 h-6 text-[#111111]" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-[#111111]">Latest Release: v2.4.0</h2>
                <p className="text-gray-700">Major improvements to the user experience</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-bold text-[#111111] mb-2">🎉 New Features</h4>
                <ul className="space-y-1 text-gray-700">
                  <li>• Kanban board view for deals</li>
                  <li>• Advanced email templates</li>
                  <li>• Bulk contact import</li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-[#111111] mb-2">🐛 Bug Fixes</h4>
                <ul className="space-y-1 text-gray-700">
                  <li>• Contact search improvements</li>
                  <li>• Email sync fixes</li>
                  <li>• Mobile responsiveness</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Updates Timeline */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-[#111111] mb-8 text-center">Recent Updates</h2>
            <div className="space-y-8">
              {updates.map((update, index) => (
                <div
                  key={index}
                  className={`bg-gradient-to-br ${update.color} border-2 ${update.borderColor} rounded-2xl p-6 shadow-[3px_3px_0px_0px_#111111] transform hover:scale-105 transition-transform duration-200 ${
                    index % 2 === 0 ? 'rotate-1' : '-rotate-1'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                    <div className="flex items-center space-x-4 mb-4 md:mb-0">
                      <div className="w-12 h-12 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
                        <Tag className="w-6 h-6 text-[#111111]" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-[#111111]">{update.version}</h3>
                        <p className="text-gray-700">{update.type}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>{update.date}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {update.features.length > 0 && (
                      <div>
                        <h4 className="font-bold text-[#111111] mb-3">✨ New Features</h4>
                        <ul className="space-y-2">
                          {update.features.map((feature, featureIndex) => (
                            <li key={featureIndex} className="bg-white border border-gray-300 rounded-lg p-2 text-gray-700">
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {update.bugFixes.length > 0 && (
                      <div>
                        <h4 className="font-bold text-[#111111] mb-3">🔧 Bug Fixes</h4>
                        <ul className="space-y-2">
                          {update.bugFixes.map((fix, fixIndex) => (
                            <li key={fixIndex} className="bg-white border border-gray-300 rounded-lg p-2 text-gray-700">
                              {fix}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Roadmap Section */}
          <div className="bg-gray-50 border-2 border-[#111111] rounded-2xl p-8 shadow-[4px_4px_0px_0px_#111111] transform rotate-1">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-[#111111] mb-4">What's Coming Next</h2>
              <p className="text-gray-600">Here's what we're working on for future releases</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {roadmapItems.map((item, index) => (
                <div
                  key={index}
                  className={`bg-gradient-to-br ${item.color} border-2 border-[#111111] rounded-xl p-6 shadow-[2px_2px_0px_0px_#111111] transform hover:scale-105 transition-transform duration-200`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-bold text-[#111111]">{item.title}</h4>
                    <span className="px-3 py-1 bg-white border border-[#111111] rounded-full text-xs font-semibold">
                      {item.status}
                    </span>
                  </div>
                  <p className="text-gray-700">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}