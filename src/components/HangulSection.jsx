import { useState } from 'react';
import { VOWELS, CONSONANTS } from '../data/koreanData';
import { useSpeech } from '../hooks/useSpeech';
import styles from './HangulSection.module.css';

function HangulCard({ item, speak }) {
  const [playing, setPlaying] = useState(false);

  const handleClick = () => {
    setPlaying(true);
    speak(item.char);
    setTimeout(() => setPlaying(false), 1500);
  };

  return (
    <div className={`${styles.card} ${playing ? styles.playing : ''}`} onClick={handleClick}>
      <span className={styles.wave}>🔊</span>
      <div className={styles.char}>{item.char}</div>
      <div className={styles.rom}>[{item.rom}]</div>
      <div className={styles.ky}>{item.ky}</div>
      <div className={styles.read}>«{item.read}»</div>
    </div>
  );
}

export default function HangulSection() {
  const { speak } = useSpeech();

  return (
    <div className={styles.wrap}>
      <h2 className={styles.title}>Хангул Алфавити</h2>
      <p className={styles.desc}>Тамганы бас — ошол тамганын айтылышын угасың 🔊</p>

      <div className={styles.group}>
        <div className={styles.groupTitle}>Үндүү тыбыштар (모음 · Moeum)</div>
        <div className={styles.grid}>
          {VOWELS.map(v => <HangulCard key={v.char + v.rom} item={v} speak={speak} />)}
        </div>
      </div>

      <div className={styles.group}>
        <div className={styles.groupTitle}>Үнсүз тыбыштар (자음 · Jaeum)</div>
        <div className={styles.grid}>
          {CONSONANTS.map(c => <HangulCard key={c.char + c.rom} item={c} speak={speak} />)}
        </div>
      </div>
    </div>
  );
}
