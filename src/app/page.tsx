import HeroSection from "@/components/HeroSection";
import FeaturesSection from "@/components/FeaturesSection";
import ChatbotDemo from "@/components/ChatbotDemo";

export default function Home() {
  return (
    <main className="min-h-screen bg-midnight-900 text-white relative flex flex-col items-center overflow-hidden">
      {/* Global Background Particles / Noise could go here if needed */}
      <HeroSection />
      <FeaturesSection />
      <ChatbotDemo />
      
      {/* Footer */}
      <footer className="w-full py-8 text-center text-gray-500 border-t border-white/10 mt-20">
        <p>© {new Date().getFullYear()} NexaFlow Bot. Todos los derechos reservados.</p>
      </footer>
    </main>
  );
}
