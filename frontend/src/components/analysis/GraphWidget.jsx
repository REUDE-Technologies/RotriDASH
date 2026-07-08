import { useState, useEffect } from 'react';
import { useAnalysis } from '../../context/AnalysisContext';
import DualAxisChart from './DualAxisChart';

export default function GraphWidget({ graph, onUpdate, onDelete }) {
  const { fileId, numericColumns, detectedColumns, overlayFiles } = useAnalysis();
  
  const [dataSource, setDataSource] = useState(graph.dataSource || 'raw');
  const [xCol, setXCol] = useState(graph.xCol || '');
  const [yCols, setYCols] = useState(graph.yCols || []);
  const [smoothing, setSmoothing] = useState(graph.smoothing || 'none');
  const [smoothingWindow, setSmoothingWindow] = useState(graph.smoothingWindow || 5);
  
  const [data, setData] = useState([]);
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!xCol && numericColumns.length > 0) {
      setXCol(detectedColumns.throttle || numericColumns[0]);
    }
    if (yCols.length === 0 && numericColumns.length > 0) {
      setYCols([detectedColumns.thrust || numericColumns[1] || numericColumns[0]]);
    }
  }, [numericColumns, detectedColumns, xCol, yCols]);

  const toggleYCol = (col) => {
    setYCols(prev => prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col].slice(0, 2));
  };

  const fetchChart = async () => {
    if (!fileId || !xCol || yCols.length === 0) return;
    setLoading(true); setError(null);
    try {
      const allFiles = [{ id: fileId, name: 'Main' }, ...(overlayFiles || []).map((f) => ({ id: f.fileId, name: f.filename }))];
      
      const fetchPromises = allFiles.map(async (fileObj) => {
        const body = new FormData();
        body.append('fileId', fileObj.id);
        body.append('dataSource', dataSource);
        body.append('columns', [xCol, ...yCols].join(','));
        body.append('smoothing', smoothing);
        body.append('smoothingWindow', smoothingWindow);
        const res = await fetch('/analysis/chart-data', { method: 'POST', body });
        const json = await res.json();
        if (!res.ok) throw new Error(json.detail || 'Failed to fetch chart data for ' + fileObj.name);
        return { name: fileObj.name, rows: json.rows || [] };
      });
      
      const results = await Promise.all(fetchPromises);
      
      let mergedData = [];
      let newSeries = [];
      const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
      const shapes = ["circle", "square", "triangle", "diamond", "cross", "star"];
      
      results.forEach((res, i) => {
        const suffix = i === 0 ? '' : ` (${res.name})`;
        const shape = shapes[i % shapes.length];
        
        res.rows.forEach(row => {
          let newRow = { [xCol]: row[xCol] };
          yCols.forEach(col => {
            newRow[col + suffix] = row[col];
          });
          mergedData.push(newRow);
        });
        
        yCols.forEach((col, j) => {
          newSeries.push({
            dataKey: col + suffix,
            name: col + suffix,
            yAxisId: j === 0 ? 'left' : 'right',
            color: colors[newSeries.length % colors.length],
            shape: shape
          });
        });
      });
      
      mergedData.sort((a, b) => (a[xCol] || 0) - (b[xCol] || 0));
      
      setData(mergedData);
      setSeries(newSeries);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  };

  const overlayIds = (overlayFiles || []).map(f => f.fileId).join(',');

  useEffect(() => { fetchChart(); }, [fileId, overlayIds, xCol, yCols, dataSource, smoothing, smoothingWindow]);

  useEffect(() => {
    if (onUpdate) {
      onUpdate({ ...graph, dataSource, xCol, yCols, smoothing, smoothingWindow });
    }
  }, [dataSource, xCol, yCols, smoothing, smoothingWindow]);

  return (
    <div className="border border-slate-200 rounded-xl bg-white p-4 relative mb-6">
      <div className="flex flex-wrap items-center gap-4 mb-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-500 uppercase">Data Source</label>
          <select value={dataSource} onChange={e => setDataSource(e.target.value)}
            className="px-2 py-1 text-sm border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="raw">Raw Data</option>
            <option value="sorted">Sorted Data</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-500 uppercase">X-Axis</label>
          <select value={xCol} onChange={e => setXCol(e.target.value)}
            className="px-2 py-1 text-sm border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500">
            {numericColumns.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-500 uppercase">Y-Axis</label>
          <div className="relative group">
            <div className="px-2 py-1 text-sm border border-slate-300 rounded cursor-pointer min-w-[120px] bg-white text-slate-700 flex items-center justify-between">
              <span className="truncate max-w-[100px]">{yCols.length ? yCols.join(', ') : 'Select...'}</span>
              <span className="ml-2 text-xs">▼</span>
            </div>
            <div className="absolute left-0 top-full mt-1 w-48 bg-white border border-slate-200 rounded-lg shadow-lg hidden group-hover:block z-20 max-h-60 overflow-y-auto">
              <div className="p-2 space-y-1">
                {numericColumns.map(c => (
                  <label key={c} className="flex items-center gap-2 p-1.5 hover:bg-slate-50 rounded cursor-pointer">
                    <input type="checkbox" checked={yCols.includes(c)} onChange={() => toggleYCol(c)}
                      disabled={!yCols.includes(c) && yCols.length >= 2} className="rounded text-blue-600 focus:ring-blue-500" />
                    <span className="text-sm text-slate-700 truncate">{c}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-500 uppercase">Smoothing</label>
          <select value={smoothing} onChange={e => setSmoothing(e.target.value)}
            className="px-2 py-1 text-sm border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="none">None</option>
            <option value="moving_avg">Moving Average</option>
            <option value="savgol">Savitzky-Golay</option>
          </select>
          {smoothing !== 'none' && (
            <input type="number" value={smoothingWindow} onChange={e => setSmoothingWindow(+e.target.value)} min={3} max={99} step={2}
              className="w-20 px-2 py-1 text-sm border border-slate-300 rounded" placeholder="Window" title="Window Size" />
          )}
        </div>

        <div className="ml-auto">
          <button onClick={() => onDelete(graph.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Remove Chart">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
            </svg>
          </button>
        </div>
      </div>

      <div className="relative min-h-[400px]">
        {loading && <div className="absolute inset-0 bg-white/50 backdrop-blur-sm flex items-center justify-center z-10">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>}
        {error ? (
          <div className="text-red-600 p-4 bg-red-50 rounded-lg">{error}</div>
        ) : (
          <DualAxisChart data={data} xCol={xCol} series={series} height={400} />
        )}
      </div>
    </div>
  );
}
