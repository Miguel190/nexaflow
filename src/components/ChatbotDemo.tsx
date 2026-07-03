"use client";

import React, { useState, useEffect, useRef } from 'react';

const initialMessages = [
  { sender: 'bot', text: '¡Hola! He notado que estás escalando tu empresa. ¿Actualmente usan un asistente virtual para ventas?' }
];

const demoFlow = [
  { trigger: 'no', response: 'Entiendo. ¿Sabías que el 60% de los leads se enfrían si no los atiendes en menos de 5 minutos? Un asistente virtual puede encargarse de eso 24/7.' },
  { trigger: 'si', response: '¡Genial! ¿Y sienten que ese asistente está cerrando ventas o solo responde preguntas frecuentes básicas?' },
  { trigger: 'default', response: 'Interesante... Mi objetivo como asistente IA es cualificar tu lead al instante y agendarlo directo en tu calendario. ¿Quieres ver cómo funciona?' }
];

export default function ChatbotDemo() {
  const [messages, setMessages] = useState(initialMessages);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue;
    setMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setInputValue('');
    setIsTyping(true);

    // Simulate bot thinking
    setTimeout(() => {
      let botResponse = demoFlow.find(flow => userText.toLowerCase().includes(flow.trigger))?.response;
      if (!botResponse) botResponse = demoFlow.find(flow => flow.trigger === 'default')?.response || '¡Contrátame y tus ventas explotarán!';
      
      setMessages(prev => [...prev, { sender: 'bot', text: botResponse as string }]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <section className="w-full py-24 px-6 relative flex justify-center z-10">
      
      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h2 className="text-3xl md:text-5xl font-bold mb-6">
            Pruébalo ahora mismo
          </h2>
          <p className="text-gray-400 text-lg mb-8">
            Interactúa con la demostración de nuestro motor cognitivo. Está entrenado para orientar las respuestas hacia el cierre de la venta, con un tono natural y persuasivo.
          </p>
          <ul className="space-y-4">
            <li className="flex items-center text-gray-300">
              <span className="text-neon-cyan mr-3">✓</span> Interacciones basadas en NLP avanzado.
            </li>
            <li className="flex items-center text-gray-300">
              <span className="text-neon-purple mr-3">✓</span> Tono adaptable (profesional, casual, persuasivo).
            </li>
            <li className="flex items-center text-gray-300">
              <span className="text-neon-cyan mr-3">✓</span> Detección de intención de compra inmediata.
            </li>
          </ul>
        </div>

        {/* Chatbot Interface */}
        <div className="glassmorphism rounded-3xl overflow-hidden border border-white/20 shadow-[0_0_50px_rgba(176,38,255,0.15)] flex flex-col h-[500px]">
          {/* Header */}
          <div className="bg-white/5 border-b border-white/10 p-4 flex items-center">
            <div className="w-10 h-10 rounded-full bg-gradient-neon flex items-center justify-center font-bold text-white shadow-[0_0_15px_rgba(0,243,255,0.5)]">
              NF
            </div>
            <div className="ml-3">
              <h4 className="font-semibold text-white">NexaFlow Vendedor</h4>
              <p className="text-xs text-neon-cyan flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-neon-cyan animate-pulse"></span> En línea
              </p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm md:text-base ${
                  msg.sender === 'user' 
                    ? 'bg-neon-blue text-white rounded-br-none' 
                    : 'bg-white/10 text-gray-100 rounded-bl-none border border-white/5'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white/10 text-gray-100 rounded-2xl rounded-bl-none border border-white/5 px-4 py-3">
                  <div className="flex space-x-1 items-center h-4">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-3 bg-white/5 border-t border-white/10 flex gap-2">
            <input 
              type="text" 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Escribe tu mensaje..." 
              className="flex-1 bg-midnight-900/50 text-white rounded-full px-4 py-2 outline-none border border-white/10 focus:border-neon-cyan transition-colors"
            />
            <button 
              type="submit"
              className="w-10 h-10 rounded-full bg-neon-purple flex items-center justify-center text-white hover:bg-opacity-80 transition-all font-bold"
            >
              →
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
