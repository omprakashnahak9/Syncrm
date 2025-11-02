import { Header } from '@/components/landing/Header'
import { Footer } from '@/components/landing/Footer'
import { Book, Code, Rocket, Settings } from 'lucide-react'

export default function DocsPage() {
  const docSections = [
    {
      title: 'Getting Started',
      description: 'Quick setup and installation guide',
      icon: Rocket,
      color: 'from-[#BBF7D0] to-[#86EFAC]',
      articles: ['Installation', 'Configuration', 'First Steps', 'Basic Setup']
    },
    {
      title: 'API Reference',
      description: 'Complete API documentation',
      icon: Code,
      color: 'from-[#BFDBFE] to-[#93C5FD]',
      articles: ['Authentication', 'Contacts API', 'Deals API', 'Webhooks']
    },
    {
      title: 'User Guide',
      description: 'How to use Twenty effectively',
      icon: Book,
      color: 'from-[#E9D5FF] to-[#C084FC]',
      articles: ['Dashboard Overview', 'Managing Contacts', 'Pipeline Setup', 'Automations']
    },
    {
      title: 'Advanced',
      description: 'Advanced configuration and customization',
      icon: Settings,
      color: 'from-[#FEF08A] to-[#FDE047]',
      articles: ['Custom Fields', 'Integrations', 'Self-hosting', 'Performance']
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
              <span className="inline-block px-4 py-2 bg-gradient-to-r from-[#E9D5FF] to-[#C084FC] text-[#111111] font-semibold rounded-full border-2 border-[#111111] shadow-[2px_2px_0px_0px_#111111]">
                Documentation
              </span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-[#111111] mb-8 leading-tight">
              Everything you need<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C084FC] to-[#E9D5FF]">
                to get started
              </span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Comprehensive guides, API references, and tutorials to help you build amazing things with Twenty.
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-16">
            <div className="relative">
              <input
                type="text"
                placeholder="Search documentation..."
                className="w-full px-6 py-4 text-lg border-2 border-[#111111] rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-400 shadow-[3px_3px_0px_0px_#111111]"
              />
              <button className="absolute right-3 top-1/2 transform -translate-y-1/2 px-4 py-2 bg-[#111111] text-white rounded-xl hover:bg-gray-800 transition-colors">
                Search
              </button>
            </div>
          </div>

          {/* Documentation Sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            {docSections.map((section, index) => {
              const IconComponent = section.icon
              return (
                <div
                  key={index}
                  className={`bg-gradient-to-br ${section.color} border-2 border-[#111111] rounded-2xl p-8 shadow-[4px_4px_0px_0px_#111111] transform hover:scale-105 transition-transform duration-200 ${
                    index % 2 === 0 ? 'rotate-1' : '-rotate-1'
                  }`}
                >
                  <div className="flex items-center space-x-4 mb-6">
                    <div className="w-16 h-16 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
                      <IconComponent className="w-8 h-8 text-[#111111]" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-[#111111]">{section.title}</h3>
                      <p className="text-gray-700">{section.description}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    {section.articles.map((article, articleIndex) => (
                      <div
                        key={articleIndex}
                        className="bg-white border border-gray-300 rounded-xl p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                      >
                        <span className="text-[#111111] font-medium">{article}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Quick Links */}
          <div className="bg-gray-50 border-2 border-[#111111] rounded-2xl p-8 shadow-[4px_4px_0px_0px_#111111] transform rotate-1">
            <h2 className="text-3xl font-bold text-[#111111] mb-6 text-center">Quick Links</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-r from-[#BBF7D0] to-[#86EFAC] border-2 border-[#111111] rounded-xl flex items-center justify-center mx-auto mb-3 shadow-[2px_2px_0px_0px_#111111]">
                  🚀
                </div>
                <h4 className="font-bold text-[#111111] mb-2">5-Minute Setup</h4>
                <p className="text-gray-600 text-sm">Get Twenty running in minutes</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-r from-[#BFDBFE] to-[#93C5FD] border-2 border-[#111111] rounded-xl flex items-center justify-center mx-auto mb-3 shadow-[2px_2px_0px_0px_#111111]">
                  📚
                </div>
                <h4 className="font-bold text-[#111111] mb-2">Tutorials</h4>
                <p className="text-gray-600 text-sm">Step-by-step guides</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-r from-[#E9D5FF] to-[#C084FC] border-2 border-[#111111] rounded-xl flex items-center justify-center mx-auto mb-3 shadow-[2px_2px_0px_0px_#111111]">
                  💬
                </div>
                <h4 className="font-bold text-[#111111] mb-2">Community</h4>
                <p className="text-gray-600 text-sm">Get help from the community</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}