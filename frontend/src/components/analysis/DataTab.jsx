import { useState, useEffect } from 'react';
import { useAnalysis } from '../../context/AnalysisContext';
import { Download, ChevronLeft, ChevronRight } from 'lucide-react';

function DataTable({ columns, rows, loading }) {
  if (loading) return <div className="flex justify-center py-12"><div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>;
  if (!rows.length) return <div className="text-center py-8 text-slate-400 text-sm">No data</div>;
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="min-w-full text-xs">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>{columns.map(c => <th key={c} className="px-3 py-2 text-left font-semibold text-slate-600 whitespace-nowrap">{c}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row, i) => (
            <tr key={i} className="hover:bg-slate-50">
              {row.map((cell, j) => (
                <td key={j} className="px-3 py-1.5 text-slate-700 whitespace-nowrap font-mono">
                  {cell === null || cell === undefined ? '—' : typeof cell === 'number' ? cell.toFixed(3) : String(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function DataTab() {
  const { fileId } = useAnalysis();
  const PAGE_SIZE = 200;
  const [rawPage, setRawPage] = useState(0);
  const [rawColumns, setRawColumns] = useState([]);
  const [rawRows, setRawRows] = useState([]);
  const [totalRows, setTotalRows] = useState(0);
  const [rawLoading, setRawLoading] = useState(false);
  const [sortedColumns, setSortedColumns] = useState([]);
  const [sortedRows, setSortedRows] = useState([]);
  const [sortedLoading, setSortedLoading] = useState(false);
  const [sortedError, setSortedError] = useState(null);
  const [startThrottle, setStartThrottle] = useState(0);
  const [endThrottle, setEndThrottle] = useState(100);
  const [throttleInterval, setThrottleInterval] = useState(5);
  const [rampMode, setRampMode] = useState('ramp_up');
  const [activeSubTab, setActiveSubTab] = useState('sorted');

  const fetchRaw = async (page = 0) => {
    if (!fileId) return;
    setRawLoading(true);
    try {
      const body = new FormData();
      body.append('fileId', fileId); body.append('page', page); body.append('pageSize', PAGE_SIZE);
      const res = await fetch('/analysis/raw-data', { method: 'POST', body });
      const data = await res.json();
      setRawColumns(data.columns || []); setRawRows(data.rows || []); setTotalRows(data.totalRows || 0);
    } catch (e) { /* ignore */ } finally { setRawLoading(false); }
  };

  const fetchSorted = async () => {
    if (!fileId) return;
    setSortedLoading(true); setSortedError(null);
    try {
      const body = new FormData();
      body.append('fileId', fileId); body.append('startThrottle', startThrottle);
      body.append('endThrottle', endThrottle); body.append('throttleInterval', throttleInterval);
      body.append('rampMode', rampMode);
      const res = await fetch('/analysis/sorted-table', { method: 'POST', body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed');
      setSortedColumns(data.columns || []); setSortedRows(data.rows || []);
    } catch (err) { setSortedError(err.message); } finally { setSortedLoading(false); }
  };

  useEffect(() => { fetchRaw(0); fetchSorted(); }, [fileId]);

  const downloadSortedCSV = () => {
    if (!sortedColumns.length) return;
    const csv = [sortedColumns.join(','), ...sortedRows.map(r => r.map(v => v === null ? '' : String(v)).join(','))].join('\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), download: 'sorted_performance_table.csv' });
    a.click(); URL.revokeObjectURL(a.href);
  };

  const totalPages = Math.ceil(totalRows / PAGE_SIZE);

  return (
    <div className="space-y-4">
      <div className="flex gap-2 border-b border-slate-200">
        {[['sorted', 'Sorted Performance Table'], ['raw', 'Raw Data']].map(([id, label]) => (
          <button key={id} onClick={() => setActiveSubTab(id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeSubTab === id ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            {label}
          </button>
        ))}
      </div>

      {activeSubTab === 'sorted' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3 items-end p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">Ramp</label>
              <select value={rampMode} onChange={e => setRampMode(e.target.value)}
                className="px-2 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="ramp_up">Up</option><option value="ramp_down">Down</option><option value="both">Both</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">Throttle %</label>
              <div className="flex items-center gap-1">
                <input type="number" value={startThrottle} onChange={e => setStartThrottle(+e.target.value)} min={0} max={100}
                  className="w-14 px-2 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <span className="text-slate-400 text-xs">–</span>
                <input type="number" value={endThrottle} onChange={e => setEndThrottle(+e.target.value)} min={0} max={100}
                  className="w-14 px-2 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">Interval</label>
              <input type="number" value={throttleInterval} onChange={e => setThrottleInterval(+e.target.value)} min={1} max={50}
                className="w-16 px-2 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <button onClick={fetchSorted} disabled={sortedLoading || !fileId}
              className="px-3 py-2 bg-slate-900 text-white text-sm rounded-lg hover:bg-slate-700 disabled:opacity-50 transition-colors">
              {sortedLoading ? 'Loading…' : 'Apply'}
            </button>
            {sortedRows.length > 0 && (
              <button onClick={downloadSortedCSV}
                className="flex items-center gap-1.5 px-3 py-2 border border-slate-300 text-sm rounded-lg hover:bg-slate-100 transition-colors">
                <Download className="w-4 h-4" /> CSV
              </button>
            )}
          </div>
          {sortedError && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{sortedError}</div>}
          <DataTable columns={sortedColumns} rows={sortedRows} loading={sortedLoading} />
        </div>
      )}

      {activeSubTab === 'raw' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">{totalRows.toLocaleString()} rows total</p>
            <div className="flex items-center gap-2">
              <button onClick={() => { setRawPage(p => p - 1); fetchRaw(rawPage - 1); }} disabled={rawPage === 0 || rawLoading}
                className="p-1 rounded hover:bg-slate-100 disabled:opacity-40"><ChevronLeft className="w-4 h-4" /></button>
              <span className="text-sm text-slate-600">Page {rawPage + 1} / {totalPages || 1}</span>
              <button onClick={() => { setRawPage(p => p + 1); fetchRaw(rawPage + 1); }} disabled={rawPage >= totalPages - 1 || rawLoading}
                className="p-1 rounded hover:bg-slate-100 disabled:opacity-40"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </div>
          <DataTable columns={rawColumns} rows={rawRows} loading={rawLoading} />
        </div>
      )}
    </div>
  );
}
