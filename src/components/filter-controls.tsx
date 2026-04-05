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
                ? "bg-(--ui-title) text-(--ui-surface)"
                : "bg-(--ui-surface-soft) text-(--ui-text) hover:bg-(--ui-accent-bg)"
            }`}
          >
            {filter}
          </button>
        );
      })}
    </div>
  );
}
