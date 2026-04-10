import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { format } from 'date-fns';
import { FiCalendar } from 'react-icons/fi';
import styles from './TaskCard.module.css';
import type { Task } from './KanbanBoard';

const priorityColors: Record<string, string> = { high: 'var(--color-danger)', medium: 'var(--color-warning)', low: 'var(--color-success)' };

export default function TaskCard({ task, onClick }: { task: Task; onClick?: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className={styles.card} onClick={onClick}>
      <div className={styles.priorityBar} style={{ background: priorityColors[task.priority] || 'var(--color-text-muted)' }} />
      <div className={styles.body}>
        <div className={styles.title}>{task.title}</div>
        <div className={styles.meta}>
          <span className={styles.priority}>{task.priority}</span>
          {task.due_date && (
            <span className={styles.date}><FiCalendar size={12} /> {format(new Date(task.due_date), 'MMM d')}</span>
          )}
        </div>
        {task.assignee_name && <div className={styles.assignee}>{task.assignee_name}</div>}
      </div>
    </div>
  );
}