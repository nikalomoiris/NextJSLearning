"use client";

import { useEffect, useMemo, useState } from "react";
import { getThemeTokens, type UiTheme } from "./theme";

type CommandPaletteDemoProps = {
  theme: UiTheme;
};

type CommandItem = {
  id: string;
  title: string;
  description: string;
  shortcut: string;
  keywords: string[];
};

const commandItems: CommandItem[] = [
  {
    id: "new-task",
    title: "Create task",
    description: "Open quick task composer",
    shortcut: "T",
    keywords: ["task", "todo", "create"],
  },
  {
    id: "jump-lessons",
    title: "Go to lessons",
    description: "Open the dynamic route lesson list",
    shortcut: "L",
    keywords: ["lessons", "learning", "route"],
  },
  {
    id: "open-database",
    title: "Open database demo",
    description: "View server-side CRUD page",
    shortcut: "D",
    keywords: ["database", "sqlite", "crud"],
  },
  {
    id: "auth-check",
    title: "Check auth session",
    description: "Inspect login/session state",
    shortcut: "A",
    keywords: ["auth", "session", "cookie"],
  },
];

export function CommandPaletteDemo({ theme }: CommandPaletteDemoProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const t = getThemeTokens(theme);

  const filteredCommands = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return commandItems;
    }

    return commandItems.filter((item) => {
      const inTitle = item.title.toLowerCase().includes(normalized);
      const inDescription = item.description.toLowerCase().includes(normalized);
      const inKeywords = item.keywords.some((keyword) => keyword.includes(normalized));
      return inTitle || inDescription || inKeywords;
    });
  }, [query]);

  const boundedIndex =
    filteredCommands.length === 0
      ? 0
      : Math.min(selectedIndex, filteredCommands.length - 1);

  function selectCommand(index: number) {
    const selection = filteredCommands[index];
    if (!selection) {
      return;
    }

    setToastMessage(`Selected command: ${selection.title}`);
    setIsOpen(false);
  }

  useEffect(() => {
    if (!toastMessage) {
      return;
    }

    const timer = window.setTimeout(() => setToastMessage(null), 2200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    function onGlobalKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsOpen((current) => !current);
        return;
      }

      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", onGlobalKeyDown);
    return () => window.removeEventListener("keydown", onGlobalKeyDown);
  }, []);

  return (
    <>
      <section className={`rounded-2xl border p-5 shadow-sm ${t.sectionBorder} ${t.sectionBg}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className={`text-lg font-semibold ${t.title}`}>Command Palette</h3>
          <span className={`text-xs ${t.subtle}`}>Pattern: power-user navigation</span>
        </div>
        <p className="mt-3 text-sm text-slate-700">
          Press <kbd className="rounded bg-slate-200 px-1.5 py-0.5 text-xs">Cmd/Ctrl + K</kbd> to open.
        </p>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className={`mt-3 rounded-lg border px-4 py-2 text-sm font-medium ${t.buttonSecondary}`}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
        >
          Open command palette
        </button>
      </section>

      {isOpen ? (
        <div className={`fixed inset-0 z-40 flex items-start justify-center px-4 pt-28 ${t.overlayCommand}`}>
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="command-palette-title"
          >
            <h4 id="command-palette-title" className="sr-only">
              Command palette
            </h4>
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSelectedIndex(0);
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  setSelectedIndex((current) =>
                    filteredCommands.length === 0
                      ? 0
                      : (current + 1) % filteredCommands.length,
                  );
                }

                if (event.key === "ArrowUp") {
                  event.preventDefault();
                  setSelectedIndex((current) => {
                    if (filteredCommands.length === 0) {
                      return 0;
                    }

                    return (current - 1 + filteredCommands.length) % filteredCommands.length;
                  });
                }

                if (event.key === "Enter") {
                  event.preventDefault();
                  selectCommand(boundedIndex);
                }
              }}
              className="w-full border-b border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none"
              placeholder="Search commands"
              role="combobox"
              aria-controls="command-palette-list"
              aria-expanded="true"
              aria-activedescendant={
                filteredCommands[boundedIndex]
                  ? `command-option-${filteredCommands[boundedIndex].id}`
                  : undefined
              }
            />
            <ul id="command-palette-list" className="max-h-72 overflow-y-auto p-2" role="listbox">
              {filteredCommands.length === 0 ? (
                <li className="rounded-lg px-3 py-2 text-sm text-slate-500">No matching commands</li>
              ) : (
                filteredCommands.map((item, index) => {
                  const isSelected = index === boundedIndex;
                  return (
                    <li key={item.id} role="presentation">
                      <button
                        id={`command-option-${item.id}`}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => selectCommand(index)}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left ${
                          isSelected ? "bg-sky-50" : "hover:bg-slate-100"
                        }`}
                      >
                        <span>
                          <span className="block text-sm font-medium text-slate-900">{item.title}</span>
                          <span className="block text-xs text-slate-600">{item.description}</span>
                        </span>
                        <kbd className="rounded bg-slate-200 px-1.5 py-0.5 text-xs text-slate-700">
                          {item.shortcut}
                        </kbd>
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        </div>
      ) : null}

      {toastMessage ? (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-xl border px-4 py-3 text-sm font-medium shadow-md ${t.toast}`}
          role="status"
          aria-live="polite"
        >
          {toastMessage}
        </div>
      ) : null}
    </>
  );
}
