import React from 'react';
import { verifySession } from '@/lib/auth/dal';
import { redirect } from 'next/navigation';
import { can } from '@/lib/auth/permissions';

export default async function ReportsPage() {
  const session = await verifySession();
  if (!can(session.role, 'view:reports')) {
    redirect('/admin');
  }

  const kpis = [
    { label: 'Chats Totales (Hoy)', value: '142', change: '+12%', isPositive: true },
    { label: 'Tasa de Resolución', value: '89%', change: '+5%', isPositive: true },
    { label: 'Tiempo Promedio de Respuesta', value: '1m 24s', change: '-10s', isPositive: true },
    { label: 'Chats Fallidos', value: '4', change: '+1', isPositive: false },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto text-white">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-neon text-glow mb-2">
          Reportes y Estadísticas
        </h1>
        <p className="text-gray-400">
          Analiza el rendimiento de tus agentes y las métricas de conversaciones.
        </p>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {kpis.map((kpi, idx) => (
          <div
            key={idx}
            className="p-6 rounded-2xl bg-midnight-800 border border-white/10 shadow-lg relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-neon-cyan/5 rounded-full blur-2xl -mr-16 -mt-16 transition-opacity group-hover:bg-neon-cyan/10" />
            <h3 className="text-sm font-medium text-gray-400 mb-2">{kpi.label}</h3>
            <div className="flex items-end gap-3">
              <span className="text-3xl font-bold">{kpi.value}</span>
              <span
                className={`text-sm font-semibold mb-1 ${
                  kpi.isPositive ? 'text-green-400' : 'text-red-400'
                }`}
              >
                {kpi.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Placeholder Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-midnight-800 border border-white/10 shadow-lg">
          <h3 className="text-lg font-bold mb-4">Volumen de Mensajes (Últimos 7 días)</h3>
          <div className="h-64 flex items-end gap-2 text-xs text-gray-500">
            {/* Simple CSS bars for mockup */}
            {[40, 70, 45, 90, 60, 30, 80].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                <div
                  className="w-full bg-gradient-to-t from-neon-purple/20 to-neon-cyan/80 rounded-t-md transition-all group-hover:opacity-80"
                  style={{ height: `${h}%` }}
                />
                <span>Día {i + 1}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-midnight-800 border border-white/10 shadow-lg flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold mb-4">Rendimiento por Agente</h3>
            <ul className="space-y-4">
              {[
                { name: 'Ana Gómez', chats: 45, rating: '4.8/5' },
                { name: 'Carlos Díaz', chats: 38, rating: '4.5/5' },
                { name: 'Elena Rojas', chats: 29, rating: '4.9/5' },
              ].map((agent, i) => (
                <li key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-neon flex items-center justify-center font-bold text-midnight-900 text-sm">
                      {agent.name.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <div>
                      <p className="font-semibold">{agent.name}</p>
                      <p className="text-xs text-gray-400">{agent.chats} chats resueltos</p>
                    </div>
                  </div>
                  <div className="text-neon-cyan font-semibold text-sm">
                    ⭐ {agent.rating}
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <button className="mt-4 w-full py-2 text-sm text-neon-cyan hover:bg-neon-cyan/10 rounded-lg transition-colors">
            Ver reporte completo →
          </button>
        </div>
      </div>
    </div>
  );
}
