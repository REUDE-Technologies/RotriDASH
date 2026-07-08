import { useState } from 'react';
import { useAnalysis } from '../../context/AnalysisContext';
import GraphWidget from './GraphWidget';

export default function PlotTab() {
  const { detectedColumns } = useAnalysis();
  const [graphs, setGraphs] = useState([]);

  const addGraph = (config) => {
    if (graphs.length >= 5) return;
    setGraphs([...graphs, { id: Date.now() + Math.random(), ...config }]);
  };

  const addCustomChart = () => addGraph({});

  const addLoadCharacteristic = () => {
    const xCol = detectedColumns?.throttle || 'throttle';
    const thrust = detectedColumns?.thrust || 'thrust';
    const torque = detectedColumns?.torque || 'torque';
    addGraph({ xCol, yCols: [thrust, torque] });
  };

  const addRampResponse = () => {
    const xCol = detectedColumns?.time || 'time';
    const thrust = detectedColumns?.thrust || 'thrust';
    const vibration = detectedColumns?.vibration || 'vibration';
    addGraph({ xCol, yCols: [thrust, vibration] });
  };

  const updateGraph = (id, newConfig) => {
    setGraphs(graphs.map(g => g.id === id ? { ...g, ...newConfig } : g));
  };

  const deleteGraph = (id) => {
    setGraphs(graphs.filter(g => g.id !== id));
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="sticky top-0 z-30 bg-slate-50/90 backdrop-blur border-b border-slate-200 p-4 -mx-6 -mt-6 mb-6 flex flex-wrap gap-3 items-center">
        <span className="text-sm font-medium text-slate-700">Add Chart:</span>
        <button 
          onClick={addCustomChart} 
          disabled={graphs.length >= 5}
          className="px-3 py-1.5 text-sm bg-white border border-slate-300 hover:bg-slate-50 rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium">
          Custom Chart
        </button>
        <button 
          onClick={addLoadCharacteristic} 
          disabled={graphs.length >= 5}
          className="px-3 py-1.5 text-sm bg-white border border-slate-300 hover:bg-slate-50 rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium">
          Preset: Load Characteristic
        </button>
        <button 
          onClick={addRampResponse} 
          disabled={graphs.length >= 5}
          className="px-3 py-1.5 text-sm bg-white border border-slate-300 hover:bg-slate-50 rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium">
          Preset: Ramp Response
        </button>
        <div className="ml-auto text-xs font-semibold text-slate-500">
          {graphs.length} / 5 CHARTS
        </div>
      </div>

      <div className="space-y-6">
        {graphs.length === 0 ? (
          <div className="text-center py-12 text-slate-500 bg-white border border-slate-200 rounded-xl">
            No charts added. Use the buttons above to add a chart.
          </div>
        ) : (
          graphs.map(graph => (
            <GraphWidget 
              key={graph.id} 
              graph={graph} 
              onUpdate={(newConfig) => updateGraph(graph.id, newConfig)} 
              onDelete={deleteGraph} 
            />
          ))
        )}
      </div>
    </div>
  );
}
