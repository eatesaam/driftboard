import { useRouter } from 'next/router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FiArrowLeft, FiTrash2, FiSave } from 'react-icons/fi';
import styles from '@/styles/TaskDetail.module.css';

export default function TaskDetail() {
  const router = useRouter();
  const { id } = router.query;
  const qc = useQueryClient();
  const { data: task, isLoading } = useQuery({ queryKey: ['task', id], queryFn: () => apiClient.get(`/api/tasks/${id}`).then(r => r.data), enabled: !!id });
  const { data: members = [] } = useQuery({ queryKey: ['members'], queryFn: () => apiClient.get('/api/members').then(r => r.data) });

  const [form, setForm] = useState<any>({});
  useEffect(() => { if (task) setForm(task); }, [task]);

  const updateMut = useMutation({
    mutationFn: (d: any) => apiClient.put(`/api/tasks/${id}`, d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['task', id] }); qc.invalidateQueries({ queryKey: ['tasks'] }); },
  });
  const deleteMut = useMutation({
    mutationFn: () => apiClient.delete(`/api/tasks/${id}`),
    onSuccess: () => router.push('/'),
  });

  if (isLoading || !form.id) return <p>Loading...</p>;

  return (
    <div>
      <Link href="/" className={styles.back}><FiArrowLeft size={16} /> Back to Board</Link>
      <div className={styles.gradientHeader}>
        <h1 className={styles.headerTitle}>{form.title}</h1>
        <span className={styles.badge}>{form.status?.replace('_', ' ')}</span>
      </div>
      <div className={styles.card}>
        <div className={styles.field}>
          <label>Title</label>
          <input className={styles.input} value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} />
        </div>
        <div className={styles.field}>
          <label>Description</label>
          <textarea className={styles.textarea} value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className={styles.row}>
          <div className={styles.field}>
            <label>Status</label>
            <select className={styles.input} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              <option value="todo">To Do</option><option value="in_progress">In Progress</option><option value="done">Done</option>
            </select>
          </div>
          <div className={styles.field}>
            <label>Priority</label>
            <select className={styles.input} value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
          </div>
        </div>
        <div className={styles.row}>
          <div className={styles.field}>
            <label>Due Date</label>
            <input type="date" className={styles.input} value={form.due_date?.split('T')[0] || ''} onChange={e => setForm({ ...form, due_date: e.target.value || null })} />
          </div>
          <div className={styles.field}>
            <label>Assignee</label>
            <select className={styles.input} value={form.assignee_id || ''} onChange={e => setForm({ ...form, assignee_id: e.target.value ? Number(e.target.value) : null })}>
              <option value="">Unassigned</option>
              {members.map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
        </div>
        <div className={styles.actions}>
          <button className={styles.btnSave} onClick={() => updateMut.mutate(form)}><FiSave size={14} /> Save</button>
          <button className={styles.btnDelete} onClick={() => { if (confirm('Delete?')) deleteMut.mutate(); }}><FiTrash2 size={14} /> Delete</button>
        </div>
      </div>
    </div>
  );
}