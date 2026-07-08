import { useState, useEffect, useMemo } from 'react';
import {
  Users, Shield, ShieldCheck, ShieldAlert, Search, Check, X,
  Trash, Upload, FileText, Building2, Plus, ChevronDown, AlertCircle
} from 'lucide-react';

// ── Role config ────────────────────────────────────────────────────────────────
const ROLE_LABELS = {
  super_admin: { label: 'Super Admin', color: 'bg-transparent text-purple-700 border-purple-200' },
  org_admin:   { label: 'Org Admin',   color: 'bg-transparent text-blue-700 border-blue-200' },
  editor:      { label: 'Editor',      color: 'bg-transparent text-teal-700 border-teal-200' },
  viewer:      { label: 'Viewer',      color: 'bg-transparent text-slate-600 border-slate-200' },
};

const STATUS_LABELS = {
  active:   { label: 'Active',   color: 'bg-transparent text-green-700 border-green-200' },
  pending:  { label: 'Pending',  color: 'bg-transparent text-amber-700 border-amber-200' },
  rejected: { label: 'Rejected', color: 'bg-transparent text-red-600 border-red-200' },
};

function RoleBadge({ role }) {
  const cfg = ROLE_LABELS[role] || { label: role, color: 'bg-transparent text-slate-600 border-slate-200' };
  return (
    <span className={`px-2.5 py-1 text-xs uppercase tracking-widest font-mono font-semibold border-b-2 ${cfg.color}`}>
      {cfg.label}
    </span>
  );
}

function StatusBadge({ status }) {
  const cfg = STATUS_LABELS[status] || { label: status, color: 'bg-transparent text-slate-600 border-slate-200' };
  return (
    <span className={`px-2.5 py-1 text-xs uppercase tracking-widest font-mono font-semibold border-b-2 ${cfg.color}`}>
      {cfg.label}
    </span>
  );
}

