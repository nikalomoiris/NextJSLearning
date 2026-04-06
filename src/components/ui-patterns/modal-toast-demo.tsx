"use client";

import { useTheme } from "@/components/theme-provider";
import { useEffect, useId, useRef, useState } from "react";
import { getThemeTokens, type UiTheme } from "./theme";

type ModalToastDemoProps = {
  theme?: UiTheme;
};

export function ModalToastDemo({ theme }: Readonly<ModalToastDemoProps>) {
  const { theme: globalTheme } = useTheme();
  const resolvedTheme = theme ?? globalTheme;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const dialogTitleId = useId();
  const dialogDescriptionId = useId();
  const t = getThemeTokens(resolvedTheme);

  useEffect(() => {
    if (!isModalOpen) {
      return;
    }

    inputRef.current?.focus();
  }, [isModalOpen]);

  useEffect(() => {
    if (!isModalOpen) {
      return;
    }

    const { style } = document.body;
    const previousOverflow = style.overflow;
    style.overflow = "hidden";

    return () => {
      style.overflow = previousOverflow;
    };
  }, [isModalOpen]);

  useEffect(() => {
    if (!toastMessage) {
      return;
    }

    const timer = globalThis.setTimeout(() => {
      setToastMessage(null);
    }, 2200);

    return () => globalThis.clearTimeout(timer);
  }, [toastMessage]);

  function closeModal() {
    setIsModalOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <>
      <section className={`rounded-2xl border p-5 shadow-sm ${t.sectionBorder} ${t.sectionBg}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className={`text-lg font-semibold ${t.title}`}>Modal + Toast</h3>
          <span className={`text-xs ${t.subtle}`}>Pattern: focused actions and feedback</span>
        </div>
        <p className="mt-3 text-sm text-slate-700">
          Use modals for short, high-impact flows. Use toasts for quick confirmations.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setIsModalOpen(true)}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${t.buttonPrimary}`}
            aria-haspopup="dialog"
          >
            Open modal
          </button>
          <button
            type="button"
            onClick={() => setToastMessage("Draft saved successfully")}
            className={`rounded-lg border px-4 py-2 text-sm font-medium ${t.buttonSecondary}`}
          >
            Trigger toast
          </button>
        </div>
      </section>

      {isModalOpen ? (
        <div className={`fixed inset-0 z-40 flex items-center justify-center px-4 ${t.overlayModal}`}>
          <dialog
            open
            className="relative m-0 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            aria-labelledby={dialogTitleId}
            aria-describedby={dialogDescriptionId}
          >
            <h4 id={dialogTitleId} className="text-lg font-semibold text-slate-900">
              Invite collaborator
            </h4>
            <p id={dialogDescriptionId} className="mt-2 text-sm text-slate-700">
              This modal demonstrates a focused action with obvious confirmation choices.
            </p>
            <div className="mt-4 grid gap-2">
              <label
                className="text-xs font-medium uppercase tracking-[0.15em] text-slate-500"
                htmlFor="invite-email"
              >
                Email
              </label>
              <input
                ref={inputRef}
                id="invite-email"
                type="email"
                className={`rounded-lg border px-3 py-2 text-sm outline-none ring-2 ring-transparent transition ${t.input}`}
                placeholder="teammate@example.com"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeModal}
                className={`rounded-lg border px-4 py-2 text-sm font-medium ${t.buttonSecondary}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  closeModal();
                  setToastMessage("Invite sent");
                }}
                className={`rounded-lg px-4 py-2 text-sm font-medium ${t.buttonPrimary}`}
              >
                Send invite
              </button>
            </div>
          </dialog>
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
