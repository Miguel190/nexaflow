'use client';

import React, { useState, useTransition, useMemo } from 'react';
import { globalToggleUserActive, globalUpdateUserRole } from '@/app/actions/superadmin';

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: Date;
  companyId: string | null;
  companyName: string | null;
};

type CompanyOption = {
  id: string;
  name: string;
};

const ROLE_LABELS: Record<string, string> = {
  system_admin: 'Super Admin',
  admin: 'Administrador',
  supervisor: 'Supervisor',
  agent: 'Agente',
};

const ROLE_COLORS: Record<string, string> = {
  system_admin: 'text-yellow-300 border-yellow-300/40 bg-yellow-300/10',
  admin: 'text-[#a855f7] border-[#a855f7]/40 bg-[#a855f7]/10',
  supervisor: 'text-[#00f3ff] border-[#00f3ff]/40 bg-[#00f3ff]/10',
  agent: 'text-[#00ff88] border-[#00ff88]/40 bg-[#00ff88]/10',
};

function getInitials(name: string) {
  return name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function GlobalUsersClient({
  users,
  companies,
}: {
  users: UserRow[];
  companies: CompanyOption[];
}) {
  const [localUsers, setLocalUsers] = useState<UserRow[]>(users);
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState('');
  const [filterCompany, setFilterCompany] = useState('all');
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  // ── Filtered list ──────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return localUsers.filter((u) => {
      const matchSearch =
        !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchCompany =
        filterCompany === 'all'
          ? true
          : filterCompany === 'system'
          ? !u.companyId
          : u.companyId === filterCompany;
      const matchRole = filterRole === 'all' ? true : u.role === filterRole;
      const matchStatus =
        filterStatus === 'all'
          ? true
          : filterStatus === 'active'
          ? u.isActive
          : !u.isActive;
      return matchSearch && matchCompany && matchRole && matchStatus;
    });
  }, [localUsers, search, filterCompany, filterRole, filterStatus]);

  // ── Actions ────────────────────────────────────────────────────────────────
  const handleToggle = (userId: string, current: boolean) => {
    startTransition(async () => {
      const res = await globalToggleUserActive(userId, !current);
      if (res.success) {
        setLocalUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, isActive: !current } : u))
        );
      }
    });
  };

  const handleRoleChange = (userId: string, newRole: string) => {
    startTransition(async () => {
      const res = await globalUpdateUserRole(userId, newRole);
      if (res.success) {
        setLocalUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
        );
      }
    });
  };

  // ── Stats ──────────────────────────────────────────────────────────────────
  const activeCount = localUsers.filter((u) => u.isActive).length;
  const systemAdminCount = localUsers.filter((u) => u.role === 'system_admin').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">Usuarios Globales</h2>
        <p className="text-slate-400 mt-1">
          Todos los usuarios registrados en el sistema, agrupados por empresa.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total usuarios', value: localUsers.length, color: 'text-neon-blue' },
          { label: 'Activos', value: activeCount, color: 'text-green-400' },
          { label: 'Inactivos', value: localUsers.length - activeCount, color: 'text-red-400' },
          { label: 'Super Admins', value: systemAdminCount, color: 'text-yellow-300' },
        ].map((s) => (
          <div key={s.label} className="bg-midnight-900 border border-midnight-800 rounded-lg px-5 py-4">
            <p className="text-xs text-slate-400 uppercase tracking-wider">{s.label}</p>
            <p className={`text-3xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre o correo…"
            className="w-full pl-9 pr-4 py-2 bg-midnight-900 border border-midnight-800 rounded-md text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-neon-blue focus:border-neon-blue"
          />
        </div>

        {/* Company filter */}
        <select
          value={filterCompany}
          onChange={(e) => setFilterCompany(e.target.value)}
          className="px-3 py-2 bg-midnight-900 border border-midnight-800 rounded-md text-sm text-white focus:outline-none focus:ring-1 focus:ring-neon-blue"
        >
          <option value="all">Todas las empresas</option>
          <option value="system">Sin empresa (Sistema)</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        {/* Role filter */}
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="px-3 py-2 bg-midnight-900 border border-midnight-800 rounded-md text-sm text-white focus:outline-none focus:ring-1 focus:ring-neon-blue"
        >
          <option value="all">Todos los roles</option>
          <option value="system_admin">Super Admin</option>
          <option value="admin">Administrador</option>
          <option value="supervisor">Supervisor</option>
          <option value="agent">Agente</option>
        </select>

        {/* Status filter */}
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 bg-midnight-900 border border-midnight-800 rounded-md text-sm text-white focus:outline-none focus:ring-1 focus:ring-neon-blue"
        >
          <option value="all">Todos los estados</option>
          <option value="active">Activos</option>
          <option value="inactive">Inactivos</option>
        </select>

        {/* Results count */}
        <div className="flex items-center text-sm text-slate-400 px-2">
          {filtered.length} resultado{filtered.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Table */}
      <div className="bg-midnight-900 border border-midnight-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-midnight-800">
            <thead className="bg-midnight-950">
              <tr>
                {['Usuario', 'Correo', 'Empresa', 'Rol', 'Estado', 'Registro', 'Acciones'].map((h) => (
                  <th
                    key={h}
                    scope="col"
                    className="px-5 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-midnight-800 bg-midnight-900">
              {filtered.map((user) => (
                <tr key={user.id} className="hover:bg-midnight-800/40 transition-colors duration-150">
                  {/* Usuario */}
                  <td className="px-5 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 text-midnight-900"
                        style={{ background: 'linear-gradient(135deg, #00f3ff, #a855f7)' }}
                      >
                        {getInitials(user.name)}
                      </div>
                      <span className="text-sm font-medium text-white">{user.name}</span>
                    </div>
                  </td>

                  {/* Correo */}
                  <td className="px-5 py-3 whitespace-nowrap text-sm text-slate-400">
                    {user.email}
                  </td>

                  {/* Empresa */}
                  <td className="px-5 py-3 whitespace-nowrap">
                    {user.companyName ? (
                      <span className="text-sm text-slate-300">{user.companyName}</span>
                    ) : (
                      <span className="text-xs text-yellow-300 border border-yellow-300/30 bg-yellow-300/10 px-2 py-0.5 rounded-full">
                        Sistema
                      </span>
                    )}
                  </td>

                  {/* Rol */}
                  <td className="px-5 py-3 whitespace-nowrap">
                    {user.role === 'system_admin' ? (
                      <span
                        className={`px-2.5 py-0.5 border rounded-full text-xs font-medium ${ROLE_COLORS['system_admin']}`}
                      >
                        Super Admin
                      </span>
                    ) : (
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        disabled={isPending}
                        className="bg-midnight-950 border border-midnight-700 rounded-full px-2.5 py-0.5 text-xs text-neon-blue focus:outline-none focus:ring-1 focus:ring-neon-blue/50 cursor-pointer disabled:opacity-50"
                      >
                        <option value="admin" className="bg-midnight-950 text-white">Administrador</option>
                        <option value="supervisor" className="bg-midnight-950 text-white">Supervisor</option>
                        <option value="agent" className="bg-midnight-950 text-white">Agente</option>
                      </select>
                    )}
                  </td>

                  {/* Estado */}
                  <td className="px-5 py-3 whitespace-nowrap">
                    {user.isActive ? (
                      <span className="flex items-center gap-1.5 text-green-400 text-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                        Activo
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-slate-500 text-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                        Inactivo
                      </span>
                    )}
                  </td>

                  {/* Registro */}
                  <td className="px-5 py-3 whitespace-nowrap text-xs text-slate-500">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>

                  {/* Acciones */}
                  <td className="px-5 py-3 whitespace-nowrap text-right">
                    {user.role !== 'system_admin' && (
                      <button
                        onClick={() => handleToggle(user.id, user.isActive)}
                        disabled={isPending}
                        className={`text-xs font-medium transition-colors disabled:opacity-50 ${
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

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-400 text-sm">
                    No se encontraron usuarios con los filtros aplicados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
