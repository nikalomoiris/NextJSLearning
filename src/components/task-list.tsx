// Reusing a type alias keeps the component contract explicit and readable.
type Task = {
  id: number;
  title: string;
  done: boolean;
};

// `tasks: Task[]` means this prop must be an array where every item matches Task.
type TaskListProps = {
  tasks: Task[];
  onToggle: (id: number) => void;
};

export function TaskList({ tasks, onToggle }: Readonly<TaskListProps>) {
  if (tasks.length === 0) {
    return <p className="text-sm text-(--ui-muted)">No tasks for this filter.</p>;
  }

  return (
    <ul className="space-y-2">
      {tasks.map((task) => (
        <li
          key={task.id}
          className="flex items-center justify-between rounded-xl border border-(--ui-border) bg-(--ui-surface) px-3 py-2"
        >
          <button
            type="button"
            onClick={() => onToggle(task.id)}
            className="mr-3 h-5 w-5 rounded border border-(--ui-border-strong) text-xs text-(--ui-text)"
            aria-label={task.done ? "Mark as open" : "Mark as done"}
          >
            {task.done ? "✓" : ""}
          </button>
          <span
            className={`flex-1 text-sm ${
              task.done ? "text-(--ui-muted) line-through" : "text-(--ui-text)"
            }`}
          >
            {task.title}
          </span>
        </li>
      ))}
    </ul>
  );
}