// ── Token helper ───────────────────────────────────────────────────────────────
function authHeaders() {
  const token = localStorage.getItem('access_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function apiCall(method, path, body) {
  const opts = {
    method,
    headers: { ...authHeaders(), 'Content-Type': 'application/json' },
  };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(path, opts);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

// ── Main Component ─────────────────────────────────────────────────────────────
export default function AdminView({ currentUser }) {
  const isSuperAdmin = currentUser?.role === 'super_admin';
  const isOrgAdmin   = currentUser?.role === 'org_admin';

  const [activeTab, setActiveTab]   = useState('pending');
  const [users, setUsers]           = useState([]);
  const [orgs, setOrgs]             = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats]           = useState(null);
  const [quota, setQuota]           = useState(null); // { current, max } for org_admin

  // Logo state (org_admin / super_admin)
  const [logoFile, setLogoFile]         = useState(null);
  const [logoPreview, setLogoPreview]   = useState(null);
  const [logoLoading, setLogoLoading]   = useState(false);
  const [logoTimestamp, setLogoTimestamp] = useState(Date.now());

  // Org create modal
  const [showOrgModal, setShowOrgModal] = useState(false);
  const [newOrgName, setNewOrgName]     = useState('');
  const [newOrgMax, setNewOrgMax]       = useState(50);
  const [orgSaving, setOrgSaving]       = useState(false);

  // Toast
  const [toast, setToast] = useState(null);
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const orgId = currentUser?.organization_id || currentUser?.org_id;
  const currentLogoUrl = orgId ? `/admin/logo/${orgId}?t=${logoTimestamp}` : null;

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiCall('GET', '/admin/users');
      setUsers(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrgs = async () => {
    if (!isSuperAdmin) return;
    try {
      const data = await apiCall('GET', '/admin/organizations');
      setOrgs(data);
    } catch (e) {
      console.error('Failed to fetch orgs', e);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch('/usage/stats', { headers: authHeaders() });
      if (res.ok) setStats(await res.json());
    } catch {}
  };

  // Fetch org quota (user count vs max) — org_admin only
  const fetchQuota = async () => {
    if (!isOrgAdmin) return;
    try {
      const orgData = await apiCall('GET', '/admin/my-org');
      setQuota(orgData);
    } catch (e) {
      console.error('Failed to fetch org quota', e);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchOrgs();
    fetchStats();
    fetchQuota();
  }, [isOrgAdmin]);

  // ── Aggregated stats ───────────────────────────────────────────────────────
  const aggregatedStats = useMemo(() => {
    if (!stats) return { logins: 0, uploads: 0, reports: 0 };
    let logins = 0, uploads = 0, reports = 0;
    for (const [org, s] of Object.entries(stats)) {
      if (isSuperAdmin || org === orgId) {
        logins  += s.total_logins              || 0;
        uploads += s.total_files_uploaded      || 0;
        reports += s.total_reports_generated   || 0;
      }
    }
    return { logins, uploads, reports };
  }, [stats, isSuperAdmin, orgId]);

  // ── User actions ───────────────────────────────────────────────────────────
  const handleStatusChange = async (userId, newStatus) => {
    try {
      await apiCall('PUT', `/admin/users/${userId}/status`, { status: newStatus });
      setUsers(u => u.map(x => x.id === userId ? { ...x, status: newStatus } : x));
      showToast(`Status updated to ${newStatus}`);
      fetchQuota();
    } catch (e) { showToast(e.message, 'error'); }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await apiCall('PUT', `/admin/users/${userId}/role`, { role: newRole });
      setUsers(u => u.map(x => x.id === userId ? { ...x, role: newRole } : x));
      showToast(`Role updated to ${newRole}`);
    } catch (e) { showToast(e.message, 'error'); }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Delete this user permanently?')) return;
    try {
      await apiCall('DELETE', `/admin/users/${userId}`);
      setUsers(u => u.filter(x => x.id !== userId));
      showToast('User deleted');
    } catch (e) { showToast(e.message, 'error'); }
  };

  // ── Logo upload ────────────────────────────────────────────────────────────
  const handleLogoUpload = async () => {
    if (!logoFile || !orgId) return;
    try {
      setLogoLoading(true);
      const formData = new FormData();
      formData.append('file', logoFile);
      formData.append('org_id', orgId);
      const res = await fetch('/admin/logo', {
        method: 'POST',
        headers: authHeaders(),
        body: formData,
      });
      if (!res.ok) throw new Error('Upload failed');
      setLogoTimestamp(Date.now());
      setLogoFile(null);
      setLogoPreview(null);
      showToast('Logo uploaded successfully');
    } catch (e) { showToast(e.message, 'error'); }
    finally { setLogoLoading(false); }
  };

  // ── Org create ─────────────────────────────────────────────────────────────
  const handleCreateOrg = async () => {
    if (!newOrgName.trim()) return;
    try {
      setOrgSaving(true);
      const org = await apiCall('POST', '/admin/organizations', { name: newOrgName.trim(), max_users: newOrgMax });
      setOrgs(prev => [org, ...prev]);
      setShowOrgModal(false);
      setNewOrgName('');
      setNewOrgMax(50);
      showToast(`Organization "${org.name}" created`);
    } catch (e) { showToast(e.message, 'error'); }
    finally { setOrgSaving(false); }
  };

  const handleDeleteOrg = async (orgId) => {
    if (!window.confirm('Delete this organization and all its users?')) return;
    try {
      await apiCall('DELETE', `/admin/organizations/${orgId}`);
      setOrgs(o => o.filter(x => x.id !== orgId));
      showToast('Organization deleted');
    } catch (e) { showToast(e.message, 'error'); }
  };

  // ── Filtered users ─────────────────────────────────────────────────────────
  const filteredUsers = users.filter(u =>
    (u.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Roles that the current admin can assign
  const assignableRoles = isSuperAdmin
    ? ['super_admin', 'org_admin', 'editor', 'viewer']
    : ['org_admin', 'editor', 'viewer'];

  // ── Tabs ───────────────────────────────────────────────────────────────────
  const pendingUsers = users.filter(u => u.status === 'pending');

  const tabs = [
    { id: 'pending', label: 'Pending Approvals', icon: Shield, badge: pendingUsers.length || null },
    { id: 'users', label: 'All Members', icon: Users },
    { id: 'org_settings', label: 'Organization Settings', icon: Building2 },
    ...(isSuperAdmin ? [{ id: 'organizations', label: 'All Organizations', icon: ShieldCheck }] : []),
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">

      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-5 py-3 rounded-xl shadow-lg text-sm font-medium transition-all
          ${toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'}`}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <img src="/logo.png" alt="RotriDASH Icon" className="h-10 w-auto object-contain mb-6" />
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Admin Panel</h1>
          <p className="text-slate-500 mt-2 text-sm">
            {isSuperAdmin ? 'Super admin — full system access across all organizations.' : 'Org admin — manage your organization\'s members and settings.'}
          </p>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 border-b-2 font-mono text-xs uppercase tracking-widest font-semibold
          ${isSuperAdmin ? 'bg-transparent text-purple-700 border-purple-200' : 'bg-transparent text-blue-700 border-blue-200'}`}>
          {isSuperAdmin ? <ShieldCheck className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
          {isSuperAdmin ? 'Super Admin' : 'Org Admin'}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { icon: Users, label: 'Total Logins', value: aggregatedStats.logins, color: 'text-blue-500' },
          { icon: Upload, label: 'Files Uploaded', value: aggregatedStats.uploads, color: 'text-green-500' },
          { icon: FileText, label: 'Reports Generated', value: aggregatedStats.reports, color: 'text-purple-500' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="bg-white border-b-2 border-slate-200 p-6 flex flex-col items-start gap-4 hover:border-slate-300 transition-colors">
            <div className="flex items-center gap-3 text-slate-500">
              <Icon className={`w-5 h-5 ${color}`} />
              <span className="font-mono text-xs uppercase tracking-widest font-semibold">{label}</span>
            </div>
            <span className="text-3xl font-semibold font-mono text-slate-900">{value}</span>
          </div>
        ))}
      </div>

      <div className="flex space-x-6 border-b-2 border-slate-200 overflow-x-auto pb-[-2px]">
        {tabs.map(({ id, label, icon: Icon, badge }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 pb-4 text-xs font-mono uppercase tracking-widest font-semibold transition-colors border-b-2 mb-[-2px] whitespace-nowrap
              ${activeTab === id ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-400 hover:text-slate-700'}`}
          >
            <Icon className="w-4 h-4" />
            {label}
            {badge ? (
              <span className="ml-1 inline-flex items-center justify-center w-5 h-5 bg-red-500 text-white text-xs font-bold">
                {badge}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {/* ── Tab: Pending Approvals ── */}
      {activeTab === 'pending' && (
        <div className="bg-white border-l-[5px] border-amber-500/50 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)] overflow-hidden">
          <div className="p-8 border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">Pending Profile Approvals</h2>
            <p className="text-sm text-slate-500 mt-2 font-mono">
              New users who have submitted their profile and are awaiting approval.
            </p>
          </div>

          {/* Quota bar (org_admin) */}
          {isOrgAdmin && quota && (
            <div className="px-8 py-4 bg-slate-50 border-b border-slate-200">
              <div className="flex items-center justify-between text-sm mb-2 font-mono uppercase tracking-widest text-xs">
                <span className="font-semibold text-slate-500">Approved Users in Your Org</span>
                <span className={`font-semibold ${quota.user_count >= quota.max_users ? 'text-red-600' : 'text-slate-600'}`}>
                  {quota.user_count} / {quota.max_users} approved
                </span>
              </div>
              <div className="w-full bg-slate-200 h-1">
                <div 
                  className={`h-1 ${quota.user_count >= quota.max_users ? 'bg-red-500' : 'bg-blue-500'}`} 
                  style={{ width: `${Math.min((quota.user_count / quota.max_users) * 100, 100)}%` }}
                ></div>
              </div>
              {quota.user_count >= quota.max_users && (
                <p className="text-xs font-mono uppercase tracking-widest text-red-600 mt-2">
                  You have reached your maximum user limit. Contact support to increase it.
                </p>
              )}
            </div>
          )}

          {loading ? (
            <div className="p-12 flex justify-center">
              <div className="w-6 h-6 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : pendingUsers.length === 0 ? (
            <div className="p-12 text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-slate-50 mb-4 rounded">
                <Check className="w-7 h-7 text-slate-400" />
              </div>
              <p className="font-semibold text-slate-700 font-mono text-sm uppercase tracking-widest">No pending approvals</p>
              <p className="text-sm text-slate-500 mt-2">All user applications have been reviewed.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingUsers.map(user => (
                <div key={user.id} className="px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-900 text-white flex items-center justify-center font-bold">
                      {(user.name || user.email).charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{user.name || '—'}</p>
                      <p className="text-sm text-slate-500 font-mono">{user.email}</p>
                      {isSuperAdmin && user.org_name && (
                        <p className="text-xs text-slate-400 mt-1 font-mono">🏢 {user.org_name}</p>
                      )}
                      <p className="text-xs font-mono uppercase tracking-widest text-slate-400 mt-1">Submitted {user.joined}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <RoleBadge role={user.role} />
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleStatusChange(user.id, 'active')}
                        className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-mono uppercase tracking-widest font-semibold hover:bg-slate-800 transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve
                      </button>
                      <button
                        onClick={() => handleStatusChange(user.id, 'rejected')}
                        className="flex items-center gap-1.5 px-4 py-2 bg-transparent text-slate-500 border border-slate-200 text-xs font-mono uppercase tracking-widest font-semibold hover:bg-slate-50 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Tab: Users ── */}
      {activeTab === 'users' && (
        <div className="bg-white border-l-[5px] border-blue-500/50 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)] overflow-hidden">
          {/* Toolbar */}
          <div className="p-8 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-end gap-4">
            <div className="relative w-full sm:w-96">
              <label className="block font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">Search Users</label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-0 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Name or email..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-6 pr-4 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 font-mono text-sm"
                />
              </div>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-slate-400">
              <span>{filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''}</span>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="m-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 border-b-2 border-slate-200 font-mono text-xs uppercase tracking-widest text-slate-500 font-semibold">
                <tr>
                  <th className="px-8 py-4">User</th>
                  {isSuperAdmin && <th className="px-8 py-4">Organization</th>}
                  <th className="px-8 py-4">Role</th>
                  <th className="px-8 py-4">Status</th>
                  <th className="px-8 py-4">Joined</th>
                  <th className="px-8 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={isSuperAdmin ? 6 : 5} className="px-6 py-10 text-center">
                      <div className="flex justify-center">
                        <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                      </div>
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={isSuperAdmin ? 6 : 5} className="px-6 py-10 text-center text-slate-500">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map(user => {
                    const isSelf = user.id === currentUser?.id || user.email === currentUser?.email;
                    return (
                      <tr key={user.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-4">
                            <div className="w-8 h-8 bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                              {(user.name || user.email).charAt(0).toUpperCase()}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-medium text-slate-900">
                                {user.name || '—'}
                                {isSelf && <span className="ml-2 font-mono text-xs text-blue-500 uppercase">(you)</span>}
                              </span>
                              <span className="text-slate-500 font-mono text-xs mt-0.5">{user.email}</span>
                            </div>
                          </div>
                        </td>

                        {isSuperAdmin && (
                          <td className="px-8 py-5 text-slate-500 font-mono text-xs">{user.org_name || '—'}</td>
                        )}

                        <td className="px-8 py-5">
                          {isSelf ? (
                            <RoleBadge role={user.role} />
                          ) : (
                            <select
                              value={user.role}
                              onChange={e => handleRoleChange(user.id, e.target.value)}
                              className="font-mono text-xs uppercase tracking-widest border-0 border-b-2 border-slate-200 bg-transparent py-1 pr-6 focus:ring-0 focus:border-blue-500 cursor-pointer text-slate-700"
                            >
                              {assignableRoles.map(r => (
                                <option key={r} value={r}>{ROLE_LABELS[r]?.label || r}</option>
                              ))}
                            </select>
                          )}
                        </td>

                        <td className="px-8 py-5"><StatusBadge status={user.status} /></td>

                        <td className="px-8 py-5 text-slate-500 font-mono text-xs">{user.joined}</td>

                        <td className="px-8 py-5 text-right">
                          {isSelf ? (
                            <span className="text-xs text-slate-400 italic font-mono">—</span>
                          ) : user.status === 'pending' ? (
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => handleStatusChange(user.id, 'active')}
                                className="p-1.5 bg-green-50 text-green-600 hover:bg-green-100 rounded-md transition-colors"
                                title="Approve"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleStatusChange(user.id, 'rejected')}
                                className="p-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-md transition-colors"
                                title="Reject"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleDelete(user.id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded-md transition-colors"
                              title="Delete user"
                            >
                              <Trash className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="px-8 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between font-mono text-xs uppercase tracking-widest">
            <span className="text-slate-500">Showing {filteredUsers.length} of {users.length} users</span>
          </div>
        </div>
      )}

      {/* ── Tab: Org Settings ── */}
      {activeTab === 'org_settings' && (
        <div className="bg-white border-l-[5px] border-teal-500/50 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)] p-8 space-y-8">
          <h2 className="text-lg font-semibold text-slate-900">Organization Settings</h2>

          <div className="max-w-md space-y-6">
            <div>
              <label className="block font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4">Organization Logo</label>
              {currentLogoUrl && (
                <div className="mb-6">
                  <p className="font-mono text-xs uppercase tracking-widest text-slate-400 mb-2">Current Logo:</p>
                  <img
                    src={currentLogoUrl}
                    alt="Org Logo"
                    className="h-16 object-contain border border-slate-200 p-2"
                    onError={e => (e.target.style.display = 'none')}
                  />
                </div>
              )}
              <input
                type="file"
                accept="image/png, image/jpeg"
                onChange={e => {
                  if (e.target.files?.[0]) {
                    setLogoFile(e.target.files[0]);
                    setLogoPreview(URL.createObjectURL(e.target.files[0]));
                  }
                }}
                className="block w-full font-mono text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:border-0 file:text-xs file:font-semibold file:bg-slate-900 file:text-white hover:file:bg-slate-800 transition-colors file:uppercase file:tracking-widest cursor-pointer"
              />
              {logoPreview && (
                <div className="mt-6">
                  <p className="font-mono text-xs uppercase tracking-widest text-slate-400 mb-2">Preview:</p>
                  <img src={logoPreview} alt="Preview" className="h-16 object-contain border border-slate-200 p-2" />
                </div>
              )}
            </div>
            <button
              onClick={handleLogoUpload}
              disabled={!logoFile || logoLoading}
              className="px-6 py-3 bg-slate-900 text-white font-mono text-xs uppercase tracking-widest hover:bg-slate-800 disabled:opacity-50 font-semibold transition-colors flex items-center justify-between group w-full sm:w-auto"
            >
              <span>{logoLoading ? 'Uploading…' : 'Save Logo'}</span>
              <span className="ml-4 font-mono text-slate-400 group-hover:text-white transition-colors">→</span>
            </button>
          </div>
        </div>
      )}

      {/* ── Tab: All Organizations (super_admin only) ── */}
      {activeTab === 'organizations' && isSuperAdmin && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
            <h2 className="text-lg font-semibold text-slate-900">All Organizations</h2>
            <button
              onClick={() => setShowOrgModal(true)}
              className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white font-mono text-xs uppercase tracking-widest font-semibold hover:bg-slate-800 transition-colors group"
            >
              <Plus className="w-4 h-4 text-slate-400 group-hover:text-white" />
              New Organization
            </button>
          </div>

          {/* Org Table */}
          <div className="bg-white border-l-[5px] border-purple-500/50 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)] overflow-hidden">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 border-b-2 border-slate-200 font-mono text-xs uppercase tracking-widest text-slate-500 font-semibold">
                <tr>
                  <th className="px-8 py-4">Organization</th>
                  <th className="px-8 py-4">Users</th>
                  <th className="px-8 py-4">Max Users</th>
                  <th className="px-8 py-4">Created</th>
                  <th className="px-8 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orgs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-8 py-10 text-center text-slate-500 font-mono text-xs uppercase tracking-widest">No organizations found.</td>
                  </tr>
                ) : orgs.map(org => (
                  <tr key={org.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                          {org.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-900">{org.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`font-semibold font-mono text-xs ${org.user_count >= org.max_users ? 'text-red-600' : 'text-slate-700'}`}>
                        {org.user_count}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-slate-500 font-mono text-xs">{org.max_users}</td>
                    <td className="px-8 py-5 text-slate-500 font-mono text-xs">{org.created_at}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDeleteOrg(org.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-md transition-colors"
                        title="Delete organization"
                      >
                        <Trash className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── New Org Modal ── */}
      {showOrgModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border-l-[5px] border-slate-900 shadow-2xl w-full max-w-md p-8 sm:p-12">
            <h3 className="text-xl font-bold text-slate-900 mb-8 tracking-tight">Create Organization</h3>
            <div className="space-y-6">
              <div>
                <label className="block font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">Organization Name</label>
                <input
                  type="text"
                  value={newOrgName}
                  onChange={e => setNewOrgName(e.target.value)}
                  placeholder="e.g. Acme Corporation"
                  className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">Max Users</label>
                <input
                  type="number"
                  value={newOrgMax}
                  onChange={e => setNewOrgMax(parseInt(e.target.value) || 50)}
                  min={1}
                  className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 font-mono text-sm"
                />
              </div>
            </div>
            <div className="flex gap-4 mt-10">
              <button
                onClick={() => setShowOrgModal(false)}
                className="flex-1 px-4 py-3 bg-transparent text-slate-500 border border-slate-200 font-mono text-xs uppercase tracking-widest font-semibold hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateOrg}
                disabled={!newOrgName.trim() || orgSaving}
                className="flex-1 px-4 py-3 bg-slate-900 text-white font-mono text-xs uppercase tracking-widest font-semibold hover:bg-slate-800 transition-colors disabled:opacity-50"
              >
                {orgSaving ? 'Creating…' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
