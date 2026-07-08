# Task 1: ULog File Support & Analysis Pipeline Refactoring

**Objective:** Add `.ulg` (ULog) file support to the Data Analysis module, including a topic selector in the UI.

**Files to modify:**
- `python/api_analysis.py`
- `frontend/src/context/AnalysisContext.jsx`
- `frontend/src/components/FileUpload.jsx`
- `frontend/src/pages/AnalysisDashboard.jsx` (if needed for the topic dropdown)

**Requirements:**
1. **Backend (`api_analysis.py`):**
   - Update `_load_uploaded_file` (or `upload_file`) to handle `.ulg` extensions.
   - Use `data_loader.load_ulog()` when a `.ulg` file is uploaded.
   - If a `.ulg` is uploaded, store the dictionary of `topic -> DataFrame` in the session, and return the list of `availableTopics` to the frontend.
   - Do NOT set a primary `df` yet for `.ulg` files until a topic is selected.
   - Create a new endpoint `POST /analysis/select-topic` that takes `fileId` and `topic` (form data), extracts that specific dataframe from the session, runs `_detect_columns`, `ensure_seconds_column`, etc., and sets it as the active `df` for the session, returning the `columns`, `numericColumns`, and `detectedColumns` just like `/upload` does for CSVs.
   - Also, fix CSV/Excel uploading in `/upload` to use `data_loader.load_csv` and `data_loader._load_excel_with_header_detection` instead of raw `pd.read_csv`, to properly handle RotriX headers!

2. **Frontend:**
   - Update `AnalysisContext.jsx` with new state: `availableTopics` and `selectedTopic`.
   - Update the `uploadFile` method to handle the new backend response (if `.ulg`, it might return `availableTopics` but no `columns` yet).
   - Add a `selectTopic(topic)` function in the context that calls `/analysis/select-topic`.
   - In `FileUpload.jsx` (or `AnalysisDashboard.jsx`), if `availableTopics.length > 0`, display a `<select>` dropdown allowing the user to pick a topic.
   - Only show the analysis tabs (Summary, Data, Plot) after a topic is selected (or immediately if it was a CSV/Excel).
