import { useState, useMemo } from 'react';
import { VOCAB } from '../data/koreanData';
import { useSpeech } from '../hooks/useSpeech';
import styles from './VocabSection.module.css';

function VocabBrowse({ speak }) {
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState('Баары');

  const cats = useMemo(() => ['Баары', ...new Set(VOCAB.map(v => v.cat))], []);

  const filtered = useMemo(() => {
    let items = VOCAB;
    if (activeCat !== 'Баары') items = items.filter(v => v.cat === activeCat);
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(v =>
        v.kr.includes(search) || v.ky.toLowerCase().includes(q) || v.rom.includes(q)
      );
    }
    return items;
  }, [search, activeCat]);

  return (
    <div>
      <input
        className={styles.searchInput}
        type="text"
        placeholder="Сөз издөө (корейча же кыргызча)..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />
      <div className={styles.catRow}>
        {cats.map(cat => (
          <button
            key={cat}
            className={`${styles.catBtn} ${activeCat === cat ? styles.catActive : ''}`}
            onClick={() => setActiveCat(cat)}
          >
            {cat}
          </button>
        ))}
      </div>
      <div className={styles.count}>{filtered.length} сөз табылды</div>
      <div className={styles.vocabGrid}>
        {filtered.map((v, i) => (
          <VocabCard key={i} item={v} speak={speak} />
        ))}
      </div>
    </div>
  );
}

function VocabCard({ item, speak }) {
  const [playing, setPlaying] = useState(false);

  const handleClick = () => {
    setPlaying(true);
    speak(item.kr);
    setTimeout(() => setPlaying(false), 1500);
  };

  return (
    <div className={`${styles.vocabCard} ${playing ? styles.playing : ''}`} onClick={handleClick}>
      <span className={styles.catBadge}>{item.cat}</span>
      <div className={styles.kr}>{item.kr}</div>
      <div className={styles.rom}>[{item.rom}]</div>
      <div className={styles.ky}>{item.ky}</div>
      <button
        className={styles.speakBtn}
        onClick={e => { e.stopPropagation(); speak(item.kr); }}
      >
        🔊 Угуу
      </button>
    </div>
  );
}

function VocabQuiz({ speak }) {
  const [activeCat, setActiveCat] = useState('Баары');
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [result, setResult] = useState(null);
  const [question, setQuestion] = useState(null);

  const cats = useMemo(() => ['Баары', ...new Set(VOCAB.map(v => v.cat))], []);

  const pool = useMemo(() => {
    if (activeCat === 'Баары') return VOCAB;
    return VOCAB.filter(v => v.cat === activeCat);
  }, [activeCat]);

  const generateQuestion = (currentPool) => {
    if (currentPool.length < 4) return null;
    const shuffled = [...currentPool].sort(() => Math.random() - 0.5);
    const current = shuffled[0];
    const wrongs = shuffled.slice(1, 20).sort(() => Math.random() - 0.5).slice(0, 3).map(x => x.ky);
    const opts = [current.ky, ...wrongs].sort(() => Math.random() - 0.5);
    return { current, opts };
  };

  const [currentQ, setCurrentQ] = useState(() => generateQuestion(VOCAB));
  const [selectedOpt, setSelectedOpt] = useState(null);

  const nextQ = (newPool) => {
    const p = newPool || pool;
    setCurrentQ(generateQuestion(p));
    setAnswered(false);
    setResult(null);
    setSelectedOpt(null);
  };

  const handleAnswer = (opt) => {
    if (answered) return;
    setAnswered(true);
    setSelectedOpt(opt);
    const isOk = opt === currentQ.current.ky;
    if (isOk) {
      setCorrect(c => c + 1);
      setStreak(s => s + 1);
      setResult({ ok: true, text: '✅ Туура! Жарайсың!' });
      speak(currentQ.current.kr);
    } else {
      setWrong(w => w + 1);
      setStreak(0);
      setResult({ ok: false, text: '❌ Туура эмес. Туура жооп: ' + currentQ.current.ky });
      speak(currentQ.current.kr);
    }
  };

  const changeCat = (cat) => {
    setActiveCat(cat);
    const newPool = cat === 'Баары' ? VOCAB : VOCAB.filter(v => v.cat === cat);
    setCorrect(0); setWrong(0); setStreak(0);
    nextQ(newPool);
  };

  return (
    <div>
      <div className={styles.catRow}>
        {cats.map(cat => (
          <button key={cat} className={`${styles.catBtn} ${activeCat === cat ? styles.catActive : ''}`} onClick={() => changeCat(cat)}>{cat}</button>
        ))}
      </div>
      <div className={styles.quizWrap}>
        <div className={styles.scorebar}>
          <div className={styles.scoreItem}><div className={`${styles.scoreVal} ${styles.green}`}>{correct}</div><div className={styles.scoreLbl}>Туура</div></div>
          <div className={styles.scoreItem}><div className={`${styles.scoreVal} ${styles.red}`}>{wrong}</div><div className={styles.scoreLbl}>Туура эмес</div></div>
          <div className={styles.scoreItem}><div className={`${styles.scoreVal} ${styles.gold}`}>{streak}</div><div className={styles.scoreLbl}>Катар</div></div>
        </div>
        {currentQ ? (
          <>
            <div className={styles.quizQ} onClick={() => speak(currentQ.current.kr)}>
              <div className={styles.quizLabel}>БУЛ СӨЗДҮН МААНИСИ?</div>
              <div className={styles.quizKr}>{currentQ.current.kr}</div>
              <div className={styles.quizRom}>[{currentQ.current.rom}]</div>
              <div className={styles.quizHint}>👆 Таптасаң угасың</div>
            </div>
            {result && (
              <div className={`${styles.result} ${result.ok ? styles.resultOk : styles.resultFail}`}>
                {result.text}
              </div>
            )}
            <div className={styles.opts}>
              {currentQ.opts.map((opt, i) => {
                let cls = styles.opt;
                if (answered) {
                  if (opt === currentQ.current.ky) cls += ' ' + styles.optCorrect;
                  else if (opt === selectedOpt) cls += ' ' + styles.optWrong;
                }
                return <button key={i} className={cls} onClick={() => handleAnswer(opt)}>{opt}</button>;
              })}
            </div>
            {answered && (
              <button className={styles.nextBtn} onClick={() => nextQ()}>Кийинки →</button>
            )}
          </>
        ) : (
          <div className={styles.quizQ}><div className={styles.quizKr}>Аз сөз!</div></div>
        )}
      </div>
    </div>
  );
}

export default function VocabSection() {
  const { speak } = useSpeech();
  const [mode, setMode] = useState('browse');

  return (
    <div>
      <h2 className={styles.title}>Корей Сөздүгү</h2>
      <p className={styles.desc}>Сөздү бас — үнүн угасың 🔊 · Корей тилинде үйрөнүү керек болгон бардык негизги сөздөр</p>
      <div className={styles.modeTabs}>
        <button className={`${styles.modeTab} ${mode === 'browse' ? styles.modeActive : ''}`} onClick={() => setMode('browse')}>📖 Карап чык</button>
        <button className={`${styles.modeTab} ${mode === 'quiz' ? styles.modeActive : ''}`} onClick={() => setMode('quiz')}>🎯 Сөз тести</button>
      </div>
      {mode === 'browse' ? <VocabBrowse speak={speak} /> : <VocabQuiz speak={speak} />}
    </div>
  );
}
