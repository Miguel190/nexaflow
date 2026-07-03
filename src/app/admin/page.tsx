import React from 'react';

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-neon-cyan to-white">
            Dashboard Estratégico
          </h1>
          <p className="text-gray-400 mt-1">Monitorea el rendimiento de tus flujos de automatización (Datos simulados).</p>
        </div>
        <button className="px-4 py-2 border border-white/20 rounded-lg hover:bg-white/5 transition-all text-sm">
          Descargar Reporte 📥
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glassmorphism p-6 rounded-2xl border-l-4 border-l-neon-cyan">
          <h3 className="text-gray-400 text-sm font-medium">Mensajes Recibidos</h3>
          <p className="text-4xl font-bold mt-2">1,204</p>
          <p className="text-sm text-green-400 mt-2 font-medium">+14% vs mes pasado</p>
        </div>
        <div className="glassmorphism p-6 rounded-2xl border-l-4 border-l-neon-purple">
          <h3 className="text-gray-400 text-sm font-medium">Leads Cualificados</h3>
          <p className="text-4xl font-bold mt-2">342</p>
          <p className="text-sm text-green-400 mt-2 font-medium">+22% vs mes pasado</p>
        </div>
        <div className="glassmorphism p-6 rounded-2xl border-l-4 border-l-neon-blue">
          <h3 className="text-gray-400 text-sm font-medium">Citas Agendadas</h3>
          <p className="text-4xl font-bold mt-2">89</p>
          <p className="text-sm text-red-400 mt-2 font-medium">-2% vs mes pasado</p>
        </div>
      </div>

      <div className="glassmorphism p-6 rounded-2xl mt-8">
        <h3 className="text-xl font-semibold mb-6">Últimas Conversaciones Analizadas</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 text-sm">
                <th className="pb-3 px-4 font-medium">Número (WhatsApp)</th>
                <th className="pb-3 px-4 font-medium">Último Nodo del Flujo</th>
                <th className="pb-3 px-4 font-medium">Intención Detectada</th>
                <th className="pb-3 px-4 font-medium">Estado</th>
                <th className="pb-3 px-4 font-medium">Fecha</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-4 px-4 font-mono text-neon-cyan">+52 1 55 1234 5678</td>
                <td className="py-4 px-4 text-gray-300">Paso 3: Solicitar Presupuesto</td>
                <td className="py-4 px-4"><span className="px-2 py-1 bg-green-500/20 text-green-300 rounded-md">Alta</span></td>
                <td className="py-4 px-4 text-gray-400">Enviado a CRM</td>
                <td className="py-4 px-4 text-gray-400">Hace 5 min</td>
              </tr>
              <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="py-4 px-4 font-mono text-neon-cyan">+34 600 11 22 33</td>
                <td className="py-4 px-4 text-gray-300">Paso 1: Saludo Inicial</td>
                <td className="py-4 px-4"><span className="px-2 py-1 bg-yellow-500/20 text-yellow-300 rounded-md">Curioso</span></td>
                <td className="py-4 px-4 text-gray-400">Esperando respuesta del usuario</td>
                <td className="py-4 px-4 text-gray-400">Hace 18 min</td>
              </tr>
              <tr className="hover:bg-white/5 transition-colors">
                <td className="py-4 px-4 font-mono text-neon-cyan">+57 300 000 0000</td>
                <td className="py-4 px-4 text-gray-300">Paso 4: Agendamiento</td>
                <td className="py-4 px-4"><span className="px-2 py-1 bg-green-500/20 text-green-300 rounded-md">Cierre inminente</span></td>
                <td className="py-4 px-4 text-gray-400">Reunión Creada ✔️</td>
                <td className="py-4 px-4 text-gray-400">Hace 1 hora</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
