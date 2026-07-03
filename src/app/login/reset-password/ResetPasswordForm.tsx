'use client';

import React, { useActionState, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { resetPassword, type ResetPasswordState } from '@/app/actions/auth';

interface ResetPasswordFormProps {
  token?: string;
}

export default function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [state, action, isPending] = useActionState<ResetPasswordState, FormData>(
    resetPassword,
    undefined
  );

  // Redirigir al login después de unos segundos en caso de éxito
  useEffect(() => {
    if (state?.success) {
      const timer = setTimeout(() => {
        router.push('/login');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [state?.success, router]);

  // Si no hay token, mostrar un error
  if (!token) {
    return (
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#00f3ff] to-[#a855f7] drop-shadow-[0_0_15px_rgba(0,243,255,0.4)] mb-2">
            NexaFlow
          </h1>
          <p className="text-gray-400 text-sm">Error de Restablecimiento</p>
        </div>

        <div
          style={{
            background: 'rgba(255,255,255,0.04)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: '0 25px 50px rgba(0,0,0,0.5), 0 0 40px rgba(0,243,255,0.05)',
          }}
          className="rounded-2xl p-8 text-center"
        >
          <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 text-red-400 text-3xl rounded-full flex items-center justify-center mx-auto mb-4">
            ⚠️
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">Enlace inválido</h2>
          <p className="text-gray-400 text-sm mb-6">
            El enlace de recuperación es incorrecto, está incompleto o ha expirado. Por favor, solicita uno nuevo.
          </p>

          <Link
            href="/login/forgot-password"
            className="block w-full py-3 text-center rounded-xl font-semibold text-sm transition-all duration-300 text-midnight-900"
            style={{
              background: 'linear-gradient(135deg, #00f3ff, #a855f7)',
              boxShadow: '0 0 20px rgba(0,243,255,0.3)',
            }}
          >
            Solicitar nuevo enlace
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      {/* Branding */}
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#00f3ff] to-[#a855f7] drop-shadow-[0_0_15px_rgba(0,243,255,0.4)] mb-2">
          NexaFlow
        </h1>
        <p className="text-gray-400 text-sm">Restablecer Contraseña</p>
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
        <h2 className="text-xl font-semibold text-white mb-1">Crea una nueva contraseña</h2>
        <p className="text-gray-400 text-sm mb-6">
          Asegúrate de usar una contraseña segura que cumpla con los requisitos.
        </p>

        {state?.success ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm space-y-2">
              <div className="flex items-center gap-2 font-semibold">
                <span>✅</span>
                <span>Contraseña cambiada</span>
              </div>
              <p className="text-gray-300 text-xs leading-relaxed">
                {state.message}
              </p>
            </div>
            <Link
              href="/login"
              className="block w-full py-3 text-center rounded-xl font-semibold text-sm transition-all duration-300 text-midnight-900"
              style={{
                background: 'linear-gradient(135deg, #00f3ff, #a855f7)',
                boxShadow: '0 0 20px rgba(0,243,255,0.3)',
              }}
            >
              Ir al Inicio de Sesión
            </Link>
          </div>
        ) : (
          <form action={action} className="space-y-5">
            {/* Token oculto */}
            <input type="hidden" name="token" value={token} />

            {/* Error global */}
            {state?.message && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
                <span>⚠️</span>
                {state.message}
              </div>
            )}

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                Nueva Contraseña
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg select-none">
                  🔒
                </span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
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

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-2">
                Confirmar Contraseña
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-lg select-none">
                  🔒
                </span>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-12 py-3 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#00f3ff]/50 transition-all"
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: state?.errors?.confirmPassword
                      ? '1px solid rgba(239,68,68,0.6)'
                      : '1px solid rgba(255,255,255,0.1)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors text-sm"
                  tabIndex={-1}
                >
                  {showConfirmPassword ? '🙈' : '👁️'}
                </button>
              </div>
              {state?.errors?.confirmPassword && (
                <p className="mt-1 text-xs text-red-400">{state.errors.confirmPassword[0]}</p>
              )}
            </div>

            {/* Requisitos visuales */}
            <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-[11px] text-gray-400 space-y-1">
              <p className="font-semibold text-gray-300">Requisitos de seguridad:</p>
              <ul className="list-disc pl-4 space-y-0.5">
                <li>Mínimo 8 caracteres de longitud</li>
                <li>Al menos una letra (A-Z, a-z)</li>
                <li>Al menos un número (0-9)</li>
                <li>Al menos un carácter especial (ej. @, $, !, %, *, #, ?, &)</li>
              </ul>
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
                  Restableciendo contraseña...
                </>
              ) : (
                'Restablecer Contraseña'
              )}
            </button>
          </form>
        )}
      </div>

      {/* Back link */}
      <p className="text-center mt-6 text-sm text-gray-500">
        <Link href="/login" className="text-[#00f3ff] hover:underline">
          ← Volver al Inicio de Sesión
        </Link>
      </p>
    </div>
  );
}
