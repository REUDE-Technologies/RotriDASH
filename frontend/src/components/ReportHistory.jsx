import { useState, useEffect } from 'react';
import { Download, CheckSquare, Square } from 'lucide-react';

export default function ReportHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('access_token');
      const response = await fetch('/reports/history', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) {
        throw new Error('Failed to fetch history');
      }
      const data = await response.json();
      setHistory(data.history || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredHistory = history.filter(item => {
    if (fromDate && new Date(item.timestamp) < new Date(fromDate)) return false;
    // For toDate, we want to include the entire day
    if (toDate && new Date(item.timestamp) > new Date(new Date(toDate).setHours(23, 59, 59, 999))) return false;
    return true;
  });

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredHistory.length && filteredHistory.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredHistory.map(item => item.task_id)));
    }
  };

  const toggleSelect = (id) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const downloadZip = async () => {
    try {
      setIsDownloading(true);
      const token = localStorage.getItem('access_token');
      const response = await fetch('/reports/download-batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ task_ids: Array.from(selectedIds) })
      });
      
      if (!response.ok) {
        throw new Error('Failed to download ZIP');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'batch_reports.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(`Error downloading ZIP: ${err.message}`);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <img src="/logo.png" alt="RotriDASH Icon" className="h-10 w-auto object-contain mb-6" />
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Report History</h1>
          <p className="text-slate-500 mt-2 text-sm">View and download your previously generated reports</p>
        </div>
        <button 
          onClick={downloadZip}
          disabled={selectedIds.size === 0 || isDownloading}
          className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 font-mono text-xs uppercase tracking-widest transition-colors disabled:opacity-50 flex items-center gap-2 group"
        >
          <Download className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
          {isDownloading ? 'Downloading...' : 'Download ZIP'}
        </button>
      </div>

      <div className="bg-white p-8 border-l-[5px] border-blue-500/50 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)] flex flex-col sm:flex-row gap-6 items-end">
        <div className="w-full sm:w-auto">
          <label className="block font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">From Date</label>
          <input 
            type="date" 
            value={fromDate} 
            onChange={(e) => setFromDate(e.target.value)}
            className="w-full sm:w-auto px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 appearance-none font-mono text-sm"
          />
        </div>
        <div className="w-full sm:w-auto">
          <label className="block font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">To Date</label>
          <input 
            type="date" 
            value={toDate} 
            onChange={(e) => setToDate(e.target.value)}
            className="w-full sm:w-auto px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 appearance-none font-mono text-sm"
          />
        </div>
        <button 
          onClick={() => { setFromDate(''); setToDate(''); }}
          className="font-mono text-xs uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors border-b border-transparent hover:border-slate-900 pb-0.5 px-0"
        >
          Clear Filters
        </button>
      </div>

      <div className="bg-white border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500 font-mono text-xs uppercase tracking-widest">Loading history...</div>
        ) : error ? (
          <div className="p-8 text-center text-red-500 font-mono text-xs">{error}</div>
        ) : filteredHistory.length === 0 ? (
          <div className="p-8 text-center text-slate-500 font-mono text-xs uppercase tracking-widest">No reports found matching criteria.</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-200 bg-slate-50/50">
                <th className="py-4 px-6 w-12 text-center">
                  <button onClick={toggleSelectAll} className="text-slate-400 hover:text-slate-900 transition-colors">
                    {selectedIds.size === filteredHistory.length && filteredHistory.length > 0 ? (
                      <CheckSquare className="w-5 h-5 text-slate-900" />
                    ) : (
                      <Square className="w-5 h-5" />
                    )}
                  </button>
                </th>
                <th className="py-4 px-6 font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest">Date</th>
                <th className="py-4 px-6 font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest">File Name</th>
                <th className="py-4 px-6 font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest">Template</th>
                <th className="py-4 px-6 font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map((item) => {
                const isSelected = selectedIds.has(item.task_id);
                return (
                  <tr key={item.task_id} className={`border-b border-slate-100 hover:bg-slate-50 transition-colors ${isSelected ? 'bg-slate-50' : ''}`}>
                    <td className="py-4 px-6 text-center">
                      <button onClick={() => toggleSelect(item.task_id)} className="text-slate-400 hover:text-slate-900 transition-colors">
                        {isSelected ? (
                          <CheckSquare className="w-5 h-5 text-slate-900" />
                        ) : (
                          <Square className="w-5 h-5" />
                        )}
                      </button>
                    </td>
                    <td className="py-4 px-6 text-sm text-slate-900 font-mono">
                      {new Date(item.timestamp).toLocaleString()}
                    </td>
                    <td className="py-4 px-6 text-sm text-slate-900 font-medium">
                      {item.original_filename}
                    </td>
                    <td className="py-4 px-6 text-sm text-slate-500 font-mono">
                      {item.template_name}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <a 
                        href={`/reports/download/${item.task_id}`}
                        className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest hover:text-slate-900 transition-colors"
                        download
                      >
                        <Download className="w-3.5 h-3.5" />
                        PDF
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
