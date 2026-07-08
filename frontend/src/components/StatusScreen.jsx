import { Clock, XCircle, LogOut, RefreshCw } from 'lucide-react';

export default function StatusScreen({ status, onLogout, onResubmit }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4">
      <div className="w-full max-w-md">

        {/* Pending Approval */}
        {status === 'pending' && (
          <div className="bg-white border-l-[5px] border-amber-500 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)] p-8 sm:p-10">
            <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">Pending Approval</h2>
            <p className="text-slate-500 mt-3 font-mono text-xs leading-relaxed">
              Your profile has been submitted. Your organization's admin and the Rotrix team
              have been notified and will review your request shortly.
            </p>
            <div className="mt-8 p-4 bg-amber-50 border-l-[3px] border-amber-500 text-left">
              <p className="text-[10px] font-bold font-mono text-amber-700 uppercase tracking-widest mb-3">What happens next?</p>
              <ul className="text-xs font-mono text-amber-700 space-y-2 uppercase tracking-widest">
                <li className="flex gap-2"><span>→</span> An admin will review your profile</li>
                <li className="flex gap-2"><span>→</span> You'll get access once approved</li>
                <li className="flex gap-2"><span>→</span> Check back here anytime</li>
              </ul>
            </div>
            <button
              onClick={onLogout}
              className="mt-8 w-full bg-transparent border-2 border-slate-200 text-slate-500 font-mono text-xs uppercase tracking-widest font-semibold py-4 px-6 hover:bg-slate-50 hover:text-slate-900 transition-colors flex justify-center items-center"
            >
              Sign out
            </button>
          </div>
        )}

        {/* Rejected */}
        {status === 'rejected' && (
          <div className="bg-white border-l-[5px] border-red-500 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)] p-8 sm:p-10">
            <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">Application Rejected</h2>
            <p className="text-slate-500 mt-3 font-mono text-xs leading-relaxed">
              Your account application was not approved. You can update your details and
              re-submit for another review.
            </p>
            <div className="mt-8 flex flex-col gap-4">
              {onResubmit && (
                <button
                  onClick={onResubmit}
                  className="w-full bg-slate-900 text-white font-mono text-xs uppercase tracking-widest font-semibold py-4 px-6 hover:bg-slate-800 transition-colors flex justify-between items-center group"
                >
                  <span>Update &amp; Re-submit</span>
                  <span className="font-mono text-slate-400 group-hover:text-white transition-colors">→</span>
                </button>
              )}
              <button
                onClick={onLogout}
                className="w-full bg-transparent border-2 border-slate-200 text-slate-500 font-mono text-xs uppercase tracking-widest font-semibold py-4 px-6 hover:bg-slate-50 hover:text-slate-900 transition-colors flex justify-center items-center"
              >
                Sign out
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
