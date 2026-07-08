import { LayoutDashboard, Users, FileText, Settings, BarChart2, History, ShieldCheck, Shield } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const ROLE_META = {
  super_admin: { label: 'Super Admin', icon: ShieldCheck, color: 'text-purple-400' },
  org_admin:   { label: 'Org Admin',   icon: Shield,      color: 'text-blue-400' },
  editor:      { label: 'Editor',      icon: null,        color: 'text-teal-400' },
  viewer:      { label: 'Viewer',      icon: null,        color: 'text-slate-400' },
};

function NavItem({ to, icon: Icon, label, end = false }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex items-center gap-4 px-6 py-4 rounded-none border-l-[3px] transition-all font-mono text-xs uppercase tracking-widest font-semibold ${
          isActive
            ? 'border-slate-900 bg-transparent text-slate-900'
            : 'border-transparent hover:text-slate-900 text-slate-400 hover:bg-slate-50'
        }`
      }
    >
      <Icon className="w-4 h-4" />
      <span>{label}</span>
    </NavLink>
  );
}

export default function Sidebar({ user }) {
  const isAdmin      = user?.role === 'super_admin' || user?.role === 'org_admin';
  const isSuperAdmin = user?.role === 'super_admin';

  const roleMeta = ROLE_META[user?.role] || ROLE_META.viewer;
  const RoleIcon = roleMeta.icon;

  return (
    <aside className="w-64 bg-white text-slate-900 flex flex-col h-[calc(100vh-4rem)] sticky top-16 border-r-2 border-slate-200 z-40">
      <nav className="flex-1 py-6 space-y-1 overflow-y-auto">

        {/* Role badge */}
        {user && (
          <div className="mb-8 px-6">
            <div className="p-4 border-b-2 border-slate-200">
              <div className="flex items-center gap-2">
                {RoleIcon && <RoleIcon className={`w-4 h-4 ${roleMeta.color}`} />}
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-slate-900">
                  {roleMeta.label}
                </span>
              </div>
              {user.organization?.name && (
                <p className="text-xs text-slate-400 mt-2 font-mono uppercase tracking-widest truncate">{user.organization.name}</p>
              )}
            </div>
          </div>
        )}


        {/* Admin section – visible to super_admin and org_admin */}
        {isAdmin && (
          <div className="mb-8">
            <p className="px-6 py-2 font-mono text-xs font-bold uppercase tracking-widest text-slate-400 mt-2">
              Administration
            </p>
            <NavItem to="/admin" icon={Users} label="User Management" />
          </div>
        )}

        {/* Main nav */}
        <div className="mb-8">
          <p className="px-6 py-2 font-mono text-xs font-bold uppercase tracking-widest text-slate-400 mt-2">
            Tools
          </p>
          <NavItem to="/reports"     icon={FileText}  label="Generate Reports" />
          <NavItem to="/history"     icon={History}   label="Report History" />
          <NavItem to="/calculators" icon={BarChart2} label="Calculators" />
          <NavItem to="/analysis"    icon={BarChart2} label="Analysis" />
        </div>
      </nav>

      <div className="py-4 border-t-2 border-slate-200 bg-white">
        <NavItem to="/settings" icon={Settings} label="Settings" />
      </div>
    </aside>
  );
}
