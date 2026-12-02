// src/components/Quadrant.jsx
import TaskCard from "./TaskCard";

export default function Quadrant({
  title,
  tasks,
  urgent,
  important,
  onDragStart,
  onDrop,
  onDragOver,
  bgClass,
  count,
}) {
  return (
    <section
      className={`relative p-4 rounded-lg shadow-lg ${bgClass} transition-colors`}
      onDrop={(e) => onDrop(e, urgent, important)}
      onDragOver={onDragOver}
    >
      <h2 className="text-lg font-medium mb-2">{title}</h2>
      <span className="text-sm text-gray-700 dark:text-gray-300">
        {count} tarea{count !== 1 ? "s" : ""}
      </span>
      <div className="mt-2 space-y-2">
        {tasks.map((t) => (
          <TaskCard
            key={t.id}
            task={t}
            draggable
            onDragStart={(e) => onDragStart(e, t.id)}
          />
        ))}
        {tasks.length === 0 && (
          <p className="text-sm text-gray-500 dark:text-gray-400 italic">
            Sin tareas
          </p>
        )}
      </div>
    </section>
  );
}
