import { useState } from 'react';
import { AnalysisProvider, useAnalysis } from '../context/AnalysisContext';
import FileUpload from '../components/FileUpload';
import SummaryTab from '../components/analysis/SummaryTab';
import DataTab from '../components/analysis/DataTab';
import PlotTab from '../components/analysis/PlotTab';
import { BarChart2, Table, LineChart, Info } from 'lucide-react';

function DashboardContent() {
  const { fileId, availableTopics, selectedTopic } = useAnalysis();
  const [activeTab, setActiveTab] = useState('summary');

  const tabs = [
    { id: 'summary', label: 'Summary', icon: <BarChart2 className="w-4 h-4" /> },
    { id: 'data', label: 'Data Viewer', icon: <Table className="w-4 h-4" /> },
    { id: 'plot', label: 'Plot / Chart', icon: <LineChart className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <img src="/logo.png" alt="RotriDASH Icon" className="h-10 w-auto object-contain mb-6" />
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Performance Analysis</h1>
          <p className="text-sm text-slate-500 mt-2 font-mono">Upload motor test data to generate summaries, view raw data, and plot charts.</p>
        </div>
      </div>

      <div className="bg-white border-l-[5px] border-blue-500/50 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)] overflow-hidden">
        <div className="p-8 sm:p-12 border-b-2 border-slate-100">
          <FileUpload />
        </div>

        {fileId && (!availableTopics || availableTopics.length === 0 || selectedTopic) ? (
          <div>
            <div className="flex border-b-2 border-slate-200 bg-white px-8 sm:px-12 pt-6">
              {tabs.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 font-mono text-xs uppercase tracking-widest font-semibold border-b-[3px] -mb-[2px] transition-all ${
                    activeTab === tab.id ? 'border-slate-900 text-slate-900 bg-transparent' : 'border-transparent text-slate-400 hover:text-slate-900 hover:bg-slate-50'
                  }`}>
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>
            <div className="p-8 sm:p-12 bg-white min-h-[500px]">
              {activeTab === 'summary' && <SummaryTab />}
              {activeTab === 'data' && <DataTab />}
              {activeTab === 'plot' && <PlotTab />}
            </div>
          </div>
        ) : fileId ? (
          <div className="py-24 px-8 sm:px-12 text-center bg-slate-50">
            <h3 className="text-lg font-semibold text-slate-900">Topic Selection Required</h3>
            <p className="text-slate-500 max-w-md mx-auto mt-2 font-mono text-sm">Please select a ULog topic above to load the data.</p>
          </div>
        ) : (
          <div className="py-24 px-8 sm:px-12 text-center bg-slate-50">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white shadow-sm border border-slate-200 mb-6 text-slate-400">
              <Info className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">Waiting for Data</h3>
            <p className="text-slate-500 max-w-md mx-auto mt-2 font-mono text-sm">Upload a CSV, Excel or ULog file above to begin analyzing motor performance metrics.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AnalysisDashboard() {
  return (
    <AnalysisProvider>
      <DashboardContent />
    </AnalysisProvider>
  );
}
