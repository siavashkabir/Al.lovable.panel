import React, { useState, useEffect } from 'react';
import { 
  IntroTab, ChatTab, CodeTab, SettingsModal, AndroidModal, AuthModal, 
  AISettings, PROVIDER_CONFIGS 
} from './components';
import { Bot, Code2, Sliders, Smartphone, LogIn, Sparkles } from 'lucide-react';

const DEFAULT_SETTINGS: AISettings = {
  provider: 'openrouter',
  apiKey: '',
  model: 'gpt-4o-mini',
  customUrl: '',
  voice: true,
};

export function App() {
  const [activeTab, setActiveTab] = useState<'intro' | 'chat' | 'code'>('intro');
  const [showSettings, setShowSettings] = useState(false);
  const [showAndroid, setShowAndroid] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  const [settings, setSettings] = useState<AISettings>(() => {
    try {
      const saved = localStorage.getItem('sk_ai_settings');
      return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const handleSaveSettings = (newSettings: AISettings) => {
    setSettings(newSettings);
    localStorage.setItem('sk_ai_settings', JSON.stringify(newSettings));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950" dir="rtl">
      {/* هدر بالایی */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-cyan-500/20">
              SK
            </div>
            <div>
              <div className="font-extrabold text-white text-base tracking-wide flex items-center gap-1.5">
                SK AI
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-mono">PRO</span>
              </div>
              <div className="text-[11px] text-slate-400">فضای هوش مصنوعی SK Team</div>
            </div>
          </div>

          <nav className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800 text-xs font-medium">
            <button 
              onClick={() => setActiveTab('intro')}
              className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === 'intro' ? 'bg-cyan-500 text-slate-950 font-bold shadow' : 'text-slate-400 hover:text-white'}`}
            >
              معرفی
            </button>
            <button 
              onClick={() => setActiveTab('chat')}
              className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === 'chat' ? 'bg-cyan-500 text-slate-950 font-bold shadow' : 'text-slate-400 hover:text-white'}`}
            >
              گفتگو
            </button>
            <button 
              onClick={() => setActiveTab('code')}
              className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === 'code' ? 'bg-cyan-500 text-slate-950 font-bold shadow' : 'text-slate-400 hover:text-white'}`}
            >
              ایجنت کد
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowAndroid(true)} 
              title="اپلیکیشن اندروید"
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-emerald-400 transition-all"
            >
              <Smartphone className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setShowSettings(true)} 
              title="تنظیمات موتور هوش مصنوعی"
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-cyan-400 transition-all relative"
            >
              <Sliders className="w-4 h-4" />
              {!settings.apiKey && (
                <span className="w-2 h-2 rounded-full bg-amber-400 absolute top-1 right-1 animate-ping" />
              )}
            </button>
            <button 
              onClick={() => setShowAuth(true)}
              title="ورود / حساب کاربری"
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-all"
            >
              <LogIn className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* محتوای تب‌ها */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-4 md:p-6">
        {activeTab === 'intro' && (
          <IntroTab onGoChat={() => setActiveTab('chat')} onGoCode={() => setActiveTab('code')} />
        )}
        {activeTab === 'chat' && (
          <ChatTab settings={settings} onOpenSettings={() => setShowSettings(true)} />
        )}
        {activeTab === 'code' && (
          <CodeTab settings={settings} />
        )}
      </main>

      {/* مودال‌ها */}
      <SettingsModal 
        open={showSettings} 
        onClose={() => setShowSettings(false)} 
        settings={settings}
        onSave={handleSaveSettings}
      />
      <AndroidModal open={showAndroid} onClose={() => setShowAndroid(false)} />
      <AuthModal open={showAuth} onClose={() => setShowAuth(false)} />
    </div>
  );
}

export default App;
