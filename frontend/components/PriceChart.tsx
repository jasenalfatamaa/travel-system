import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { PriceDataPoint } from '../types';

interface PriceChartProps {
  data: PriceDataPoint[];
  destination: string;
}

const PriceChart: React.FC<PriceChartProps> = ({ data, destination }) => {
  const formatAxis = (val: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", notation: "compact", minimumFractionDigits: 0 }).format(val);
  const formatTooltip = (val: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(val);

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mt-8">
      <h3 className="text-lg font-bold text-gray-800 mb-4">💰 Price Trends for {destination}</h3>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#9ACB34" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#9ACB34" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} tickFormatter={formatAxis} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
              itemStyle={{ color: '#9ACB34', fontWeight: 600 }}
              formatter={(value: number) => [formatTooltip(value), 'Rata-rata Harga']}
            />
            <Area type="monotone" dataKey="price" stroke="#9ACB34" strokeWidth={3} fillOpacity={1} fill="url(#colorPrice)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="text-xs text-gray-400 mt-4 text-center">Berdasarkan estimasi data historis untuk trip serupa.</p>
    </div>
  );
};

export default PriceChart;