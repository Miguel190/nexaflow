"use client";

import React, { useState, useEffect, useActionState } from 'react';
import Script from 'next/script';
import { changePassword, type ChangePasswordState } from '@/app/actions/auth';

// Extend Window object for Facebook SDK
declare global {
  interface Window {
    fbAsyncInit: () => void;
    FB: any;
  }
}

const SETTINGS_MENU = [
  { id: 'whatsapp', label: 'Configurar WhatsApp', icon: '💬' },
  { id: 'instagram', label: 'Configurar Instagram', icon: '📸' },
  { id: 'apple', label: 'Configurar Apple', icon: '🍎' },
  { id: 'twitter', label: 'Configurar Twitter', icon: '🐦' },
  { id: 'verification', label: 'Business verification', icon: '♾️' },
  { id: 'profile', label: 'Perfil de WhatsApp Business', icon: '⚙️' },
  { id: 'security', label: 'Seguridad / Contraseña', icon: '🔐' },
];

// ── Change Password Form ────────────────────────────────────────────────────

function ChangePasswordForm() {
  const [state, action, isPending] = useActionState<ChangePasswordState, FormData>(
    changePassword,
    undefined
  );
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <div className="max-w-lg animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-3xl font-bold mb-2">Seguridad / Contraseña</h1>
      <p className="text-gray-400 mb-8">
        Actualiza tu contraseña de acceso al panel. Usa al menos 8 caracteres combinando letras,
        números y caracteres especiales.
      </p>

      <form action={action} className="space-y-5">
        {/* Éxito */}
        {state?.success && (
          <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 flex items-center gap-2">
            <span className="text-xl">✅</span>
            {state.message}
          </div>
        )}

        {/* Error global */}
        {state?.message && !state.success && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center gap-2">
            <span className="text-xl">⚠️</span>
            {state.message}
          </div>
        )}

        {/* Contraseña actual */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Contraseña actual
          </label>
          <div className="relative">
            <input
              id="currentPassword"
              name="currentPassword"
              type={showCurrent ? 'text' : 'password'}
              required
              placeholder="••••••••"
              className="w-full px-4 pr-12 py-3 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#00f3ff]/50 transition-all"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: state?.errors?.currentPassword
                  ? '1px solid rgba(239,68,68,0.6)'
                  : '1px solid rgba(255,255,255,0.1)',
              }}
            />
            <button
              type="button"
              onClick={() => setShowCurrent(!showCurrent)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              tabIndex={-1}
            >
              {showCurrent ? '🙈' : '👁️'}
            </button>
          </div>
          {state?.errors?.currentPassword && (
            <p className="mt-1 text-xs text-red-400">{state.errors.currentPassword[0]}</p>
          )}
        </div>

        {/* Nueva contraseña */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Nueva contraseña
          </label>
          <div className="relative">
            <input
              id="newPassword"
              name="newPassword"
              type={showNew ? 'text' : 'password'}
              required
              placeholder="••••••••"
              className="w-full px-4 pr-12 py-3 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#00f3ff]/50 transition-all"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: state?.errors?.newPassword
                  ? '1px solid rgba(239,68,68,0.6)'
                  : '1px solid rgba(255,255,255,0.1)',
              }}
            />
            <button
              type="button"
              onClick={() => setShowNew(!showNew)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              tabIndex={-1}
            >
              {showNew ? '🙈' : '👁️'}
            </button>
          </div>
          {state?.errors?.newPassword && (
            <p className="mt-1 text-xs text-red-400">{state.errors.newPassword[0]}</p>
          )}
        </div>

        {/* Confirmar nueva contraseña */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Confirmar nueva contraseña
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirm ? 'text' : 'password'}
              required
              placeholder="••••••••"
              className="w-full px-4 pr-12 py-3 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#00f3ff]/50 transition-all"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: state?.errors?.confirmPassword
                  ? '1px solid rgba(239,68,68,0.6)'
                  : '1px solid rgba(255,255,255,0.1)',
              }}
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              tabIndex={-1}
            >
              {showConfirm ? '🙈' : '👁️'}
            </button>
          </div>
          {state?.errors?.confirmPassword && (
            <p className="mt-1 text-xs text-red-400">{state.errors.confirmPassword[0]}</p>
          )}
        </div>

        <button
          type="submit"
          id="btn-change-password"
          disabled={isPending}
          className="w-full py-3 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-70"
          style={{
            background: isPending
              ? 'rgba(0,243,255,0.2)'
              : 'linear-gradient(135deg, #00f3ff, #a855f7)',
            boxShadow: isPending ? 'none' : '0 0 20px rgba(0,243,255,0.3)',
            color: '#0a0a1a',
          }}
        >
          {isPending ? (
            <>
              <span className="w-4 h-4 border-2 border-[#0a0a1a]/30 border-t-[#0a0a1a] rounded-full animate-spin" />
              Actualizando...
            </>
          ) : (
            'Actualizar Contraseña'
          )}
        </button>
      </form>
    </div>
  );
}

// ── Main Settings Page ──────────────────────────────────────────────────────

