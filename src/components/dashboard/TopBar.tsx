import React from 'react';
import { useStore, DateFilter } from '../../store';
import { Button, Select } from '../ui';
import { Settings, LayoutDashboard } from 'lucide-react';

const DATE_FILTERS: DateFilter[] = ['All time', 'Today', 'Last 7 Days', 'Last 30 Days', 'Last 90 Days'];

export function TopBar() {
  const { dateFilter, setDateFilter, isConfiguring, setIsConfiguring } = useStore();

  return (
    <div className="bg-white border-b border-slate-200 px-4 md:px-6 py-4 flex flex-col md:flex-row items-start md:items-center justify-between z-40 gap-4 md:gap-0">
      <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4 w-full md:w-auto">
        <h1 className="text-xl font-bold text-slate-900 flex items-center">
          <LayoutDashboard className="w-6 h-6 mr-2 text-indigo-600" />
          Dashboard Builder
        </h1>
        
        <div className="hidden sm:block h-6 w-px bg-slate-200 mx-4" />
        
        <div className="flex items-center space-x-2">
          <span className="text-sm text-slate-500 whitespace-nowrap">Show data for:</span>
          <Select 
            className="w-40 h-8 text-sm py-1"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as DateFilter)}
          >
            {DATE_FILTERS.map(f => <option key={f} value={f}>{f}</option>)}
          </Select>
        </div>
      </div>

      <div className="w-full md:w-auto">
        <Button 
          variant={isConfiguring ? 'secondary' : 'primary'}
          onClick={() => setIsConfiguring(!isConfiguring)}
          className="flex items-center w-full md:w-auto justify-center"
        >
          <Settings className="w-4 h-4 mr-2" />
          {isConfiguring ? 'Save Configuration' : 'Configure Dashboard'}
        </Button>
      </div>
    </div>
  );
}
