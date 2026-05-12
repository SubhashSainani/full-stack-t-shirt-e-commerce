import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type UiState = {
  cartOpen: boolean;
  darkMode: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleDarkMode: () => void;
};

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      cartOpen: false,
      darkMode: false,
      openCart: () => set({ cartOpen: true }),
      closeCart: () => set({ cartOpen: false }),
      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode }))
    }),
    { name: 'threadlab-ui' }
  )
);

