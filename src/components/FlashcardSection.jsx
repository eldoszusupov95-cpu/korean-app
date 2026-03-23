import { useState, useEffect, useRef, useCallback } from 'react';
import { VOCAB, PHRASES } from '../data/koreanData';
import { useSpeech } from '../hooks/useSpeech';
import styles from './FlashcardSection.module.css';

const POOLS = {
  vocab: VOCAB,
  phrases: PHRASES,
  mixed: [...VOCAB, ...PHRASES],
};

const SPEEDS = [
  { label: '3 сек', ms: 3000 },
  { label: '5 сек', ms: 5000 },
  { label: '8 сек', ms: 8000 },
  { label: '12 сек', ms: 12000 },
];

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

export default function FlashcardSection() {
  const { speak } = useSpeech();
  const [pool, setPool] = useState('vocab');
  const [speedIdx, setSpeedIdx] = useState(1);
  const [running, setRunning] = useState(false);
  const [sleepMode, setSleepMode] = useState(false);
  const [cards, setCards] = useState(() => shuffle(VOCAB));
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef(null);
  const progressRef = useRef(null);
  const startTimeRef = useRef(null);

  const current = cards[idx % cards.length];

  const next = useCallback(() => {
    setFlipped(false);
    setProgress(0);
    setIdx(i => i + 1);
    setTimeout(() => {
      const c = cards[(idx + 1) % cards.length];
      speak(c.kr);
      setFlipped(true);
    }, 300);
  }, [cards, idx, speak]);

  const startAuto = useCallback(() => {
    setRunning(true);
    speak(current.kr);
    setFlipped(true);
  }, [current, speak]);

  const stopAuto = useCallback(() => {
    setRunning(false);
    setFlipped(false);
    setProgress(0);
    clearTimeout(timerRef.current);
    cancelAnimationFrame(progressRef.current);
  }, []);

  // progress bar animation + auto-next
  useEffect(() => {
    if (!running) return;
    const speed = SPEEDS[speedIdx].ms;
    startTimeRef.current = Date.now();

    const animProgress = () => {
      const elapsed = Date.now() - startTimeRef.current;
      const pct = Math.min((elapsed / speed) * 100, 100);
      setProgress(pct);
      if (pct < 100) {
        progressRef.current = requestAnimationFrame(animProgress);
      }
    };
    progressRef.current = requestAnimationFrame(animProgress);

    timerRef.current = setTimeout(() => {
      next();
    }, speed);

    return () => {
      clearTimeout(timerRef.current);
      cancelAnimationFrame(progressRef.current);
    };
  }, [running, idx, speedIdx, next]);

  const changePool = (p) => {
    stopAuto();
    setPool(p);
    setCards(shuffle(POOLS[p]));
    setIdx(0);
    setFlipped(false);
  };

  const handleFlip = () => {
    if (!flipped) {
      speak(current.kr);
      setFlipped(true);
    }
  };

  const card = current;

  return (
    <div className={`${styles.wrap} ${sleepMode ? styles.sleepMode : ''}`}>
      {/* Header controls */}
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>
            {sleepMode ? '🌙 Уктоо режими' : '⚡ Автоматтык флэшкарт'}
          </h2>
          <p className={styles.desc}>
            {sleepMode
              ? 'Уктап жатканда корей сөздөрүн угуп үйрөн'
              : 'Сөздөр автоматтык алмашат — угуп, эстеп кал'}
          </p>
        </div>
        <button
          className={`${styles.sleepBtn} ${sleepMode ? styles.sleepActive : ''}`}
          onClick={() => { setSleepMode(s => !s); if (!running) startAuto(); }}
        >
          {sleepMode ? '☀️ Жарык режим' : '🌙 Уктоо'}
        </button>
      </div>

      {/* Pool selector */}
      <div className={styles.poolRow}>
        {[['vocab', '📚 Сөздөр'], ['phrases', '💬 Сүйлөмдөр'], ['mixed', '🎲 Аралаш']].map(([id, lbl]) => (
          <button key={id} className={`${styles.poolBtn} ${pool === id ? styles.poolActive : ''}`} onClick={() => changePool(id)}>{lbl}</button>
        ))}
      </div>

      {/* Speed selector */}
      <div className={styles.speedRow}>
        <span className={styles.speedLabel}>Ылдамдык:</span>
        {SPEEDS.map((s, i) => (
          <button key={i} className={`${styles.speedBtn} ${speedIdx === i ? styles.speedActive : ''}`} onClick={() => setSpeedIdx(i)}>{s.label}</button>
        ))}
      </div>

      {/* Progress bar */}
      {running && (
        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{ width: progress + '%' }} />
        </div>
      )}

      {/* Card */}
      <div className={`${styles.card} ${flipped ? styles.cardFlipped : ''}`} onClick={handleFlip}>
        {!flipped ? (
          <div className={styles.cardFront}>
            <div className={styles.tapHint}>👆 Таптасаң угасың</div>
            <div className={styles.cardKr}>{card.kr}</div>
            <div className={styles.cardRom}>[{card.rom}]</div>
          </div>
        ) : (
          <div className={styles.cardBack}>
            <div className={styles.cardKr}>{card.kr}</div>
            <div className={styles.cardRom}>[{card.rom}]</div>
            <div className={styles.cardKy}>{card.ky}</div>
            <div className={styles.speakAnim}>🔊</div>
          </div>
        )}
      </div>

      {/* Counter */}
      <div className={styles.counter}>
        {(idx % cards.length) + 1} / {cards.length}
      </div>

      {/* Controls */}
      <div className={styles.controls}>
        <button className={styles.ctrlBtn} onClick={() => { setIdx(i => Math.max(0, i - 1)); setFlipped(false); }}>← Артка</button>
        {running ? (
          <button className={`${styles.ctrlBtn} ${styles.stopBtn}`} onClick={stopAuto}>⏸ Токтот</button>
        ) : (
          <button className={`${styles.ctrlBtn} ${styles.startBtn}`} onClick={startAuto}>▶ Баштоо</button>
        )}
        <button className={styles.ctrlBtn} onClick={next}>Кийинки →</button>
      </div>

      {/* Shuffle */}
      <button className={styles.shuffleBtn} onClick={() => { setCards(shuffle(POOLS[pool])); setIdx(0); setFlipped(false); }}>
        🔀 Аралаштыр
      </button>
    </div>
  );
}
