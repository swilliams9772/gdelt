import { create } from "zustand";

interface AppState {
  query: string;
  timespan: number;
  sourcelang: string;
  sourcecountry: string;
  selectedCategory: string;
  isLoading: boolean;

  setQuery: (q: string) => void;
  setTimespan: (t: number) => void;
  setSourceLang: (l: string) => void;
  setSourceCountry: (c: string) => void;
  setSelectedCategory: (c: string) => void;
  setIsLoading: (l: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  query: "conflict",
  timespan: 1440,
  sourcelang: "",
  sourcecountry: "",
  selectedCategory: "",
  isLoading: false,

  setQuery: (query) => set({ query }),
  setTimespan: (timespan) => set({ timespan }),
  setSourceLang: (sourcelang) => set({ sourcelang }),
  setSourceCountry: (sourcecountry) => set({ sourcecountry }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  setIsLoading: (isLoading) => set({ isLoading }),
}));
