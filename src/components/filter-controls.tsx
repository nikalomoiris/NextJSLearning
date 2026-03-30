type Filter = "all" | "open" | "done";

type FilterControlsProps = {
  value: Filter;
  onChange: (next: Filter) => void;
};

const filters: Filter[] = ["all", "open", "done"];

export function FilterControls({ value, onChange }: FilterControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {filters.map((filter) => {
        const active = filter === value;

        return (
          <button
            key={filter}
            type="button"
            onClick={() => onChange(filter)}
            className={`rounded-full px-3 py-1 text-sm transition ${
              active
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {filter}
          </button>
        );
      })}
    </div>
  );
}
