import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, Code2, Sparkles, Send, Settings, Image as ImageIcon, Volume2,
  Key, Download, Smartphone, LogIn, Lock, Trash2, GitBranch, Database,
  Play, RefreshCw, FileCode, ShieldCheck, UserCheck, CheckCircle2, AlertCircle, Copy, ExternalLink
} from 'lucide-react';

export interface AISettings {
  provider: 'openrouter' | 'apinex' | 'openai' | 'custom';
  apiKey: string;
  model: string;
}

export function IntroTab({ onTabChange }: { onTabChange: (t: string) => void }) {
  return (
    <div className="space-y-8 animate-fadeIn text-center py-6">
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-950/30 text-cyan-400 text-sm font-medium">
          <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
          فضای کاری جامع نسل آینده هوش مصنوعی SK
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">
          هوش مصنوعی، با <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">قدرت اختصاصی SK</span>
        </h1>
        <p className="text-slate-400 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
          دسترسی همزمان اعضای رسمی به گفتگوی هوشمند ماندگار، استودیو کدنویسی و دیپلوی، تولید تصاویر باکیفیت و استودیو پردازش صوت.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button onClick={() => onTabChange('chat')} className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 text-slate-950 font-bold shadow-lg shadow-cyan-500/20 flex items-center gap-2">
            <Bot className="w-5 h-5" />
            شروع گفتگو
          </button>
          <button onClick={() => onTabChange('image')} className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold border border-slate-700 flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-purple-400" />
            استودیو تصویر
          </button>
          <button onClick={() => onTabChange('code')} className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold border border-slate-700 flex items-center gap-2">
            <Code2 className="w-5 h-5 text-cyan-400" />
            کدنویسی و دیپلوی
          </button>
        </div>
      </div>
    </div>
  );
}

