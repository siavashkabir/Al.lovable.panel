import React, { useState, useEffect } from 'react';
import { 
  IntroTab, ChatTab, CodeTab, AdminSettingsModal, AndroidModal, AuthModal, 
  AISettings 
} from './components';
import { Bot, Code2, Sliders, Smartphone, LogIn, LogOut, ShieldCheck } from 'lucide-react';

const ADMIN_EMAILS = ['sk.team.it@gmail.com', 'siavashkabir.sk@gmail.com'];

const DEFAULT_SETTINGS: AISettings = {
  provider: 'openrouter',
  apiKey: '',
  model: 'deepseek/deepseek-chat',
  customUrl: '',
};

export function App() {
  const [activeTab, setActiveTab] = useState<'intro' | 'chat' | 'code'>('intro');
  const [showAdminSettings, setShowAdminSettings] = useState(false);
  const [showAndroid, setShowAndroid] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  const [user, setUser] = useState<any>(() => {
    try {
      const savedUser = localStorage.getItem('sk_ai_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [settings, setSettings] = useState<AISettings>(() => {
    try {
      const saved = localStorage.getItem('sk_ai_settings');
      return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const isOwner = ADMIN_EMAILS.includes(user?.email?.toLowerCase() || '');

  const handleSaveSettings = (newSettings: AISettings) => {
    setSettings(newSettings);
    localStorage.setItem('sk_ai_settings', JSON.stringify(newSettings));
  };

  const handleLoginSuccess = (loggedInUser: any) => {
    setUser(loggedInUser);
    localStorage.setItem('sk_ai_user', JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('sk_ai_user');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950" dir="rtl">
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
              <div className="text-[11px] text-slate-400">هوش مصنوعی اختصاصی SK Team</div>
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

            {/* آیکون تنظیمات فقط و فقط برای شما (مالک) نمایش داده می‌شود */}
            {isOwner && (
              <button 
                onClick={() => setShowAdminSettings(true)} 
                title="پنل مدیریت کلیدهای اختصاصی (فقط مالک)"
                className="p-2 rounded-xl bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-400 transition-all shadow-md shadow-cyan-500/10"
              >
                <Sliders className="w-4 h-4" />
              </button>
            )}

            {user ? (
              <button 
                onClick={handleLogout}
                title="خروج از حساب"
                className="p-2 rounded-xl bg-slate-900 hover:bg-red-950 border border-slate-800 text-slate-400 hover:text-red-400 transition-all"
              >
                <LogOut className="w-4 h-4" />
              </button>
            ) : (
              <button 
                onClick={() => setShowAuth(true)}
                title="ورود با حساب skteam.ir"
                className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-cyan-500/10"
              >
                <LogIn className="w-3.5 h-3.5" />
                ورود
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full p-4 md:p-6">
        {activeTab === 'intro' && (
          <IntroTab onGoChat={() => setActiveTab('chat')} onGoCode={() => setActiveTab('code')} />
        )}
        {activeTab === 'chat' && (
          <ChatTab settings={settings} user={user} onRequireAuth={() => setShowAuth(true)} />
        )}
        {activeTab === 'code' && (
          <CodeTab settings={settings} user={user} onRequireAuth={() => setShowAuth(true)} />
        )}
      </main>

      <AdminSettingsModal 
        open={showAdminSettings} 
        onClose={() => setShowAdminSettings(false)} 
        settings={settings}
        onSave={handleSaveSettings}
      />
      <AndroidModal open={showAndroid} onClose={() => setShowAndroid(false)} />
      <AuthModal 
        open={showAuth} 
        onClose={() => setShowAuth(false)} 
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}

export default App;
