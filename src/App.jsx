import { useState } from 'react';
import HangulSection from './components/HangulSection';
import VocabSection from './components/VocabSection';
import PhrasesSection from './components/PhrasesSection';
import NumbersSection from './components/NumbersSection';
import QuizSection from './components/QuizSection';
import FlashcardSection from './components/FlashcardSection';
import AIChatSection from './components/AIChatSection';
import styles from './App.module.css';

const TABS = [
  { id: 'hangul',    label: '🔤 Хангул' },
  { id: 'vocab',     label: '📚 Сөздөр' },
  { id: 'phrases',   label: '💬 Сүйлөмдөр' },
  { id: 'numbers',   label: '🔢 Сандар' },
  { id: 'flashcard', label: '⚡ Флэшкарт' },
  { id: 'quiz',      label: '🎯 Тест' },
  { id: 'ai',        label: '🤖 AI Сүйлөш' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('hangul');

  const renderSection = () => {
    switch (activeTab) {
      case 'hangul':    return <HangulSection />;
      case 'vocab':     return <VocabSection />;
      case 'phrases':   return <PhrasesSection />;
      case 'numbers':   return <NumbersSection />;
      case 'flashcard': return <FlashcardSection />;
      case 'quiz':      return <QuizSection />;
      case 'ai':        return <AIChatSection />;
      default:          return null;
    }
  };

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.logo}>한국어 <span className={styles.dot}>·</span> Корей тили</div>
        <div className={styles.tagline}>Нөлдөн баштап үйрөн · Тамгага бассаң үн угасың 🔊</div>
      </header>

      <nav className={styles.tabs}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className={styles.main}>
        {renderSection()}
      </main>
    </div>
  );
}
