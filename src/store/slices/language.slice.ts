import { create } from "zustand";
import { persist } from "zustand/middleware";

export type UILocale = "vi" | "en";
export type LessonLangMode = "both" | "vi" | "en";

interface LanguageState {
  locale: UILocale;
  lessonLangMode: LessonLangMode;
  setLocale: (locale: UILocale) => void;
  toggleLocale: () => void;
  setLessonLangMode: (mode: LessonLangMode) => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set, get) => ({
      locale: "vi",
      lessonLangMode: "both",
      setLocale: (locale) => set({ locale }),
      toggleLocale: () =>
        set({ locale: get().locale === "vi" ? "en" : "vi" }),
      setLessonLangMode: (lessonLangMode) => set({ lessonLangMode }),
    }),
    {
      name: "ai-hub-lang",
    },
  ),
);
