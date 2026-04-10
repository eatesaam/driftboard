import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api';
import KanbanBoard, { Task } from '@/components/kanban/KanbanBoard';
import KpiCard from '@/components/dashboard/KpiCard';
import { FiCheckSquare, FiClock, FiList, FiTrendingUp } from 'react-icons/fi';
import styles from '@/styles/Home.module.css';
import { useRouter } from 'next/router';

export default function Home() {
  const qc = useQueryClient();
  const router = useRouter();
  const [selectedProject, setSelectedProject] = useState<number | ''>('');

  const { data: projects } = useQuery({ queryKey: ['projects'], queryFn: () => apiClient.get('/api/projects').then(r => r.data) });
  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['tasks', selectedProject],
    queryFn: () => apiClient.get('/api/tasks', { params: selectedProject ? { project_id: selectedProject } : {} }).then(r => r.data),
  });

  const reorderMut = useMutation({
    mutationFn: (d: { taskId: number; newStatus: string; newPosition: number }) => apiClient.patch('/api/tasks/reorder', d),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });

  const total = tasks.length;
  const done = tasks.filter((t: Task) => t.status === 'done').length;
  const inProgress = tasks.filter((t: Task) => t.status === 'in_progress').length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Board</h1>
          <p className={styles.subtitle}>Drag and drop tasks across columns</p>
        </div>
        <select className={styles.select} value={selectedProject} onChange={e => setSelectedProject(e.target.value ? Number(e.target.value) : '')}>
          <option value="">All Projects</option>
          {projects?.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>
      <div className={styles.kpis}>
        <KpiCard label="Total Tasks" value={total} icon={<FiList size={20} />} color="var(--color-primary)" />
        <KpiCard label="In Progress" value={inProgress} icon={<FiClock size={20} />} color="var(--color-warning)" />
        <KpiCard label="Completed" value={done} icon={<FiCheckSquare size={20} />} color="var(--color-success)" />
        <KpiCard label="Progress" value={`${pct}%`} icon={<FiTrendingUp size={20} />} color="var(--color-accent)" />
      </div>
      {isLoading ? <p>Loading...</p> : (
        <KanbanBoard tasks={tasks} onReorder={(taskId, s, p) => reorderMut.mutate({ taskId, newStatus: s, newPosition: p })} onTaskClick={(t) => router.push(`/tasks/${t.id}`)} />
      )}
    </div>
  );
}