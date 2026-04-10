import styles from './KpiCard.module.css';

interface Props { label: string; value: string | number; icon: React.ReactNode; color: string; }
export default function KpiCard({ label, value, icon, color }: Props) {
  return (
    <div className={styles.card}>
      <div><div className={styles.label}>{label}</div><div className={styles.value}>{value}</div></div>
      <div className={styles.iconWrap} style={{ background: color + '22', color }}>{icon}</div>
    </div>
  );
}