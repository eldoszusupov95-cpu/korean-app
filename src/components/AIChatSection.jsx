import { useState, useRef, useEffect } from 'react';
import styles from './AIChatSection.module.css';

const SCENARIOS = [
  { id: 'cafe', label: '☕ Кафеде', prompt: 'Бир корей кафесиндесиң. Кардар катары меню сура, заказ кыл. Кыргыз тилинде жооп бергенде, корейча туура жолун кошуп жаз.' },
  { id: 'intro', label: '👋 Тааныштыруу', prompt: 'Корей досуң менен биринчи жолу жолугушуп жатасың. Таанышып, ат, жаш, кайдан экениңди сура.' },
  { id: 'shop', label: '🛍 Дүкөндө', prompt: 'Корей базарында жүрөсүң. Баасын сура, соода сат. Оңдоо менен кошо сүйлөшөбүз.' },
  { id: 'directions', label: '🗺 Жол сура', prompt: 'Сеул шаарында жоголуп калдың. Метро же маанилүү жерге жол сура.' },
  { id: 'free', label: '💬 Эркин сүйлөш', prompt: 'Корей тилин үйрөнүп жаткан студент менен кыргыз жана корей тилдеринде сүйлөш. Каталарды оңдоп, үйрөт.' },
];

const SYSTEM = `Сен корей тили мугалимисиң. Колдонуучу менен кыргыз жана корей тилдеринде сүйлөшөсүң.

Эрежелер:
1. Корейче сүйлөмдүн жанына кашаада кыргызча котормосун жаз
2. Колдонуучунун корейче каталарын жумшак оңдо
3. Жаңы сөздөрдү романизация менен бир ([ ]) ичинде жаз
4. Суроолорду жай, жөнөкөй тилде бер
5. Жооптун аягында бир суроо бер же кандай улантуу керектигин айт
6. Эмодзи колдон — аралашма достук тутун`;

export default function AIChatSection() {
  const [scenario, setScenario] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startScenario = async (sc) => {
    setScenario(sc);
    setMessages([]);
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: SYSTEM + '\n\nСценарий: ' + sc.prompt,
          messages: [{ role: 'user', content: 'Баштайлы!' }],
        }),
      });
      const data = await res.json();
      const text = data.content?.find(b => b.type === 'text')?.text || '';
      setMessages([{ role: 'assistant', text }]);
    } catch (e) {
      setError('Туташуу ката кетти. Кайра аракет кылыңыз.');
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    const newMessages = [...messages, { role: 'user', text: userMsg }];
    setMessages(newMessages);
    setLoading(true);
    setError(null);

    try {
      const apiMessages = newMessages.map(m => ({
        role: m.role,
        content: m.text,
      }));

      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: SYSTEM + '\n\nСценарий: ' + scenario.prompt,
          messages: apiMessages,
        }),
      });
      const data = await res.json();
      const text = data.content?.find(b => b.type === 'text')?.text || '';
      setMessages(prev => [...prev, { role: 'assistant', text }]);
    } catch (e) {
      setError('Ката кетти. Кайра аракет кылыңыз.');
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!scenario) {
    return (
      <div className={styles.wrap}>
        <h2 className={styles.title}>🤖 AI менен сүйлөш</h2>
        <p className={styles.desc}>Реалдуу корей тилинде сүйлөшүп үйрөн. Сценарий тандап, баштайлы!</p>
        <div className={styles.scenarios}>
          {SCENARIOS.map(sc => (
            <button key={sc.id} className={styles.scenarioBtn} onClick={() => startScenario(sc)}>
              <span className={styles.scenarioLabel}>{sc.label}</span>
              <span className={styles.scenarioArrow}>→</span>
            </button>
          ))}
        </div>
        <div className={styles.tip}>
          💡 AI корейче жазасаң оңдоп, котормосун жана жаңы сөздөрдү үйрөтөт
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.chatHeader}>
        <button className={styles.backBtn} onClick={() => setScenario(null)}>← Артка</button>
        <div className={styles.chatTitle}>{scenario.label}</div>
        <button className={styles.resetBtn} onClick={() => startScenario(scenario)}>🔄</button>
      </div>

      <div className={styles.chatBox}>
        {messages.map((msg, i) => (
          <div key={i} className={`${styles.bubble} ${msg.role === 'user' ? styles.userBubble : styles.aiBubble}`}>
            {msg.role === 'assistant' && <div className={styles.aiLabel}>🤖 Мугалим</div>}
            <div className={styles.bubbleText}>{msg.text}</div>
          </div>
        ))}
        {loading && (
          <div className={`${styles.bubble} ${styles.aiBubble}`}>
            <div className={styles.aiLabel}>🤖 Мугалим</div>
            <div className={styles.typing}>
              <span /><span /><span />
            </div>
          </div>
        )}
        {error && <div className={styles.error}>{error}</div>}
        <div ref={bottomRef} />
      </div>

      <div className={styles.inputRow}>
        <textarea
          ref={inputRef}
          className={styles.input}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Корейче же кыргызча жаз... (Enter = жибер)"
          rows={2}
          disabled={loading}
        />
        <button className={styles.sendBtn} onClick={sendMessage} disabled={loading || !input.trim()}>
          {loading ? '⏳' : '➤'}
        </button>
      </div>

      <div className={styles.quickPhrases}>
        {['안녕하세요', '감사합니다', '모르겠어요', '다시 말해 주세요'].map(p => (
          <button key={p} className={styles.quickBtn} onClick={() => setInput(p)}>{p}</button>
        ))}
      </div>
    </div>
  );
}
