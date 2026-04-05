"use client";

import { useTheme } from "@/components/theme-provider";
import { useMemo, useState } from "react";
import { getThemeTokens, type UiTheme } from "./theme";

type TabId = "overview" | "forms" | "workflow";

type TabsDemoProps = {
  theme?: UiTheme;
};

const tabs: { id: TabId; label: string; intro: string }[] = [
  {
    id: "overview",
    label: "Overview",
    intro:
      "Use this tab for summary dashboards and at-a-glance status for users.",
  },
  {
    id: "forms",
    label: "Forms",
    intro:
      "Use this tab when users need focused input zones with validation hints.",
  },
  {
    id: "workflow",
    label: "Workflow",
    intro:
      "Use this tab for multi-step actions where users need progress visibility.",
  },
];

export function TabsDemo({ theme }: Readonly<TabsDemoProps>) {
  const { theme: globalTheme } = useTheme();
  const resolvedTheme = theme ?? globalTheme;
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const activeIndex = tabs.findIndex((tab) => tab.id === activeTab);
  const activeTabData = useMemo(
    () => tabs.find((tab) => tab.id === activeTab),
    [activeTab],
  );
  const t = getThemeTokens(resolvedTheme);

  function onTabsKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
      return;
    }

    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (activeIndex + direction + tabs.length) % tabs.length;
    setActiveTab(tabs[nextIndex].id);
  }

  return (
    <section className={`rounded-2xl border p-5 shadow-sm ${t.sectionBorder} ${t.sectionBg}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className={`text-lg font-semibold ${t.title}`}>Tabs</h3>
        <span className={`text-xs ${t.subtle}`}>Pattern: contextual navigation</span>
      </div>

      <div
        className={`mt-4 inline-flex rounded-xl border p-1 ${t.tabListBg}`}
        role="tablist"
        aria-label="UI section tabs"
        tabIndex={0}
        onKeyDown={onTabsKeyDown}
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`tabpanel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive ? t.tabActive : t.tabIdle
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        id={`tabpanel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
        tabIndex={0}
        className="mt-3"
      >
        <p className="text-sm text-slate-700">{activeTabData?.intro}</p>
      </div>
    </section>
  );
}
