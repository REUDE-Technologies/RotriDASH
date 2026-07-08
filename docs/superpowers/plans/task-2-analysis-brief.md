# Task 2: SummaryTab Enhancements

**Objective:** Add the Stacked Thrust Area chart to the Summary tab.

**Files to Modify:**
- `frontend/src/components/analysis/SummaryTab.jsx`

**Requirements:**
1. **Fetch Chart Data for Area Chart**: 
   - The Summary tab currently displays a `BarChart` based on `/analysis/summary`.
   - We also want to display a Stacked Thrust Area chart. This chart should show Thrust (Y) over Throttle (X). 
   - Since the backend has a `/analysis/chart-data` endpoint, you can fetch `dataSource: "sorted"` with `columns: "throttle,thrust"`.
   - Add a new `useEffect` and state in `SummaryTab.jsx` to fetch this data when `fileId`, `startThrottle`, `endThrottle`, `throttleInterval`, or `rampMode` changes.

2. **Render the Area Chart**:
   - Below the existing `BarChart`, add a new section titled "Stacked Thrust Area".
   - Use Recharts' `<AreaChart>` component.
   - X-Axis should be `throttle`, Y-Axis should be `thrust`.
   - Use an `<Area>` component with `type="monotone"`, `dataKey="thrust"`, `stroke="#8b5cf6"`, and `fill="#8b5cf6"` (with some opacity).
   - Ensure the chart uses `ResponsiveContainer` and has a `Tooltip` and `CartesianGrid`.

3. **Handle Edge Cases**:
   - If the file doesn't have a thrust column, show a polite message like "No thrust data available for area chart." instead of crashing.
   - Maintain the polished UI look (use similar styling to the existing `BarChart`).
