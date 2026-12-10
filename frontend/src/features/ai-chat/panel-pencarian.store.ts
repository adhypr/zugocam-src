import { create } from "zustand";

interface PanelPencarianState {
  isOpen: boolean;
  buka: () => void;
  tutup: () => void;
  toggle: () => void;
}

export const usePanelPencarianEza = create<PanelPencarianState>((set) => ({
  isOpen: false,
  buka: () => set({ isOpen: true }),
  tutup: () => set({ isOpen: false }),
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
}));
