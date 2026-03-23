import { useState } from 'react';
import { PHRASES } from '../data/koreanData';
import { useSpeech } from '../hooks/useSpeech';
import styles from './PhrasesSection.module.css';

export default function PhrasesSection() {
  const { speak } = useSpeech();
  const [playing, setPlaying] = useState(null);

  const handleClick = (index, kr) => {
    setPlaying(index);
    speak(kr);
    setTimeout(() => setPlaying(null), 2000);
  };

  return (
    <div>
      <h2 className={styles.title}>Негизги Сүйлөмдөр</h2>
      <p className={styles.desc}>Сүйлөмгө бас — корейча айтылышын угасың 🔊</p>
      <div className={styles.list}>
        {PHRASES.map((p, i) => (
          <div
            key={i}
            className={`${styles.card} ${playing === i ? styles.playing : ''}`}
            onClick={() => handleClick(i, p.kr)}
          >
            <div className={styles.num}>{String(i + 1).padStart(2, '0')}</div>
            <div className={styles.content}>
              <div className={styles.kr}>{p.kr}</div>
              <div className={styles.rom}>{p.rom}</div>
              <div className={styles.ky}>{p.ky}</div>
            </div>
            <div className={styles.playIcon}>🔊</div>
          </div>
        ))}
      </div>
    </div>
  );
}