export default function SettingsLayoutPage() {
  const [activeTab, setActiveTab] = useState('whatsapp');
  const [loginStatus, setLoginStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  useEffect(() => {
    window.fbAsyncInit = function () {
      window.FB.init({
        appId: process.env.NEXT_PUBLIC_FACEBOOK_APP_ID || 'FACEBOOK_APP_ID_PLACEHOLDER',
        autoLogAppEvents: true,
        xfbml: true,
        version: 'v19.0',
      });
    };
  }, []);

  const launchWhatsAppSignup = () => {
    if (!window.FB) {
      alert('El SDK de Facebook aún no se ha cargado. Por favor, intenta de nuevo en unos segundos.');
      return;
    }
    setLoginStatus('loading');
    window.FB.login(
      function (response: any) {
        if (response.authResponse) {
          const code = response.authResponse.code;
          setLoginStatus('success');
          alert(`¡Vinculación exitosa! Código obtenido: ${code.substring(0, 10)}...`);
        } else {
          setLoginStatus('error');
        }
      },
      {
        config_id: process.env.NEXT_PUBLIC_FB_CONFIG_ID || 'CONFIG_ID_PLACEHOLDER',
        response_type: 'code',
        override_default_response_type: true,
        extras: { setup: {} },
      }
    );
  };

  return (
    <>
      <Script src="https://connect.facebook.net/en_US/sdk.js" strategy="lazyOnload" crossOrigin="anonymous" />

      <div className="flex h-full w-full bg-midnight-900 text-white rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
        {/* Sub-Sidebar */}
        <div className="w-72 bg-midnight-800 border-r border-white/10 flex flex-col items-center py-8 flex-shrink-0">
          <div className="flex flex-col items-center mb-10 w-full px-6">
            <div className="w-24 h-24 rounded-full bg-midnight-700 flex items-center justify-center mb-4 border-2 border-white/5">
              <svg className="w-12 h-12 text-gray-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
            </div>
            <h2 className="text-lg font-bold text-white text-center tracking-wide">Configuración</h2>
            <p className="text-sm text-gray-400 mb-3">Panel de ajustes</p>
            <div className="px-3 py-1 border border-neon-purple text-neon-purple rounded-md text-xs font-semibold tracking-wider">
              @Administrator
            </div>
          </div>

          <div className="w-full flex-1">
            {SETTINGS_MENU.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center px-6 py-4 text-sm font-medium transition-colors relative ${
                  activeTab === item.id
                    ? 'text-neon-cyan bg-white/5'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-white/[0.02]'
                }`}
              >
                <span className="text-lg w-8">{item.icon}</span>
                {item.label}
                {activeTab === item.id && (
                  <div className="absolute right-0 top-0 bottom-0 w-1 bg-neon-cyan shadow-[0_0_10px_#00f3ff]" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-8 lg:p-12 overflow-y-auto relative">
          {activeTab === 'whatsapp' && (
            <div className="max-w-3xl animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h1 className="text-3xl font-bold mb-4">Embedded Signup WhatsApp</h1>
              <p className="text-gray-400 mb-10 text-lg">
                Usar el embedded signup para incorporar clientes a la API de WhatsApp Business.
              </p>
              <button
                onClick={launchWhatsAppSignup}
                disabled={loginStatus === 'loading'}
                className="flex items-center gap-3 bg-[#1877F2] hover:bg-[#166fe5] disabled:opacity-75 disabled:cursor-not-allowed text-white px-6 py-3.5 rounded-lg font-semibold transition-all shadow-lg hover:shadow-[#1877F2]/30"
              >
                {loginStatus === 'loading' ? (
                  <span className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin flex-shrink-0" />
                ) : (
                  <svg className="w-6 h-6 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                )}
                {loginStatus === 'loading' ? 'Conectando...' : 'Inicia sesión con Facebook'}
              </button>
              {loginStatus === 'success' && (
                <div className="mt-6 p-4 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400">
                  <p className="flex items-center gap-2">✅ Cuenta vinculada exitosamente.</p>
                </div>
              )}
              {loginStatus === 'error' && (
                <div className="mt-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
                  <p className="flex items-center gap-2">⚠️ El proceso fue cancelado o no se otorgaron los permisos necesarios.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'instagram' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h1 className="text-3xl font-bold mb-4">Instagram Configuration</h1>
              <p className="text-gray-400">Próximamente...</p>
            </div>
          )}

          {activeTab === 'apple' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h1 className="text-3xl font-bold mb-4">Apple Configuration</h1>
              <p className="text-gray-400">Próximamente...</p>
            </div>
          )}

          {activeTab === 'twitter' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h1 className="text-3xl font-bold mb-4">Twitter / X Configuration</h1>
              <p className="text-gray-400">Próximamente...</p>
            </div>
          )}

          {activeTab === 'verification' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h1 className="text-3xl font-bold mb-4">Business Verification</h1>
              <p className="text-gray-400">Próximamente...</p>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h1 className="text-3xl font-bold mb-4">Perfil de WhatsApp Business</h1>
              <p className="text-gray-400">Configura la información pública de tu cuenta de WhatsApp.</p>
            </div>
          )}

          {activeTab === 'security' && <ChangePasswordForm />}
        </div>
      </div>
    </>
  );
}
