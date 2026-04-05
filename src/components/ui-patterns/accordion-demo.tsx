"use client";

import Link from "next/link";
import { useTheme } from "@/components/theme-provider";
import { useState } from "react";
import { getThemeTokens, type UiTheme } from "./theme";

export type AccordionItem = {
  id: string;
  title: string;
  content: string;
  badge?: string;
  href?: string;
  hrefLabel?: string;
};

type AccordionDemoProps = {
  theme?: UiTheme;
  title?: string;
  subtitle?: string;
  items?: AccordionItem[];
};

const accordionItems = [
  {
    id: "a11y",
    title: "Accessibility-first defaults",
    content:
      "Use semantic buttons, visible focus states, and predictable keyboard interactions for all interactive patterns.",
  },
  {
    id: "feedback",
    title: "Fast feedback loops",
    content:
      "Toasts, inline validation, and optimistic state updates reduce uncertainty and keep users confident.",
  },
  {
    id: "consistency",
    title: "Consistent interaction language",
    content:
      "Buttons, shortcuts, and labels should behave the same way across tabs, modals, and menus.",
  },
];

export function AccordionDemo({
  theme,
  title = "Accordion",
  subtitle = "Pattern: progressive disclosure",
  items = accordionItems,
}: Readonly<AccordionDemoProps>) {
  const { theme: globalTheme } = useTheme();
  const resolvedTheme = theme ?? globalTheme;
  const [openAccordionId, setOpenAccordionId] = useState<string | null>(null);
  const t = getThemeTokens(resolvedTheme);

  return (
    <section className={`rounded-2xl border p-5 shadow-sm ${t.sectionBorder} ${t.sectionBg}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className={`text-lg font-semibold ${t.title}`}>{title}</h3>
        <span className={`text-xs ${t.subtle}`}>{subtitle}</span>
      </div>
      <div className="mt-4 space-y-2">
        {items.map((item) => {
          const isOpen = openAccordionId === item.id;
          return (
            <div key={item.id} className="overflow-hidden rounded-xl border border-slate-200">
              <h4>
                <button
                  id={`accordion-trigger-${item.id}`}
                  type="button"
                  onClick={() => setOpenAccordionId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between bg-slate-50 px-4 py-3 text-left"
                  aria-expanded={isOpen}
                  aria-controls={`accordion-panel-${item.id}`}
                >
                  <span className="text-sm font-medium text-slate-900">{item.title}</span>
                  <span className="text-slate-500" aria-hidden="true">
                    {isOpen ? "-" : "+"}
                  </span>
                </button>
              </h4>
              {isOpen ? (
                <section
                  id={`accordion-panel-${item.id}`}
                  aria-labelledby={`accordion-trigger-${item.id}`}
                  className="space-y-3 px-4 py-3 text-sm text-slate-700"
                >
                  {item.badge ? (
                    <p className="inline-flex rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold tracking-wide text-sky-700">
                      {item.badge}
                    </p>
                  ) : null}
                  <p>{item.content}</p>
                  {item.href ? (
                    <Link
                      href={item.href}
                      className="inline-flex items-center rounded-lg bg-sky-700 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-sky-800"
                    >
                      {item.hrefLabel ?? "Open lesson"}
                    </Link>
                  ) : null}
                </section>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
