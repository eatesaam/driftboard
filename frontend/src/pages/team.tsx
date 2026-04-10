import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api';
import { useState } from 'react';
import { FiPlus, FiUser } from 'react-icons/fi';
import styles from '@/styles/Team.module.css';

export default function Team() {
  const qc = useQueryClient();
  const { data: members = [] } = useQuery({ queryKey: ['members'], queryFn: () => apiClient.get('/api/members').then(r => r.data) });
  const { data: tasks = [] } = useQuery({ queryKey: ['tasks'], queryFn: () => apiClient.get('/api/tasks').then(r => r.data) });
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const createMut = useMutation({
    mutationFn: (d: any) => apiClient.post('/api/members', d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['members'] }); setShowForm(false); setName(''); setEmail(''); },
  });

  const getTaskCount = (memberId: number) => tasks.filter((t: any) => t.assignee_id === memberId).length;

  return (
    <div>
      <div className={styles.header}>
        <div><h1 className={styles.title}>Team</h1><p className={styles.subtitle}>Manage team members</p></div>
        <button className={styles.btn} onClick={() => setShowForm(!showForm)}><FiPlus size={16} /> Add Member</button>
      </div>
      {showForm && (
        <div className={styles.form}>
          <input className={styles.input} placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
          <input className={styles.input} placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
          <button className={styles.btn} onClick={() => createMut.mutate({ name, email })} disabled={!name || !email}>Add</button>
        </div>
      )}
      <div className={styles.grid}>
        {members.map((m: any) => (
          <div key={m.id} className={styles.card}>
            <div className={styles.avatar}>{m.name.charAt(0)}</div>
            <div className={styles.cardName}>{m.name}</div>
            <div className={styles.cardEmail}>{m.email}</div>
            <div className={styles.taskBadge}>{getTaskCount(m.id)} tasks</div>
          </div>
        ))}
      </div>
    </div>
  );
}