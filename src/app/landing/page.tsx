import { Header } from '@/components/landing/Header'
import { HeroSection } from '@/components/landing/HeroSection'
import { OperatingSystemSection } from '@/components/landing/OperatingSystemSection'
import { FeaturesSection } from '@/components/landing/FeaturesSection'
import { OpenSourceSection } from '@/components/landing/OpenSourceSection'
import { TestimonialsSection } from '@/components/landing/TestimonialsSection'
import { CTASection } from '@/components/landing/CTASection'
import { Footer } from '@/components/landing/Footer'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white font-poppins text-[#111111]">
      <Header />
      <HeroSection />
      <OperatingSystemSection />
      <FeaturesSection />
      <OpenSourceSection />
      <TestimonialsSection />
      <CTASection />
      <Footer />
    </div>
  )
}