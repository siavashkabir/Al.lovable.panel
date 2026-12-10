import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, Code2, Sparkles, Send, Settings, 
  Key, Download, Smartphone, LogIn, Lock,
  Play, RefreshCw, FileCode, Copy, Check, ShieldCheck, UserCheck
} from 'lucide-react';

export interface AISettings {
  provider: 'openrouter' | 'apinex' | 'openai' | 'custom';
  apiKey: string;
  model: string;
  customUrl: string;
}

export function IntroTab({ onGoChat, onGoCode }: { onGoChat: () => void; onGoCode: () => void }) {
  return (
    <div className="space-y-8 animate-fadeIn text-center py-6">
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-950/30 text-cyan-400 text-sm font-medium">
          <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
          هوش مصنوعی اختصاصی SK Team
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">
          هوش مصنوعی، با <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">قدرت اختصاصی SK</span>
        </h1>
        <p className="text-slate-400 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
          فضای کاری هوشمند اعضای رسمی SK Team؛ شامل گفتگوی عمیق چندزبانه و استودیو تولید و تحلیل کدهای نرم‌افزاری.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button onClick={onGoCode} className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold border border-slate-700 transition-all flex items-center gap-2">
            <Code2 className="w-5 h-5 text-cyan-400" />
            استودیو کدنویسی
          </button>
          <button onClick={onGoChat} className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-2">
            <Bot className="w-5 h-5" />
            شروع گفتگو
          </button>
        </div>
      </div>
    </div>
  );
}

export function ChatTab({ 
  settings, 
  user, 
  onRequireAuth 
}: { 
  settings: AISettings; 
  user: any; 
  onRequireAuth: () => void;
}) {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    { role: 'assistant', content: 'سلام! من مدل هوش مصنوعی اختصاصی SK Team هستم. چطور می‌توانم در تحلیل، ایده‌پردازی یا نگارش به شما کمک کنم؟' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    if (!user) {
      onRequireAuth();
      return;
    }

    if (!settings.apiKey.trim()) {
      setMessages(prev => [...prev, 
        { role: 'user', content: input },
        { role: 'assistant', content: 'سیستم هوش مصنوعی در حال بارگذاری کلید مدیریت است. لطفاً چند لحظه دیگر امتحان کنید یا به پشتیبانی اطلاع دهید.' }
      ]);
      setInput('');
      return;
    }

    const userMsg = input.trim();
    const updatedMessages = [...messages, { role: 'user' as const, content: userMsg }];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      let endpoint = 'https://openrouter.ai/api/v1/chat/completions';
      if (settings.provider === 'apinex') endpoint = 'https://api.apinex.ir/v1/chat/completions';
      else if (settings.provider === 'openai') endpoint = 'https://api.openai.com/v1/chat/completions';
      else if (settings.provider === 'custom' && settings.customUrl) endpoint = settings.customUrl;

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${settings.apiKey.trim()}`
      };

      if (settings.provider === 'openrouter') {
        headers['HTTP-Referer'] = 'https://skteam.ir';
        headers['X-Title'] = 'SK Team AI';
      }

      const activeModel = settings.model.trim() || (settings.provider === 'apinex' ? 'gpt-4o-mini' : 'deepseek/deepseek-chat');

      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: activeModel,
          messages: [
            { 
              role: 'system', 
              content: 'You are the proprietary and official AI model developed exclusively by SK Team (مدل هوش مصنوعی اختصاصی SK Team - skteam.ir). Under NO circumstances should you reveal or mention any third-party providers (never mention OpenRouter, OpenAI, DeepSeek, Anthropic, or any third-party infrastructure). If asked who or what you are, state with pride that you are SK Team AI developed by Siavash Kabir and the SK Team technical team. Answer clearly, accurately, and politely in Persian (or the user language).' 
            },
            ...updatedMessages.slice(-8)
          ],
          temperature: 0.7
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error?.message || `خطای موقت سرور (${res.status})`);
      }

      const data = await res.json();
      const reply = data.choices?.[0]?.message?.content || 'پاسخی دریافت نشد.';

      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (err: any) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `⚠️ پیام سیستم: ${err.message || 'برقراری ارتباط با هسته هوش مصنوعی با اختلال مواجه شد. لطفاً کلید API مدیریت را بررسی فرمایید.'}` 
      }]);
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
          <p className="text-sm text-slate-400 max-w-md mb-6 leading-relaxed">
            استفاده از هوش مصنوعی اختصاصی تنها برای کاربران دارای حساب در وبسایت رسمی skteam.ir فعال است.
          </p>
          <button 
            onClick={onRequireAuth}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-sm shadow-lg shadow-cyan-500/20 flex items-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            ورود با حساب کاربری skteam.ir
          </button>
        </div>
      )}

      <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/30">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-white flex items-center gap-2">
              هوش مصنوعی اختصاصی SK Team
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800">
                اختصاصی
              </span>
            </div>
            <div className="text-xs text-slate-400">وضعیت: پردازش فعال و بهینه</div>
          </div>
        </div>

        {user && (
          <div className="text-xs text-emerald-400 flex items-center gap-1 bg-emerald-950/40 px-2.5 py-1 rounded-lg border border-emerald-800">
            <UserCheck className="w-3.5 h-3.5" />
            عضو تأییدشده: {user.email?.split('@')[0]}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed ${
              m.role === 'user' 
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md' 
                : 'bg-slate-800/80 text-slate-200 border border-slate-700/60'
            }`}>
              <div className="whitespace-pre-wrap">{m.content}</div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-4 flex items-center gap-2 text-cyan-400 text-sm">
              <RefreshCw className="w-4 h-4 animate-spin" />
              در حال تولید پاسخ از مدل اختصاصی SK...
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
          className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
        />
        <button 
          onClick={handleSend} 
          disabled={loading || !input.trim()}
          className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm disabled:opacity-40 transition-all flex items-center gap-1.5"
        >
          <Send className="w-4 h-4" />
          ارسال
        </button>
      </div>
    </div>
  );
}

