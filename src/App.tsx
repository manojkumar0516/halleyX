import React from 'react';
import { useStore } from './store';
import { TopBar } from './components/dashboard/TopBar';
import { WidgetPalette } from './components/dashboard/WidgetPalette';
import { DashboardGrid } from './components/dashboard/DashboardGrid';
import { OrderTable } from './components/orders/OrderTable';

export default function App() {
  const { isConfiguring } = useStore();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      <TopBar />
      
      <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
        {isConfiguring && <WidgetPalette />}
        
        <main className="flex-1 flex flex-col overflow-y-auto">
          <div className="p-4 md:p-6 space-y-6">
            <DashboardGrid />
            
            {!isConfiguring && (
              <div className="mt-8">
                <OrderTable />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
