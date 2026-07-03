'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { SessionPayload } from '@/lib/auth/session';

type Props = {
  session: SessionPayload;
  initials: string;
  roleLabel: string;
  canViewDashboard?: boolean;
  canViewFlow?: boolean;
  canViewUsers: boolean;
  canViewSettings: boolean;
  canViewReports?: boolean;
  canManageChats?: boolean;
  canManageCampaigns?: boolean;
  logoutAction: () => Promise<void>;
  children: React.ReactNode;
};

export default function SidebarToggle({
  session,
  initials,
  roleLabel,
  canViewDashboard = true,
  canViewFlow = true,
  canViewUsers,
  canViewSettings,
  canViewReports = false,
  canManageChats = false,
  canManageCampaigns = false,
  logoutAction,
  children,
}: Props) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-midnight-900 text-white flex overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`${
          isSidebarOpen ? 'w-64' : 'w-20'
        } bg-midnight-800 border-r border-white/10 flex flex-col transition-all duration-300 z-50 flex-shrink-0`}
      >
        {/* Logo */}
        <div className="p-4 flex items-center justify-between">
          {isSidebarOpen ? (
            <Link
              href="/admin"
              className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-neon text-glow truncate"
            >
              NexaFlow Admin
            </Link>
          ) : (
            <Link
              href="/admin"
              className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-neon text-glow mx-auto"
            >
              NF
            </Link>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 space-y-2 mt-4 overflow-y-auto overflow-x-hidden">
          {canViewDashboard && (
            <Link
              href="/admin"
              className={`flex items-center px-3 py-3 rounded-lg hover:bg-white/5 transition-colors ${
                pathname === '/admin' ? 'bg-white/10' : ''
              }`}
            >
              <span className="text-xl w-8 text-center">📊</span>
              {isSidebarOpen && <span className="ml-3 truncate">Dashboard</span>}
            </Link>
          )}

          {canViewFlow && (
            <Link
              href="/admin/flow"
              className={`flex items-center px-3 py-3 rounded-lg hover:bg-white/5 transition-colors relative ${
                pathname === '/admin/flow' ? 'bg-white/10 text-neon-cyan' : ''
              }`}
            >
              <span className="text-xl w-8 text-center">⚡</span>
              {isSidebarOpen && <span className="ml-3 truncate">Wizard de Flujos</span>}
              {isSidebarOpen && pathname === '/admin/flow' && (
                <span className="absolute top-1/2 right-4 -translate-y-1/2 w-2 h-2 rounded-full bg-neon-cyan animate-pulse" />
              )}
            </Link>
          )}

          {/* Módulo de Agente */}
          {(canViewReports || canManageChats || canManageCampaigns) && (
            <div className="pt-4 pb-2">
              {isSidebarOpen && (
                <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Agente / CRM
                </p>
              )}
              {canViewReports && (
                <Link
                  href="/admin/reports"
                  className={`flex items-center px-3 py-3 rounded-lg hover:bg-white/5 transition-colors ${
                    pathname.startsWith('/admin/reports') ? 'bg-white/10 text-neon-cyan' : ''
                  }`}
                >
                  <span className="text-xl w-8 text-center">📈</span>
                  {isSidebarOpen && <span className="ml-3 truncate">Reportes</span>}
                </Link>
              )}
              {canManageChats && (
                <Link
                  href="/admin/chats"
                  className={`flex items-center px-3 py-3 rounded-lg hover:bg-white/5 transition-colors ${
                    pathname.startsWith('/admin/chats') ? 'bg-white/10 text-neon-cyan' : ''
                  }`}
                >
                  <span className="text-xl w-8 text-center">💬</span>
                  {isSidebarOpen && <span className="ml-3 truncate">Bandeja de Chats</span>}
                </Link>
              )}
              {canManageCampaigns && (
                <Link
                  href="/admin/campaigns"
                  className={`flex items-center px-3 py-3 rounded-lg hover:bg-white/5 transition-colors ${
                    pathname.startsWith('/admin/campaigns') ? 'bg-white/10 text-neon-cyan' : ''
                  }`}
                >
                  <span className="text-xl w-8 text-center">📣</span>
                  {isSidebarOpen && <span className="ml-3 truncate">Campañas</span>}
                </Link>
              )}
            </div>
          )}

          {/* Módulo de Configuración */}
          {(canViewUsers || canViewSettings) && (
            <div className="pt-4 pb-2">
              {isSidebarOpen && (
                <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Configuración
                </p>
              )}
              {canViewUsers && (
                <Link
                  href="/admin/users"
                  className={`flex items-center px-3 py-3 rounded-lg hover:bg-white/5 transition-colors ${
                    pathname === '/admin/users' ? 'bg-white/10' : ''
                  }`}
                >
                  <span className="text-xl w-8 text-center">👥</span>
                  {isSidebarOpen && <span className="ml-3 truncate">Usuarios / Grupos</span>}
                </Link>
              )}

              {canViewSettings && (
                <Link
                  href="/admin/settings"
                  className={`flex items-center px-3 py-3 rounded-lg hover:bg-white/5 transition-colors ${
                    pathname.startsWith('/admin/settings') ? 'bg-white/10' : ''
                  }`}
                >
                  <span className="text-xl w-8 text-center">⚙️</span>
                  {isSidebarOpen && <span className="ml-3 truncate">Config WhatsApp</span>}
                </Link>
              )}
            </div>
          )}
        </nav>

        {/* Toggle Button */}
        <div
          className="p-4 border-t border-white/10 cursor-pointer hover:bg-white/5 transition-colors"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          title="Ocultar/Mostrar Panel"
        >
          <div
            className={`flex items-center ${
              isSidebarOpen ? 'justify-between' : 'justify-center'
            } text-gray-400 hover:text-white`}
          >
            {isSidebarOpen && <span className="text-sm">Ocultar Panel</span>}
            <span className="text-xl">{isSidebarOpen ? '◀' : '▶'}</span>
          </div>
        </div>

        {/* User info + Logout */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-neon flex items-center justify-center font-bold flex-shrink-0 text-midnight-900 text-sm">
              {initials}
            </div>
            {isSidebarOpen && (
              <div className="truncate flex-1">
                <p className="text-sm font-semibold truncate text-white">{session.name}</p>
                <p className="text-xs text-gray-400 truncate">{roleLabel}</p>
              </div>
            )}
          </div>

          {/* Logout */}
          <form action={logoutAction}>
            <button
              type="submit"
              id="logout-btn"
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors ${
                !isSidebarOpen ? 'justify-center' : ''
              }`}
            >
              <span className="text-base">🚪</span>
              {isSidebarOpen && <span>Cerrar Sesión</span>}
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 w-full h-screen overflow-y-auto flex flex-col">
        <header className="h-14 min-h-[56px] border-b border-white/10 bg-midnight-800/80 backdrop-blur-md sticky top-0 z-40 flex items-center px-6 justify-between flex-shrink-0">
          <h2 className="text-sm md:text-base font-medium text-gray-300 flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="md:hidden text-gray-400 hover:text-white"
            >
              ☰
            </button>
            Panel de Control
          </h2>
          <Link
            href="/"
            className="text-xs md:text-sm text-neon-purple hover:underline px-4 py-1.5 border border-neon-purple/50 rounded-full hover:bg-neon-purple/10 transition-colors whitespace-nowrap"
          >
            Ver página pública →
          </Link>
        </header>
        <div className="p-4 md:p-8 flex-1 h-full">{children}</div>
      </main>
    </div>
  );
}
