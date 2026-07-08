import { useState, useEffect, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle, AlertCircle, Loader2, Plus, Trash2, Save, Play, Square } from 'lucide-react';

export default function ReportsView() {
  const [fileItems, setFileItems] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const isProcessingRef = useRef(false);

  const [templates, setTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [graphs, setGraphs] = useState([]);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);
  const [availableColumns, setAvailableColumns] = useState([]);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const res = await fetch('/templates');
      if (res.ok) {
        const data = await res.json();
        setTemplates(data);
      }
    } catch (err) {
      console.error('Failed to fetch templates:', err);
    }
  };

  const handleTemplateChange = (e) => {
    const tId = e.target.value;
    setSelectedTemplateId(tId);
    if (tId) {
      const template = templates.find(t => t.id === tId);
      if (template && template.config && template.config.graphs) {
        setGraphs(template.config.graphs);
      } else {
        setGraphs([]);
      }
    } else {
      setGraphs([]);
    }
  };

  const handleAddGraph = () => {
    if (graphs.length < 5) {
      setGraphs([...graphs, { xAxis: '', yAxis: '' }]);
    }
  };

  const handleRemoveGraph = (index) => {
    const newGraphs = [...graphs];
    newGraphs.splice(index, 1);
    setGraphs(newGraphs);
  };

  const handleGraphChange = (index, field, value) => {
    const newGraphs = [...graphs];
    newGraphs[index][field] = value;
    setGraphs(newGraphs);
  };

  const handleSaveTemplate = async () => {
    if (!newTemplateName.trim()) return;
    setIsSavingTemplate(true);
    try {
      const res = await fetch('/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newTemplateName,
          config: { graphs }
        })
      });
      if (res.ok) {
        const newTemplate = await res.json();
        setTemplates([...templates, newTemplate]);
        setSelectedTemplateId(newTemplate.id);
        setNewTemplateName('');
      } else {
        console.error('Failed to save template');
      }
    } catch (err) {
      console.error('Error saving template:', err);
    } finally {
      setIsSavingTemplate(false);
    }
  };

  const handleFileChange = (e) => {
    const filesArray = Array.from(e.target.files);
    const newFiles = filesArray.map((file, i) => ({
      id: Date.now() + i,
      file,
      status: 'pending',
      error: null,
      reportUrl: null
    }));
    setFileItems(newFiles);
    
    // Auto-detect columns from the first CSV file
    if (filesArray.length > 0) {
      const file = filesArray[0];
      if (file.name.endsWith('.csv')) {
        const reader = new FileReader();
        reader.onload = (evt) => {
          const text = evt.target.result;
          const firstLine = text.split('\n')[0];
          if (firstLine) {
            const cols = firstLine.split(',').map(c => c.trim().replace(/^["']|["']$/g, ''));
            setAvailableColumns(cols);
          }
        };
        // Just read the first 4KB to get the header safely
        const slice = file.slice(0, 4096);
        reader.readAsText(slice);
      }
    }
  };

  const handleToggleProcess = async () => {
    if (isProcessing) {
      isProcessingRef.current = false;
      setIsProcessing(false);
    } else {
      if (fileItems.length === 0) return;
      const hasPending = fileItems.some(f => f.status === 'pending' || f.status === 'failed');
      if (!hasPending) return;
      
      isProcessingRef.current = true;
      setIsProcessing(true);
      await processQueue();
    }
  };

  const processQueue = async () => {
    let i = 0;
    while (isProcessingRef.current) {
      let currentItem = null;
      let totalLength = 0;
      setFileItems(prev => {
        currentItem = prev[i];
        totalLength = prev.length;
        return prev;
      });

      if (i >= totalLength) {
        break; // Reached the end of the queue
      }

      if (!currentItem || currentItem.status === 'completed' || currentItem.status === 'processing') {
        i++;
        continue;
      }
      
      setFileItems(prev => prev.map((f, idx) => idx === i ? { ...f, status: 'processing', error: null } : f));

      try {
        const formData = new FormData();
        formData.append('files', currentItem.file);
        if (selectedTemplateId) {
          formData.append('template_id', selectedTemplateId);
        } else if (graphs && graphs.length > 0) {
          formData.append('graphs', JSON.stringify(graphs));
        }

        const uploadRes = await fetch('/reports/generate', {
          method: 'POST',
          body: formData,
        });

        if (!uploadRes.ok) {
          const errData = await uploadRes.json().catch(() => ({}));
          throw new Error(errData.detail || 'Failed to start report generation');
        }
        const { taskId } = await uploadRes.json();

        const deadline = Date.now() + 60_000;
        let finalStatus = null;
        while (isProcessingRef.current && Date.now() <= deadline) {
           const statusRes = await fetch(`/reports/status/${taskId}`);
           if (!statusRes.ok) throw new Error('Failed to fetch status');
           const { status } = await statusRes.json();
           if (status === 'completed' || status === 'failed') {
             finalStatus = status;
             break;
           }
           await new Promise(r => setTimeout(r, 2000));
        }

        if (!isProcessingRef.current) {
          setFileItems(prev => prev.map((f, idx) => idx === i ? { ...f, status: 'pending' } : f));
          break;
        }

        if (finalStatus === 'failed') {
          throw new Error('Report generation failed on the server.');
        } else if (finalStatus !== 'completed') {
          throw new Error('Report generation timed out after 60 seconds.');
        }

        const dlRes = await fetch(`/reports/download/${taskId}`);
        if (!dlRes.ok) throw new Error('Failed to download the generated report.');
        const blob = await dlRes.blob();
        const url = window.URL.createObjectURL(blob);

        setFileItems(prev => prev.map((f, idx) => idx === i ? { ...f, status: 'completed', reportUrl: url } : f));
      } catch (err) {
        setFileItems(prev => prev.map((f, idx) => idx === i ? { ...f, status: 'failed', error: err.message } : f));
      }
      
      i++;
    }
    
    isProcessingRef.current = false;
    setIsProcessing(false);
  };


  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <img src="/logo.png" alt="RotriDASH Icon" className="h-10 w-auto object-contain mb-6" />
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Report Generator</h1>
        <p className="text-slate-500 mt-2 text-sm">Upload your drone telemetry logs to generate a comprehensive PDF analysis.</p>
      </div>

      <div className="bg-white p-8 sm:p-12 border-l-[5px] border-blue-500/50 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)] flex flex-col justify-center">
        
        {/* Template Selector */}
        <div className="mb-10 space-y-6">
          <h3 className="font-mono text-xs font-semibold text-slate-900 uppercase tracking-widest border-b-2 border-slate-200 pb-2">Report Template</h3>
          <div className="flex flex-col md:flex-row md:items-end space-y-6 md:space-y-0 md:space-x-8">
            <div className="flex-1 space-y-2">
              <label className="block font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest">Select Existing Template</label>
              <select 
                value={selectedTemplateId} 
                onChange={handleTemplateChange}
                className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 appearance-none"
              >
                <option value="">-- No Template (Default Config) --</option>
                {templates.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            
            <div className="flex-1 space-y-2">
              <label className="block font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest">Save Current Config as Template</label>
              <div className="flex space-x-4 items-end">
                <input 
                  type="text" 
                  value={newTemplateName}
                  onChange={(e) => setNewTemplateName(e.target.value)}
                  placeholder="Template Name"
                  className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900"
                />
                <button
                  onClick={handleSaveTemplate}
                  disabled={isSavingTemplate || !newTemplateName.trim()}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-medium py-2 px-4 transition-colors disabled:opacity-50 flex items-center space-x-2 group shrink-0"
                >
                  <Save className="w-4 h-4" />
                  <span>Save</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Upload Area */}
        <div className="border-2 border-dashed border-slate-200 p-10 flex flex-col items-center justify-center bg-transparent hover:bg-slate-50 transition-colors cursor-pointer relative mb-10">
          <input 
            type="file" 
            multiple 
            onChange={handleFileChange}
            disabled={isProcessing}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            accept=".csv,.ulog"
          />
          <UploadCloud className="w-12 h-12 text-slate-300 mb-4" />
          <h3 className="font-mono text-sm font-semibold text-slate-900 uppercase tracking-widest">Click or drag files</h3>
          <p className="text-sm text-slate-500 mt-2 font-mono">.csv / .ulog</p>
        </div>

        {/* Queue Display */}
        {fileItems.length > 0 && (
          <div className="mt-6">
            <h4 className="text-sm font-semibold text-slate-700 mb-3">Queue ({fileItems.filter(f => f.status === 'completed').length}/{fileItems.length} Completed)</h4>
            <ul className="space-y-3">
              {fileItems.map((item) => (
                <li key={item.id} className="flex items-center justify-between p-4 bg-white border border-slate-200 shadow-sm rounded-lg">
                  <div className="flex items-center space-x-3 overflow-hidden">
                    <FileText className="w-5 h-5 text-slate-400 shrink-0" />
                    <div className="truncate">
                      <p className="text-sm font-medium text-slate-800 truncate">{item.file.name}</p>
                      {item.status === 'failed' && <p className="text-xs text-red-500 mt-0.5">{item.error}</p>}
                      {item.status === 'pending' && <p className="text-xs text-slate-500 mt-0.5">Pending</p>}
                      {item.status === 'processing' && <p className="text-xs text-blue-600 mt-0.5 font-medium">Processing...</p>}
                      {item.status === 'completed' && <p className="text-xs text-green-600 mt-0.5 font-medium">Completed</p>}
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 shrink-0">
                    {item.status === 'processing' && <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />}
                    {item.status === 'completed' && (
                      <a 
                        href={item.reportUrl} 
                        download={`Report_${item.file.name}.pdf`}
                        className="px-4 py-1.5 bg-green-50 text-green-700 text-sm font-medium border border-green-200 rounded-md hover:bg-green-100 transition-colors"
                      >
                        Download PDF
                      </a>
                    )}
                    {item.status === 'failed' && <AlertCircle className="w-5 h-5 text-red-500" />}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Graph Configuration */}
        <div className="mb-10 space-y-6">
          <div className="flex items-center justify-between border-b-2 border-slate-200 pb-2">
            <h3 className="font-mono text-xs font-semibold text-slate-900 uppercase tracking-widest">Graph Configuration</h3>
            <button 
              onClick={handleAddGraph}
              disabled={graphs.length >= 5}
              className="flex items-center space-x-1 text-sm font-medium text-blue-600 hover:text-blue-800 disabled:opacity-50 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Graph ({graphs.length}/5)</span>
            </button>
          </div>
          
          {graphs.length === 0 ? (
            <div className="py-4 text-sm text-slate-500 font-mono">
              -- Default report will be generated --
            </div>
          ) : (
            <div className="space-y-4">
              {graphs.map((graph, idx) => (
                <div key={idx} className="flex flex-col md:flex-row items-end space-y-4 md:space-y-0 md:space-x-6">
                  <div className="font-mono text-xs font-semibold text-slate-500 w-8 pb-2">#{idx + 1}</div>
                  <div className="flex-1 w-full space-y-2">
                    <label className="block font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest">X-Axis</label>
                    {availableColumns.length > 0 ? (
                      <select
                        value={graph.xAxis}
                        onChange={(e) => handleGraphChange(idx, 'xAxis', e.target.value)}
                        className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 appearance-none"
                      >
                        <option value="">-- Select Column --</option>
                        {availableColumns.map(col => (
                          <option key={col} value={col}>{col}</option>
                        ))}
                      </select>
                    ) : (
                      <input 
                        type="text" 
                        placeholder="e.g. timestamp" 
                        value={graph.xAxis}
                        onChange={(e) => handleGraphChange(idx, 'xAxis', e.target.value)}
                        className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900"
                      />
                    )}
                  </div>
                  <div className="flex-1 w-full space-y-2">
                    <label className="block font-mono text-xs font-semibold text-slate-500 uppercase tracking-widest">Y-Axis</label>
                    {availableColumns.length > 0 ? (
                      <select
                        value={graph.yAxis}
                        onChange={(e) => handleGraphChange(idx, 'yAxis', e.target.value)}
                        className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900 appearance-none"
                      >
                        <option value="">-- Select Column --</option>
                        {availableColumns.map(col => (
                          <option key={col} value={col}>{col}</option>
                        ))}
                      </select>
                    ) : (
                      <input 
                        type="text" 
                        placeholder="e.g. altitude" 
                        value={graph.yAxis}
                        onChange={(e) => handleGraphChange(idx, 'yAxis', e.target.value)}
                        className="w-full px-0 py-2 bg-transparent border-0 border-b-2 border-slate-200 focus:ring-0 focus:border-blue-500 outline-none transition-colors text-slate-900"
                      />
                    )}
                  </div>
                  <button 
                    onClick={() => handleRemoveGraph(idx)}
                    className="p-2 text-slate-400 hover:text-red-600 transition-colors mb-1"
                    title="Remove Graph"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="mt-10 pt-6">
          <button 
            onClick={handleToggleProcess}
            disabled={fileItems.length === 0}
            className={`w-full font-medium py-4 px-4 flex justify-between items-center group transition-colors disabled:opacity-50 ${
              fileItems.length === 0
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                : isProcessing
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
            }`}
          >
            {isProcessing ? (
              <>
                <span>Stop Processing</span>
                <Square className="w-4 h-4 text-slate-300 group-hover:text-white" />
              </>
            ) : (
              <>
                <span>{fileItems.some(f => f.status === 'pending' || f.status === 'failed') ? 'Start Processing Queue' : 'All Completed'}</span>
                <span className="font-mono text-slate-400 group-hover:text-white transition-colors">→</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}