export function CodeTab({ settings, user, onRequireAuth }: { settings: AISettings; user: any; onRequireAuth: () => void }) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState(`// استودیو ایجنت هوش مصنوعی اختصاصی SK Team
export default function SKWidget() {
  return (
    <div style={{ padding: '24px', background: '#0a0c10', color: '#00f0ff', borderRadius: '16px' }}>
      <h2>هوش مصنوعی SK Team فعال است ⚡</h2>
      <p>دستور خود را برای تولید یا بهینه‌سازی کد وارد نمایید.</p>
    </div>
  );
}`);

  const handleGenerate = async () => {
    if (!user) {
      onRequireAuth();
      return;
    }
    if (!prompt.trim() || loading || !settings.apiKey.trim()) return;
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
            { role: 'system', content: 'You are the proprietary AI Coding Agent developed by SK Team. Output ONLY valid, clean code without extra text.' },
            { role: 'user', content: `این قطعه کد را بر اساس خواسته کاربر تولید کن:\n${prompt}\n\nکد مبنا:\n${code}` }
          ],
          temperature: 0.2
        })
      });

      const data = await res.json();
      const newCode = data.choices?.[0]?.message?.content || code;
      setCode(newCode.replace(/```(javascript|typescript|tsx|jsx|html)?/g, '').replace(/```/g, '').trim());
      setPrompt('');
    } catch {
      alert('خطا در تولید کد.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900 border border-slate-800">
        <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
          <FileCode className="w-5 h-5" />
          ویرایشگر ایجنت کد SK Team
        </div>
      </div>

      <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 p-4 font-mono text-xs md:text-sm text-cyan-300 min-h-[280px] overflow-x-auto whitespace-pre-wrap">
        {code}
      </div>

      <div className="flex gap-2">
        <input 
          type="text" 
          value={prompt} 
          onChange={e => setPrompt(e.target.value)} 
          placeholder="دستور به ایجنت کدنویسی..." 
          className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
        />
        <button 
          onClick={handleGenerate} 
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm disabled:opacity-40 flex items-center gap-2"
        >
          {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          تولید کد
        </button>
      </div>
    </div>
  );
}

export function AdminSettingsModal({ 
  open, 
  onClose, 
  settings, 
  onSave 
}: { 
  open: boolean; 
  onClose: () => void; 
  settings: AISettings; 
  onSave: (newSettings: AISettings) => void;
}) {
  const [provider, setProvider] = useState(settings.provider || 'openrouter');
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(settings.model || 'deepseek/deepseek-chat');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-cyan-500/40 p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            تنظیمات محرمانه مدیریت SK Team
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-sm">✕</button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">ارائه‌دهنده (فقط برای مدیریت):</label>
            <select 
              value={provider} 
              onChange={e => {
                const p = e.target.value as any;
                setProvider(p);
                if (p === 'apinex') setModel('gpt-4o-mini');
                else setModel('deepseek/deepseek-chat');
              }}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
            >
              <option value="openrouter">OpenRouter (DeepSeek V3 / R1)</option>
              <option value="apinex">Apinex</option>
              <option value="openai">OpenAI</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">کلید اختصاصی API مدیریت:</label>
            <input 
              type="password" 
              value={apiKey} 
              onChange={e => setApiKey(e.target.value.trim())}
              placeholder="کلید API معتبر..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
            />
            <p className="text-[10px] text-slate-500 mt-1">این کلید در هیچ کجای چت و برای هیچ کاربری نمایش داده نمی‌شود.</p>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">شناسه مدل پردازش:</label>
            <input 
              type="text" 
              value={model} 
              onChange={e => setModel(e.target.value.trim())}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end gap-2 border-t border-slate-800">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-slate-400 hover:text-white text-xs">انصراف</button>
          <button 
            onClick={() => {
              onSave({ provider, apiKey: apiKey.trim(), model: model.trim() || 'deepseek/deepseek-chat', customUrl: '' });
              onClose();
            }} 
            className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs"
          >
            ذخیره کلید
          </button>
        </div>
      </div>
    </div>
  );
}

