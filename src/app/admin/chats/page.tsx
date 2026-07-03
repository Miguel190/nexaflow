'use client';

import React, { useState, useEffect } from 'react';
import { getActiveChats, getChatMessages } from '@/app/actions/chats';

// Tipos de mock data
type ChatStatus = 'active' | 'success' | 'failed';
type Chat = {
  id: string;
  contactName: string;
  lastMessage: string;
  time: string;
  unread: number;
  status: ChatStatus;
  assignedTo?: string; // 'Me', 'Bot', o 'Other Agent'
};

type Message = {
  id: string;
  sender: 'user' | 'agent' | 'bot';
  text: string;
  timestamp: string;
};

export default function ChatsPage() {
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [chats, setChats] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [activeTray, setActiveTray] = useState<'all' | 'active' | 'success' | 'failed'>('active');
  const [replyText, setReplyText] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Cargar chats al inicio
  useEffect(() => {
    async function load() {
      const data = await getActiveChats();
      setChats(data);
      setIsLoading(false);
    }
    load();
    // En producción aquí se usaría un WebSocket/Pusher para actualizaciones en tiempo real
  }, []);

  // Cargar mensajes cuando cambia el chat activo
  useEffect(() => {
    if (activeChatId) {
      const chatId = activeChatId;
      async function loadMessages() {
        const data = await getChatMessages(chatId);
        setMessages(data);
      }
      loadMessages();
    }
  }, [activeChatId]);

  const activeChat = chats.find(c => c.id === activeChatId);

  const trayCounts = {
    all: chats.length,
    active: chats.filter(c => c.status === 'active').length,
    success: chats.filter(c => c.status === 'success').length,
    failed: chats.filter(c => c.status === 'failed').length,
  };

  const updateChatStatus = (status: ChatStatus) => {
    if (!activeChatId) return;
    setChats(prev => prev.map(c => c.id === activeChatId ? { ...c, status } : c));
    alert(`Conversación marcada como: ${status === 'success' ? 'Exitosa' : 'Fallida'}`);
  };

  const transferChat = () => {
    alert("Abriendo modal para transferir a otro Agente/Supervisor...");
  };

  const handleSend = () => {
    if (!replyText.trim()) return;
    alert(`Mensaje enviado: ${replyText}`);
    setReplyText('');
  };

  return (
    <div className="flex h-[calc(100vh-10rem)] w-full bg-midnight-900 text-white rounded-2xl overflow-hidden border border-white/10 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Sidebar: Lista de Chats */}
      <div className="w-80 bg-midnight-800 border-r border-white/10 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-white/10">
          <h2 className="text-lg font-bold text-transparent bg-clip-text bg-gradient-neon text-glow mb-4">Bandeja de Chats</h2>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Bandeja: Todos */}
          <div className="border-b border-white/5">
            <button 
              onClick={() => setActiveTray('all')}
              className={`w-full flex items-center justify-between px-6 py-4 text-xs font-bold uppercase tracking-wider transition-all hover:bg-white/5 ${
                activeTray === 'all' ? 'text-white bg-white/5' : 'text-gray-500'
              }`}
            >
              <span>📁 Todos</span>
              <span className="bg-white/10 px-2 py-0.5 rounded-full text-[10px]">{trayCounts.all}</span>
            </button>
            {activeTray === 'all' && (
              <div className="bg-midnight-900/50">
                {chats.length === 0 ? (
                  <div className="p-4 text-center text-gray-600 text-[10px] italic">No hay chats</div>
                ) : (
                  chats.map(chat => <ChatListItem key={chat.id} chat={chat} isActive={activeChatId === chat.id} onClick={() => setActiveChatId(chat.id)} />)
                )}
              </div>
            )}
          </div>

          {/* Bandeja: En atención */}
          <div className="border-b border-white/5">
            <button 
              onClick={() => setActiveTray('active')}
              className={`w-full flex items-center justify-between px-6 py-4 text-xs font-bold uppercase tracking-wider transition-all hover:bg-white/5 ${
                activeTray === 'active' ? 'text-neon-cyan bg-neon-cyan/5' : 'text-gray-500'
              }`}
            >
              <span>⚡ En atención</span>
              <span className="bg-neon-cyan/20 text-neon-cyan px-2 py-0.5 rounded-full text-[10px]">{trayCounts.active}</span>
            </button>
            {activeTray === 'active' && (
              <div className="bg-midnight-900/50">
                {chats.filter(c => c.status === 'active').length === 0 ? (
                  <div className="p-4 text-center text-gray-600 text-[10px] italic">No hay chats en atención</div>
                ) : (
                  chats.filter(c => c.status === 'active').map(chat => <ChatListItem key={chat.id} chat={chat} isActive={activeChatId === chat.id} onClick={() => setActiveChatId(chat.id)} />)
                )}
              </div>
            )}
          </div>

          {/* Bandeja: Exitosos */}
          <div className="border-b border-white/5">
            <button 
              onClick={() => setActiveTray('success')}
              className={`w-full flex items-center justify-between px-6 py-4 text-xs font-bold uppercase tracking-wider transition-all hover:bg-white/5 ${
                activeTray === 'success' ? 'text-green-400 bg-green-400/5' : 'text-gray-500'
              }`}
            >
              <span>✅ Exitosos</span>
              <span className="bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full text-[10px]">{trayCounts.success}</span>
            </button>
            {activeTray === 'success' && (
              <div className="bg-midnight-900/50">
                {chats.filter(c => c.status === 'success').length === 0 ? (
                  <div className="p-4 text-center text-gray-600 text-[10px] italic">No hay chats exitosos</div>
                ) : (
                  chats.filter(c => c.status === 'success').map(chat => <ChatListItem key={chat.id} chat={chat} isActive={activeChatId === chat.id} onClick={() => setActiveChatId(chat.id)} />)
                )}
              </div>
            )}
          </div>

          {/* Bandeja: Fallidos */}
          <div className="border-b border-white/5">
            <button 
              onClick={() => setActiveTray('failed')}
              className={`w-full flex items-center justify-between px-6 py-4 text-xs font-bold uppercase tracking-wider transition-all hover:bg-white/5 ${
                activeTray === 'failed' ? 'text-red-400 bg-red-400/5' : 'text-gray-500'
              }`}
            >
              <span>❌ Fallidos</span>
              <span className="bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full text-[10px]">{trayCounts.failed}</span>
            </button>
            {activeTray === 'failed' && (
              <div className="bg-midnight-900/50">
                {chats.filter(c => c.status === 'failed').length === 0 ? (
                  <div className="p-4 text-center text-gray-600 text-[10px] italic">No hay chats fallidos</div>
                ) : (
                  chats.filter(c => c.status === 'failed').map(chat => <ChatListItem key={chat.id} chat={chat} isActive={activeChatId === chat.id} onClick={() => setActiveChatId(chat.id)} />)
                )}
              </div>
            )}
          </div>
        </div>
      </div>




      {/* Main Content: Ventana de Chat */}
      <div className="flex-1 flex flex-col bg-midnight-900 relative">
        {activeChat ? (
          <>
            {/* Cabecera del Chat */}
            <div className="h-16 border-b border-white/10 bg-midnight-800 flex items-center justify-between px-6 flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-600 flex items-center justify-center font-bold text-sm">
                  {activeChat.contactName.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h2 className="font-bold">{activeChat.contactName}</h2>
                  <p className="text-xs text-neon-cyan flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-neon-cyan animate-pulse"></span>
                    En línea (Vía WhatsApp)
                  </p>
                </div>
              </div>
              
              {/* Acciones de Agente */}
              <div className="flex gap-2">
                <button 
                  onClick={transferChat}
                  className="px-3 py-1.5 text-xs font-semibold bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 rounded-lg transition-colors flex items-center gap-1"
                  title="Transferir a otro agente"
                >
                  <span>🔄</span> Transferir
                </button>
                <button 
                  onClick={() => updateChatStatus('success')}
                  className="px-3 py-1.5 text-xs font-semibold bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded-lg transition-colors flex items-center gap-1"
                  title="Marcar como éxito"
                >
                  <span>✅</span> Exitosa
                </button>
                <button 
                  onClick={() => updateChatStatus('failed')}
                  className="px-3 py-1.5 text-xs font-semibold bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg transition-colors flex items-center gap-1"
                  title="Marcar como fallida"
                >
                  <span>❌</span> Fallida
                </button>
              </div>
            </div>

            {/* Mensajes */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#0a0a1a] bg-opacity-50">
              {messages.length === 0 ? (
                <div className="text-center text-gray-500 mt-10 text-sm">No hay historial previo cargado.</div>
              ) : (
                messages.map(msg => (
                  <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-start' : 'items-end'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] text-gray-500 uppercase tracking-wider">{msg.sender === 'user' ? activeChat.contactName : msg.sender === 'bot' ? 'Bot Asistente' : 'Tú'}</span>
                      <span className="text-[10px] text-gray-600">{msg.timestamp}</span>
                    </div>
                    <div className={`max-w-[75%] p-3 rounded-2xl text-sm ${
                      msg.sender === 'user' 
                        ? 'bg-midnight-700 border border-white/5 rounded-tl-sm text-gray-200' 
                        : msg.sender === 'bot'
                        ? 'bg-white/5 border border-white/10 rounded-tr-sm text-gray-300 italic'
                        : 'bg-gradient-to-r from-neon-purple/80 to-[#a855f7]/80 rounded-tr-sm text-white'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Input Área */}
            <div className="p-4 border-t border-white/10 bg-midnight-800">
              {activeChat.status !== 'active' ? (
                <div className="text-center text-gray-400 text-sm py-2">
                  Esta conversación ha sido marcada como {activeChat.status === 'success' ? 'Exitosa' : 'Fallida'} y está cerrada.
                </div>
              ) : (
                <div className="flex gap-2 items-end">
                  <button className="p-3 text-gray-400 hover:text-white transition-colors" title="Adjuntar archivo">📎</button>
                  <button className="p-3 text-gray-400 hover:text-white transition-colors" title="Respuestas rápidas">⚡</button>
                  <textarea 
                    className="flex-1 bg-midnight-900 border border-white/10 rounded-xl p-3 text-sm text-white resize-none focus:outline-none focus:border-neon-cyan/50 transition-colors placeholder-gray-500"
                    placeholder="Escribe un mensaje..."
                    rows={2}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                  />
                  <button 
                    onClick={handleSend}
                    className="p-3 bg-neon-cyan text-midnight-900 rounded-xl hover:bg-white transition-colors flex items-center justify-center font-bold disabled:opacity-50"
                    disabled={!replyText.trim()}
                  >
                    <svg className="w-5 h-5 transform rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
            <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-4 border-2 border-white/10">
              <span className="text-4xl">💬</span>
            </div>
            <p>Selecciona un chat para comenzar a responder.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Helper Component for Chat Items
function ChatListItem({ chat, isActive, onClick }: { chat: any, isActive: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-4 border-b border-white/5 hover:bg-white/5 transition-colors flex items-start gap-3 ${isActive ? 'bg-white/10 border-l-2 border-l-neon-cyan' : ''}`}
    >
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-600 flex items-center justify-center font-bold text-sm flex-shrink-0">
        {chat.contactName.substring(0, 2).toUpperCase()}
      </div>
      <div className="flex-1 overflow-hidden">
        <div className="flex justify-between items-center mb-1">
          <h3 className="font-semibold text-sm truncate">{chat.contactName}</h3>
          <span className="text-xs text-gray-500">{chat.time}</span>
        </div>
        <p className={`text-xs truncate ${chat.unread > 0 ? 'text-white font-medium' : 'text-gray-400'}`}>
          {chat.lastMessage}
        </p>
      </div>
      {chat.unread > 0 && (
        <div className="w-5 h-5 rounded-full bg-neon-cyan flex items-center justify-center text-[10px] font-bold text-midnight-900 flex-shrink-0">
          {chat.unread}
        </div>
      )}
    </button>
  );
}
