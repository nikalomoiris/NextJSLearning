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

export function TaskList({ tasks, onToggle }: TaskListProps) {
  if (tasks.length === 0) {
    return <p className="text-sm text-slate-500">No tasks for this filter.</p>;
  }

  return (
    <ul className="space-y-2">
      {tasks.map((task) => (
        <li
          key={task.id}
          className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2"
        >
          <button
            type="button"
            onClick={() => onToggle(task.id)}
            className="mr-3 h-5 w-5 rounded border border-slate-400 text-xs"
            aria-label={task.done ? "Mark as open" : "Mark as done"}
          >
            {task.done ? "✓" : ""}
          </button>
          <span
            className={`flex-1 text-sm ${
              task.done ? "text-slate-400 line-through" : "text-slate-800"
            }`}
          >
            {task.title}
          </span>
        </li>
      ))}
    </ul>
  );
}
