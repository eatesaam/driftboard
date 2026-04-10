import { useDroppable } from '@dnd-kit/core';
import styles from './KanbanColumn.module.css';

interface Props { id: string; label: string; color: string; count: number; children: React.ReactNode; }
export default function KanbanColumn({ id, label, color, count, children }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div ref={setNodeRef} className={`${styles.column} ${isOver ? styles.over : ''}`}>
      <div className={styles.header}>
        <span className={styles.dot} style={{ background: color }} />
        <span className={styles.label}>{label}</span>
        <span className={styles.count}>{count}</span>
      </div>
      <div className={styles.list}>{children}</div>
    </div>
  );
}