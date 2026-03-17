import React, { useState, useEffect } from 'react';
import { Responsive, WidthProvider } from 'react-grid-layout/legacy';
import { useStore } from '../../store';
import { WidgetRenderer } from './WidgetRenderer';
import { WidgetConfigModal } from './WidgetConfigModal';
import { Modal } from '../ui';
import { Settings, Trash2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { AnyWidget, WidgetType } from '../../types';

import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';

const ResponsiveGridLayout = WidthProvider(Responsive);

export function DashboardGrid() {
  const { widgets, layouts, updateLayouts, isConfiguring, addWidget, deleteWidget } = useStore();
  const [mounted, setMounted] = useState(false);
  const [configWidgetId, setConfigWidgetId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const onDrop = (layout: any, layoutItem: any, _event: any) => {
    const dataTransfer = _event.dataTransfer || _event.nativeEvent?.dataTransfer;
    if (!dataTransfer) return;
    const type = dataTransfer.getData('widgetType') as WidgetType;
    if (!type) return;

    const id = uuidv4();
    
    let defaultW = 5;
    let defaultH = 5;
    
    if (type === 'KPI') { defaultW = 2; defaultH = 2; }
    if (type === 'Pie' || type === 'Table') { defaultW = 4; defaultH = 4; }

    const newWidget: AnyWidget = {
      id,
      type,
      title: `New ${type} Widget`,
      description: '',
      config: type === 'KPI' ? { metric: 'totalAmount', aggregation: 'Sum', format: 'Currency', precision: 0 } :
              type === 'Table' ? { columns: ['customerName', 'product', 'totalAmount', 'status'], sorting: true, pagination: 5, filtering: true, fontSize: 14, headerBgColor: '#f8fafc' } :
              type === 'Pie' ? { dataField: 'product', showLegend: true } :
              { xAxis: 'product', yAxis: 'totalAmount', color: '#4f46e5', showDataLabel: false }
    } as AnyWidget;

    addWidget(newWidget, {
      i: id,
      x: layoutItem.x,
      y: layoutItem.y,
      w: defaultW,
      h: defaultH
    });
  };

  if (!mounted) return null;

  return (
    <div className="flex-1 bg-slate-50 min-h-[500px]">
      {widgets.length === 0 && !isConfiguring ? (
        <div className="flex flex-col items-center justify-center h-full text-slate-500">
          <p className="text-lg mb-4">Your dashboard is empty.</p>
          <p className="text-sm">Click "Configure Dashboard" to start adding widgets.</p>
        </div>
      ) : (
        <ResponsiveGridLayout
          className="layout"
          layouts={layouts}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
          cols={{ lg: 12, md: 8, sm: 4, xs: 2, xxs: 1 }}
          rowHeight={60}
          onLayoutChange={(currentLayout, allLayouts) => updateLayouts(currentLayout, allLayouts)}
          isDraggable={isConfiguring}
          isResizable={isConfiguring}
          isDroppable={isConfiguring}
          onDrop={onDrop}
          droppingItem={{ i: 'drop', w: 2, h: 2 }}
          compactType="vertical"
          margin={[16, 16]}
        >
          {widgets.map((widget) => (
            <div key={widget.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col group relative">
              <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center bg-white z-10">
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">{widget.title}</h3>
                  {widget.description && <p className="text-xs text-slate-500">{widget.description}</p>}
                </div>
                {isConfiguring && (
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setConfigWidgetId(widget.id)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md">
                      <Settings className="w-4 h-4" />
                    </button>
                    <button onClick={() => deleteWidget(widget.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
              <div className="flex-1 p-4 overflow-hidden relative">
                <WidgetRenderer widget={widget} />
              </div>
            </div>
          ))}
        </ResponsiveGridLayout>
      )}

      {isConfiguring && widgets.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="border-2 border-dashed border-slate-300 rounded-xl p-12 text-center bg-slate-50/50">
            <p className="text-slate-500 font-medium">Drag widgets here</p>
          </div>
        </div>
      )}

      {configWidgetId && (
        <Modal
          isOpen={!!configWidgetId}
          onClose={() => setConfigWidgetId(null)}
          title="Configure Widget"
        >
          <WidgetConfigModal 
            widget={widgets.find(w => w.id === configWidgetId)!} 
            onClose={() => setConfigWidgetId(null)} 
          />
        </Modal>
      )}
    </div>
  );
}
