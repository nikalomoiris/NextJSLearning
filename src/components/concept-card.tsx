import { ReactNode } from "react";

type ConceptCardProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export function ConceptCard({ title, description, children }: ConceptCardProps) {
  return (
    <section className="rounded-2xl border border-sky-200 bg-white/90 p-6 shadow-sm backdrop-blur-sm">
      <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
      <p className="mt-2 text-sm text-slate-600">{description}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}