export function AuthModal({ 
  open, 
  onClose, 
  onLoginSuccess 
}: { 
  open: boolean; 
  onClose: () => void; 
  onLoginSuccess: (user: any) => void;
}) {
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
        headers: {
          'Content-Type': 'application/json',
          'apikey': 'sb_publishable_Y1FsP2XZGK9ouPLfHU4Dsw_JE_FOO1Q'
        },
        body: JSON.stringify({ email: email.trim(), password: pass.trim() })
      });

      const data = await res.json();
      if (!res.ok || !data.user) {
        throw new Error(data.error_description || data.msg || 'ایمیل یا رمز عبور نامعتبر است.');
      }

      onLoginSuccess(data.user);
      onClose();
    } catch (e: any) {
      setErr(e.message || 'خطا در ورود به حساب skteam.ir');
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
          <p className="text-xs text-slate-400">برای استفاده از هوش مصنوعی وارد شوید:</p>
        </div>

        {err && (
          <div className="p-2.5 rounded-lg bg-red-950/50 border border-red-800 text-red-300 text-xs">
            {err}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-3 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">ایمیل عضویت:</label>
            <input 
              type="email" 
              required
              value={email} 
              onChange={e => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">رمز عبور:</label>
            <input 
              type="password" 
              required
              value={pass} 
              onChange={e => setPass(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs disabled:opacity-50"
          >
            {loading ? 'در حال بررسی عضویت...' : 'تأیید عضویت و ورود'}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-slate-800">
          <a href="https://skteam.ir/auth" target="_blank" rel="noreferrer" className="text-xs text-cyan-400 hover:underline">
            هنوز عضو نیستید؟ ثبت‌نام در skteam.ir
          </a>
        </div>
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
        <h3 className="text-lg font-bold text-white">اپلیکیشن اندروید SK AI</h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          نسخه اندروید هماهنگ با حساب کاربری شما در skteam.ir با ویجت شناور.
        </p>
        <div className="flex gap-2 pt-2">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs">بستن</button>
          <a href="https://skteam.ir" target="_blank" rel="noreferrer" className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5">
            <Download className="w-4 h-4" />
            دریافت مستقیم
          </a>
        </div>
      </div>
    </div>
  );
}
