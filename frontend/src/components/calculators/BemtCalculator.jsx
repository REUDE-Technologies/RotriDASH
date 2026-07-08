import { useState } from 'react';
import { Activity, Zap } from 'lucide-react';

export default function BemtCalculator({ handleCalculate, loading, result, error, clearResult }) {
  const demoInputs = {
    rho_lab_kg_m3: 1.225,
    rho_alt_kg_m3: 1.1,
    rpm: 6000,
    prop_diameter_m: 0.254,
    hub_diameter_m: 0.02,
    temp_lab_k: 298.15,
    temp_alt_k: 288.15,
    beta_tip_deg: 5.0,
    beta_hub_deg: 15.0,
    chord_hub_m: 0.03,
    chord_tip_m: 0.015,
    n_blades: 2,
    flight_speed_m_s: 0.0,
    n_segments: 10,
    alpha_induced_rad: 0.0,
    alpha_zero_lift_deg: '0',
    cl_per_segment: '0.4',
    cd_per_segment: '0.02'
  };

  const [bemtData, setBemtData] = useState(demoInputs);
  const [autoRho, setAutoRho] = useState(false);

  const resetToDemo = () => {
    setBemtData(demoInputs);
    setAutoRho(false);
    clearResult();
  };

  const calculate = () => {
    // Parse comma-separated strings to array of floats
    const parseList = (str, len) => {
      const parts = str.split(',').map(s => parseFloat(s.trim())).filter(n => !isNaN(n));
      if (parts.length === 1) return Array(len).fill(parts[0]);
      if (parts.length < len) return [...parts, ...Array(len - parts.length).fill(parts[parts.length - 1])];
      return parts.slice(0, len);
    };

    const payload = {
      ...bemtData,
      alpha_zero_lift_deg: parseList(bemtData.alpha_zero_lift_deg, bemtData.n_segments),
      cl_per_segment: parseList(bemtData.cl_per_segment, bemtData.n_segments),
      cd_per_segment: parseList(bemtData.cd_per_segment, bemtData.n_segments)
    };

    // Auto rho from temp (ideal gas approx: rho = P / (R * T))
    if (autoRho) {
      const P = 101325; const R = 287.05;
      payload.rho_lab_kg_m3 = P / (R * payload.temp_lab_k);
      payload.rho_alt_kg_m3 = P / (R * payload.temp_alt_k);
    }

    handleCalculate('bemt-blade-performance', payload);
  };

  const Input = ({ label, field, type="number" }) => (
    <div>
      <label className="block font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest">{label}</label>
      <input 
        type={type === "number" ? "number" : "text"} 
        value={bemtData[field]} 
        onChange={(e) => setBemtData({ ...bemtData, [field]: type === "number" ? (parseFloat(e.target.value) || 0) : e.target.value })}
        className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 appearance-none font-mono text-sm"
      />
    </div>
  );

  return (
    <div className="space-y-10">
      <div>
        <div className="border-b-2 border-slate-200 pb-2">
          <h3 className="font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest">Propeller Sizing — BEMT</h3>
          <p className="text-sm text-slate-900 mt-2 font-mono">Blade Element Momentum Theory sizing based on the RotriX Excel workbook.</p>
        </div>
        <details className="mt-4 text-sm text-slate-600 font-mono">
          <summary className="font-medium cursor-pointer text-slate-700 hover:text-blue-600 transition-colors">How this maps to the Excel sheet</summary>
          <div className="mt-2 space-y-1 pl-4 border-l-2 border-slate-200">
            <p><strong>Environment:</strong> Maps to the 'Lab' and 'Alt' environment parameters.</p>
            <p><strong>Geometry:</strong> Maps to diameter, chord, and blade counts.</p>
            <p><strong>Airfoil Properties:</strong> Provide comma-separated values for the N segments across the blade radius.</p>
          </div>
        </details>
        <button onClick={resetToDemo} className="mt-4 text-xs font-mono uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors border-b border-transparent hover:border-slate-900 pb-0.5">Reset to demo inputs</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <Input label="RPM" field="rpm" />
        <Input label="Prop Diameter (m)" field="prop_diameter_m" />
        <Input label="Hub Diameter (m)" field="hub_diameter_m" />
        <Input label="# of Blades" field="n_blades" />
        <Input label="Flight Speed (m/s)" field="flight_speed_m_s" />
        <Input label="Segments (N)" field="n_segments" />
        <Input label="Alpha Induced (rad)" field="alpha_induced_rad" />
        <Input label="Beta Tip (deg)" field="beta_tip_deg" />
        <Input label="Beta Hub (deg)" field="beta_hub_deg" />
        <Input label="Chord Tip (m)" field="chord_tip_m" />
        <Input label="Chord Hub (m)" field="chord_hub_m" />
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between border-b-2 border-slate-200 pb-2">
          <h4 className="font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest">Environment Setup</h4>
          <label className="flex items-center gap-2 font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest">
            <input type="checkbox" checked={autoRho} onChange={e => setAutoRho(e.target.checked)} className="rounded border-slate-300 text-slate-900 focus:ring-slate-900" />
            Auto-compute ρ from Temp
          </label>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Input label="Temp Lab (K)" field="temp_lab_k" />
          <Input label="Temp Alt (K)" field="temp_alt_k" />
          {!autoRho && (
            <>
              <Input label="Rho Lab (kg/m³)" field="rho_lab_kg_m3" />
              <Input label="Rho Alt (kg/m³)" field="rho_alt_kg_m3" />
            </>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <div className="border-b-2 border-slate-200 pb-2">
          <h4 className="font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest">Airfoil Properties (Comma-separated per segment)</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input label="Zero Lift Alpha (deg)" field="alpha_zero_lift_deg" type="text" />
          <Input label="Lift Coefficient (CL)" field="cl_per_segment" type="text" />
          <Input label="Drag Coefficient (CD)" field="cd_per_segment" type="text" />
        </div>
      </div>

      <div className="pt-6">
        <button onClick={calculate} disabled={loading} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-mono text-xs uppercase tracking-widest font-semibold py-4 px-6 transition-colors disabled:opacity-50 flex justify-between items-center group">
          <span>Compute BEMT Performance</span>
          <span className="font-mono text-slate-400 group-hover:text-white transition-colors">→</span>
        </button>
        <div className="mt-4 font-mono text-xs text-slate-400 uppercase tracking-widest">Ref: Drone_Propeller_Blade_Design_sheet.xlsx</div>
      </div>

      {/* Results rendering specific to BEMT */}
      {result && result.blade_performance && (
        <div className="mt-8 space-y-8 animate-fade-in bg-slate-50 p-8 border-l-[5px] border-slate-900 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)]">
          <h4 className="text-xs font-mono uppercase tracking-widest font-semibold text-slate-900 border-b-2 border-slate-200 pb-2">BEMT Results</h4>
          
          <div className="grid md:grid-cols-2 gap-6">
            <ResultTable title="Lab Performance" data={result.blade_performance.lab_conditions} />
            <ResultTable title="Altitude Performance" data={result.blade_performance.altitude_200m} />
          </div>

          {result.geometry_table && <DataTable title="Geometry" data={result.geometry_table} />}
          {result.airfoil_table && <DataTable title="Airfoil Properties (Lab)" data={result.airfoil_table} />}
          {result.airfoil_table_alt && <DataTable title="Airfoil Properties (Altitude)" data={result.airfoil_table_alt} />}
          {result.blade_elemental_lab && <DataTable title="Blade Elements (Lab)" data={result.blade_elemental_lab} />}
          {result.blade_elemental_alt && <DataTable title="Blade Elements (Altitude)" data={result.blade_elemental_alt} />}

          {result.meta && (
            <details className="mt-8 text-xs font-mono text-slate-500 bg-white shadow-sm border border-slate-200">
              <summary className="font-semibold uppercase tracking-widest cursor-pointer text-slate-900 p-4 border-b border-slate-100 hover:bg-slate-50 transition-colors">Run Metadata</summary>
              <div className="p-4 overflow-x-auto">
                <pre className="text-xs">{JSON.stringify(result.meta, null, 2)}</pre>
              </div>
            </details>
          )}
        </div>
      )}
    </div>
  );
}

function DataTable({ title, data }) {
  if (!data || data.length === 0) return null;
  return (
    <div className="overflow-x-auto mt-8 bg-white p-6 shadow-sm border border-slate-100">
      <h5 className="font-mono text-xs font-semibold text-slate-900 uppercase tracking-widest border-b-[3px] border-slate-900 pb-2 mb-6">{title}</h5>
      <table className="min-w-full text-xs font-mono uppercase tracking-widest">
        <thead className="border-b-2 border-slate-200 text-slate-400">
          <tr>
            {Object.keys(data[0] || {}).map(k => <th key={k} className="px-3 py-2 text-left">{k}</th>)}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
              {Object.values(row).map((val, j) => <td key={j} className="px-3 py-3 whitespace-nowrap text-slate-600">{typeof val === 'number' ? val.toFixed(4) : val}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ResultTable({ title, data }) {
  return (
    <div className="mb-6 bg-white p-6 shadow-sm border border-slate-100">
      <div className="font-mono text-xs font-semibold text-slate-900 uppercase tracking-widest border-b-[3px] border-slate-900 pb-2 mb-6">{title}</div>
      <table className="min-w-full text-xs font-mono uppercase tracking-widest">
        <tbody>
          {Object.entries(data).map(([k, v]) => (
            <tr key={k} className="border-b border-slate-100 last:border-b-2 last:border-slate-200 hover:bg-slate-50 transition-colors">
              <td className="px-4 py-3 text-slate-500">{k.replace(/_/g, ' ')}</td>
              <td className="px-4 py-3 font-semibold text-slate-900 text-right">{typeof v === 'number' ? v.toFixed(4) : v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
