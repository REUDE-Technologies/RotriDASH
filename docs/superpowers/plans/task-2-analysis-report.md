# Task 2 Analysis Report

## Status
DONE

## Files Changed
- `frontend/src/components/analysis/SummaryTab.jsx`

## Summary of Changes
- Added state variables to hold data, loading state, and errors for the new Stacked Thrust Area chart.
- Added `fetchAreaChart` function that posts to `/analysis/chart-data` to request `dataSource: "sorted"` and `columns: "throttle,thrust"`.
- Handled errors gracefully, including the edge case where thrust data is missing, displaying a polite message ("No thrust data available for area chart.") instead of crashing.
- Updated `useEffect` hooks and the Refresh button `onClick` handler to trigger `fetchAreaChart` appropriately alongside `fetchSummary` when `fileId`, `startThrottle`, `endThrottle`, `throttleInterval`, or `rampMode` changes.
- Integrated Recharts `<AreaChart>`, `<Area>`, `<CartesianGrid>`, `<Tooltip>`, `<XAxis>`, `<YAxis>`, and `<ResponsiveContainer>` below the existing Dwell Time bar chart to visualize thrust output across the throttle range.
