import { useState } from 'react';
import { Building2, User, Clock } from 'lucide-react';

export default function ProfileSetup({ user, onComplete, onLogout }) {
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [orgName, setOrgName]   = useState(user?.organization?.name || '');
  const [error, setError]       = useState('');
  const [saving, setSaving]     = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim()) { setError('Full name is required.'); return; }
    if (!orgName.trim())  { setError('Organization name is required.'); return; }

    setSaving(true);
    try {
      const token = localStorage.getItem('access_token');

      // POST /profile/setup → FastAPI (finds/creates org, sets pending_approval)
      const res = await fetch('/profile/setup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          full_name: fullName.trim(),
          organization_name: orgName.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to submit profile.');

      // Update the local storage user object so App.jsx knows the new status
      try {
        const storedRaw = localStorage.getItem('user_data');
        if (storedRaw) {
          const stored = JSON.parse(storedRaw);
          stored.profile_status = data.profile_status;
          stored.organization_id = data.organization_id;
          if (!stored.organization) stored.organization = {};
          stored.organization.name = data.organization_name;
          localStorage.setItem('user_data', JSON.stringify(stored));
        }
      } catch (e) {}

      // Also update name in NestJS so the JWT profile endpoint reflects it
      await fetch('/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ full_name: fullName.trim() }),
      });

      alert('Your application has been submitted successfully.');

      // Re-hydrate user state from parent
      onComplete();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4">
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="text-left mb-8">
          <div className="flex items-center gap-3 mb-6">
            <img src="/logo.png" alt="RotriDASH Logo" className="h-10 w-auto object-contain" />
            <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">RotriDASH</h1>
          </div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Complete Profile</h1>
          <p className="text-slate-500 mt-2 font-mono text-xs">
            Tell us about yourself and your organization to get started.
          </p>
        </div>

        <div className="bg-white border-l-[5px] border-blue-500/50 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)] p-8 sm:p-10">

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-500 text-red-700 font-mono text-xs uppercase tracking-widest font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">

            {/* Full Name */}
            <div>
              <label htmlFor="full_name" className="block font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="full_name"
                  type="text"
                  required
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="Jane Smith"
                  className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 font-mono text-sm"
                />
              </div>
            </div>

            {/* Organization Name */}
            <div>
              <label htmlFor="org_name" className="block font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">
                Organization <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="org_name"
                  type="text"
                  required
                  value={orgName}
                  onChange={e => setOrgName(e.target.value)}
                  placeholder="Acme Corporation"
                  className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 font-mono text-sm"
                />
              </div>
              <p className="text-xs text-slate-400 mt-2 font-mono uppercase tracking-widest">
                If your organization doesn't exist yet, it will be created automatically.
              </p>
            </div>

            {/* Info box */}
            <div className="border-l-[3px] border-amber-500 bg-amber-50 p-4">
              <p className="text-xs text-amber-700 font-mono uppercase tracking-widest leading-relaxed">
                After submitting, your account will be reviewed by an administrator. You'll have full access once approved.
              </p>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-mono text-xs uppercase tracking-widest font-semibold py-4 px-6 transition-colors disabled:opacity-50 flex justify-between items-center group"
            >
              <span>{saving ? 'Submitting…' : 'Submit for Approval'}</span>
              <span className="font-mono text-slate-400 group-hover:text-white transition-colors">→</span>
            </button>
          </form>
        </div>

        <div className="flex flex-col items-start gap-4 mt-6">
          <p className="font-mono text-xs text-slate-400 uppercase tracking-widest">
            Signed in as <span className="text-slate-900 font-semibold">{user?.email}</span>
          </p>
          <button
            onClick={onLogout}
            className="text-xs font-mono uppercase tracking-widest font-semibold text-slate-500 hover:text-slate-900 border-b-2 border-transparent hover:border-slate-900 transition-colors pb-0.5"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
