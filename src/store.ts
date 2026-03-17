import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Order, AnyWidget, DashboardLayout } from './types';
import { v4 as uuidv4 } from 'uuid';

export type DateFilter = 'All time' | 'Today' | 'Last 7 Days' | 'Last 30 Days' | 'Last 90 Days';

interface AppState {
  orders: Order[];
  widgets: AnyWidget[];
  layouts: {
    lg: DashboardLayout[];
    md: DashboardLayout[];
    sm: DashboardLayout[];
  };
  dateFilter: DateFilter;
  isConfiguring: boolean;
  
  // Actions
  addOrder: (order: Omit<Order, 'id' | 'orderDate' | 'totalAmount' | 'customerId' | 'customerName'>) => void;
  updateOrder: (id: string, order: Partial<Order>) => void;
  deleteOrder: (id: string) => void;
  
  addWidget: (widget: AnyWidget, layout: DashboardLayout) => void;
  updateWidget: (id: string, widget: Partial<AnyWidget>) => void;
  deleteWidget: (id: string) => void;
  
  updateLayouts: (currentLayout: DashboardLayout[], allLayouts: any) => void;
  
  setDateFilter: (filter: DateFilter) => void;
  setIsConfiguring: (isConfiguring: boolean) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      orders: [],
      widgets: [],
      layouts: { lg: [], md: [], sm: [] },
      dateFilter: 'All time',
      isConfiguring: false,

      addOrder: (orderData) =>
        set((state) => {
          const newOrder: Order = {
            ...orderData,
            id: uuidv4(),
            customerId: `CUST-${Math.floor(Math.random() * 10000)}`,
            customerName: `${orderData.firstName} ${orderData.lastName}`,
            orderDate: new Date().toISOString(),
            totalAmount: orderData.quantity * orderData.unitPrice,
          };
          return { orders: [...state.orders, newOrder] };
        }),

      updateOrder: (id, orderData) =>
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === id
              ? {
                  ...o,
                  ...orderData,
                  customerName: `${orderData.firstName ?? o.firstName} ${orderData.lastName ?? o.lastName}`,
                  totalAmount:
                    (orderData.quantity ?? o.quantity) *
                    (orderData.unitPrice ?? o.unitPrice),
                }
              : o
          ),
        })),

      deleteOrder: (id) =>
        set((state) => ({
          orders: state.orders.filter((o) => o.id !== id),
        })),

      addWidget: (widget, layout) =>
        set((state) => ({
          widgets: [...state.widgets, widget],
          layouts: {
            lg: [...state.layouts.lg, layout],
            md: [...state.layouts.md, { ...layout, w: Math.min(layout.w, 8) }],
            sm: [...state.layouts.sm, { ...layout, w: Math.min(layout.w, 4) }],
          },
        })),

      updateWidget: (id, widgetData) =>
        set((state) => ({
          widgets: state.widgets.map((w) =>
            w.id === id ? { ...w, ...widgetData } as AnyWidget : w
          ),
        })),

      deleteWidget: (id) =>
        set((state) => ({
          widgets: state.widgets.filter((w) => w.id !== id),
          layouts: {
            lg: state.layouts.lg.filter((l) => l.i !== id),
            md: state.layouts.md.filter((l) => l.i !== id),
            sm: state.layouts.sm.filter((l) => l.i !== id),
          },
        })),

      updateLayouts: (currentLayout, allLayouts) =>
        set((state) => ({
          layouts: {
            lg: allLayouts.lg || state.layouts.lg,
            md: allLayouts.md || state.layouts.md,
            sm: allLayouts.sm || state.layouts.sm,
          },
        })),

      setDateFilter: (filter) => set({ dateFilter: filter }),
      setIsConfiguring: (isConfiguring) => set({ isConfiguring }),
    }),
    {
      name: 'dashboard-storage',
    }
  )
);
