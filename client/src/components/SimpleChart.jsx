import React from 'react';

export const BarChart = ({ data, title }) => {
  const maxValue = Math.max(...data.map(d => d.value));
  
  return (
    <div className="card">
      <h3>{title}</h3>
      <div style={{display: 'flex', alignItems: 'end', gap: 8, height: 120, marginTop: 16}}>
        {data.map((item, i) => (
          <div key={i} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <div style={{
              width: '100%',
              height: `${(item.value / maxValue) * 100}px`,
              background: `linear-gradient(180deg, var(--accent${(i % 3) + 1}), var(--accent${((i + 1) % 3) + 1}))`,
              borderRadius: '4px 4px 0 0',
              marginBottom: 8
            }} />
            <div className="small">{item.label}</div>
            <div className="small" style={{fontWeight: 600}}>{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const LineChart = ({ data, title }) => {
  const maxValue = Math.max(...data);
  const points = data.map((value, i) => {
    const x = (i / (data.length - 1)) * 280;
    const y = 80 - ((value / maxValue) * 60);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="card">
      <h3>{title}</h3>
      <svg width="300" height="100" style={{marginTop: 16}}>
        <polyline 
          points={points}
          fill="none" 
          stroke="var(--accent1)" 
          strokeWidth="3"
        />
        {data.map((value, i) => (
          <circle 
            key={i}
            cx={(i / (data.length - 1)) * 280}
            cy={80 - ((value / maxValue) * 60)}
            r="4"
            fill="var(--accent2)"
          />
        ))}
      </svg>
      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 8}}>
        {data.map((value, i) => (
          <div key={i} className="small">{value}</div>
        ))}
      </div>
    </div>
  );
};

export const PieChart = ({ data, title }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let currentAngle = 0;
  
  return (
    <div className="card">
      <h3>{title}</h3>
      <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
        <svg width="120" height="120">
          {data.map((item, i) => {
            const percentage = (item.value / total) * 100;
            const angle = (item.value / total) * 360;
            const x1 = 60 + 50 * Math.cos((currentAngle - 90) * Math.PI / 180);
            const y1 = 60 + 50 * Math.sin((currentAngle - 90) * Math.PI / 180);
            const x2 = 60 + 50 * Math.cos((currentAngle + angle - 90) * Math.PI / 180);
            const y2 = 60 + 50 * Math.sin((currentAngle + angle - 90) * Math.PI / 180);
            const largeArc = angle > 180 ? 1 : 0;
            
            const path = `M 60 60 L ${x1} ${y1} A 50 50 0 ${largeArc} 1 ${x2} ${y2} Z`;
            currentAngle += angle;
            
            return (
              <path 
                key={i}
                d={path} 
                fill={`var(--accent${(i % 3) + 1})`}
                opacity="0.8"
              />
            );
          })}
        </svg>
        <div>
          {data.map((item, i) => (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4}}>
              <div style={{
                width: 12, height: 12, borderRadius: '50%',
                background: `var(--accent${(i % 3) + 1})`
              }} />
              <span className="small">{item.label}: {item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};