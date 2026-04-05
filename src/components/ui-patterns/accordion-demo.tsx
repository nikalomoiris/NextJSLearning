"use client";

import { useState } from "react";
import { getThemeTokens, type UiTheme } from "./theme";

type AccordionDemoProps = {
  theme: UiTheme;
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

export function AccordionDemo({ theme }: AccordionDemoProps) {
  const [openAccordionId, setOpenAccordionId] = useState<string | null>(null);
  const t = getThemeTokens(theme);

  return (
    <section className={`rounded-2xl border p-5 shadow-sm ${t.sectionBorder} ${t.sectionBg}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className={`text-lg font-semibold ${t.title}`}>Accordion</h3>
        <span className={`text-xs ${t.subtle}`}>Pattern: progressive disclosure</span>
      </div>
      <div className="mt-4 space-y-2">
        {accordionItems.map((item) => {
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
                <div
                  id={`accordion-panel-${item.id}`}
                  role="region"
                  aria-labelledby={`accordion-trigger-${item.id}`}
                  className="px-4 py-3 text-sm text-slate-700"
                >
                  {item.content}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
