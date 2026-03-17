import React from 'react';
import { WidgetType } from '../../types';
import { BarChart3, LineChart, PieChart, AreaChart, ScatterChart, Table, Hash, GripVertical } from 'lucide-react';

const WIDGET_TYPES: { type: WidgetType; label: string; icon: React.FC<any> }[] = [
  { type: 'KPI', label: 'KPI Value', icon: Hash },
  { type: 'Bar', label: 'Bar Chart', icon: BarChart3 },
  { type: 'Line', label: 'Line Chart', icon: LineChart },
  { type: 'Pie', label: 'Pie Chart', icon: PieChart },
  { type: 'Area', label: 'Area Chart', icon: AreaChart },
  { type: 'Scatter', label: 'Scatter Plot', icon: ScatterChart },
  { type: 'Table', label: 'Data Table', icon: Table },
];

export function WidgetPalette() {
  const handleDragStart = (e: React.DragEvent, type: WidgetType) => {
    e.dataTransfer.setData('widgetType', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <div className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 h-auto md:h-full overflow-x-auto md:overflow-y-auto p-4 flex-shrink-0 z-30">
      <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-2 md:mb-4">Available Widgets</h2>
      <p className="text-xs text-slate-500 mb-4 md:mb-6 hidden md:block">Drag widgets onto the canvas to add them to your dashboard.</p>
      
      <div className="flex flex-row md:flex-col space-x-3 md:space-x-0 md:space-y-3 pb-2 md:pb-0">
        {WIDGET_TYPES.map(({ type, label, icon: Icon }) => (
          <div
            key={type}
            draggable
            unselectable="on"
            onDragStart={(e) => handleDragStart(e, type)}
            className="droppableElement flex items-center p-3 bg-slate-50 border border-slate-200 rounded-lg cursor-grab hover:bg-indigo-50 hover:border-indigo-200 transition-colors group flex-shrink-0"
          >
            <GripVertical className="w-4 h-4 text-slate-400 mr-2 group-hover:text-indigo-400 hidden md:block" />
            <Icon className="w-5 h-5 text-indigo-600 mr-2 md:mr-3" />
            <span className="text-sm font-medium text-slate-700 group-hover:text-indigo-900 whitespace-nowrap">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
