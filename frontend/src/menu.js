// One list drives both the sidebar menu and the routes.
// `permission`: key the user must hold (none = every logged-in user).
// `needsTeam`: only for users who have a team (approvals).
export const pages = [
  { path: '/', label: 'Dashboard' },
  { path: '/companies', label: 'Companies', permission: 'companies.manage' },
  { path: '/departments', label: 'Departments', permission: 'departments.manage' },
  { path: '/positions', label: 'Positions', permission: 'positions.manage' },
  { path: '/users', label: 'Users', permission: 'users.manage' },
  { path: '/roles', label: 'Roles', permission: 'roles.manage' },
  { path: '/leave-types', label: 'Leave types', permission: 'leave-types.manage' },
  { path: '/my-leave', label: 'My leave' },
  { path: '/approvals', label: 'Approvals', needsTeam: true },
  { path: '/leave', label: 'All leave', permission: 'leave.view-all' },
  { path: '/work-arrangements', label: 'Work arrangements' },
  { path: '/imports', label: 'Imports', permission: 'imports.view' },
  { path: '/attendance', label: 'Attendance', permission: 'attendance.view' },
]

// The backend does not report a team yet (comes with reporting links),
// so this is false until `user.has_team` exists.
export const userHasTeam = (user) => Boolean(user?.has_team)

export const canSee = (page, user) =>
  (!page.permission || (user?.permissions ?? []).includes(page.permission)) &&
  (!page.needsTeam || userHasTeam(user))
