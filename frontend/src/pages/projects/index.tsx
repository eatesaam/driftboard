import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api';
import Link from 'next/link';
import { useState } from 'react';
import { FiPlus, FiFolder } from 'react-icons/fi';
import styles from '@/styles/Projects.module.css';

export default function Projects() {
  const qc = useQueryClient();
  const { data: projects = [] } = useQuery({ queryKey: ['projects'], queryFn: () => apiClient.get('/api/projects').then(r => r.data) });
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const createMut = useMutation({
    mutationFn: (d: any) => apiClient.post('/api/projects', d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['projects'] }); setShowForm(false); setName(''); setDesc(''); },
  });

  return (
    <div>
      <div className={styles.header}>
        <div><h1 className={styles.title}>Projects</h1><p className={styles.subtitle}>Manage your project groups</p></div>
        <button className={styles.btn} onClick={() => setShowForm(!showForm)}><FiPlus size={16} /> New Project</button>
      </div>
      {showForm && (
        <div className={styles.form}>
          <input className={styles.input} placeholder="Project name" value={name} onChange={e => setName(e.target.value)} />
          <input className={styles.input} placeholder="Description" value={desc} onChange={e => setDesc(e.target.value)} />
          <button className={styles.btn} onClick={() => createMut.mutate({ name, description: desc })} disabled={!name}>Create</button>
        </div>
      )}
      <div className={styles.grid}>
        {projects.map((p: any) => (
          <Link key={p.id} href={`/projects/${p.id}`} className={styles.card}>
            <div className={styles.cardIcon}><FiFolder size={20} /></div>
            <div className={styles.cardName}>{p.name}</div>
            <div className={styles.cardDesc}>{p.description || 'No description'}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}