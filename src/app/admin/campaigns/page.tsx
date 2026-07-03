'use client';

import React, { useState } from 'react';

type Campaign = {
  id: string;
  name: string;
  status: 'Draft' | 'Sending' | 'Completed';
  audience: string;
  sent: number;
  date: string;
};

const MOCK_CAMPAIGNS: Campaign[] = [
  { id: '1', name: 'Promo Navidad 2026', status: 'Completed', audience: 'Etiqueta: "VIP"', sent: 450, date: 'Dic 10, 2026' },
  { id: '2', name: 'Aviso de Mantenimiento', status: 'Completed', audience: 'Todos', sent: 1200, date: 'Oct 05, 2026' },
  { id: '3', name: 'Oferta Especial Zapatos', status: 'Draft', audience: 'Etiqueta: "Interesados_Zapatos"', sent: 0, date: '-' },
];

const AVAILABLE_TAGS = ['VIP', 'Nuevos', 'Interesados_Zapatos', 'Soporte', 'Carrito_Abandonado'];

export default function CampaignsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [campaigns, setCampaigns] = useState<Campaign[]>(MOCK_CAMPAIGNS);
  
  // Create Form State
  const [name, setName] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [message, setMessage] = useState('');

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !message) return;
    
    const newCamp: Campaign = {
      id: Date.now().toString(),
      name,
      status: 'Sending',
      audience: selectedTags.length > 0 ? `Etiquetas: ${selectedTags.join(', ')}` : 'Todos',
      sent: 0,
      date: new Date().toLocaleDateString()
    };
    
    setCampaigns([newCamp, ...campaigns]);
    setShowCreate(false);
    setName('');
    setMessage('');
    setSelectedTags([]);
    
    alert(`Campaña "${name}" iniciada.`);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto text-white">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-neon text-glow mb-2">
            Campañas de Difusión
          </h1>
          <p className="text-gray-400">
            Envía mensajes masivos segmentados a tus clientes.
          </p>
        </div>
        <button 
          onClick={() => setShowCreate(!showCreate)}
          className="bg-neon-cyan text-midnight-900 px-6 py-3 rounded-xl font-bold hover:bg-white transition-colors shadow-[0_0_15px_rgba(0,243,255,0.3)]"
        >
          {showCreate ? 'Cancelar' : '+ Nueva Campaña'}
        </button>
      </div>

      {showCreate && (
        <div className="bg-midnight-800 border border-white/10 rounded-2xl p-6 mb-8 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-neon-purple/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
          <h2 className="text-xl font-bold mb-6">Crear Nueva Campaña</h2>
          <form onSubmit={handleCreate} className="space-y-6 relative z-10">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Nombre de la campaña</label>
              <input 
                type="text" 
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ej. Promo Verano"
                className="w-full bg-midnight-900 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-neon-cyan/50"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Segmentar Audiencia (Tags)</label>
              <p className="text-xs text-gray-500 mb-3">Si no seleccionas ninguna etiqueta, se enviará a todos los contactos.</p>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_TAGS.map(tag => (
                  <button
                    type="button"
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                      selectedTags.includes(tag) 
                        ? 'bg-neon-purple/20 border-neon-purple text-neon-purple' 
                        : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/30'
                    }`}
                  >
                    {tag} {selectedTags.includes(tag) && '✓'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Mensaje (Plantilla)</label>
              <textarea 
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Escribe el mensaje de WhatsApp..."
                rows={4}
                className="w-full bg-midnight-900 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-neon-cyan/50 resize-none"
                required
              />
              <p className="text-xs text-gray-500 mt-2 text-right">0 / 1024 caracteres</p>
            </div>

            <div className="flex justify-end pt-4">
              <button 
                type="submit"
                className="bg-gradient-to-r from-neon-purple to-neon-cyan text-midnight-900 px-8 py-3 rounded-xl font-bold hover:opacity-90 transition-opacity shadow-lg"
              >
                Enviar Campaña
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de Campañas */}
      <div className="bg-midnight-800 border border-white/10 rounded-2xl overflow-hidden shadow-lg">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/5 text-gray-400 uppercase text-xs">
            <tr>
              <th className="px-6 py-4 font-medium">Nombre</th>
              <th className="px-6 py-4 font-medium">Audiencia</th>
              <th className="px-6 py-4 font-medium">Estado</th>
              <th className="px-6 py-4 font-medium">Enviados</th>
              <th className="px-6 py-4 font-medium">Fecha</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-gray-300">
            {campaigns.map((camp) => (
              <tr key={camp.id} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4 font-semibold text-white">{camp.name}</td>
                <td className="px-6 py-4"><span className="text-xs bg-white/10 px-2 py-1 rounded text-gray-300">{camp.audience}</span></td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    camp.status === 'Completed' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                    camp.status === 'Sending' ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30' :
                    'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                  }`}>
                    {camp.status === 'Sending' && <span className="w-1.5 h-1.5 rounded-full bg-neon-cyan animate-pulse" />}
                    {camp.status}
                  </span>
                </td>
                <td className="px-6 py-4">{camp.sent.toLocaleString()}</td>
                <td className="px-6 py-4 text-gray-500">{camp.date}</td>
              </tr>
            ))}
            {campaigns.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  No hay campañas registradas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
