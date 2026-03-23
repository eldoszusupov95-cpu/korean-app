import { useState, useCallback } from 'react';
import { VOWELS, CONSONANTS, VOCAB, PHRASES } from '../data/koreanData';
import { useSpeech } from '../hooks/useSpeech';
import styles from './QuizSection.module.css';

const MODES = [
  { id: 'hangul', label: '🔤 Хангул' },
  { id: 'vocab', label: '📚 Сөздөр' },
  { id: 'phrase', label: '💬 Сүйлөмдөр' },
];

function getPool(mode) {
  if (mode === 'hangul') return [...VOWELS, ...CONSONANTS];
  if (mode === 'vocab') return VOCAB;
  return PHRASES;
}

function buildQuestion(mode) {
  const items = getPool(mode);
  const shuffled = [...items].sort(() => Math.random() - 0.5);
  const current = shuffled[0];
  const key = current.char || current.kr;
  const correctAnswer = current.ky;
  const wrongs = shuffled.slice(1, 25).sort(() => Math.random() - 0.5).slice(0, 3).map(x => x.ky);
  const opts = [correctAnswer, ...wrongs].sort(() => Math.random() - 0.5);
  let label, sub;
  if (mode === 'hangul') { label = 'БУЛ ТАМГА КАНДАЙЧА ОКУЛАТ?'; sub = 'Тамганы бассаң үнүн угасың'; }
  else if (mode === 'vocab') { label = 'БУЛ СӨЗДҮН МААНИСИ?'; sub = 'Сөздү бассаң угасың'; }
  else { label = 'БУЛ СҮЙЛӨМДҮН МААНИСИ?'; sub = 'Сүйлөмдү бассаң угасың'; }
  return { current, key, correctAnswer, opts, label, sub };
}

export default function QuizSection() {
  const { speak } = useSpeech();
  const [mode, setMode] = useState('hangul');
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [result, setResult] = useState(null);
  const [selected, setSelected] = useState(null);
  const [q, setQ] = useState(() => buildQuestion('hangul'));

  const nextQ = useCallback((newMode) => {
    const m = newMode || mode;
    setQ(buildQuestion(m));
    setAnswered(false);
    setResult(null);
    setSelected(null);
  }, [mode]);

  const changeMode = (m) => {
    setMode(m);
    setCorrect(0); setWrong(0); setStreak(0);
    setQ(buildQuestion(m));
    setAnswered(false); setResult(null); setSelected(null);
  };

  const handleAnswer = (opt) => {
    if (answered) return;
    setAnswered(true);
    setSelected(opt);
    const isOk = opt === q.correctAnswer;
    if (isOk) {
      setCorrect(c => c + 1);
      setStreak(s => s + 1);
      setResult({ ok: true, text: '✅ Туура! Жарайсың!' });
    } else {
      setWrong(w => w + 1);
      setStreak(0);
      setResult({ ok: false, text: '❌ Туура эмес. Туура жооп: ' + q.correctAnswer });
    }
    speak(q.key);
  };

  return (
    <div>
      <h2 className={styles.title}>Тест</h2>
      <p className={styles.desc}>Канча туура жоопторсуң?</p>
      <div className={styles.modeTabs}>
        {MODES.map(m => (
          <button key={m.id} className={`${styles.modeTab} ${mode === m.id ? styles.modeActive : ''}`} onClick={() => changeMode(m.id)}>{m.label}</button>
        ))}
      </div>
      <div className={styles.container}>
        <div className={styles.scorebar}>
          <div className={styles.scoreItem}><div className={`${styles.scoreVal} ${styles.green}`}>{correct}</div><div className={styles.scoreLbl}>Туура</div></div>
          <div className={styles.scoreItem}><div className={`${styles.scoreVal} ${styles.red}`}>{wrong}</div><div className={styles.scoreLbl}>Туура эмес</div></div>
          <div className={styles.scoreItem}><div className={`${styles.scoreVal} ${styles.gold}`}>{streak}</div><div className={styles.scoreLbl}>Катар</div></div>
        </div>
        <div className={styles.question} onClick={() => speak(q.key)}>
          <div className={styles.qLabel}>{q.label}</div>
          <div className={styles.qChar}>{q.key}</div>
          <div className={styles.qSub}>{q.sub}</div>
        </div>
        {result && (
          <div className={`${styles.result} ${result.ok ? styles.resultOk : styles.resultFail}`}>{result.text}</div>
        )}
        <div className={styles.opts}>
          {q.opts.map((opt, i) => {
            let cls = styles.opt;
            if (answered) {
              if (opt === q.correctAnswer) cls += ' ' + styles.optCorrect;
              else if (opt === selected) cls += ' ' + styles.optWrong;
            }
            return <button key={i} className={cls} onClick={() => handleAnswer(opt)}>{opt}</button>;
          })}
        </div>
        {answered && (
          <button className={styles.nextBtn} onClick={() => nextQ()}>Кийинки →</button>
        )}
      </div>
    </div>
  );
}
