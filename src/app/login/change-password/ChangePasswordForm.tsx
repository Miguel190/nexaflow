'use client';

import React, { useActionState, useState } from 'react';
import { forceChangePassword, type ForceChangePasswordState } from '@/app/actions/auth';

export default function ChangePasswordForm() {
  const [state, action, isPending] = useActionState<ForceChangePasswordState, FormData>(
    forceChangePassword,
    undefined
  );
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Logo / Branding */}
      <div className="text-center mb-10">
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#00f3ff] to-[#a855f7] drop-shadow-[0_0_15px_rgba(0,243,255,0.4)] mb-2">
          NexaFlow
        </h1>
        <p className="text-gray-400 text-sm">Cambio de Contraseña Obligatorio</p>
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
        <h2 className="text-xl font-semibold text-white mb-1">Actualiza tu contraseña</h2>
        <p className="text-gray-400 text-sm mb-8">
          Por motivos de seguridad, debes cambiar tu contraseña temporal antes de continuar.
        </p>

        <form action={action} className="space-y-5">
          {/* Error global */}
          {state?.message && !state.success && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
              <span>⚠️</span>
              {state.message}
            </div>
          )}

          {/* Nueva Contraseña */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
              Nueva contraseña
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
                placeholder="Mínimo 8 caracteres"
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

          {/* Confirmar Contraseña */}
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-2">
              Confirmar nueva contraseña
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
                placeholder="Repite tu contraseña"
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

          {/* Requerimientos */}
          <div className="text-xs text-gray-400 space-y-1 bg-white/5 p-3 rounded-xl border border-white/5">
            <p className="font-semibold text-gray-300 mb-1">Requisitos de seguridad:</p>
            <ul className="list-disc pl-4 space-y-0.5">
              <li>Mínimo 8 caracteres</li>
              <li>Al menos una letra</li>
              <li>Al menos un número</li>
              <li>Al menos un carácter especial (ej: @, $, !, %, *, ?, &)</li>
            </ul>
          </div>

          {/* Submit */}
          <button
            type="submit"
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
                Guardando cambios...
              </>
            ) : (
              'Guardar y Continuar'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
