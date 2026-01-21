import React from 'react';

type Rack = {
  id: string | number;
  name: string;
  units: number;
};

export const RackView: React.FC<{ racks: Rack[] }> = ({ racks }) => {
  if (!racks || racks.length === 0) {
    return <div>No racks loaded. Run a SQL query to load racks.</div>;
  }

  const width = 200;
  const unitHeight = 10;

  return (
    <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', overflowX: 'auto' }}>
      {racks.map((r) => (
        <svg
          key={r.id}
          width={width}
          height={Math.max(200, r.units * unitHeight + 40)}
          style={{ background: '#f6f7f9', border: '1px solid #e1e4e8' }}
        >
          <rect x={8} y={8} width={width - 16} height={(r.units * unitHeight) + 20} fill="#fff" stroke="#c6cbd1" />
          <text x={width / 2} y={20} textAnchor="middle" style={{ fontSize: 12, fontWeight: 600 }}>
            {r.name}
          </text>

          {/* units: draw horizontal lines */}
          {Array.from({ length: r.units }).map((_, i) => {
            const y = 30 + i * unitHeight;
            return (
              <g key={i}>
                <rect x={12} y={y} width={width - 24} height={unitHeight - 1} fill={i % 2 === 0 ? '#fafafa' : '#fff'} stroke="#eee" />
                {i === 0 && (
                  <text x={14} y={y + unitHeight - 2} style={{ fontSize: 10, fill: '#666' }}>
                    U{r.units - i}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      ))}
    </div>
  );
};

export default RackView;
