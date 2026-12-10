import React, { useState, useEffect } from 'react';
import { 
  IntroTab, ChatTab, ImageTab, MusicTab, CodeTab, SettingsModal,
  AISettings, DEFAULT_SETTINGS 
} from './components';

export function App() {
  const [tab, setTab] = useState<'intro' | 'chat' | 'image' | 'music' | 'code'>('chat');
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState<AISettings>(() => {
    try {
      const saved = localStorage.getItem('sk_ai_settings');
      return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const saveSettings = (newSettings: AISettings) => {
    setSettings(newSettings);
    localStorage.setItem('sk_ai_settings', JSON.stringify(newSettings));
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col font-sans pb-16" dir="rtl">
      {/* هدر فوق‌العاده تمیز و خلوت بدون هیچ به‌هم‌ریختگی */}
      <header className="h-14 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md px-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center font-bold text-white text-xs shadow-md shadow-cyan-500/20">
            SK
          </div>
          <div>
            <div className="font-extrabold text-sm text-white tracking-wide">SK AI</div>
            <div className="text-[9px] text-cyan-400">Intelligent Studio</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowSettings(true)}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-400 text-xs flex items-center gap-1"
          >
            ⚙️ تنظیمات
          </button>
        </div>
      </header>

      {/* محتوای تب فعال */}
      <main className="flex-1 overflow-y-auto">
        {tab === 'intro' && <IntroTab onStart={() => setTab('chat')} />}
        {tab === 'chat' && <ChatTab settings={settings} />}
        {tab === 'image' && <ImageTab />}
        {tab === 'music' && <MusicTab />}
        {tab === 'code' && <CodeTab />}
      </main>

      {/* نوار ناوبری اختصاصی و شیک پایین صفحه (Bottom Navigation) ویژه موبایل */}
      <nav className="fixed bottom-0 inset-x-0 h-16 bg-slate-950/95 border-t border-slate-800/80 backdrop-blur-lg flex items-center justify-around px-2 z-40">
        <button onClick={() => setTab('chat')} className={`flex flex-col items-center gap-1 ${tab === 'chat' ? 'text-cyan-400 font-bold' : 'text-slate-400'}`}>
          <span className="text-lg">💬</span>
          <span className="text-[10px]">گفتگو</span>
        </button>
        <button onClick={() => setTab('image')} className={`flex flex-col items-center gap-1 ${tab === 'image' ? 'text-purple-400 font-bold' : 'text-slate-400'}`}>
          <span className="text-lg">🎨</span>
          <span className="text-[10px]">ادیت عکس</span>
        </button>
        <button onClick={() => setTab('music')} className={`flex flex-col items-center gap-1 ${tab === 'music' ? 'text-amber-400 font-bold' : 'text-slate-400'}`}>
          <span className="text-lg">🎵</span>
          <span className="text-[10px]">موزیک</span>
        </button>
        <button onClick={() => setTab('code')} className={`flex flex-col items-center gap-1 ${tab === 'code' ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}>
          <span className="text-lg">⚡</span>
          <span className="text-[10px]">کدنویسی</span>
        </button>
        <button onClick={() => setTab('intro')} className={`flex flex-col items-center gap-1 ${tab === 'intro' ? 'text-white font-bold' : 'text-slate-400'}`}>
          <span className="text-lg">ℹ️</span>
          <span className="text-[10px]">درباره</span>
        </button>
      </nav>

      <SettingsModal
        open={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onSave={saveSettings}
      />
    </div>
  );
}

export default App;
