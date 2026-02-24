import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCarritoStore = create(
  persist(
    (set, get) => ({
      items: [],
      addItem: (producto, cantidad = 1) =>
        set((state) => {
          const exists = state.items.find((i) => i.productoId === producto.id);
          let next = state.items;
          if (exists) {
            next = state.items.map((i) =>
              i.productoId === producto.id ? { ...i, cantidad: i.cantidad + cantidad } : i
            );
          } else {
            next = [...state.items, { productoId: producto.id, producto, cantidad }];
          }
          return { items: next };
        }),
      removeItem: (productoId) =>
        set((state) => ({ items: state.items.filter((i) => i.productoId !== productoId) })),
      setCantidad: (productoId, cantidad) =>
        set((state) => ({
          items:
            cantidad < 1
              ? state.items.filter((i) => i.productoId !== productoId)
              : state.items.map((i) => (i.productoId === productoId ? { ...i, cantidad } : i)),
        })),
      clear: () => set({ items: [] }),
      total: () => get().items.reduce((s, i) => s + Number(i.producto.precioVenta) * i.cantidad, 0),
      totalItems: () => get().items.reduce((s, i) => s + i.cantidad, 0),
    }),
    { name: 'duran-pets-carrito' }
  )
);
