# Task 1: GitHub URL Data Importing

**Objective:** Allow users to import CSV/ULog files directly from a GitHub URL.

**Files to modify:**
- `frontend/src/components/FileUpload.jsx`
- `frontend/src/context/AnalysisContext.jsx`

**Requirements:**
1. **UI Update (`FileUpload.jsx`):**
   - Below the drag-and-drop zone, add a small section titled "Or import from URL".
   - Add a text input for the URL and an "Import" button.
   - When the user clicks Import, call a new context method `importFromUrl(url)`.

2. **Context Update (`AnalysisContext.jsx`):**
   - Create the `importFromUrl(url)` function.
   - It should fetch the provided URL (using `fetch(url)`).
   - If successful, get the response as a `Blob` or `File`.
   - Extract the filename from the URL (e.g., `url.split('/').pop()`).
   - Create a Javascript `File` object from the Blob: `new File([blob], filename, { type: blob.type })`.
   - Pass this `File` object to the existing `uploadFile(file)` function.
   - Handle any CORS or fetch errors gracefully and display them in the `uploadError` state.
