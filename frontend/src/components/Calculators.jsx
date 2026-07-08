import { useState } from 'react';
import { Activity, Zap, Clock, Settings, Wind, Battery, Target, Cpu } from 'lucide-react';
import BemtCalculator from './calculators/BemtCalculator';

export default function Calculators() {
  const [activeTab, setActiveTab] = useState('thrust');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Form States
  const [thrustData, setThrustData] = useState({ rho: 1.225, rpm: 8000, diameter: 0.254, ct: 0.08 });
  const [kvData, setKvData] = useState({ kv: 920, voltage: 22.2 });
  const [flightTimeData, setFlightTimeData] = useState({ capacity: 5000, current: 25, fraction: 0.8 });
  const [tipSpeedData, setTipSpeedData] = useState({ diameter: 0.254, rpm: 8000 });
  const [cRateData, setCRateData] = useState({ capacity: 5000, current: 50 });

  const handleCalculate = async (endpoint, payload) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`/calculators/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Calculation failed');
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const clearResult = () => { setResult(null); setError(null); };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    clearResult();
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <img src="/logo.png" alt="RotriDASH Icon" className="h-10 w-auto object-contain mb-6" />
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Calculators</h1>
        <p className="text-slate-500 mt-2 text-sm">Design and estimate drone powertrain components.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Vertical Nav Sidebar */}
        <div className="w-full md:w-64 shrink-0 flex flex-col gap-1 border-r-2 border-slate-200 pr-6">
          <div className="font-mono text-xs font-bold text-slate-400 uppercase tracking-widest px-6 mb-4">Performance</div>
          <TabButton active={activeTab === 'thrust'} onClick={() => handleTabChange('thrust')} icon={Wind} label="Static Thrust" />
          <TabButton active={activeTab === 'bemt'} onClick={() => handleTabChange('bemt')} icon={Cpu} label="BEMT Prop Sizing" />
          <TabButton active={activeTab === 'tipspeed'} onClick={() => handleTabChange('tipspeed')} icon={Target} label="Prop Tip Speed" />
          
          <div className="font-mono text-xs font-bold text-slate-400 uppercase tracking-widest px-6 mt-8 mb-4">Electrical</div>
          <TabButton active={activeTab === 'kv'} onClick={() => handleTabChange('kv')} icon={Settings} label="Motor KV" />
          <TabButton active={activeTab === 'time'} onClick={() => handleTabChange('time')} icon={Clock} label="Flight Time" />
          <TabButton active={activeTab === 'crate'} onClick={() => handleTabChange('crate')} icon={Battery} label="Battery C-Rate" />
        </div>

        {/* Calculator Panel */}
        <div className="flex-1 min-w-0">
          <div className="bg-white p-8 sm:p-12 border-l-[5px] border-blue-500/50 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)] flex flex-col justify-center">
            {activeTab === 'thrust' && (
              <div className="space-y-8">
                <div className="border-b-2 border-slate-200 pb-2">
                  <h3 className="font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest">Static Thrust (Momentum Scaling)</h3>
                  <p className="text-sm text-slate-900 mt-2 font-mono">Estimate static thrust based on simple lumped parameters.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InputField label="Air Density ρ (kg/m³)" value={thrustData.rho} onChange={(v) => setThrustData({...thrustData, rho: v})} />
                  <InputField label="RPM" value={thrustData.rpm} onChange={(v) => setThrustData({...thrustData, rpm: v})} />
                  <InputField label="Diameter (m)" value={thrustData.diameter} onChange={(v) => setThrustData({...thrustData, diameter: v})} />
                  <InputField label="Thrust Coefficient (C_T)" value={thrustData.ct} onChange={(v) => setThrustData({...thrustData, ct: v})} />
                </div>
                <button onClick={() => handleCalculate('static-thrust', { rho_kg_m3: thrustData.rho, rpm: thrustData.rpm, diameter_m: thrustData.diameter, thrust_coefficient: thrustData.ct })} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-mono text-xs uppercase tracking-widest font-semibold py-4 px-6 transition-colors disabled:opacity-50 mt-6 flex justify-between items-center group">
                  <span>Compute Thrust</span>
                  <span className="font-mono text-slate-400 group-hover:text-white transition-colors">→</span>
                </button>
                <div className="mt-2 text-xs font-mono uppercase tracking-widest text-slate-400">Ref: Momentum theory scaling</div>
              </div>
            )}

            {activeTab === 'tipspeed' && (
              <div className="space-y-8">
                <div className="border-b-2 border-slate-200 pb-2">
                  <h3 className="font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest">Propeller Tip Speed</h3>
                  <p className="text-sm text-slate-900 mt-2 font-mono">Calculate tip speed for noise and Mach number screening.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InputField label="Diameter (m)" value={tipSpeedData.diameter} onChange={(v) => setTipSpeedData({...tipSpeedData, diameter: v})} />
                  <InputField label="RPM" value={tipSpeedData.rpm} onChange={(v) => setTipSpeedData({...tipSpeedData, rpm: v})} />
                </div>
                <button onClick={() => handleCalculate('tip-speed', { diameter_m: tipSpeedData.diameter, rpm: tipSpeedData.rpm })} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-mono text-xs uppercase tracking-widest font-semibold py-4 px-6 transition-colors disabled:opacity-50 mt-6 flex justify-between items-center group">
                  <span>Compute Tip Speed</span>
                  <span className="font-mono text-slate-400 group-hover:text-white transition-colors">→</span>
                </button>
                <div className="mt-2 text-xs font-mono uppercase tracking-widest text-slate-400">Ref: Tip speed = ω * R</div>
              </div>
            )}

            {activeTab === 'kv' && (
              <div className="space-y-8">
                <div className="border-b-2 border-slate-200 pb-2">
                  <h3 className="font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest">Motor KV to RPM</h3>
                  <p className="text-sm text-slate-900 mt-2 font-mono">Ideal unloaded speed; loaded RPM is lower under prop load.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InputField label="KV (RPM/V)" value={kvData.kv} onChange={(v) => setKvData({...kvData, kv: v})} />
                  <InputField label="Voltage (V)" value={kvData.voltage} onChange={(v) => setKvData({...kvData, voltage: v})} />
                </div>
                <button onClick={() => handleCalculate('motor-kv-rpm', { kv_rpm_per_v: kvData.kv, voltage_v: kvData.voltage })} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-mono text-xs uppercase tracking-widest font-semibold py-4 px-6 transition-colors disabled:opacity-50 mt-6 flex justify-between items-center group">
                  <span>Compute RPM</span>
                  <span className="font-mono text-slate-400 group-hover:text-white transition-colors">→</span>
                </button>
                <div className="mt-2 text-xs font-mono uppercase tracking-widest text-slate-400">Ref: Unloaded RPM = KV * V</div>
              </div>
            )}

            {activeTab === 'time' && (
              <div className="space-y-8">
                <div className="border-b-2 border-slate-200 pb-2">
                  <h3 className="font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest">Flight Time Estimation</h3>
                  <p className="text-sm text-slate-900 mt-2 font-mono">Hover-average current model for battery endurance.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <InputField label="Capacity (mAh)" value={flightTimeData.capacity} onChange={(v) => setFlightTimeData({...flightTimeData, capacity: v})} />
                  <InputField label="Avg Current (A)" value={flightTimeData.current} onChange={(v) => setFlightTimeData({...flightTimeData, current: v})} />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest">Usable Fraction</label>
                    <span className="text-sm text-slate-900 font-mono">{(flightTimeData.fraction * 100).toFixed(0)}%</span>
                  </div>
                  <input type="range" min="0.1" max="1" step="0.05" value={flightTimeData.fraction} onChange={e => setFlightTimeData({...flightTimeData, fraction: parseFloat(e.target.value)})} className="w-full" />
                  <div className="flex justify-between font-mono text-xs text-slate-400 mt-1"><span>10%</span><span>100%</span></div>
                </div>
                <button onClick={() => handleCalculate('flight-time', { capacity_mah: flightTimeData.capacity, avg_current_a: flightTimeData.current, usable_fraction: flightTimeData.fraction })} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-mono text-xs uppercase tracking-widest font-semibold py-4 px-6 transition-colors disabled:opacity-50 mt-6 flex justify-between items-center group">
                  <span>Compute Flight Time</span>
                  <span className="font-mono text-slate-400 group-hover:text-white transition-colors">→</span>
                </button>
                <div className="mt-2 text-xs font-mono uppercase tracking-widest text-slate-400">Ref: Hover-average capacity estimation</div>
              </div>
            )}

            {activeTab === 'crate' && (
              <div className="space-y-8">
                <div className="border-b-2 border-slate-200 pb-2">
                  <h3 className="font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest">Battery C-Rate</h3>
                  <p className="text-sm text-slate-900 mt-2 font-mono">Calculate discharge C-rate from current and capacity.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InputField label="Capacity (mAh)" value={cRateData.capacity} onChange={(v) => setCRateData({...cRateData, capacity: v})} />
                  <InputField label="Current (A)" value={cRateData.current} onChange={(v) => setCRateData({...cRateData, current: v})} />
                </div>
                <button onClick={() => handleCalculate('c-rate', { capacity_mah: cRateData.capacity, current_a: cRateData.current })} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-mono text-xs uppercase tracking-widest font-semibold py-4 px-6 transition-colors disabled:opacity-50 mt-6 flex justify-between items-center group">
                  <span>Compute C-Rate</span>
                  <span className="font-mono text-slate-400 group-hover:text-white transition-colors">→</span>
                </button>
                <div className="mt-2 text-xs font-mono uppercase tracking-widest text-slate-400">Ref: Current / Capacity in Ah</div>
              </div>
            )}

            {activeTab === 'bemt' && (
              <BemtCalculator handleCalculate={handleCalculate} loading={loading} result={result} error={error} clearResult={clearResult} />
            )}
          </div>

          {/* General Results Panel (used by non-BEMT calculators) */}
          {activeTab !== 'bemt' && (loading || result || error) && (
            <div className={`mt-8 p-8 border-l-[5px] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)] ${error ? 'bg-red-50 border-red-500' : 'bg-slate-900 border-blue-500/50'} text-white transition-all`}>
              {loading && <div className="flex items-center space-x-3 text-slate-400 font-mono text-xs uppercase tracking-widest"><Activity className="animate-spin w-4 h-4" /> <span>Computing...</span></div>}
              {error && <div className="text-red-500 font-mono text-sm">{error}</div>}
              {result && (
                <div className="space-y-4">
                  <h4 className="text-xs font-mono uppercase tracking-widest text-slate-400 flex items-center space-x-2">
                    <Zap className="w-4 h-4 text-white" />
                    <span>Computation Result</span>
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    {Object.entries(result).map(([k, v]) => (
                      k !== 'ok' && k !== 'note' && typeof v !== 'object' && (
                        <div key={k} className="border-b-2 border-slate-700/50 pb-2">
                          <div className="text-slate-500 font-mono text-xs uppercase tracking-widest mb-1">{k.replace(/_/g, ' ')}</div>
                          <div className="text-2xl font-mono text-white">{typeof v === 'number' ? (v < 10 ? v.toFixed(3) : v.toFixed(1)) : String(v)}</div>
                        </div>
                      )
                    ))}
                  </div>
                  {result.note && <p className="text-slate-400 font-mono text-xs uppercase tracking-widest mt-6">{result.note}</p>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-4 px-6 py-4 rounded-none border-l-[3px] -mr-[26px] font-mono text-xs uppercase tracking-widest font-semibold transition-all text-left ${
        active 
          ? 'bg-transparent border-slate-900 text-slate-900' 
          : 'border-transparent text-slate-400 hover:text-slate-900 hover:bg-transparent'
      }`}
    >
      <Icon className="w-4 h-4" />
      <span>{label}</span>
    </button>
  );
}

function InputField({ label, value, onChange }) {
  return (
    <div>
      <label className="block font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">{label}</label>
      <input 
        type="number" 
        value={value} 
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 font-mono text-sm"
      />
    </div>
  );
}
