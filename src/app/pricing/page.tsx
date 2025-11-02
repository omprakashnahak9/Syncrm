import { Header } from '@/components/landing/Header'
import { Footer } from '@/components/landing/Footer'
import { Check, X, Star } from 'lucide-react'

export default function PricingPage() {
  const plans = [
    {
      name: 'Community',
      price: 'Free',
      description: 'Perfect for individuals and small teams',
      color: 'from-[#BBF7D0] to-[#86EFAC]',
      borderColor: 'border-green-400',
      popular: false,
      features: [
        { name: 'Up to 1,000 contacts', included: true },
        { name: 'Basic CRM features', included: true },
        { name: 'Community support', included: true },
        { name: 'Self-hosted', included: true },
        { name: 'Open source', included: true },
        { name: 'Advanced automations', included: false },
        { name: 'Priority support', included: false },
        { name: 'Custom integrations', included: false }
      ]
    },
    {
      name: 'Pro',
      price: '$29',
      period: '/month',
      description: 'For growing teams that need more power',
      color: 'from-[#E9D5FF] to-[#C084FC]',
      borderColor: 'border-purple-400',
      popular: true,
      features: [
        { name: 'Unlimited contacts', included: true },
        { name: 'All CRM features', included: true },
        { name: 'Priority support', included: true },
        { name: 'Advanced automations', included: true },
        { name: 'Custom fields', included: true },
        { name: 'API access', included: true },
        { name: 'Team collaboration', included: true },
        { name: 'Advanced reporting', included: true }
      ]
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      description: 'For large organizations with specific needs',
      color: 'from-[#BFDBFE] to-[#93C5FD]',
      borderColor: 'border-blue-400',
      popular: false,
      features: [
        { name: 'Everything in Pro', included: true },
        { name: 'Dedicated support', included: true },
        { name: 'Custom integrations', included: true },
        { name: 'On-premise deployment', included: true },
        { name: 'SLA guarantee', included: true },
        { name: 'Training & onboarding', included: true },
        { name: 'Custom development', included: true },
        { name: 'White-label options', included: true }
      ]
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
              <span className="inline-block px-4 py-2 bg-gradient-to-r from-[#FEF08A] to-[#FDE047] text-[#111111] font-semibold rounded-full border-2 border-[#111111] shadow-[2px_2px_0px_0px_#111111]">
                Pricing
              </span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-[#111111] mb-8 leading-tight">
              Simple, transparent<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C084FC] to-[#E9D5FF]">
                pricing
              </span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Start free, scale as you grow. No hidden fees, no vendor lock-in.
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
            {plans.map((plan, index) => (
              <div
                key={index}
                className={`relative bg-gradient-to-br ${plan.color} border-2 ${plan.borderColor} rounded-2xl p-8 shadow-[4px_4px_0px_0px_#111111] transform hover:scale-105 transition-transform duration-200 ${
                  index === 1 ? 'scale-105 -rotate-1' : index === 0 ? 'rotate-1' : '-rotate-1'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <div className="bg-[#111111] text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center space-x-1 shadow-[2px_2px_0px_0px_#666666]">
                      <Star className="w-4 h-4 fill-current" />
                      <span>Most Popular</span>
                    </div>
                  </div>
                )}

                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-[#111111] mb-2">{plan.name}</h3>
                  <div className="mb-4">
                    <span className="text-4xl font-bold text-[#111111]">{plan.price}</span>
                    {plan.period && <span className="text-gray-600">{plan.period}</span>}
                  </div>
                  <p className="text-gray-700">{plan.description}</p>
                </div>

                <div className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-center space-x-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                        feature.included 
                          ? 'bg-white border-2 border-[#111111] shadow-[1px_1px_0px_0px_#111111]' 
                          : 'bg-gray-200 border-2 border-gray-400'
                      }`}>
                        {feature.included ? (
                          <Check className="w-4 h-4 text-[#111111]" />
                        ) : (
                          <X className="w-4 h-4 text-gray-500" />
                        )}
                      </div>
                      <span className={`${feature.included ? 'text-[#111111]' : 'text-gray-500'}`}>
                        {feature.name}
                      </span>
                    </div>
                  ))}
                </div>

                <button className={`w-full py-4 font-semibold rounded-xl transition-colors shadow-[3px_3px_0px_0px_#111111] ${
                  plan.popular 
                    ? 'bg-[#111111] text-white hover:bg-gray-800' 
                    : 'bg-white border-2 border-[#111111] text-[#111111] hover:bg-gray-50'
                }`}>
                  {plan.name === 'Enterprise' ? 'Contact Sales' : 'Get Started'}
                </button>
              </div>
            ))}
          </div>

          {/* FAQ Section */}
          <div className="bg-gray-50 border-2 border-[#111111] rounded-2xl p-8 shadow-[4px_4px_0px_0px_#111111] transform rotate-1">
            <h2 className="text-3xl font-bold text-[#111111] mb-8 text-center">Frequently Asked Questions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-gray-300 rounded-xl p-6">
                <h4 className="font-bold text-[#111111] mb-3">Is Twenty really free?</h4>
                <p className="text-gray-600">Yes! Twenty is 100% open source. You can self-host it for free forever.</p>
              </div>
              <div className="bg-white border border-gray-300 rounded-xl p-6">
                <h4 className="font-bold text-[#111111] mb-3">Can I upgrade anytime?</h4>
                <p className="text-gray-600">Absolutely! You can upgrade or downgrade your plan at any time.</p>
              </div>
              <div className="bg-white border border-gray-300 rounded-xl p-6">
                <h4 className="font-bold text-[#111111] mb-3">What about data migration?</h4>
                <p className="text-gray-600">We provide tools and support to help you migrate from other CRMs.</p>
              </div>
              <div className="bg-white border border-gray-300 rounded-xl p-6">
                <h4 className="font-bold text-[#111111] mb-3">Do you offer refunds?</h4>
                <p className="text-gray-600">Yes, we offer a 30-day money-back guarantee on all paid plans.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}