import { createContext, useContext, useState, useCallback } from 'react';

const AnalysisContext = createContext(null);

export function AnalysisProvider({ children }) {
  const [fileId, setFileId] = useState(null);
  const [filename, setFilename] = useState(null);
  const [columns, setColumns] = useState([]);
  const [numericColumns, setNumericColumns] = useState([]);
  const [detectedColumns, setDetectedColumns] = useState({});
  const [rowCount, setRowCount] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [testType, setTestType] = useState('Unknown');
  
  const [availableTopics, setAvailableTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);

  const [overlayFiles, setOverlayFiles] = useState([]);

  const uploadFile = useCallback(async (file, isOverlay = false) => {
    setIsUploading(true);
    setUploadError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/analysis/upload', { method: 'POST', body: formData });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `Upload failed: ${res.status}`);
      }
      const data = await res.json();
      
      if (isOverlay) {
        setOverlayFiles(prev => [...prev, {
          fileId: data.fileId,
          filename: data.filename,
          columns: data.columns,
          numericColumns: data.numericColumns,
          detectedColumns: data.detectedColumns,
          rowCount: data.rowCount,
          testType: data.testType || 'Unknown',
          availableTopics: data.availableTopics || [],
          selectedTopic: null
        }]);
      } else {
        setFileId(data.fileId);
        setFilename(data.filename);
        setColumns(data.columns);
        setNumericColumns(data.numericColumns);
        setDetectedColumns(data.detectedColumns);
        setRowCount(data.rowCount);
        setTestType(data.testType || 'Unknown');
        setAvailableTopics(data.availableTopics || []);
        setSelectedTopic(null);
        setOverlayFiles([]);
      }
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setIsUploading(false);
    }
  }, []);

  const selectTopic = useCallback(async (topic) => {
    if (!fileId || !topic) return;
    try {
      const formData = new FormData();
      formData.append('fileId', fileId);
      formData.append('topic', topic);
      const res = await fetch('/analysis/select-topic', { method: 'POST', body: formData });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `Topic selection failed: ${res.status}`);
      }
      const data = await res.json();
      setColumns(data.columns);
      setNumericColumns(data.numericColumns);
      setDetectedColumns(data.detectedColumns);
      setRowCount(data.rowCount);
      setTestType(data.testType || 'Unknown');
      setSelectedTopic(topic);
    } catch (err) {
      console.error(err);
    }
  }, [fileId]);

  const importFromUrl = useCallback(async (url, isOverlay = false) => {
    setIsUploading(true);
    setUploadError(null);
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch from URL: ${response.status} ${response.statusText}`);
      }
      const blob = await response.blob();
      let extractedFilename = url.split('/').pop() || 'imported_file.csv';
      // Cleanup query strings if any
      extractedFilename = extractedFilename.split('?')[0];
      const file = new File([blob], extractedFilename, { type: blob.type || 'text/csv' });
      
      await uploadFile(file, isOverlay);
    } catch (err) {
      setUploadError(err.message || 'Error importing from URL (CORS or network issue)');
      setIsUploading(false);
    }
  }, [uploadFile]);

  const clearFile = useCallback(() => {
    setFileId(null); setFilename(null); setColumns([]);
    setNumericColumns([]); setDetectedColumns({});
    setRowCount(0); setUploadError(null);
    setAvailableTopics([]); setSelectedTopic(null);
    setTestType('Unknown');
    setOverlayFiles([]);
  }, []);

  const removeOverlay = useCallback((id) => {
    setOverlayFiles(prev => prev.filter(f => f.fileId !== id));
  }, []);

  return (
    <AnalysisContext.Provider value={{
      fileId, filename, columns, numericColumns, detectedColumns,
      rowCount, isUploading, uploadError, uploadFile, clearFile,
      availableTopics, selectedTopic, selectTopic, testType, importFromUrl,
      overlayFiles, removeOverlay
    }}>
      {children}
    </AnalysisContext.Provider>
  );
}

export function useAnalysis() {
  const ctx = useContext(AnalysisContext);
  if (!ctx) throw new Error('useAnalysis must be used inside <AnalysisProvider>');
  return ctx;
}
