# Task Report: Multi-file comparison overlays

**Status**: DONE

**Summary of files changed**:
1. `C:\Users\eshwa\Repos\R7\frontend\src\context\AnalysisContext.jsx`
   - Added `overlayFiles` and `setOverlayFiles` state.
   - Updated `uploadFile` and `importFromUrl` with `isOverlay` parameter to handle storing overlay files instead of replacing the main file.
   - Added `removeOverlay` function.
   - Provided these new states and functions through the context provider.
   
2. `C:\Users\eshwa\Repos\R7\frontend\src\components\FileUpload.jsx`
   - Enhanced UI to list both the Main file and Overlay files.
   - Added a separate upload area (dropzone and file input) for adding overlay files.
   - Provided controls to delete individual overlay files.
   
3. `C:\Users\eshwa\Repos\R7\frontend\src\components\analysis\GraphWidget.jsx`
   - Updated `fetchChart` to iterate over both the main `fileId` and all `overlayFiles`.
   - Used `Promise.all` to fetch chart data for each file in parallel.
   - Merged the datasets along the `xCol` dimension so that each file's columns receive a unique suffix (e.g., `thrust` vs `thrust (filename)`).
   - Replaced simple `yCols` passing with dynamically constructed `series` objects (containing `dataKey`, `name`, `color`, `shape`, `yAxisId`).

4. `C:\Users\eshwa\Repos\R7\frontend\src\components\analysis\DualAxisChart.jsx`
   - Updated to accept a `series` array instead of fixed `yCols`.
   - Dynamically mapped over `series` to render `<Scatter>` components.
   - Adjusted `YAxis` labels to use the base names of the main file.
