import { NATIVE_NUMS, SINO_NUMS } from '../data/koreanData';
import { useSpeech } from '../hooks/useSpeech';
import styles from './NumbersSection.module.css';

function NumRow({ item, speak }) {
  return (
    <div className={styles.row} onClick={() => speak(item.kr)}>
      <div className={styles.digit}>{item.n.toLocaleString()}</div>
      <div>
        <div className={styles.kr}>{item.kr}</div>
        <div className={styles.rom}>[{item.rom}]</div>
        <div className={styles.ky}>{item.ky}</div>
      </div>
    </div>
  );
}

export default function NumbersSection() {
  const { speak } = useSpeech();

  return (
    <div>
      <h2 className={styles.title}>Корей Сандары</h2>
      <p className={styles.desc}>Корей тилинде эки түрдүү сандоо системасы бар. Санга бас — үнүн угасың 🔊</p>
      <div className={styles.grid}>
        <div>
          <div className={styles.groupTitle}>🌸 Жергиликтүү сандар (순우리말)</div>
          <div className={styles.list}>
            {NATIVE_NUMS.map(n => <NumRow key={n.n + 'n'} item={n} speak={speak} />)}
          </div>
        </div>
        <div>
          <div className={styles.groupTitle}>📐 Кытай-корей сандары (한자어)</div>
          <div className={styles.list}>
            {SINO_NUMS.map(n => <NumRow key={n.n + 's'} item={n} speak={speak} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
