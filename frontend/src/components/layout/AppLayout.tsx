import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { FiLayout, FiFolder, FiUsers, FiMenu, FiX } from 'react-icons/fi';
import styles from './AppLayout.module.css';
import SupportFab from '@/components/ai/SupportFab';

const nav = [
  { label: 'Board', href: '/', icon: FiLayout },
  { label: 'Projects', href: '/projects', icon: FiFolder },
  { label: 'Team', href: '/team', icon: FiUsers },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  return (
    <div className={styles.shell}>
      <aside className={`${styles.sidebar} ${open ? styles.open : ''}`}>
        <div className={styles.brand}>
          <div className={styles.logo}>D</div>
          <span className={styles.brandName}>Driftboard</span>
          <button className={styles.closeBtn} onClick={() => setOpen(false)}><FiX size={20} /></button>
        </div>
        <nav className={styles.nav}>
          {nav.map(n => (
            <Link key={n.href} href={n.href} className={`${styles.navItem} ${router.pathname === n.href || (n.href !== '/' && router.pathname.startsWith(n.href)) ? styles.active : ''}`} onClick={() => setOpen(false)}>
              <n.icon size={18} /><span>{n.label}</span>
            </Link>
          ))}
        </nav>
        <div className={styles.userBlock}>
          <div className={styles.userAvatar}>A</div>
          <div><div className={styles.userName}>Admin</div><div className={styles.userRole}>Manager</div></div>
        </div>
      </aside>
      {open && <div className={styles.backdrop} onClick={() => setOpen(false)} />}
      <main className={styles.main}>
        <div className={styles.topBar}>
          <button className={styles.menuBtn} onClick={() => setOpen(true)}><FiMenu size={20} /></button>
        </div>
        {children}
      </main>
      <SupportFab />
    </div>
  );
}