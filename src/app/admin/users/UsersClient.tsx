'use client';

import React, { useState, useActionState, useEffect, useTransition } from 'react';
import { createUser, updateUserRole, toggleUserActive, type CreateUserState } from '@/app/actions/auth';

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: Date;
};

const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrador',
  supervisor: 'Supervisor',
  agent: 'Agente',
};

const ROLE_COLORS: Record<string, string> = {
  admin: 'text-[#a855f7] border-[#a855f7]/40 bg-[#a855f7]/10',
  supervisor: 'text-[#00f3ff] border-[#00f3ff]/40 bg-[#00f3ff]/10',
  agent: 'text-[#00ff88] border-[#00ff88]/40 bg-[#00ff88]/10',
};

export default function UsersClient({
  users,
  currentUserId,
}: {
  users: UserRow[];
  currentUserId: string;
}) {
  const [showModal, setShowModal] = useState(false);
  const [localUsers, setLocalUsers] = useState<UserRow[]>(users);
  const [isPending, startTransition] = useTransition();

  // Crear usuario
  const [createState, createAction, isCreating] = useActionState<CreateUserState, FormData>(
    createUser,
    undefined
  );

  // Cerrar modal cuando se crea exitosamente
  useEffect(() => {
    if (createState?.success) {
      // Recargar la página para obtener datos frescos
      window.location.reload();
    }
  }, [createState?.success]);

  const handleToggleActive = (userId: string, isActive: boolean) => {
    startTransition(async () => {
      const result = await toggleUserActive(userId, !isActive);
      if (result.success) {
        setLocalUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, isActive: !isActive } : u))
        );
      }
    });
  };

  const handleRoleChange = (userId: string, newRole: string) => {
    startTransition(async () => {
      const result = await updateUserRole(userId, newRole);
      if (result.success) {
        setLocalUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
        );
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-neon text-glow mb-2">
            Usuarios y Grupos
          </h1>
          <p className="text-gray-400">
            Gestiona el equipo con acceso al panel. {localUsers.length} usuario
            {localUsers.length !== 1 ? 's' : ''} registrado{localUsers.length !== 1 ? 's' : ''}.
          </p>
        </div>
        <button
          id="btn-new-user"
          onClick={() => setShowModal(true)}
          className="px-4 py-2 rounded-lg font-medium border border-white/10 transition-all text-sm flex items-center gap-2"
          style={{
            background: 'linear-gradient(135deg, rgba(0,243,255,0.15), rgba(168,85,247,0.15))',
            color: '#00f3ff',
          }}
        >
          <span>+</span> Nuevo Usuario
        </button>
      </div>

      {/* Table */}
      <div className="glassmorphism rounded-2xl overflow-hidden border border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-midnight-900/40">
              <tr className="border-b border-white/10 text-gray-300 text-sm">
                <th className="py-4 px-6 font-medium">Usuario</th>
                <th className="py-4 px-6 font-medium">Correo</th>
                <th className="py-4 px-6 font-medium">Rol</th>
                <th className="py-4 px-6 font-medium">Estado</th>
                <th className="py-4 px-6 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {localUsers.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-white/5 hover:bg-white/5 transition-colors"
                >
                  {/* Avatar + Name */}
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 text-midnight-900"
                        style={{
                          background: 'linear-gradient(135deg, #00f3ff, #a855f7)',
                        }}
                      >
                        {user.name
                          .split(' ')
                          .map((w) => w[0])
                          .slice(0, 2)
                          .join('')
                          .toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-white">{user.name}</p>
                        {user.id === currentUserId && (
                          <p className="text-xs text-[#00f3ff]">Tú</p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Email */}
                  <td className="py-4 px-6 text-gray-400">{user.email}</td>

                  {/* Role selector */}
                  <td className="py-4 px-6">
                    {user.id === currentUserId ? (
                      <span
                        className={`px-3 py-1 border rounded-full text-xs font-medium ${ROLE_COLORS[user.role]}`}
                      >
                        {ROLE_LABELS[user.role] ?? user.role}
                      </span>
                    ) : (
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        disabled={isPending}
                        className="bg-white/5 border border-white/10 rounded-full px-3 py-1 text-xs text-[#00f3ff] focus:outline-none focus:ring-1 focus:ring-[#00f3ff]/50 cursor-pointer disabled:opacity-50"
                      >
                        <option value="admin" className="bg-[#0f0f1a] text-white">Administrador</option>
                        <option value="supervisor" className="bg-[#0f0f1a] text-white">Supervisor</option>
                        <option value="agent" className="bg-[#0f0f1a] text-white">Agente</option>
                      </select>
                    )}
                  </td>

                  {/* Status */}
                  <td className="py-4 px-6">
                    {user.isActive ? (
                      <span className="flex items-center gap-2 text-green-400">
                        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                        Activo
                      </span>
                    ) : (
                      <span className="flex items-center gap-2 text-gray-500">
                        <span className="w-2 h-2 rounded-full bg-gray-500" />
                        Inactivo
                      </span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="py-4 px-6 text-right">
                    {user.id !== currentUserId && (
                      <button
                        onClick={() => handleToggleActive(user.id, user.isActive)}
                        disabled={isPending}
                        className={`text-sm font-medium transition-colors disabled:opacity-50 ${
                          user.isActive
                            ? 'text-red-400 hover:text-red-300'
                            : 'text-green-400 hover:text-green-300'
                        }`}
                      >
                        {user.isActive ? 'Desactivar' : 'Activar'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Nuevo Usuario */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
          onClick={(e) => e.target === e.currentTarget && setShowModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl p-8 border border-white/10"
            style={{
              background: 'rgba(15,15,26,0.95)',
              boxShadow: '0 25px 50px rgba(0,0,0,0.6), 0 0 40px rgba(0,243,255,0.05)',
            }}
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-white">Nuevo Usuario</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-white text-xl leading-none"
              >
                ×
              </button>
            </div>

            <form action={createAction} className="space-y-4">
              {createState?.message && !createState.success && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                  {createState.message}
                </div>
              )}

              {/* Nombre */}
              <div>
                <label className="block text-sm text-gray-300 mb-1">Nombre completo</label>
                <input
                  name="name"
                  type="text"
                  required
                  placeholder="Juan Pérez"
                  className="w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#00f3ff]/50"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
                />
                {createState?.errors?.name && (
                  <p className="mt-1 text-xs text-red-400">{createState.errors.name[0]}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm text-gray-300 mb-1">Correo electrónico</label>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="juan@empresa.com"
                  className="w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#00f3ff]/50"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
                />
                {createState?.errors?.email && (
                  <p className="mt-1 text-xs text-red-400">{createState.errors.email[0]}</p>
                )}
              </div>

              {/* Rol */}
              <div>
                <label className="block text-sm text-gray-300 mb-1">Rol</label>
                <select
                  name="role"
                  className="w-full px-4 py-2.5 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#00f3ff]/50"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  <option value="agent" className="bg-[#0f0f1a]">Agente</option>
                  <option value="supervisor" className="bg-[#0f0f1a]">Supervisor</option>
                  <option value="admin" className="bg-[#0f0f1a]">Administrador</option>
                </select>
              </div>

              {/* Contraseña temporal */}
              <div>
                <label className="block text-sm text-gray-300 mb-1">Contraseña temporal</label>
                <input
                  name="password"
                  type="text"
                  required
                  placeholder="Mín. 8 caracteres"
                  className="w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#00f3ff]/50"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
                />
                {createState?.errors?.password && (
                  <p className="mt-1 text-xs text-red-400">{createState.errors.password[0]}</p>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 rounded-xl text-sm text-gray-400 border border-white/10 hover:bg-white/5 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  id="btn-create-user-submit"
                  disabled={isCreating}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60 transition-all flex items-center justify-center gap-2"
                  style={{
                    background: 'linear-gradient(135deg, #00f3ff, #a855f7)',
                    color: '#0a0a1a',
                  }}
                >
                  {isCreating ? (
                    <span className="w-4 h-4 border-2 border-[#0a0a1a]/30 border-t-[#0a0a1a] rounded-full animate-spin" />
                  ) : (
                    'Crear Usuario'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
