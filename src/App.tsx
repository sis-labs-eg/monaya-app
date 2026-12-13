import { useEffect, useRef, useState } from 'react';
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

const WELCOME =
  'أهلاً يا مُنايا! أنا ماشا صاحبتك. تحت في ستة أزرار: بيتي، وأذاكر، وقرآن، وألعب، وكاميرا، وتقريري. دوسي على أي واحد فيهم وأنا أقولك تعملي إيه.';

const INTRO: Record<Tab, string> = {
  home: 'دي صفحة بيتي. فيها مهام النهاردة اللي تخلصيها، وفيها بتقولي إنتي حاسة بإيه. ابدأي بمهمة واحدة، ولما تخلصيها هتاخدي نجوم.',
  learn: 'دي صفحة أذاكر. هنا الحروف والأرقام والحساب والإنجليزي. دوسي على أي حاجة عشان تتعلميها، واسمعي صوت الحرف، وبعدها جربي اللعبة.',
  quran: 'دي صفحة قرآن. اسمعي السورة الأول، وبعدها رَدّدي ورا القارئ. لما تحسي إنك حفظتيها، دوسي على زرار الحفظ.',
  play: 'دي صفحة ألعب. فيها تلوين ورسم ولعبة ذاكرة وألعاب تانية. اختاري لعبة وابدأي، وكل لعبة بتاخدي عليها نجوم.',
  camera: 'دي صفحة كاميرا. اكتبي في الكشكول أو ارسمي على الورق، وبعدها صوّري اللي عملتيه، وأنا أبص عليه وأقولك رأيي.',
  report: 'دي صفحة تقريري. هنا ماما وبابا يشوفوا نجومك وتقدمك في كل حاجة، وفيها ألبوم صورك وإعدادات الصوت.',
};

function Shell() {
  const { state } = useStore();
  const { listen, say } = useCompanion();
  const [tab, setTab] = useState<Tab>('home');
  const firstTab = useRef(true);

  useEffect(() => {
    const t = window.setTimeout(() => say(WELCOME), 700);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (firstTab.current) {
      firstTab.current = false;
      return;
    }
    say(INTRO[tab]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);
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
