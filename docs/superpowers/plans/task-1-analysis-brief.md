# Task 1: PlotTab Refactoring (Multi-Graph Builder)

**Objective:** Allow users to build, configure, and stack up to 5 separate charts on the Plot Tab simultaneously.

**Files to Modify/Create:**
- `frontend/src/components/analysis/PlotTab.jsx`
- `frontend/src/components/analysis/GraphWidget.jsx` (New)

**Requirements:**
1. **Create `GraphWidget.jsx`:**
   - This component should take a `graph` configuration object and an `onUpdate`, `onDelete` callback.
   - Move the specific state for a single chart (`xCol`, `yCols`, `dataSource`, `smoothing`, `smoothingWindow`, `data`, `loading`, `error`) into this component.
   - It should render its own controls (dropdowns for X-Axis, Y-Axis, Source, Smoothing) in a compact horizontal toolbar ABOVE the `DualAxisChart`. 
   - Ensure the toolbar includes a "Remove Chart" button (e.g. Trash icon) that calls `onDelete`.
   - The fetching logic (`/analysis/chart-data`) should happen inside `GraphWidget` using a `useEffect`.

2. **Update `PlotTab.jsx`:**
   - Remove the singular chart state. Instead, maintain an array `graphs: []`.
   - Add a sticky or fixed header/toolbar at the top of the tab with the following buttons:
     - **Add Custom Chart**: Pushes a new default graph object to the array.
     - **Preset: Load Characteristic**: Pushes a new graph with `xCol` = 'throttle', `yCols` = ['thrust', 'torque']. (Use `detectedColumns` if available to find exact column names, else fallback).
     - **Preset: Ramp Response**: Pushes a new graph with `xCol` = 'time', `yCols` = ['thrust', 'vibration'].
   - Do not allow more than 5 graphs at a time (disable the buttons if `graphs.length >= 5`).
   - Map over `graphs` and render a `GraphWidget` for each one.
   - Ensure you import `GraphWidget` properly into `PlotTab.jsx`.
