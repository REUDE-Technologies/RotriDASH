# Data Analysis & Chart Builder Migration Plan

This document outlines the steps to fully complete Section 6 and Section 7 of the feature gap analysis, bringing the React frontend up to par with the Streamlit data analysis workflow.

## Current State
- The backend (`api_analysis.py`) is fully implemented and correctly supplies `/summary`, `/sorted-table`, `/raw-data`, and `/chart-data`.
- The frontend has basic scaffolding for `SummaryTab`, `DataTab`, and `PlotTab`.
- However, `SummaryTab` is missing the Stacked Thrust Area chart.
- `PlotTab` only supports a single chart at a time, missing the ability to build up to 5 graphs, save them, or use presets.

## Task 1: PlotTab Refactoring (Multi-Graph Builder)
- **Objective:** Allow users to build, configure, and stack up to 5 separate charts on the Plot Tab.
- **Details:**
  - Modify `PlotTab.jsx` state to hold an array of `graphs`: `[{ id, dataSource, xCol, yCols, smoothing, smoothingWindow }]`.
  - Move the chart fetching logic and controls into a new sub-component, e.g., `GraphWidget.jsx`, which takes a `graph` config, fetches its own data, and renders the `DualAxisChart` along with its own configuration toolbar.
  - Add a sticky toolbar to `PlotTab.jsx` with buttons:
    - **Add Custom Graph**: Adds a new default graph to the list (max 5).
    - **Preset: Load Characteristic**: Adds a graph with X=throttle, Y1=thrust, Y2=torque.
    - **Preset: Ramp Response**: Adds a graph with X=time, Y1=thrust, Y2=vibration.
  - Allow deleting individual graphs.

## Task 2: SummaryTab & UI Enhancements
- **Objective:** Add the missing Area Chart to the Summary tab and ensure the layout looks polished.
- **Details:**
  - Update `SummaryTab.jsx` to fetch and render a second chart: an `AreaChart` showing Thrust vs Throttle (or Time vs Thrust).
  - Ensure all Recharts components gracefully handle missing data.

## Execution
We will start by dispatching a subagent to tackle Task 1 (PlotTab Refactoring) as it is the most complex.
