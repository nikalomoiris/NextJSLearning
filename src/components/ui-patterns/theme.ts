export type UiTheme = "sky" | "sunset";

type ThemeTokens = {
  sectionBorder: string;
  sectionBg: string;
  title: string;
  subtle: string;
  tabListBg: string;
  tabActive: string;
  tabIdle: string;
  buttonPrimary: string;
  buttonSecondary: string;
  input: string;
  overlayModal: string;
  overlayCommand: string;
  toast: string;
  dotActive: string;
  dotIdle: string;
};

const tokens: Record<UiTheme, ThemeTokens> = {
  sky: {
    sectionBorder: "border-sky-200",
    sectionBg: "bg-white",
    title: "text-slate-900",
    subtle: "text-slate-500",
    tabListBg: "border-slate-200 bg-slate-100",
    tabActive: "bg-white text-slate-900 shadow-sm",
    tabIdle: "text-slate-600 hover:text-slate-900",
    buttonPrimary: "bg-slate-900 text-white hover:bg-slate-800",
    buttonSecondary: "border-slate-300 bg-white text-slate-900 hover:border-sky-400",
    input:
      "border-slate-300 text-slate-900 ring-sky-300 focus:ring-sky-300 placeholder:text-slate-400",
    overlayModal: "bg-slate-950/40",
    overlayCommand: "bg-slate-950/35",
    toast: "border-emerald-300 bg-emerald-50 text-emerald-900",
    dotActive: "bg-sky-500",
    dotIdle: "bg-slate-300",
  },
  sunset: {
    sectionBorder: "border-amber-200",
    sectionBg: "bg-amber-50/35",
    title: "text-stone-900",
    subtle: "text-stone-600",
    tabListBg: "border-amber-200 bg-amber-100/60",
    tabActive: "bg-white text-stone-900 shadow-sm",
    tabIdle: "text-stone-700 hover:text-stone-900",
    buttonPrimary: "bg-amber-700 text-amber-50 hover:bg-amber-800",
    buttonSecondary: "border-amber-300 bg-white text-stone-900 hover:border-orange-500",
    input:
      "border-amber-300 text-stone-900 ring-orange-300 focus:ring-orange-300 placeholder:text-stone-400",
    overlayModal: "bg-stone-900/45",
    overlayCommand: "bg-stone-900/40",
    toast: "border-orange-300 bg-orange-50 text-orange-900",
    dotActive: "bg-orange-500",
    dotIdle: "bg-amber-300",
  },
};

export function getThemeTokens(theme: UiTheme): ThemeTokens {
  return tokens[theme];
}
