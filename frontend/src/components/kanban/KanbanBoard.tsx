import { useState } from 'react';
import { DndContext, DragEndEvent, DragOverEvent, PointerSensor, useSensor, useSensors, closestCorners, DragOverlay, DragStartEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import KanbanColumn from './KanbanColumn';
import TaskCard from './TaskCard';
import styles from './KanbanBoard.module.css';

export interface Task {
  id: number; title: string; description?: string; status: string; priority: string;
  due_date?: string; position: number; project_id: number; assignee_id?: number; assignee_name?: string;
}

const COLUMNS = [
  { id: 'todo', label: 'To Do', color: 'var(--color-text-muted)' },
  { id: 'in_progress', label: 'In Progress', color: 'var(--color-primary)' },
  { id: 'done', label: 'Done', color: 'var(--color-success)' },
];

interface Props { tasks: Task[]; onReorder: (taskId: number, newStatus: string, newPosition: number) => void; onTaskClick?: (t: Task) => void; }

export default function KanbanBoard({ tasks, onReorder, onTaskClick }: Props) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const getColumnTasks = (status: string) => tasks.filter(t => t.status === status).sort((a, b) => a.position - b.position);

  const handleDragStart = (e: DragStartEvent) => {
    const t = tasks.find(t => t.id === Number(e.active.id));
    if (t) setActiveTask(t);
  };

  const handleDragEnd = (e: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = e;
    if (!over) return;
    const taskId = Number(active.id);
    const overId = String(over.id);
    // Determine target column
    let targetStatus = overId;
    let targetPosition = 0;
    if (!COLUMNS.find(c => c.id === overId)) {
      // Dropped on another task
      const overTask = tasks.find(t => t.id === Number(overId));
      if (overTask) { targetStatus = overTask.status; targetPosition = overTask.position; }
    } else {
      targetPosition = getColumnTasks(targetStatus).length;
    }
    onReorder(taskId, targetStatus, targetPosition);
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className={styles.board}>
        {COLUMNS.map(col => {
          const colTasks = getColumnTasks(col.id);
          return (
            <KanbanColumn key={col.id} id={col.id} label={col.label} color={col.color} count={colTasks.length}>
              <SortableContext items={colTasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                {colTasks.map(t => <TaskCard key={t.id} task={t} onClick={() => onTaskClick?.(t)} />)}
              </SortableContext>
            </KanbanColumn>
          );
        })}
      </div>
      <DragOverlay>{activeTask ? <TaskCard task={activeTask} /> : null}</DragOverlay>
    </DndContext>
  );
}