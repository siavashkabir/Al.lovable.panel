import React, { useState } from 'react';
import { Cpu, Smartphone, LogIn, Sparkles, Sliders, Bot, Code2, Server } from 'lucide-react';
import { ChatTab, CodingTab, Modals } from './components';

export function App() {
  const [lang, setLang] = useState<'fa' | 'en'>('fa');
  const [tab, setTab] = useState<'overview' | 'chat' | 'coding'>('overview');
  const [showSettings, setShowSettings] = useState(false);
  const [showAndroid, setShowAndroid] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [engine, setEngine] = useState<'lovable' | 'custom'>('lovable');
  const [voice, setVoice] = useState(true);

  // Chat State
  const [messages, setMessages] = useState([
    { id: '1', role: 'assistant', text: 'سلام! به پلتفرم هوش مصنوعی SK AI خوش آمدید. موتور ابری لوابل فعال است.' }
  ]);
  const [input, setInput] = useState('');

  const sendMsg = () => {
    if (!input.trim()) return;
    const txt = input;
    setInput('');
    setMessages(prev => [...prev, { id: String(Date.now()), role: 'user', text: txt }]);
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: String(Date.now() + 1),
        role: 'assistant',
        text: `پاسخ کلاستر ${engine === 'lovable' ? 'Lovable AI' : 'سرور اختصاصی'}: پردازش با موفقیت انجام شد.`
      }]);
    }, 500);
  };

  // Coding Agent State
  const [activeFile, setActiveFile] = useState('App.tsx');
  const [agentLogs, setAgentLogs] = useState([
    'sk-agent@cluster:~$ init --engine=lovable-cluster',
    '[OK] File system indexed: 3 files ready',
    '[READY] Agent standing by for directives...'
  ]);

  const runAgent = () => {
    setAgentLogs(prev => [
      ...prev,
      '>> تحلیل با موتور پیشرفته هوش مصنوعی...',
      '>> بهینه‌سازی کدهای پروژه و عیب‌یابی خط‌به‌خط...',
      '[SUCCESS] کدهای پروژه با موفقیت اعمال شدند.'
    ]);
  };

  const isRtl = lang === 'fa';

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen bg-[#0a0c10] text-slate-100 font-sans selection:bg-[#00f0ff] selection:text-black">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0a0c10]/80 backdrop-blur-md border-b border-[#1e2329] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#00f0ff] to-blue-600 flex items-center justify-center shadow-lg shadow-[#00f0ff]/20">
            <Cpu className="w-5 h-5 text-black" />
          </div>
          <div>
            <span className="font-black text-base tracking-wider text-white">SK <span className="text-[#00f0ff]">AI</span></span>
            <span className="hidden sm:inline-block text-[10px] text-slate-400 mr-2 ml-2">فضای کاری هوشمند</span>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-[#12161f] p-1 rounded-xl border border-[#232b3e]">
          <button onClick={() => setTab('overview')} className={`px-3 py-1 text-xs rounded-lg font-bold ${tab === 'overview' ? 'bg-[#00f0ff] text-black' : 'text-slate-400'}`}>
            معرفی
          </button>
          <button onClick={() => setTab('chat')} className={`px-3 py-1 text-xs rounded-lg font-bold ${tab === 'chat' ? 'bg-[#00f0ff] text-black' : 'text-slate-400'}`}>
            گفتگو
          </button>
          <button onClick={() => setTab('coding')} className={`px-3 py-1 text-xs rounded-lg font-bold ${tab === 'coding' ? 'bg-[#00f0ff] text-black' : 'text-slate-400'}`}>
            ایجنت کد
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setShowAndroid(true)} className="p-2 rounded-xl bg-[#12161f] text-emerald-400 border border-[#232b3e]" title="اپلیکیشن اندروید">
            <Smartphone className="w-4 h-4" />
          </button>
          <button onClick={() => setShowSettings(true)} className="p-2 rounded-xl bg-[#12161f] text-[#00f0ff] border border-[#232b3e]" title="تنظیمات">
            <Sliders className="w-4 h-4" />
          </button>
          <button onClick={() => setLang(lang === 'fa' ? 'en' : 'fa')} className="px-2.5 py-1 text-xs font-bold rounded-xl bg-[#12161f] text-slate-300 border border-[#232b3e]">
            {lang === 'fa' ? 'EN' : 'فا'}
          </button>
          <button onClick={() => setShowAuth(true)} className="px-3 py-1.5 text-xs font-bold rounded-xl bg-[#00f0ff] text-black flex items-center gap-1">
            <LogIn className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">ورود</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto p-4 sm:p-6">
        {tab === 'overview' && (
          <div className="space-y-8 py-6 text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00f0ff]/10 border border-[#00f0ff]/30 text-[#00f0ff] text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>فضای کاری نسل آینده هوش مصنوعی SK</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight">
              هوش مصنوعی، با <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00f0ff] to-blue-400">کنترل کامل شما</span>
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              دسترسی همزمان به چت هوشمند، ایجنت کدنویسی زنده با تفکیک فایل‌ها و اپلیکیشن اختصاصی اندروید.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button onClick={() => setTab('chat')} className="px-6 py-2.5 rounded-xl bg-[#00f0ff] text-black font-extrabold text-xs shadow-lg shadow-[#00f0ff]/20">
                شروع گفتگو
              </button>
              <button onClick={() => setTab('coding')} className="px-6 py-2.5 rounded-xl bg-[#12161f] border border-[#232b3e] text-white font-bold text-xs">
                استودیو کدنویسی
              </button>
              <button onClick={() => setShowAndroid(true)} className="px-5 py-2.5 rounded-xl bg-[#12161f] border border-emerald-500/40 text-emerald-400 font-bold text-xs flex items-center gap-1.5">
                <Smartphone className="w-4 h-4" />
                دانلود اپ اندروید
              </button>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 pt-4 text-right">
              <div onClick={() => setTab('chat')} className="cursor-pointer p-5 rounded-2xl bg-[#12161f] border border-[#232b3e] space-y-2">
                <Bot className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-bold text-white">چت هوشمند</h3>
                <p className="text-xs text-slate-400">مکالمه طبیعی و عمیق برای تحلیل و تولید محتوا.</p>
              </div>
              <div onClick={() => setTab('coding')} className="cursor-pointer p-5 rounded-2xl bg-[#12161f] border border-[#232b3e] space-y-2">
                <Code2 className="w-5 h-5 text-purple-400" />
                <h3 className="text-sm font-bold text-white">ایجنت کدنویسی</h3>
                <p className="text-xs text-slate-400">ساخت و ویرایش سورس‌کد با ترمینال و فایل‌ها.</p>
              </div>
              <div onClick={() => setShowSettings(true)} className="cursor-pointer p-5 rounded-2xl bg-[#12161f] border border-[#232b3e] space-y-2">
                <Server className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">کلاستر لوابل</h3>
                <p className="text-xs text-slate-400">پردازش پرسرعت ابری بدون نیاز به سرور اضافه.</p>
              </div>
            </div>
          </div>
        )}

        {tab === 'chat' && (
          <ChatTab
            messages={messages}
            input={input}
            setInput={setInput}
            sendMsg={sendMsg}
            engine={engine}
          />
        )}

        {tab === 'coding' && (
          <CodingTab
            activeFile={activeFile}
            setActiveFile={setActiveFile}
            runAgent={runAgent}
            agentLogs={agentLogs}
          />
        )}
      </main>

      <Modals
        showSettings={showSettings}
        setShowSettings={setShowSettings}
        engine={engine}
        setEngine={setEngine}
        voice={voice}
        setVoice={setVoice}
        showAndroid={showAndroid}
        setShowAndroid={setShowAndroid}
        showAuth={showAuth}
        setShowAuth={setShowAuth}
      />
    </div>
  );
}
