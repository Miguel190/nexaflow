// Server Component — no 'use client'
import React from 'react';
import Link from 'next/link';
import { verifySession } from '@/lib/auth/dal';
import { can } from '@/lib/auth/permissions';
import { logout } from '@/app/actions/auth';
import SidebarToggle from './SidebarToggle';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await verifySession();
  const initials = session.name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const roleLabel: Record<string, string> = {
    admin: 'Administrador',
    supervisor: 'Supervisor',
    agent: 'Agente',
  };

  return (
    <SidebarToggle
      session={session}
      initials={initials}
      roleLabel={roleLabel[session.role] ?? session.role}
      canViewDashboard={can(session.role, 'view:dashboard')}
      canViewFlow={can(session.role, 'view:flow')}
      canViewUsers={can(session.role, 'view:users')}
      canViewSettings={can(session.role, 'manage:settings')}
      canViewReports={can(session.role, 'view:reports')}
      canManageChats={can(session.role, 'manage:chats')}
      canManageCampaigns={can(session.role, 'manage:campaigns')}
      logoutAction={logout}
    >
      {children}
    </SidebarToggle>
  );
}