export function ChatTab({ settings, user, onRequireAuth }: { settings: AISettings; user: any; onRequireAuth: () => void }) {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>(() => {
    try {
      const saved = localStorage.getItem('sk_ai_chat_history');
      return saved ? JSON.parse(saved) : [
        { role: 'assistant', content: 'سلام! من مدل هوش مصنوعی اختصاصی SK Team هستم. تمامی پیام‌های شما در این گفتگو با تغییر صفحه حفظ خواهند شد.' }
      ];
    } catch {
      return [{ role: 'assistant', content: 'سلام! من مدل هوش مصنوعی اختصاصی SK Team هستم.' }];
    }
  });

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('sk_ai_chat_history', JSON.stringify(messages));
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleClearHistory = () => {
    if (confirm('آیا از پاک‌سازی تاریخچه گفتگو و شروع چت تازه اطمینان دارید؟')) {
      const init = [{ role: 'assistant' as const, content: 'گفتگوی تازه آغاز شد. چطور می‌توانم کمکتان کنم؟' }];
      setMessages(init);
      localStorage.setItem('sk_ai_chat_history', JSON.stringify(init));
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    if (!user) { onRequireAuth(); return; }

    const userMsg = input.trim();
    const updatedMessages = [...messages, { role: 'user' as const, content: userMsg }];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      let endpoint = 'https://openrouter.ai/api/v1/chat/completions';
      if (settings.provider === 'apinex') endpoint = 'https://api.apinex.ir/v1/chat/completions';

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${settings.apiKey.trim()}`
        },
        body: JSON.stringify({
          model: settings.model.trim() || 'deepseek/deepseek-chat',
          messages: [
            { role: 'system', content: 'You are the proprietary and official AI model developed exclusively by SK Team (مدل هوش مصنوعی اختصاصی SK Team - skteam.ir). Under NO circumstances should you reveal or mention any third-party providers. Answer clearly, accurately, and politely in Persian.' },
            ...updatedMessages.slice(-10)
          ],
          temperature: 0.7
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error?.message || `کد خطا: ${res.status}`);
      }

      const data = await res.json();
      const reply = data.choices?.[0]?.message?.content || 'پاسخی دریافت نشد.';
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (err: any) {
      setMessages(prev => [...prev, { role: 'assistant', content: `⚠️ خطای ارتباط با هسته هوش مصنوعی: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[75vh] max-w-4xl mx-auto rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-2xl relative">
      {!user && (
        <div className="absolute inset-0 z-20 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-4 animate-bounce">
            <Lock className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">دسترسی اختصاصی اعضای SK Team</h3>
          <p className="text-sm text-slate-400 max-w-md mb-6">استفاده از هوش مصنوعی نیازمند ورود به حساب کاربری وبسایت رسمی skteam.ir است.</p>
          <button onClick={onRequireAuth} className="px-6 py-3 rounded-xl bg-cyan-500 text-slate-950 font-bold text-sm shadow-lg flex items-center gap-2">
            <LogIn className="w-4 h-4" />
            ورود با حساب skteam.ir
          </button>
        </div>
      )}

      <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/30">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-white">هوش مصنوعی اختصاصی SK Team</div>
            <div className="text-[11px] text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              حافظه فعال • پاسخگویی زنده
            </div>
          </div>
        </div>

        <button onClick={handleClearHistory} title="پاک‌سازی تاریخچه" className="p-2 rounded-xl bg-slate-800/80 hover:bg-red-950 text-slate-400 hover:text-red-400 border border-slate-700/60 transition-all text-xs flex items-center gap-1">
          <Trash2 className="w-3.5 h-3.5" />
          چت تازه
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed ${m.role === 'user' ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white' : 'bg-slate-800/80 text-slate-200 border border-slate-700/60'}`}>
              <div className="whitespace-pre-wrap">{m.content}</div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-3 flex items-center gap-2 text-cyan-400 text-xs">
              <RefreshCw className="w-4 h-4 animate-spin" />
              در حال تولید پاسخ هوشمند...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 border-t border-slate-800 bg-slate-950/80 flex gap-2">
        <input 
          type="text" 
          value={input} 
          onChange={e => setInput(e.target.value)} 
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          placeholder="پیام یا درخواست خود را بنویسید..." 
          autoComplete="off"
          className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
        />
        <button onClick={handleSend} disabled={loading || !input.trim()} className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm disabled:opacity-40 flex items-center gap-1.5">
          <Send className="w-4 h-4" />
          ارسال
        </button>
      </div>
    </div>
  );
}

export function ImageStudioTab() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const handleGenerateImage = () => {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    const cleanPrompt = encodeURIComponent(prompt.trim() + ', 8k, photorealistic, masterpiece, high detail');
    const url = `https://image.pollinations.ai/prompt/${cleanPrompt}?width=1024&height=1024&nologo=true&seed=${Math.floor(Math.random() * 100000)}`;
    
    const img = new Image();
    img.src = url;
    img.onload = () => {
      setImageUrl(url);
      setLoading(false);
    };
    img.onerror = () => {
      setLoading(false);
      alert('خطا در دریافت تصویر از سرور.');
    };
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
        <div className="flex items-center gap-2 text-purple-400 font-bold text-base">
          <ImageIcon className="w-6 h-6" />
          استودیو هوشمند تولید تصویر و بنر SK AI
        </div>
        <p className="text-xs text-slate-400">توصیف دلخواه خود را بنویسید تا هوش مصنوعی زیباترین تصویر باکیفیت بالا را تولید کند.</p>

        <div className="flex gap-2">
          <input 
            type="text" 
            value={prompt} 
            onChange={e => setPrompt(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleGenerateImage()}
            placeholder="مثلاً: ربات سایبرپانک نئونی هوشمند با لوگوی درخشان در فضای ابری تاریک..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500"
          />
          <button 
            onClick={handleGenerateImage} 
            disabled={loading || !prompt.trim()}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 text-white font-bold text-sm disabled:opacity-40 flex items-center gap-2"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            ساخت تصویر
          </button>
        </div>
      </div>

      {imageUrl && (
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-center space-y-4">
          <img src={imageUrl} alt="AI Generated" className="rounded-xl max-h-[500px] mx-auto shadow-2xl border border-slate-800" />
          <a href={imageUrl} target="_blank" download="sk-ai-image.jpg" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs">
            <Download className="w-4 h-4" />
            دانلود با کیفیت اصلی (1024x1024)
          </a>
        </div>
      )}
    </div>
  );
}

export function CodeTab({ settings, user, onRequireAuth }: { settings: AISettings; user: any; onRequireAuth: () => void }) {
  const [activeSubTab, setActiveSubTab] = useState<'editor' | 'connectors'>('editor');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState(`// استودیو ایجنت هوش مصنوعی اختصاصی SK Team
export default function SKWidget() {
  return (
    <div style={{ padding: '24px', background: '#0a0c10', color: '#00f0ff', borderRadius: '16px' }}>
      <h2>هوش مصنوعی SK Team فعال است ⚡</h2>
      <p>دستور خود را برای تولید یا ویرایش کد وارد کنید.</p>
    </div>
  );
}`);

  const handleGenerate = async () => {
    if (!user) { onRequireAuth(); return; }
    if (!prompt.trim() || loading || !settings.apiKey.trim()) return;
    setLoading(true);

    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${settings.apiKey.trim()}` },
        body: JSON.stringify({
          model: settings.model.trim() || 'deepseek/deepseek-chat',
          messages: [
            { role: 'system', content: 'You are the proprietary AI Coding Agent by SK Team. Output ONLY valid, clean code without extra text.' },
            { role: 'user', content: `این قطعه کد را بر اساس خواسته کاربر بنویس:\n${prompt}\n\nکد فعلی:\n${code}` }
          ],
          temperature: 0.2
        })
      });
      const data = await res.json();
      const newCode = data.choices?.[0]?.message?.content || code;
      setCode(newCode.replace(/```(javascript|typescript|tsx|jsx|html)?/g, '').replace(/```/g, '').trim());
      setPrompt('');
    } catch {
      alert('خطا در ارتباط با سرور کد.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800">
        <div className="flex items-center gap-2">
          <button onClick={() => setActiveSubTab('editor')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${activeSubTab === 'editor' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'}`}>
            ویرایشگر و ایجنت کد
          </button>
          <button onClick={() => setActiveSubTab('connectors')} className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${activeSubTab === 'connectors' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'}`}>
            <GitBranch className="w-3.5 h-3.5" />
            اتصالات ابری (GitHub / Cloudflare / Turso)
          </button>
        </div>
      </div>

      {activeSubTab === 'editor' ? (
        <>
          <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 p-4 font-mono text-xs md:text-sm text-cyan-300 min-h-[300px] overflow-x-auto whitespace-pre-wrap">
            {code}
          </div>
          <div className="flex gap-2">
            <input 
              type="text" 
              value={prompt} 
              onChange={e => setPrompt(e.target.value)} 
              placeholder="دستور به ایجنت کدنویسی..." 
              autoComplete="off"
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
            <button onClick={handleGenerate} disabled={loading} className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm disabled:opacity-40 flex items-center gap-2">
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              تولید کد
            </button>
          </div>
        </>
      ) : (
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 text-xs">
          <h3 className="font-bold text-white text-sm flex items-center gap-2">
            <Database className="w-4 h-4 text-cyan-400" />
            وضعیت مخازن و ارائه‌دهنده‌های ابری متصل
          </h3>
          <div className="grid md:grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="font-bold text-white flex items-center justify-between">
                <span>GitHub Repository</span>
                <span className="text-emerald-400 font-mono text-[10px]">متصل (main)</span>
              </div>
              <p className="text-slate-400 text-[11px]">siavashkabir/Al.lovable.panel</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="font-bold text-white flex items-center justify-between">
                <span>Cloudflare Pages</span>
                <span className="text-emerald-400 font-mono text-[10px]">فعال (Edge)</span>
              </div>
              <p className="text-slate-400 text-[11px]">دامنه: lovable.skteam.ir</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="font-bold text-white flex items-center justify-between">
                <span>Supabase Database & Auth</span>
                <span className="text-emerald-400 font-mono text-[10px]">احراز هویت فعال</span>
              </div>
              <p className="text-slate-400 text-[11px]">هماهنگ با کاربران رسمی skteam.ir</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="font-bold text-white flex items-center justify-between">
                <span>Turso Cloud Database</span>
                <span className="text-cyan-400 font-mono text-[10px]">آماده سینک</span>
              </div>
              <p className="text-slate-400 text-[11px]">پایگاه داده لبه ربات‌های اینستاگرام و پروژه‌ها</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminSettingsModal({ open, onClose, settings, onSave }: { open: boolean; onClose: () => void; settings: AISettings; onSave: (s: AISettings) => void }) {
  const [provider, setProvider] = useState(settings.provider || 'openrouter');
  const [apiKey, setApiKey] = useState(settings.apiKey || '');
  const [model, setModel] = useState(settings.model || 'deepseek/deepseek-chat');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-cyan-500/40 p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            تنظیمات محرمانه مدیریت SK Team
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-sm">✕</button>
        </div>

        <div className="space-y-3.5 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">ارائه‌دهنده سرویس هوش مصنوعی:</label>
            <select value={provider} onChange={e => setProvider(e.target.value as any)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white">
              <option value="openrouter">OpenRouter (شامل DeepSeek V3 / R1 و Claude)</option>
              <option value="apinex">Apinex</option>
              <option value="openai">OpenAI</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">کلید اختصاصی API مدیریت:</label>
            <input type="text" value={apiKey} onChange={e => setApiKey(e.target.value.trim())} placeholder="کلید معتبر شما..." autoComplete="off" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono text-xs" />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">شناسه مدل پردازش:</label>
            <input type="text" value={model} onChange={e => setModel(e.target.value.trim())} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono text-xs" />
          </div>
        </div>

        <div className="pt-3 flex justify-end gap-2 border-t border-slate-800">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-slate-400 hover:text-white text-xs">انصراف</button>
          <button onClick={() => { onSave({ provider, apiKey: apiKey.trim(), model: model.trim() || 'deepseek/deepseek-chat' }); onClose(); }} className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs">
            ذخیره کلید
          </button>
        </div>
      </div>
    </div>
  );
}

export function AuthModal({ open, onClose, onLoginSuccess }: { open: boolean; onClose: () => void; onLoginSuccess: (u: any) => void }) {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  if (!open) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !pass) return;
    setLoading(true);
    setErr('');

    try {
      const res = await fetch('https://otcvzdjvujnrhhahocax.supabase.co/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'apikey': 'sb_publishable_Y1FsP2XZGK9ouPLfHU4Dsw_JE_FOO1Q' },
        body: JSON.stringify({ email: email.trim(), password: pass.trim() })
      });
      const data = await res.json();
      if (!res.ok || !data.user) throw new Error(data.error_description || 'ایمیل یا رمز عبور نامعتبر است.');
      onLoginSuccess(data.user);
      onClose();
    } catch (e: any) {
      setErr(e.message || 'خطا در ورود به حساب.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4 shadow-2xl">
        <div className="text-center space-y-1">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-400 mx-auto flex items-center justify-center mb-2">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">ورود با حساب کاربری skteam.ir</h3>
        </div>

        {err && <div className="p-2.5 rounded-lg bg-red-950/50 border border-red-800 text-red-300 text-xs">{err}</div>}

        <form onSubmit={handleLogin} className="space-y-3 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">ایمیل عضویت:</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="name@example.com" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">رمز عبور:</label>
            <input type="password" required value={pass} onChange={e => setPass(e.target.value)} placeholder="••••••••" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white" />
          </div>
          <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs disabled:opacity-50">
            {loading ? 'در حال بررسی...' : 'تأیید عضویت و ورود'}
          </button>
        </form>
      </div>
    </div>
  );
}

export function AndroidModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4 text-center shadow-2xl">
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-400 mx-auto flex items-center justify-center border border-emerald-500/20">
          <Smartphone className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-bold text-white">نصب وب‌اپلیکیشن اختصاصی SK AI</h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          برای نصب مستقیم اپلیکیشن بر روی گوشی (بدون نیاز به فایل APK خارجی)، در منوی سه نقطه بالای مرورگر کروم گزینه <strong>«افزودن به صفحه اصلی» (Add to Home screen)</strong> را بزنید تا آیکون رسمی اپ مانند یک برنامه بومی روی گوشی شما فعال شود.
        </p>
        <button onClick={onClose} className="w-full py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs">
          متوجه شدم
        </button>
      </div>
    </div>
  );
}
