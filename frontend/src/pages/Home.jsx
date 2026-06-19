import AnimatedBackground from '../components/AnimatedBackground';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import StatsSection from '../components/StatsSection';
import MarketSection from '../components/MarketSection';
import NewsSection from '../components/NewsSection';
import WeatherSection from '../components/WeatherSection';
import SectorsSection from '../components/SectorsSection';
import NewsletterSection from '../components/NewsletterSection';
import Footer from '../components/Footer';

export default function Home() {
  return (
    <div className="relative min-h-screen text-white">
      {/* Fixed animated background — visible through all translucent sections */}
      <AnimatedBackground />
      
      <Navbar />
      
      <main>
        <HeroSection />
        <StatsSection />
        <MarketSection />
        <WeatherSection />
        <NewsSection />
        <SectorsSection />
        <NewsletterSection />
      </main>
      
      <Footer />
    </div>
  );
}