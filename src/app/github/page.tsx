import { Header } from '@/components/landing/Header'
import { Footer } from '@/components/landing/Footer'
import { Github, Star, GitFork, Users, Code, Heart } from 'lucide-react'

export default function GitHubPage() {
  const stats = [
    { label: 'GitHub Stars', value: '12.5k', icon: Star, color: 'from-[#FEF08A] to-[#FDE047]' },
    { label: 'Forks', value: '1.2k', icon: GitFork, color: 'from-[#BBF7D0] to-[#86EFAC]' },
    { label: 'Contributors', value: '150+', icon: Users, color: 'from-[#BFDBFE] to-[#93C5FD]' },
    { label: 'Commits', value: '5k+', icon: Code, color: 'from-[#E9D5FF] to-[#C084FC]' }
  ]

  const repositories = [
    {
      name: 'twenty',
      description: 'The main Twenty CRM application',
      language: 'TypeScript',
      stars: '12.5k',
      color: 'from-[#E9D5FF] to-[#C084FC]',
      topics: ['crm', 'open-source', 'typescript', 'react', 'nextjs']
    },
    {
      name: 'twenty-docs',
      description: 'Documentation and guides for Twenty',
      language: 'MDX',
      stars: '245',
      color: 'from-[#BBF7D0] to-[#86EFAC]',
      topics: ['documentation', 'guides', 'mdx']
    },
    {
      name: 'twenty-mobile',
      description: 'Mobile application for Twenty CRM',
      language: 'React Native',
      stars: '892',
      color: 'from-[#BFDBFE] to-[#93C5FD]',
      topics: ['mobile', 'react-native', 'ios', 'android']
    }
  ]

  const contributors = [
    { name: 'Felix Malfait', role: 'Founder & CEO', avatar: '👨‍💻', contributions: '2.1k' },
    { name: 'Charles Bochet', role: 'Co-founder & CTO', avatar: '👨‍🔬', contributions: '1.8k' },
    { name: 'Sarah Chen', role: 'Lead Developer', avatar: '👩‍💻', contributions: '945' },
    { name: 'Mike Rodriguez', role: 'Frontend Lead', avatar: '👨‍🎨', contributions: '723' },
    { name: 'Emily Watson', role: 'Backend Developer', avatar: '👩‍🚀', contributions: '612' },
    { name: 'David Kim', role: 'DevOps Engineer', avatar: '👨‍🔧', contributions: '456' }
  ]

  return (
    <div className="min-h-screen bg-white font-['Poppins',sans-serif] text-[#111111]">
      <Header />
      
      <main className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <div className="mb-6">
              <span className="inline-block px-4 py-2 bg-gradient-to-r from-[#D1D5DB] to-[#9CA3AF] text-[#111111] font-semibold rounded-full border-2 border-[#111111] shadow-[2px_2px_0px_0px_#111111]">
                Open Source
              </span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-[#111111] mb-8 leading-tight">
              Built in the<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C084FC] to-[#E9D5FF]">
                open
              </span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
              Twenty is 100% open source. Explore our code, contribute to the project, and help us build the future of CRM.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <a 
                href="https://github.com/twentyhq/twenty" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center space-x-2 px-8 py-4 bg-[#111111] text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors shadow-[4px_4px_0px_0px_#666666] text-lg"
              >
                <Github className="w-6 h-6" />
                <span>View on GitHub</span>
              </a>
              <button className="px-8 py-4 bg-white border-2 border-[#111111] text-[#111111] font-semibold rounded-xl hover:bg-gray-50 transition-colors shadow-[4px_4px_0px_0px_#111111] text-lg">
                ⭐ Star the Project
              </button>
            </div>
          </div>

          {/* GitHub Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {stats.map((stat, index) => {
              const IconComponent = stat.icon
              return (
                <div
                  key={index}
                  className={`bg-gradient-to-br ${stat.color} border-2 border-[#111111] rounded-2xl p-6 shadow-[3px_3px_0px_0px_#111111] transform hover:scale-105 transition-transform duration-200 ${
                    index % 2 === 0 ? 'rotate-1' : '-rotate-1'
                  }`}
                >
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-10 h-10 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
                      <IconComponent className="w-5 h-5 text-[#111111]" />
                    </div>
                    <div className="text-2xl font-bold text-[#111111]">{stat.value}</div>
                  </div>
                  <div className="text-gray-700 font-medium">{stat.label}</div>
                </div>
              )
            })}
          </div>

          {/* Repositories */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-[#111111] mb-8 text-center">Our Repositories</h2>
            <div className="space-y-6">
              {repositories.map((repo, index) => (
                <div
                  key={index}
                  className={`bg-gradient-to-br ${repo.color} border-2 border-[#111111] rounded-2xl p-6 shadow-[3px_3px_0px_0px_#111111] transform hover:scale-105 transition-transform duration-200 ${
                    index % 2 === 0 ? 'rotate-1' : '-rotate-1'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                    <div className="flex items-center space-x-3 mb-4 md:mb-0">
                      <div className="w-12 h-12 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
                        <Github className="w-6 h-6 text-[#111111]" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-[#111111]">{repo.name}</h3>
                        <p className="text-gray-700">{repo.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span className="flex items-center space-x-1">
                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                        <span>{repo.language}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Star className="w-4 h-4" />
                        <span>{repo.stars}</span>
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    {repo.topics.map((topic, topicIndex) => (
                      <span
                        key={topicIndex}
                        className="px-3 py-1 bg-white border border-gray-300 rounded-full text-xs font-medium text-gray-700"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contributors */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-[#111111] mb-8 text-center">Top Contributors</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {contributors.map((contributor, index) => (
                <div
                  key={index}
                  className={`bg-white border-2 border-[#111111] rounded-2xl p-6 shadow-[3px_3px_0px_0px_#111111] transform hover:scale-105 transition-transform duration-200 ${
                    index % 2 === 0 ? 'rotate-1' : '-rotate-1'
                  }`}
                >
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-[#E9D5FF] to-[#C084FC] border-2 border-[#111111] rounded-full flex items-center justify-center text-xl shadow-[2px_2px_0px_0px_#111111]">
                      {contributor.avatar}
                    </div>
                    <div>
                      <h4 className="font-bold text-[#111111]">{contributor.name}</h4>
                      <p className="text-sm text-gray-600">{contributor.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Contributions</span>
                    <span className="font-bold text-[#111111]">{contributor.contributions}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contributing Section */}
          <div className="bg-gradient-to-r from-[#BBF7D0] to-[#86EFAC] border-2 border-green-400 rounded-2xl p-8 shadow-[4px_4px_0px_0px_#111111] transform -rotate-1">
            <div className="text-center">
              <div className="w-16 h-16 bg-white border-2 border-[#111111] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-[3px_3px_0px_0px_#111111]">
                <Heart className="w-8 h-8 text-red-500 fill-current" />
              </div>
              <h2 className="text-3xl font-bold text-[#111111] mb-4">Want to Contribute?</h2>
              <p className="text-gray-700 mb-6 max-w-2xl mx-auto">
                We welcome contributions from developers of all skill levels. Whether it's fixing bugs, adding features, or improving documentation, every contribution matters.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button className="px-6 py-3 bg-[#111111] text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors shadow-[3px_3px_0px_0px_#666666]">
                  Contributing Guide
                </button>
                <button className="px-6 py-3 bg-white border-2 border-[#111111] text-[#111111] font-semibold rounded-xl hover:bg-gray-50 transition-colors shadow-[3px_3px_0px_0px_#111111]">
                  Good First Issues
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}