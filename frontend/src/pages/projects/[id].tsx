import { useRouter } from 'next/router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api';
import KanbanBoard from '@/components/kanban/KanbanBoard';
import Link from 'next/link';
import { FiArrowLeft, FiPlus } from 'react-icons/fi';
import { useState } from 'react';
import styles from '@/styles/ProjectDetail.module.css';

export default function ProjectDetail() {
  const router = useRouter();
  const { id } = router.query;
  const qc = useQueryClient();
  const { data: project, isLoading } = useQuery({
    queryKey: ['project', id], queryFn: () => apiClient.get(`/api/projects/${id}`).then(r => r.data), enabled: !!id,
  });
  const { data: members = [] } = useQuery({ queryKey: ['members'], queryFn: () => apiClient.get('/api/members').then(r => r.data) });
  const { data: progress } = useQuery({
    queryKey: ['progress', id], queryFn: () => apiClient.get(`/api/projects/${id}/progress`).then(r => r.data), enabled: !!id,
  });

  const reorderMut = useMutation({
    mutationFn: (d: any) => apiClient.patch('/api/tasks/reorder', d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['project', id] }); },
  });

  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [assigneeId, setAssigneeId] = useState<number | ''>('');
  const createMut = useMutation({
    mutationFn: (d: any) => apiClient.post('/api/tasks', d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['project', id] }); setShowAdd(false); setTitle(''); },
  });

  if (isLoading || !project) return <p>Loading...</p>;

  return (
    <div>
      <Link href="/projects" className={styles.back}><FiArrowLeft size={16} /> Back to Projects</Link>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{project.name}</h1>
          <p className={styles.subtitle}>{project.description}</p>
        </div>
        <button className={styles.btn} onClick={() => setShowAdd(!showAdd)}><FiPlus size={16} /> Add Task</button>
      </div>
      {progress && (
        <div className={styles.progressWrap}>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: `${progress.percent}%` }} />
          </div>
          <span className={styles.progressLabel}>{progress.percent}% complete ({progress.done}/{progress.total})</span>
        </div>
      )}
      {showAdd && (
        <div className={styles.form}>
          <input className={styles.input} placeholder="Task title" value={title} onChange={e => setTitle(e.target.value)} />
          <select className={styles.select} value={priority} onChange={e => setPriority(e.target.value)}>
            <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
          </select>
          <select className={styles.select} value={assigneeId} onChange={e => setAssigneeId(e.target.value ? Number(e.target.value) : '')}>
            <option value="">Unassigned</option>
            {members.map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <button className={styles.btn} onClick={() => createMut.mutate({ title, priority, project_id: id, assignee_id: assigneeId || null })} disabled={!title}>Add</button>
        </div>
      )}
      <KanbanBoard
        tasks={project.tasks || []}
        onReorder={(taskId, s, p) => reorderMut.mutate({ taskId, newStatus: s, newPosition: p })}
        onTaskClick={(t) => router.push(`/tasks/${t.id}`)}
      />
    </div>
  );
}