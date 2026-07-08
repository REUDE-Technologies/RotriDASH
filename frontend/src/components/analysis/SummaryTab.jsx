import { useState, useEffect } from 'react';
import { BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useAnalysis } from '../../context/AnalysisContext';

export default function SummaryTab() {
  const { fileId, detectedColumns } = useAnalysis();
  const [rampMode, setRampMode] = useState('ramp_up');
  const [startThrottle, setStartThrottle] = useState(0);
  const [endThrottle, setEndThrottle] = useState(100);
  const [throttleInterval, setThrottleInterval] = useState(10);
  const [dwellData, setDwellData] = useState([]);
  const [thrustSeries, setThrustSeries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [areaChartData, setAreaChartData] = useState([]);
  const [areaChartLoading, setAreaChartLoading] = useState(false);
  const [areaChartError, setAreaChartError] = useState(null);

  const fetchSummary = async () => {
    if (!fileId) return;
    setLoading(true); setError(null);
    try {
      const body = new FormData();
      body.append('fileId', fileId);
      body.append('startThrottle', startThrottle);
      body.append('endThrottle', endThrottle);
      body.append('throttleInterval', throttleInterval);
      body.append('rampMode', rampMode);
      const res = await fetch('/analysis/summary', { method: 'POST', body });
      if (!res.ok) throw new Error((await res.json()).detail || 'Summary failed');
      const data = await res.json();
      setDwellData(data.dwellData || []);
      setThrustSeries(data.thrustSeries || []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const fetchAreaChart = async () => {
    if (!fileId) return;
    setAreaChartLoading(true); setAreaChartError(null);
    try {
      const body = new FormData();
      body.append('fileId', fileId);
      body.append('dataSource', 'sorted');
      body.append('columns', 'throttle,thrust');
      const res = await fetch('/analysis/chart-data', { method: 'POST', body });
      const json = await res.json();
      if (!res.ok) {
        const msg = json.detail || '';
        if (msg.toLowerCase().includes('column') || msg.toLowerCase().includes('not found')) {
            throw new Error("No thrust data available for area chart.");
        }
        throw new Error(msg || 'Failed to fetch area chart data');
      }
      setAreaChartData(json.rows || []);
    } catch (err) {
      setAreaChartError(err.message.includes('thrust') ? "No thrust data available for area chart." : err.message);
    } finally {
      setAreaChartLoading(false);
    }
  };

  useEffect(() => { fetchSummary(); }, [fileId]);
  useEffect(() => { fetchAreaChart(); }, [fileId, startThrottle, endThrottle, throttleInterval, rampMode]);

  const chartData = dwellData.map((d) => {
    const t = thrustSeries.find(ts => ts.throttleRange === d.throttleRange);
    return { ...d, avgThrust: t?.avgThrust ?? null };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4 items-end p-4 bg-slate-50 rounded-xl border border-slate-200">
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-600 uppercase tracking-wider">Ramp Mode</label>
          <select value={rampMode} onChange={e => setRampMode(e.target.value)}
            className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="ramp_up">Ramp Up</option>
            <option value="ramp_down">Ramp Down</option>
            <option value="both">Both</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-600 uppercase tracking-wider">Throttle Range %</label>
          <div className="flex items-center gap-2">
            <input type="number" value={startThrottle} onChange={e => setStartThrottle(+e.target.value)} min={0} max={100}
              className="w-16 px-2 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <span className="text-slate-400 text-sm">to</span>
            <input type="number" value={endThrottle} onChange={e => setEndThrottle(+e.target.value)} min={0} max={100}
              className="w-16 px-2 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-600 uppercase tracking-wider">Interval (%)</label>
          <input type="number" value={throttleInterval} onChange={e => setThrottleInterval(+e.target.value)} min={1} max={50}
            className="w-20 px-2 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <button onClick={() => { fetchSummary(); fetchAreaChart(); }} disabled={loading || !fileId}
          className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-700 disabled:opacity-50 transition-colors">
          {loading ? 'Loading…' : 'Refresh'}
        </button>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>}

      {chartData.length > 0 && (
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-1">Throttle Dwell Time</h3>
            <p className="text-xs text-slate-400">Time spent at each throttle band</p>
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={chartData} margin={{ top: 10, right: 40, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="throttleRange" tick={{ fontSize: 11 }} angle={-35} textAnchor="end" />
              <YAxis yAxisId="left" tickFormatter={v => `${v.toFixed(1)}s`} tick={{ fontSize: 11 }} />
              {thrustSeries.length > 0 && (
                <YAxis yAxisId="right" orientation="right" tickFormatter={v => `${v.toFixed(0)}gf`} tick={{ fontSize: 11 }} />
              )}
              <Tooltip formatter={(value, name) =>
                name === 'seconds' ? [`${Number(value).toFixed(2)}s`, 'Dwell Time'] : [`${Number(value).toFixed(1)} gf`, 'Avg Thrust']
              } />
              <Legend />
              <Bar yAxisId="left" dataKey="seconds" name="Dwell Time" fill="#3b82f6" radius={[4,4,0,0]} />
              {thrustSeries.length > 0 && <Bar yAxisId="right" dataKey="avgThrust" name="Avg Thrust" fill="#10b981" radius={[4,4,0,0]} />}
            </BarChart>
          </ResponsiveContainer>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Throttle Bands', value: chartData.length },
              { label: 'Total Dwell (s)', value: chartData.reduce((a, d) => a + (d.seconds || 0), 0).toFixed(1) },
              { label: 'Peak Avg Thrust', value: `${Math.max(...chartData.map(d => d.avgThrust || 0)).toFixed(1)} gf` },
            ].map(({ label, value }) => (
              <div key={label} className="p-3 bg-white border border-slate-200 rounded-xl">
                <div className="text-xs text-slate-500">{label}</div>
                <div className="text-xl font-bold text-slate-800 mt-1">{value}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stacked Thrust Area Chart Section */}
      {fileId && (
        <div className="space-y-4 mt-8 pt-8 border-t border-slate-200">
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-1">Stacked Thrust Area</h3>
            <p className="text-xs text-slate-400">Thrust output across throttle range</p>
          </div>
          
          {areaChartLoading && <div className="text-sm text-slate-500 py-4">Loading area chart...</div>}
          
          {!areaChartLoading && areaChartError && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center text-sm text-slate-500">
              {areaChartError}
            </div>
          )}

          {!areaChartLoading && !areaChartError && areaChartData.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <ResponsiveContainer width="100%" height={320}>
                <AreaChart data={areaChartData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="throttle" 
                    type="number"
                    domain={['dataMin', 'dataMax']}
                    tick={{ fontSize: 11 }} 
                    tickFormatter={v => `${v}%`}
                  />
                  <YAxis 
                    tickFormatter={v => `${v.toFixed(0)}gf`} 
                    tick={{ fontSize: 11 }} 
                  />
                  <Tooltip 
                    formatter={(value, name) => [`${Number(value).toFixed(1)} gf`, 'Thrust']}
                    labelFormatter={label => `Throttle: ${Number(label).toFixed(1)}%`}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="thrust" 
                    stroke="#8b5cf6" 
                    fill="#8b5cf6" 
                    fillOpacity={0.3} 
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
          
          {!areaChartLoading && !areaChartError && areaChartData.length === 0 && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center text-sm text-slate-500">
              No thrust data available for area chart.
            </div>
          )}
        </div>
      )}

      {!loading && chartData.length === 0 && fileId && (
        <div className="text-center py-12 text-slate-400">No throttle data found. Ensure your file has a Throttle column.</div>
      )}
    </div>
  );
}
