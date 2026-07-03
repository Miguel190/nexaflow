'use client';

import React, { useActionState } from 'react';
import Link from 'next/link';
import { requestPasswordReset, type RequestResetState } from '@/app/actions/auth';

export default function ForgotPasswordForm() {
  const [state, action, isPending] = useActionState<RequestResetState, FormData>(
    requestPasswordReset,
    undefined
  );

  return (
    <div className="w-full max-w-md">
      {/* Branding */}
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#00f3ff] to-[#a855f7] drop-shadow-[0_0_15px_rgba(0,243,255,0.4)] mb-2">
          NexaFlow
        </h1>
        <p className="text-gray-400 text-sm">Recuperación de Cuenta</p>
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
        <h2 className="text-xl font-semibold text-white mb-1">¿Olvidaste tu contraseña?</h2>
        <p className="text-gray-400 text-sm mb-6">
          Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña.
        </p>

        {state?.success ? (
          <div className="space-y-6">
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm space-y-2">
              <div className="flex items-center gap-2 font-semibold">
                <span>✅</span>
                <span>Solicitud procesada</span>
              </div>
              <p className="text-gray-300 text-xs leading-relaxed">
                {state.message}
              </p>
            </div>

            {state.devResetLink && (
              <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-sm space-y-3">
                <div className="font-semibold text-xs uppercase tracking-wider text-cyan-300">
                  Modo de Desarrollo Activo:
                </div>
                <p className="text-xs text-gray-300">
                  Puedes hacer clic en el siguiente enlace para restablecer la contraseña directamente sin necesidad de un servidor de correo configurado:
                </p>
                <Link
                  href={state.devResetLink}
                  className="inline-block w-full text-center py-2 px-3 rounded-lg bg-cyan-500 text-midnight-900 font-bold text-xs hover:bg-cyan-400 transition-colors"
                >
                  Restablecer Contraseña Ahora
                </Link>
              </div>
            )}

            <Link
              href="/login"
              className="block w-full py-3 text-center rounded-xl font-semibold text-sm transition-all duration-300 text-white bg-white/5 border border-white/10 hover:bg-white/10"
            >
              Volver a Iniciar Sesión
            </Link>
          </div>
        ) : (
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

            {/* Submit */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed text-midnight-900"
              style={{
                background: isPending
                  ? 'rgba(0,243,255,0.2)'
                  : 'linear-gradient(135deg, #00f3ff, #a855f7)',
                boxShadow: isPending ? 'none' : '0 0 20px rgba(0,243,255,0.3)',
              }}
            >
              {isPending ? (
                <>
                  <span className="w-4 h-4 border-2 border-midnight-900/30 border-t-midnight-900 rounded-full animate-spin" />
                  Enviando solicitud...
                </>
              ) : (
                'Enviar Enlace de Recuperación'
              )}
            </button>
          </form>
        )}
      </div>

      {/* Back link */}
      <p className="text-center mt-6 text-sm text-gray-500">
        <Link href="/login" className="text-[#00f3ff] hover:underline">
          ← Volver a Iniciar Sesión
        </Link>
      </p>
    </div>
  );
}
