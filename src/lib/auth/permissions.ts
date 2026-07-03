export type Action =
  | 'view:dashboard'
  | 'view:flow'
  | 'edit:flow'
  | 'publish:flow'
  | 'view:users'
  | 'manage:users'
  | 'view:settings'
  | 'manage:settings'
  | 'change:own-password'
  | 'view:reports'
  | 'manage:chats'
  | 'manage:campaigns';

type RolePermissions = Record<string, Action[]>;

export const ROLE_PERMISSIONS: RolePermissions = {
  system_admin: [
    'view:dashboard',
    'view:users',
    'manage:users',
    'change:own-password',
  ],
  admin: [
    'view:dashboard',
    'view:flow',
    'edit:flow',
    'publish:flow',
    'view:users',
    'manage:users',
    'view:settings',
    'manage:settings',
    'change:own-password',
  ],
  supervisor: [
    'view:dashboard',
    'view:flow',
    'edit:flow',
    'change:own-password',
  ],
  agent: [
    'view:dashboard',
    'view:reports',
    'manage:chats',
    'manage:campaigns',
    'change:own-password',
  ],
};

/**
 * Verifica si un rol tiene permiso para realizar una acción.
 */
export function can(role: string, action: Action): boolean {
  const permissions = ROLE_PERMISSIONS[role] ?? [];
  return permissions.includes(action);
}
