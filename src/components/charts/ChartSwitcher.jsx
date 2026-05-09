import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PieChart as RechartsePie, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line, AreaChart, Area,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from 'recharts';

const TYPES = [
  { id: 'pie', label: 'Pie' }, { id: 'donut', label: 'Donut' },
  { id: 'bar', label: 'Bar' }, { id: 'line', label: 'Line' },
  { id: 'area', label: 'Area' }, { id: 'radar', label: 'Radar' },
];

const COLORS = ['#8b5cf6','#6366f1','#3b82f6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899','#f97316','#84cc16'];

const TooltipContent = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass border border-white/10 rounded-xl px-3 py-2 text-sm shadow-xl">
      {label && <p className="text-gray-400 mb-1 text-xs">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || p.fill }} className="font-semibold">
          {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }) : p.value}
        </p>
      ))}
    </div>
  );
};

export default function ChartSwitcher({ data = [], dataKey = 'amount', nameKey = 'name', title }) {
  const [type, setType] = useState('donut');

  const renderChart = () => {
    const common = { width: '100%', height: 280 };
    switch (type) {
      case 'pie':
      case 'donut':
        return (
          <ResponsiveContainer {...common}>
            <RechartsePie>
              <Pie data={data} dataKey={dataKey} nameKey={nameKey} innerRadius={type === 'donut' ? 65 : 0} outerRadius={110} paddingAngle={3} cornerRadius={4} strokeWidth={0}>
                {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip content={<TooltipContent />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', color: '#9ca3af' }} />
            </RechartsePie>
          </ResponsiveContainer>
        );
      case 'bar':
        return (
          <ResponsiveContainer {...common}>
            <BarChart data={data} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey={nameKey} stroke="#4b5563" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#4b5563" fontSize={11} tickLine={false} axisLine={false} tickFormatter={v => `₹${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} />
              <Tooltip content={<TooltipContent />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Bar dataKey={dataKey} radius={[6, 6, 0, 0]} fill="#8b5cf6">
                {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        );
      case 'line':
        return (
          <ResponsiveContainer {...common}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey={nameKey} stroke="#4b5563" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#4b5563" fontSize={11} tickLine={false} axisLine={false} tickFormatter={v => `₹${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} />
              <Tooltip content={<TooltipContent />} />
              <Line type="monotone" dataKey={dataKey} stroke="#8b5cf6" strokeWidth={2.5} dot={{ fill: '#8b5cf6', r: 4, strokeWidth: 0 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        );
      case 'area':
        return (
          <ResponsiveContainer {...common}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey={nameKey} stroke="#4b5563" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#4b5563" fontSize={11} tickLine={false} axisLine={false} tickFormatter={v => `₹${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} />
              <Tooltip content={<TooltipContent />} />
              <Area type="monotone" dataKey={dataKey} stroke="#8b5cf6" strokeWidth={2.5} fill="url(#areaGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        );
      case 'radar':
        return (
          <ResponsiveContainer {...common}>
            <RadarChart data={data}>
              <PolarGrid stroke="rgba(255,255,255,0.08)" />
              <PolarAngleAxis dataKey={nameKey} tick={{ fill: '#9ca3af', fontSize: 11 }} />
              <Radar dataKey={dataKey} fill="#8b5cf6" fillOpacity={0.3} stroke="#8b5cf6" strokeWidth={2} />
              <Tooltip content={<TooltipContent />} />
            </RadarChart>
          </ResponsiveContainer>
        );
      default: return null;
    }
  };

  return (
    <div className="glass rounded-2xl p-6 border border-white/[0.08]">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        {title && <h3 className="text-base font-semibold text-white">{title}</h3>}
        <div className="flex gap-1 bg-white/[0.04] p-1 rounded-xl">
          {TYPES.map(t => (
            <button key={t.id} onClick={() => setType(t.id)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all duration-200 ${type === t.id ? 'bg-violet-600 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={type} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          {data.length > 0 ? renderChart() : (
            <div className="h-[280px] flex items-center justify-center text-gray-500 text-sm">No data to display</div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
