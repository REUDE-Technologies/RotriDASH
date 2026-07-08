import { useCallback, useState } from 'react';
import { useAnalysis } from '../context/AnalysisContext';
import { Upload, FileText, X, CheckCircle, Link, PlusCircle } from 'lucide-react';

export default function FileUpload() {
  const { uploadFile, isUploading, uploadError, filename, rowCount, clearFile, availableTopics, selectedTopic, selectTopic, importFromUrl, testType, overlayFiles, removeOverlay } = useAnalysis();
  const [url, setUrl] = useState('');

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file, false);
  }, [uploadFile]);

  const handleChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file, false);
  }, [uploadFile]);

  const handleOverlayDrop = useCallback((e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file, true);
  }, [uploadFile]);

  const handleOverlayChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file, true);
  }, [uploadFile]);

  if (filename) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col gap-2 p-4 bg-green-50 border border-green-200 rounded-xl">
          <div className="flex items-center gap-4">
            <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-green-800 truncate">{filename} (Main)</p>
              <div className="flex items-center gap-3">
                <p className="text-sm text-green-600">{rowCount > 0 ? `${rowCount.toLocaleString()} rows loaded` : 'File uploaded'}</p>
                {testType && testType !== 'Unknown' && (
                  <span className="px-2 py-0.5 text-xs font-medium bg-green-200 text-green-800 rounded-full border border-green-300">
                    Detected: {testType}
                  </span>
                )}
              </div>
            </div>
            <button onClick={clearFile} className="p-1 text-green-600 hover:text-green-800 hover:bg-green-100 rounded-lg transition-colors" title="Remove main file (and clear all)">
              <X className="w-5 h-5" />
            </button>
          </div>
          {availableTopics && availableTopics.length > 0 && (
            <div className="flex items-center gap-2 mt-2 pt-2 border-t border-green-200">
              <label className="text-sm font-medium text-green-800 whitespace-nowrap">Select Topic:</label>
              <select
                className="flex-1 bg-white border border-green-300 rounded-md shadow-sm text-sm p-1.5 focus:border-green-500 focus:ring-green-500"
                value={selectedTopic || ''}
                onChange={(e) => selectTopic(e.target.value)}
              >
                <option value="" disabled>-- Select a Topic --</option>
                {availableTopics.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          )}
        </div>

        {overlayFiles && overlayFiles.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-700">Overlay Files:</p>
            {overlayFiles.map(f => (
              <div key={f.fileId} className="flex items-center gap-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-blue-800 truncate">{f.filename}</p>
                  <p className="text-xs text-blue-600">{f.rowCount > 0 ? `${f.rowCount.toLocaleString()} rows` : ''}</p>
                </div>
                <button onClick={() => removeOverlay(f.fileId)} className="p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded transition-colors" title="Remove overlay">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <label
          onDrop={handleOverlayDrop}
          onDragOver={(e) => e.preventDefault()}
          className={`flex items-center justify-center gap-2 w-full p-3 border-2 border-dashed rounded-lg cursor-pointer transition-all ${
            isUploading ? 'border-blue-400 bg-blue-50 cursor-wait' : 'border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50'
          }`}
        >
          <input type="file" accept=".csv,.xlsx,.xls,.ulg" onChange={handleOverlayChange} className="hidden" disabled={isUploading} />
          {isUploading ? (
            <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          ) : (
            <PlusCircle className="w-5 h-5 text-slate-500" />
          )}
          <span className="text-sm font-medium text-slate-600">{isUploading ? 'Uploading...' : 'Add overlay file...'}</span>
        </label>

        {uploadError && (
          <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            <FileText className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{uploadError}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <label
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className={`flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
          isUploading ? 'border-blue-400 bg-blue-50 cursor-wait' : 'border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50'
        }`}
      >
        <input type="file" accept=".csv,.xlsx,.xls,.ulg" onChange={handleChange} className="hidden" disabled={isUploading} />
        {isUploading ? (
          <div className="flex flex-col items-center gap-2 text-blue-600">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-medium">Uploading & parsing…</span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-slate-500">
            <Upload className="w-8 h-8" />
            <span className="text-sm font-medium">Drop CSV / XLSX / ULG here or click to browse</span>
            <span className="text-xs text-slate-400">Max recommended: 50 MB</span>
          </div>
        )}
      </label>

      {!isUploading && (
        <div className="flex flex-col gap-2 mt-2">
          <span className="text-sm font-medium text-slate-500 text-center">Or import from URL</span>
          <div className="flex gap-2">
            <input 
              type="url" 
              placeholder="https://github.com/.../data.csv"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-blue-500 outline-none"
              disabled={isUploading}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && url) {
                  importFromUrl(url, false);
                }
              }}
            />
            <button 
              onClick={() => { if (url) importFromUrl(url, false); }}
              disabled={!url || isUploading}
              className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50 flex items-center gap-2 transition-colors"
            >
              <Link className="w-4 h-4" />
              Import
            </button>
          </div>
        </div>
      )}

      {uploadError && (
        <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          <FileText className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{uploadError}</span>
        </div>
      )}
    </div>
  );
}
