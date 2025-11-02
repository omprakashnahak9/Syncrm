'use client'

export function TestimonialsSection() {
  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'Product Manager',
      company: 'TechCorp',
      avatar: '👩‍💼',
      comment: 'Twenty has transformed how we manage our customer relationships. The open-source approach gives us the flexibility we need.',
      color: 'from-[#E9D5FF] to-[#C084FC]'
    },
    {
      name: 'Mike Rodriguez',
      role: 'Founder',
      company: 'StartupXYZ',
      avatar: '👨‍💻',
      comment: 'Finally, a CRM that doesn\'t lock us in. We can customize everything to match our workflow perfectly.',
      color: 'from-[#BFDBFE] to-[#93C5FD]'
    },
    {
      name: 'Emily Watson',
      role: 'Sales Director',
      company: 'GrowthCo',
      avatar: '👩‍🚀',
      comment: 'The community support is incredible. Issues get resolved quickly and new features are always being added.',
      color: 'from-[#BBF7D0] to-[#86EFAC]'
    },
    {
      name: 'David Kim',
      role: 'CTO',
      company: 'InnovateLab',
      avatar: '👨‍🔬',
      comment: 'Being able to self-host and control our data is a game-changer for our security requirements.',
      color: 'from-[#FEF08A] to-[#FDE047]'
    },
    {
      name: 'Lisa Park',
      role: 'Operations Lead',
      company: 'ScaleUp Inc',
      avatar: '👩‍💼',
      comment: 'The automation features have saved us countless hours. Our team can focus on what really matters.',
      color: 'from-[#FED7D7] to-[#FCA5A5]'
    },
    {
      name: 'Alex Thompson',
      role: 'Developer',
      company: 'CodeCraft',
      avatar: '👨‍💻',
      comment: 'Contributing to Twenty has been amazing. The codebase is clean and the maintainers are super helpful.',
      color: 'from-[#E9D5FF] to-[#C084FC]'
    }
  ]

  return (
    <section className="w-full py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Section Title */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-[#111111] mb-6 leading-tight">
            Words from<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C084FC] to-[#E9D5FF]">
              the community
            </span>
          </h2>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className={`bg-white border-2 border-[#111111] rounded-2xl p-6 shadow-[3px_3px_0px_0px_#111111] transform hover:scale-105 transition-transform duration-200 ${
                index % 2 === 0 ? 'rotate-1' : '-rotate-1'
              }`}
            >
              {/* Avatar and Info */}
              <div className="flex items-center space-x-3 mb-4">
                <div className={`w-12 h-12 bg-gradient-to-r ${testimonial.color} border-2 border-[#111111] rounded-full flex items-center justify-center text-xl shadow-[2px_2px_0px_0px_#111111]`}>
                  {testimonial.avatar}
                </div>
                <div>
                  <div className="font-bold text-[#111111]">{testimonial.name}</div>
                  <div className="text-sm text-gray-600">{testimonial.role}</div>
                  <div className="text-xs text-gray-500">{testimonial.company}</div>
                </div>
              </div>

              {/* Comment */}
              <p className="text-gray-700 leading-relaxed italic">
                "{testimonial.comment}"
              </p>

              {/* Rating Stars */}
              <div className="flex space-x-1 mt-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span key={star} className="text-yellow-400 text-lg">★</span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Community Stats */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center bg-gradient-to-r from-[#E9D5FF] to-[#C084FC] border-2 border-purple-400 rounded-2xl p-6 shadow-[3px_3px_0px_0px_#111111] transform rotate-1">
            <div className="text-3xl font-bold text-[#111111] mb-2">10k+</div>
            <div className="text-gray-700">GitHub Stars</div>
          </div>
          <div className="text-center bg-gradient-to-r from-[#BFDBFE] to-[#93C5FD] border-2 border-blue-400 rounded-2xl p-6 shadow-[3px_3px_0px_0px_#111111] transform -rotate-1">
            <div className="text-3xl font-bold text-[#111111] mb-2">500+</div>
            <div className="text-gray-700">Contributors</div>
          </div>
          <div className="text-center bg-gradient-to-r from-[#BBF7D0] to-[#86EFAC] border-2 border-green-400 rounded-2xl p-6 shadow-[3px_3px_0px_0px_#111111] transform rotate-1">
            <div className="text-3xl font-bold text-[#111111] mb-2">50k+</div>
            <div className="text-gray-700">Active Users</div>
          </div>
        </div>
      </div>
    </section>
  )
}