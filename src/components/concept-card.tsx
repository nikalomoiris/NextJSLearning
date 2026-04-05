import { ReactNode } from "react";

type ConceptCardProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export function ConceptCard({ title, description, children }: Readonly<ConceptCardProps>) {
  return (
    <section className="rounded-2xl border border-(--ui-border) bg-(--ui-surface)/90 p-6 shadow-sm backdrop-blur-sm">
      <h2 className="text-xl font-semibold text-(--ui-title)">{title}</h2>
      <p className="mt-2 text-sm text-(--ui-muted)">{description}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}
