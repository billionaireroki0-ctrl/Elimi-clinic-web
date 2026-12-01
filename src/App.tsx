import {Header} from './components/Header';
import {HeroSection} from './components/HeroSection';
import {ServicesSection} from './components/ServicesSection';
import {WhyChooseSection} from './components/WhyChooseSection';
import {AiBookingSection} from './components/AiBookingSection';
import {GallerySection} from './components/GallerySection';
import {ReviewsSection} from './components/ReviewsSection';
import {PricingSection} from './components/PricingSection';
import {ContactFooter} from './components/ContactFooter';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0A2A43]">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <ServicesSection />
        <WhyChooseSection />
        <AiBookingSection />
        <GallerySection />
        <ReviewsSection />
        <PricingSection />
      </main>
      <ContactFooter />
    </div>
  );
}
