'use client'

import Link from 'next/link'
import { Github, Twitter, Linkedin, Mail } from 'lucide-react'

export function Footer() {
  const footerLinks = {
    Company: [
      { name: 'About', href: '/about' },
      { name: 'Blog', href: '/blog' },
      { name: 'Careers', href: '/careers' },
      { name: 'Contact', href: '/contact' }
    ],
    Resources: [
      { name: 'Documentation', href: '/docs' },
      { name: 'API Reference', href: '/api' },
      { name: 'Community', href: '/community' },
      { name: 'Support', href: '/support' }
    ],
    Docs: [
      { name: 'Getting Started', href: '/docs/getting-started' },
      { name: 'Installation', href: '/docs/installation' },
      { name: 'Configuration', href: '/docs/configuration' },
      { name: 'Examples', href: '/docs/examples' }
    ],
    Legal: [
      { name: 'Privacy Policy', href: '/privacy' },
      { name: 'Terms of Service', href: '/terms' },
      { name: 'Cookie Policy', href: '/cookies' },
      { name: 'License', href: '/license' }
    ]
  }

  const socialLinks = [
    { name: 'GitHub', icon: Github, href: 'https://github.com/omprakashnahak9/Syncrm' },
    { name: 'Twitter', icon: Twitter, href: 'https://twitter.com/syncrm' },
    { name: 'LinkedIn', icon: Linkedin, href: 'https://linkedin.com/company/syncrm' },
    { name: 'Email', icon: Mail, href: 'mailto:hello@syncrm.com' }
  ]

  return (
    <footer className="w-full bg-white border-t-2 border-[#111111] py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          {/* Logo and Description */}
          <div className="lg:col-span-1">
            <Link href="/" className="text-2xl font-bold text-[#111111] mb-4 block">
              SynCRM
            </Link>
            <p className="text-gray-600 mb-6 leading-relaxed">
              The AI-powered calling CRM solution that transforms your sales process and boosts conversions.
            </p>
            
            {/* Social Links */}
            <div className="flex space-x-3">
              {socialLinks.map((social) => {
                const IconComponent = social.icon
                return (
                  <Link
                    key={social.name}
                    href={social.href}
                    className="w-10 h-10 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center hover:bg-gray-50 transition-colors shadow-[2px_2px_0px_0px_#111111] transform hover:scale-105"
                  >
                    <IconComponent className="w-5 h-5 text-[#111111]" />
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Footer Links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h3 className="font-bold text-[#111111] mb-4 text-lg">{category}</h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-gray-600 hover:text-[#111111] transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter Signup */}
        <div className="bg-gradient-to-r from-[#E9D5FF] to-[#C084FC] border-2 border-[#111111] rounded-2xl p-8 mb-12 shadow-[4px_4px_0px_0px_#111111] transform rotate-1">
          <div className="max-w-2xl">
            <h3 className="text-2xl font-bold text-[#111111] mb-4">
              Stay in the loop
            </h3>
            <p className="text-gray-700 mb-6">
              Get the latest updates, feature announcements, and community highlights delivered to your inbox.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 border-2 border-[#111111] rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-400 shadow-[2px_2px_0px_0px_#111111]"
              />
              <button className="px-6 py-3 bg-[#111111] text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors shadow-[2px_2px_0px_0px_#666666]">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t-2 border-gray-200 pt-8 flex flex-col md:flex-row justify-between items-center">
          <div className="text-gray-600 mb-4 md:mb-0">
            © 2024 SynCRM. All rights reserved.
          </div>
          <div className="flex items-center space-x-6">
            <span className="text-gray-600">Made with ❤️ by the community</span>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600">All systems operational</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}