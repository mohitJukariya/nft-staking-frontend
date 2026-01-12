import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ChainType, ActivityLog } from "@/types";

interface AppState {
  chainType: ChainType | null;
  setChainType: (chain: ChainType | null) => void;
  activityLogs: ActivityLog[];
  addActivityLog: (log: ActivityLog) => void;
  clearActivityLogs: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      chainType: null,
      setChainType: (chain) => set({ chainType: chain }),
      activityLogs: [],
      addActivityLog: (log) =>
        set((state) => ({
          activityLogs: [log, ...state.activityLogs].slice(0, 50),
        })),
      clearActivityLogs: () => set({ activityLogs: [] }),
    }),
    {
      name: "app-store",
      partialize: (state) => ({
        chainType: state.chainType,
        // Don't persist activity logs
      }),
    }
  )
);
