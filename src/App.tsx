import { useState } from 'react';
import { CompanionProvider, useCompanion } from './lib/companion';
import { StoreProvider, useStore } from './lib/store';
import { Nav, type Tab } from './components/Nav';
import { CompanionBar } from './components/CompanionBar';
import { Home } from './pages/Home';
import { Learn } from './pages/Learn';
import { QuranPage } from './pages/Quran';
import { Play } from './pages/Play';
import { Camera } from './pages/Camera';
import { Report } from './pages/Report';

function Shell() {
  const { state } = useStore();
  const { listen, say } = useCompanion();
  const [tab, setTab] = useState<Tab>('home');
  const [camPrompt, setCamPrompt] = useState('');
  const [camKey, setCamKey] = useState(0);
  const name = state.profile.name;

  const goCamera = (prompt: string) => {
    setCamPrompt(prompt);
    setCamKey((k) => k + 1);
    setTab('camera');
  };

  const onMic = async () => {
    const intent = await listen();
    if (!intent || intent.target === 'none') return;
    const tabMap: Record<string, Tab> = { home: 'home', learn: 'learn', quran: 'quran', play: 'play', camera: 'camera', report: 'report' };
    if (intent.target in tabMap) {
      setTab(tabMap[intent.target]);
      const replies: Record<string, string> = {
        home: `يلا نروح البيت يا ${name} 🏠`,
        learn: `يلا نذاكر يا ${name} 📚`,
        quran: `يلا نسمع قرآن يا ${name} 🕌`,
        play: `وقت اللعب يا ${name} 🎨`,
        camera: `وريني كتابتك يا ${name} 📷`,
        report: `دي تقاريرك يا ${name} 💖`,
      };
      say(replies[intent.target]);
      return;
    }
    if (intent.target === 'color' || intent.target === 'draw' || intent.target === 'math') {
      setTab('play');
      say(`تمام يا ${name}، في قسم اللعب هتلاقي اللي عايزاه 🎨`);
      return;
    }
    say(`معلش يا ${name}، قوليلي تاني.`);
  };

  return (
    <div className="app">
      <main className="app-main">
        {tab === 'home' && <Home go={setTab} />}
        {tab === 'learn' && <Learn goCamera={goCamera} />}
        {tab === 'quran' && <QuranPage />}
        {tab === 'play' && <Play goCamera={goCamera} />}
        {tab === 'camera' && <Camera key={camKey} initialPrompt={camPrompt} goLearn={() => setTab('learn')} />}
        {tab === 'report' && <Report />}
      </main>
      <CompanionBar onMic={onMic} />
      <Nav tab={tab} onTab={setTab} />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <CompanionProvider>
        <Shell />
      </CompanionProvider>
    </StoreProvider>
  );
}
