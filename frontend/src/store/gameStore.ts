import { create } from 'zustand';

interface GameState {
  score: number;
  combo: number;
  arousal: number;
  squirtcoin: number;
  inventory: string[]; // Array of item IDs
  actions: {
    increaseScore: (amount: number) => void;
    setCombo: (combo: number) => void;
    setArousal: (arousal: number) => void;
    increaseArousal: (amount: number) => void;
    decreaseArousal: (amount: number) => void;
    addSquirtcoin: (amount: number) => void;
    spendSquirtcoin: (amount: number) => void;
    buyItem: (itemId: string, cost: number) => void;
    resetGame: () => void;
  };
}

const useGameStore = create<GameState>((set, get) => ({
  score: 0,
  combo: 1,
  arousal: 0,
  squirtcoin: 1000, // Start with some money for testing
  inventory: [],
  actions: {
    increaseScore: (amount) => set((state) => ({ score: state.score + amount })),
    setCombo: (combo) => set({ combo }),
    setArousal: (arousal) => set({ arousal: Math.max(0, Math.min(100, arousal)) }),
    increaseArousal: (amount) => set((state) => ({ arousal: Math.min(100, state.arousal + amount) })),
    decreaseArousal: (amount) => set((state) => ({ arousal: Math.max(0, state.arousal - amount) })),
    addSquirtcoin: (amount) => set((state) => ({ squirtcoin: state.squirtcoin + amount })),
    spendSquirtcoin: (amount) => set((state) => ({ squirtcoin: state.squirtcoin - amount })),
    buyItem: (itemId, cost) => {
      const { squirtcoin } = get();
      if (squirtcoin >= cost) {
        set((state) => ({
          squirtcoin: state.squirtcoin - cost,
          inventory: [...state.inventory, itemId],
        }));
      } else {
        console.warn("Not enough squirtcoin to buy item.");
      }
    },
    resetGame: () => set({ score: 0, combo: 1, arousal: 0 }), // Note: squirtcoin and inventory are not reset
  },
}));

export default useGameStore;
