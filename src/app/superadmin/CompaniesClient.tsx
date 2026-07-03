'use client';

import React, { useState, useActionState, useEffect, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  createCompany,
  updateCompany,
  toggleCompanyActive,
  type CreateCompanyState,
  type UpdateCompanyState,
} from '@/app/actions/superadmin';

type CompanyItem = {
  id: string;
  name: string;
  whatsappPhoneNumberId: string | null;
  maxUsers: number;
  isActive: boolean;
  createdAt: Date;
  userCount: number;
};

export default function CompaniesClient({ companies }: { companies: CompanyItem[] }) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editCompany, setEditCompany] = useState<CompanyItem | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleToggle = (company: CompanyItem) => {
    if (!confirm(`¿Estás seguro de ${company.isActive ? 'suspender' : 'activar'} "${company.name}"?`)) return;
    startTransition(async () => {
      const res = await toggleCompanyActive(company.id, !company.isActive);
      if (!res.success) alert(res.message);
      else router.refresh();
    });
  };

  // Calcular estadísticas globales
  const totalUsers = companies.reduce((acc, c) => acc + c.userCount, 0);
  const activeCompanies = companies.filter((c) => c.isActive).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Empresas (Tenants)</h2>
          <p className="text-slate-400 mt-1">Gestiona las empresas que tienen acceso a la plataforma.</p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="bg-neon-blue hover:bg-blue-600 text-white px-4 py-2 rounded-md font-medium transition-colors duration-200 shadow-[0_0_15px_rgba(59,130,246,0.5)]"
        >
          + Nueva Empresa
        </button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Empresas totales', value: companies.length, color: 'text-neon-blue' },
          { label: 'Empresas activas', value: activeCompanies, color: 'text-green-400' },
          { label: 'Usuarios en el sistema', value: totalUsers, color: 'text-neon-purple' },
        ].map((stat) => (
          <div key={stat.label} className="bg-midnight-900 border border-midnight-800 rounded-lg px-5 py-4">
            <p className="text-xs text-slate-400 uppercase tracking-wider">{stat.label}</p>
            <p className={`text-3xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-midnight-900 border border-midnight-800 rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-midnight-800">
          <thead className="bg-midnight-950">
            <tr>
              {['Empresa', 'WhatsApp ID', 'Usuarios / Límite', 'Registro', 'Estado', 'Acciones'].map((h) => (
                <th
                  key={h}
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-midnight-800 bg-midnight-900">
            {companies.map((company) => {
              const usagePct = Math.min((company.userCount / company.maxUsers) * 100, 100);
              const usageColor =
                usagePct >= 100
                  ? 'bg-red-500'
                  : usagePct >= 75
                  ? 'bg-yellow-400'
                  : 'bg-neon-blue';

              return (
                <tr key={company.id} className="hover:bg-midnight-800/50 transition-colors duration-150">
                  {/* Empresa */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">{company.name}</div>
                    <div className="text-xs text-slate-500">ID: {company.id.split('-')[0]}…</div>
                  </td>

                  {/* WhatsApp ID */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    {company.whatsappPhoneNumberId ? (
                      <span className="font-mono text-xs text-slate-300">{company.whatsappPhoneNumberId}</span>
                    ) : (
                      <span className="text-xs text-slate-500 italic">No configurado</span>
                    )}
                  </td>

                  {/* Usuarios / Límite */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-white font-medium">
                        {company.userCount} / {company.maxUsers}
                      </span>
                      <div className="w-20 h-1.5 bg-midnight-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${usageColor}`}
                          style={{ width: `${usagePct}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Fecha */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">
                    {new Date(company.createdAt).toLocaleDateString()}
                  </td>

                  {/* Estado */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        company.isActive
                          ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                          : 'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}
                    >
                      {company.isActive ? 'Activo' : 'Suspendida'}
                    </span>
                  </td>

                  {/* Acciones */}
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                    <button
                      onClick={() => setEditCompany(company)}
                      className="text-neon-blue hover:text-blue-400 transition-colors"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleToggle(company)}
                      disabled={isPending}
                      className={`transition-colors disabled:opacity-50 ${
                        company.isActive
                          ? 'text-red-400 hover:text-red-300'
                          : 'text-green-400 hover:text-green-300'
                      }`}
                    >
                      {company.isActive ? 'Suspender' : 'Activar'}
                    </button>
                  </td>
                </tr>
              );
            })}
            {companies.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                  No hay empresas registradas. Crea la primera empresa para comenzar.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modals */}
      {isCreateOpen && <CreateCompanyModal onClose={() => setIsCreateOpen(false)} />}
      {editCompany && (
        <EditCompanyModal
          key={editCompany.id}
          company={editCompany}
          onClose={() => setEditCompany(null)}
        />
      )}
    </div>
  );
}

// ─── Modal: Crear Empresa ──────────────────────────────────────────────────────

function CreateCompanyModal({ onClose }: { onClose: () => void }) {
  const [state, formAction, isPending] = useActionState<CreateCompanyState, FormData>(createCompany, undefined);
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      router.refresh();
      onClose();
    }
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ModalWrapper onClose={onClose}>
      <div className="px-6 py-4 border-b border-midnight-800 flex justify-between items-center">
        <h3 className="text-lg font-semibold text-white">Nueva Empresa</h3>
        <CloseButton onClick={onClose} />
      </div>

      <form action={formAction} className="p-6 space-y-4">
        {state?.message && !state.success && <ErrorBanner message={state.message} />}

        <FormField label="Nombre de la Empresa" name="companyName" placeholder="Ej. Zapatería XYZ" required error={state?.errors?.companyName?.[0]} />

        <div className="pt-4 border-t border-midnight-800">
          <h4 className="text-sm font-medium text-neon-purple mb-3">Administrador Inicial</h4>
          <div className="space-y-3">
            <FormField label="Nombre completo" name="adminName" placeholder="Juan Pérez" required error={state?.errors?.adminName?.[0]} />
            <FormField label="Correo electrónico" name="adminEmail" type="email" placeholder="juan@empresa.com" required error={state?.errors?.adminEmail?.[0]} />
            <FormField label="Contraseña temporal" name="adminPassword" type="password" placeholder="Mín. 8 caracteres" required error={state?.errors?.adminPassword?.[0]} />
          </div>
        </div>

        <div className="pt-4 border-t border-midnight-800">
          <h4 className="text-sm font-medium text-slate-300 mb-3">Configuración</h4>
          <FormField
            label="Límite de usuarios"
            name="maxUsers"
            type="number"
            placeholder="10"
            defaultValue="10"
            error={state?.errors?.maxUsers?.[0]}
          />
          <p className="mt-1 text-xs text-slate-500">Número máximo de usuarios que puede tener esta empresa.</p>
        </div>

        <div className="mt-6 flex justify-end space-x-3">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="bg-neon-blue hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors shadow-lg shadow-neon-blue/20 disabled:opacity-50"
          >
            {isPending ? 'Creando…' : 'Crear Empresa'}
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
}

// ─── Modal: Editar Empresa ─────────────────────────────────────────────────────

function EditCompanyModal({ company, onClose }: { company: CompanyItem; onClose: () => void }) {
  const [state, formAction, isPending] = useActionState<UpdateCompanyState, FormData>(updateCompany, undefined);
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      router.refresh();
      onClose();
    }
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ModalWrapper onClose={onClose}>
      <div className="px-6 py-4 border-b border-midnight-800 flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-white">Editar Empresa</h3>
          <p className="text-xs text-slate-400 mt-0.5">{company.name}</p>
        </div>
        <CloseButton onClick={onClose} />
      </div>

      <form action={formAction} className="p-6 space-y-4">
        {/* Hidden ID */}
        <input type="hidden" name="companyId" value={company.id} />

        {state?.message && !state.success && <ErrorBanner message={state.message} />}
        {state?.success && (
          <div className="p-3 rounded-md bg-green-500/10 border border-green-500/20 text-green-400 text-sm">
            {state.message}
          </div>
        )}

        <FormField
          label="Nombre de la Empresa"
          name="name"
          defaultValue={company.name}
          required
          error={state?.errors?.name?.[0]}
        />

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">WhatsApp Phone Number ID</label>
          <input
            type="text"
            name="whatsappPhoneNumberId"
            defaultValue={company.whatsappPhoneNumberId ?? ''}
            placeholder="Ej. 123456789012345"
            className="w-full bg-midnight-950 border border-midnight-700 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-neon-blue focus:border-neon-blue font-mono text-sm"
          />
          <p className="mt-1 text-xs text-slate-500">Déjalo vacío si no tiene integración de WhatsApp.</p>
          {state?.errors?.whatsappPhoneNumberId && (
            <p className="mt-1 text-xs text-red-400">{state.errors.whatsappPhoneNumberId[0]}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Límite de usuarios</label>
          <input
            type="number"
            name="maxUsers"
            defaultValue={company.maxUsers}
            min={1}
            max={500}
            required
            className="w-full bg-midnight-950 border border-midnight-700 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-neon-blue focus:border-neon-blue"
          />
          <p className="mt-1 text-xs text-slate-500">
            Actualmente: {company.userCount} de {company.maxUsers} usuarios utilizados.
          </p>
          {state?.errors?.maxUsers && (
            <p className="mt-1 text-xs text-red-400">{state.errors.maxUsers[0]}</p>
          )}
        </div>

        <div className="mt-6 flex justify-end space-x-3">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="bg-neon-blue hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors shadow-lg shadow-neon-blue/20 disabled:opacity-50"
          >
            {isPending ? 'Guardando…' : 'Guardar Cambios'}
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
}

// ─── Shared UI helpers ────────────────────────────────────────────────────────

function ModalWrapper({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-midnight-950/80 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-midnight-900 border border-midnight-700 rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
        {children}
      </div>
    </div>
  );
}

function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="text-slate-400 hover:text-white transition-colors">
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="p-3 rounded-md bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{message}</div>
  );
}

function FormField({
  label,
  name,
  type = 'text',
  placeholder,
  defaultValue,
  required,
  error,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  defaultValue?: string;
  required?: boolean;
  error?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-1">{label}</label>
      <input
        type={type}
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        required={required}
        className="w-full bg-midnight-950 border border-midnight-700 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-neon-blue focus:border-neon-blue text-sm"
      />
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}
