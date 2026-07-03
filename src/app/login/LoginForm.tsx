'use client';

import React, { useActionState, useState } from 'react';
import Link from 'next/link';
import { login, type LoginState } from '@/app/actions/auth';

export default function LoginForm() {
  const [state, action, isPending] = useActionState<LoginState, FormData>(login, undefined);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="w-full max-w-md">
      {/* Logo / Branding */}
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#00f3ff] to-[#a855f7] drop-shadow-[0_0_15px_rgba(0,243,255,0.4)] mb-2">
          NexaFlow
        </h1>
        <p className="text-gray-400 text-sm">Panel de Administración</p>
      </div>

      {/* Card */}
      <div
        style={{
          background: 'rgba(255,255,255,0.04)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 25px 50px rgba(0,0,0,0.5), 0 0 40px rgba(0,243,255,0.05)',
        }}
        className="rounded-2xl p-8"
      >
        <h2 className="text-xl font-semibold text-white mb-1">Bienvenido de nuevo</h2>
        <p className="text-gray-400 text-sm mb-8">Ingresa tus credenciales para continuar</p>

        <form action={action} className="space-y-5">
          {/* Error global */}
          {state?.message && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
              <span>⚠️</span>
              {state.message}
            </div>
          )}

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
              Correo electrónico
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg select-none">
                ✉️
              </span>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="tu@correo.com"
                className="w-full pl-10 pr-4 py-3 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#00f3ff]/50 transition-all"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: state?.errors?.email
                    ? '1px solid rgba(239,68,68,0.6)'
                    : '1px solid rgba(255,255,255,0.1)',
                }}
              />
            </div>
            {state?.errors?.email && (
              <p className="mt-1 text-xs text-red-400">{state.errors.email[0]}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label htmlFor="password" className="block text-sm font-medium text-gray-300">
                Contraseña
              </label>
              <Link
                href="/login/forgot-password"
                className="text-xs text-[#00f3ff] hover:underline"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg select-none">
                🔒
              </span>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                placeholder="••••••••"
                className="w-full pl-10 pr-12 py-3 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#00f3ff]/50 transition-all"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: state?.errors?.password
                    ? '1px solid rgba(239,68,68,0.6)'
                    : '1px solid rgba(255,255,255,0.1)',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors text-sm"
                tabIndex={-1}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            {state?.errors?.password && (
              <p className="mt-1 text-xs text-red-400">{state.errors.password[0]}</p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            id="login-submit-btn"
            disabled={isPending}
            className="w-full py-3 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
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
                Iniciando sesión...
              </>
            ) : (
              'Iniciar Sesión'
            )}
          </button>
        </form>
      </div>

      {/* Back link */}
      <p className="text-center mt-6 text-sm text-gray-500">
        <Link href="/" className="text-[#00f3ff] hover:underline">
          ← Volver a la página principal
        </Link>
      </p>
    </div>
  );
}
