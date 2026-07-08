import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Scatter, ComposedChart } from 'recharts';

export default function DualAxisChart({ data, xCol, series, height = 400 }) {
  if (!data || data.length === 0 || !xCol || !series || series.length === 0) {
    return <div className="flex items-center justify-center h-full min-h-[400px] text-slate-400">No chart data available</div>;
  }

  const hasRight = series.some(s => s.yAxisId === 'right');
  const leftLabel = series.find(s => s.yAxisId === 'left')?.name?.split(' (')[0] || '';
  const rightLabel = series.find(s => s.yAxisId === 'right')?.name?.split(' (')[0] || '';

  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
        <XAxis
          dataKey={xCol}
          type="number"
          domain={['auto', 'auto']}
          tickFormatter={(v) => v.toFixed(1)}
          tick={{ fontSize: 11 }}
        />
        <YAxis
          yAxisId="left"
          type="number"
          domain={['auto', 'auto']}
          tick={{ fontSize: 11 }}
          label={{ value: leftLabel, angle: -90, position: 'insideLeft', style: { textAnchor: 'middle' }, offset: -10 }}
        />
        {hasRight && (
          <YAxis
            yAxisId="right"
            orientation="right"
            type="number"
            domain={['auto', 'auto']}
            tick={{ fontSize: 11 }}
            label={{ value: rightLabel, angle: 90, position: 'insideRight', style: { textAnchor: 'middle' }, offset: -10 }}
          />
        )}
        <Tooltip
          formatter={(val) => typeof val === 'number' ? val.toFixed(3) : val}
          labelFormatter={(lbl) => `${xCol}: ${Number(lbl).toFixed(2)}`}
        />
        <Legend wrapperStyle={{ paddingTop: '10px' }} />

        {series.map(s => (
          <Scatter key={s.dataKey} yAxisId={s.yAxisId} name={s.name} dataKey={s.dataKey} fill={s.color} line={{ stroke: s.color, strokeWidth: 2 }} shape={s.shape} />
        ))}
      </ComposedChart>
    </ResponsiveContainer>
  );
}
