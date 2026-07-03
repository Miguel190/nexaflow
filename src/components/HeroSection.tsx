import React from 'react';

export default function HeroSection() {
  return (
    <section className="relative w-full min-h-[90vh] flex flex-col items-center justify-center text-center px-4 overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-neon-purple/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-neon-cyan/20 rounded-full blur-[100px] pointer-events-none -translate-y-1/2 translate-x-1/3" />
      
      <div className="z-10 animate-float">
        <span className="px-4 py-1.5 rounded-full border border-white/10 bg-white/5 text-neon-cyan text-sm font-medium tracking-wide uppercase mb-6 inline-block">
          La nueva era de las ventas en Guatemala 🇬🇹
        </span>
      </div>

      <h1 className="z-10 text-5xl md:text-7xl font-extrabold tracking-tight max-w-4xl mb-6">
        Multiplica las ventas de tu tienda con un <span className="text-transparent bg-clip-text bg-gradient-neon text-glow">Asistente Virtual</span> por WhatsApp
      </h1>
      
      <p className="z-10 text-lg md:text-xl text-gray-400 max-w-2xl mb-10 leading-relaxed">
        Atiende al 100% de tus prospectos, cualifica leads en tiempo real y agenda reuniones 24/7 sin esfuerzo humano.
      </p>
      
      <div className="z-10 flex flex-col sm:flex-row gap-4">
        <button className="px-8 py-4 rounded-xl bg-gradient-neon hover:opacity-90 text-white font-bold text-lg transition-all shadow-[0_0_20px_rgba(0,243,255,0.4)] hover:shadow-[0_0_30px_rgba(176,38,255,0.6)] transform hover:-translate-y-1">
          Ver Demostración
        </button>
        <button className="px-8 py-4 rounded-xl glassmorphism hover:bg-white/10 text-white font-semibold text-lg transition-all">
          Calcular ROI
        </button>
      </div>
    </section>
  );
}
