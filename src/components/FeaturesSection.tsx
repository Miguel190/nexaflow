import React from 'react';

const features = [
  {
    title: 'Atención 24/7 sin descanso',
    description: 'Tu asistente nunca duerme. Responde a prospectos de madrugada y fines de semana al instante.',
    icon: '🌙'
  },
  {
    title: 'Cualificación en Tiempo Real',
    description: 'Filtra curiosos y pre-califica a los compradores reales antes de pasarlos a tu equipo humano.',
    icon: '⚡'
  },
  {
    title: 'Agendado Automático',
    description: 'Se integra con tu calendario. Si el lead está caliente, el bot agenda la reunión automáticamente.',
    icon: '📅'
  },
  {
    title: 'Cero Fricción para el Cliente',
    description: 'Conversaciones fluidas y naturales. Olvida los formularios aburridos que reducen la conversión.',
    icon: '💬'
  }
];

export default function FeaturesSection() {
  return (
    <section className="w-full py-24 px-6 relative z-10">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-6">
            Por qué necesitas automatizar
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Miles de clientes en Guatemala (GT) compran exclusivamente a través de WhatsApp. Si tu empresa o tienda no responde de inmediato, la competencia se lleva la venta.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, idx) => (
            <div 
              key={idx} 
              className="glassmorphism p-8 rounded-2xl transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_10px_40px_rgba(0,243,255,0.15)] hover:border-neon-cyan/50 group"
            >
              <div className="text-4xl mb-6 group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold mb-3 text-white">
                {feature.title}
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
