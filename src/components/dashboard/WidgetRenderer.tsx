import React, { useMemo, useState } from 'react';
import { AnyWidget, Order } from '../../types';
import { useStore } from '../../store';
import { isAfter, subDays, startOfDay } from 'date-fns';
import { 
  BarChart, Bar, LineChart, Line, AreaChart, Area, ScatterChart, Scatter, PieChart, Pie, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell 
} from 'recharts';

interface WidgetRendererProps {
  widget: AnyWidget;
}

export function WidgetRenderer({ widget }: WidgetRendererProps) {
  const { orders, dateFilter } = useStore();

  const filteredOrders = useMemo(() => {
    if (dateFilter === 'All time') return orders;
    
    const today = startOfDay(new Date());
    let cutoffDate = today;
    
    if (dateFilter === 'Today') cutoffDate = today;
    else if (dateFilter === 'Last 7 Days') cutoffDate = subDays(today, 7);
    else if (dateFilter === 'Last 30 Days') cutoffDate = subDays(today, 30);
    else if (dateFilter === 'Last 90 Days') cutoffDate = subDays(today, 90);

    return orders.filter(o => isAfter(new Date(o.orderDate), cutoffDate));
  }, [orders, dateFilter]);

  if (widget.type === 'KPI') {
    const { metric, aggregation, format, precision } = widget.config;
    let value = 0;
    
    if (aggregation === 'Count') {
      value = filteredOrders.length;
    } else {
      const numericValues = filteredOrders.map(o => Number(o[metric as keyof Order] || 0));
      const sum = numericValues.reduce((a, b) => a + b, 0);
      value = aggregation === 'Average' ? (numericValues.length ? sum / numericValues.length : 0) : sum;
    }

    const formattedValue = format === 'Currency' 
      ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: precision, minimumFractionDigits: precision }).format(value)
      : new Intl.NumberFormat('en-US', { maximumFractionDigits: precision, minimumFractionDigits: precision }).format(value);

    return (
      <div className="flex flex-col items-center justify-center h-full">
        <div className="text-4xl font-bold text-slate-800">{formattedValue}</div>
        <div className="text-sm text-slate-500 mt-2">{widget.description || `${aggregation} of ${metric}`}</div>
      </div>
    );
  }

  if (widget.type === 'Table') {
    const { columns, sorting, pagination, filtering, fontSize, headerBgColor } = widget.config;
    const [currentPage, setCurrentPage] = useState(1);
    const [sortCol, setSortCol] = useState<string | null>(null);
    const [sortAsc, setSortAsc] = useState(true);
    const [filterText, setFilterText] = useState('');

    let processedData = [...filteredOrders];

    if (filtering && filterText) {
      processedData = processedData.filter(row => 
        columns.some(col => String(row[col]).toLowerCase().includes(filterText.toLowerCase()))
      );
    }

    if (sorting && sortCol) {
      processedData.sort((a, b) => {
        const valA = a[sortCol as keyof Order];
        const valB = b[sortCol as keyof Order];
        if (valA < valB) return sortAsc ? -1 : 1;
        if (valA > valB) return sortAsc ? 1 : -1;
        return 0;
      });
    }

    const totalPages = Math.ceil(processedData.length / pagination);
    const paginatedData = processedData.slice((currentPage - 1) * pagination, currentPage * pagination);

    return (
      <div className="flex flex-col h-full overflow-hidden" style={{ fontSize: `${fontSize}px` }}>
        {filtering && (
          <div className="mb-2 px-2">
            <input 
              type="text" 
              placeholder="Filter..." 
              className="border border-slate-300 rounded px-2 py-1 text-sm w-full"
              value={filterText}
              onChange={e => setFilterText(e.target.value)}
            />
          </div>
        )}
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10" style={{ backgroundColor: headerBgColor || '#f8fafc' }}>
              <tr>
                {columns.map(col => (
                  <th 
                    key={col} 
                    className={`px-4 py-2 border-b border-slate-200 font-semibold text-slate-700 ${sorting ? 'cursor-pointer select-none' : ''}`}
                    onClick={() => {
                      if (sorting) {
                        if (sortCol === col) setSortAsc(!sortAsc);
                        else { setSortCol(col); setSortAsc(true); }
                      }
                    }}
                  >
                    {col} {sortCol === col ? (sortAsc ? '↑' : '↓') : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedData.map(row => (
                <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50">
                  {columns.map(col => (
                    <td key={col} className="px-4 py-2 text-slate-600">
                      {String(row[col])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex justify-between items-center px-4 py-2 border-t border-slate-200 bg-white">
            <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="px-2 py-1 border rounded disabled:opacity-50 text-sm">Prev</button>
            <span className="text-sm">Page {currentPage} of {totalPages}</span>
            <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="px-2 py-1 border rounded disabled:opacity-50 text-sm">Next</button>
          </div>
        )}
      </div>
    );
  }

  // Chart Rendering Logic
  const renderChart = () => {
    if (widget.type === 'Pie') {
      const { dataField, showLegend } = widget.config;
      
      // Aggregate data for pie chart
      const dataMap = new Map<string, number>();
      filteredOrders.forEach(o => {
        const key = String(o[dataField as keyof Order]);
        dataMap.set(key, (dataMap.get(key) || 0) + 1); // Count by default for pie
      });
      
      const data = Array.from(dataMap.entries()).map(([name, value]) => ({ name, value }));
      const COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

      return (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" outerRadius={80} fill="#8884d8" dataKey="value" label={widget.config.showLegend ? false : true}>
              {data.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
            </Pie>
            <Tooltip />
            {showLegend && <Legend />}
          </PieChart>
        </ResponsiveContainer>
      );
    }

    const { xAxis, yAxis, color, showDataLabel } = widget.config as any;
    
    // Aggregate data for X/Y charts
    const dataMap = new Map<string, number>();
    filteredOrders.forEach(o => {
      let xVal = 'Unknown';
      if (xAxis === 'Duration') {
        xVal = new Date(o.orderDate).toLocaleDateString();
      } else {
        xVal = String(o[xAxis as keyof Order] || 'Unknown');
      }
      
      let yVal = 0;
      if (yAxis === 'Duration') {
        yVal = 1; // Doesn't make much sense for Y axis, but fallback to 1
      } else {
        yVal = Number(o[yAxis as keyof Order] || 0);
      }
      
      dataMap.set(xVal, (dataMap.get(xVal) || 0) + yVal);
    });
    
    const data = Array.from(dataMap.entries()).map(([name, value]) => ({ name, value }));

    const ChartComponent = widget.type === 'Bar' ? BarChart 
                       : widget.type === 'Line' ? LineChart 
                       : widget.type === 'Area' ? AreaChart 
                       : ScatterChart;

    const DataComponent = (widget.type === 'Bar' ? Bar 
                      : widget.type === 'Line' ? Line 
                      : widget.type === 'Area' ? Area 
                      : Scatter) as any;

    return (
      <ResponsiveContainer width="100%" height="100%">
        <ChartComponent data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="name" type="category" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
          <YAxis dataKey="value" type="number" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
          <DataComponent 
            type="monotone" 
            dataKey="value" 
            data={data}
            fill={color || '#4f46e5'} 
            stroke={color || '#4f46e5'} 
            label={showDataLabel ? { position: 'top', fill: '#64748b', fontSize: 12 } : false}
          />
        </ChartComponent>
      </ResponsiveContainer>
    );
  };

  return (
    <div className="w-full h-full pt-2">
      {renderChart()}
    </div>
  );
}
