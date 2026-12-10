import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, Code2, Sparkles, Send, Mic, Volume2, VolumeX, Settings, 
  Key, ShieldCheck, Download, Smartphone, LogIn, ExternalLink,
  Play, RefreshCw, FileCode, CheckCircle2, AlertCircle, Copy, Check
} from 'lucide-react';

export interface AISettings {
  provider: 'openrouter' | 'openai' | 'deepseek' | 'groq' | 'custom';
  apiKey: string;
  model: string;
  customUrl: string;
  voice: boolean;
}

export const PROVIDER_CONFIGS = {
  apinex: {
    name: 'Apinex',
    url: 'https://api.apinex.ir/v1/chat/completions',
    defaultModel: 'gpt-4o-mini',
  },
  openrouter: {
    name: 'OpenRouter (پیشنهادی)',
    url: 'https://openrouter.ai/api/v1/chat/completions',
    defaultModel: 'deepseek/deepseek-chat',
  },
  openai: {
    name: 'OpenAI (ChatGPT)',
    url: 'https://api.openai.com/v1/chat/completions',
    defaultModel: 'gpt-4o-mini',
  },
  deepseek: {
    name: 'DeepSeek',
    url: 'https://api.deepseek.com/chat/completions',
    defaultModel: 'deepseek-chat',
  },
  groq: {
    name: 'Groq (فوق‌سریع)',
    url: 'https://api.groq.com/openai/v1/chat/completions',
    defaultModel: 'llama-3.3-70b-versatile',
  },
  custom: {
    name: 'سرور اختصاصی',
    url: '',
    defaultModel: 'default',
  }
};

export function IntroTab({ onGoChat, onGoCode }: { onGoChat: () => void; onGoCode: () => void }) {
  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="text-center py-8 space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-950/30 text-cyan-400 text-sm font-medium">
          <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
          فضای کاری نسل آینده هوش مصنوعی SK
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">
          هوش مصنوعی، با <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">کنترل کامل شما</span>
        </h1>
        <p className="text-slate-400 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
          دسترسی همزمان به چت هوشمند چندزبانه، ایجنت کدنویسی پیشرفته با اتصال به موتورهای ابری زنده و اپلیکیشن اختصاصی اندروید.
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

      <div className="grid md:grid-cols-2 gap-4">
        <div onClick={onGoChat} className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 transition-all cursor-pointer group">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 mb-4 group-hover:scale-110 transition-transform">
            <Bot className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">چت چندزبانه و هوشمند</h3>
          <p className="text-sm text-slate-400 leading-relaxed">پاسخگویی به تحلیل داده، سوالات تخصصی، تولید محتوا و استراتژی به زبان فارسی، انگلیسی و ترکی.</p>
        </div>

        <div onClick={onGoCode} className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 transition-all cursor-pointer group">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 mb-4 group-hover:scale-110 transition-transform">
            <Code2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">ایجنت کدنویسی زنده</h3>
          <p className="text-sm text-slate-400 leading-relaxed">تولید ساختار پروژه، اصلاح باگ‌ها، ساخت کامپوننت‌ها و نمایش زنده در ویرایشگر داخلی.</p>
        </div>
      </div>
    </div>
  );
}

export function ChatTab({ settings, onOpenSettings }: { settings: AISettings; onOpenSettings: () => void }) {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    { role: 'assistant', content: 'سلام! من دستیار هوش مصنوعی SK AI هستم. چطور می‌توانم به شما کمک کنم؟' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const speakText = (text: string) => {
    if (!settings.voice || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.slice(0, 200));
    utterance.lang = 'fa-IR';
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    if (!settings.apiKey.trim()) {
      setMessages(prev => [...prev, 
        { role: 'user', content: input },
        { role: 'assistant', content: '⚠️ لطفاً ابتدا کلید API خود را در بخش تنظیمات موتور هوش مصنوعی (آیکون اسلایدر بالای صفحه) وارد و ذخیره کنید.' }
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
      const config = PROVIDER_CONFIGS[settings.provider];
      const endpoint = settings.provider === 'custom' ? settings.customUrl : config.url;

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${settings.apiKey.trim()}`
      };

      if (settings.provider === 'openrouter') {
        headers['HTTP-Referer'] = 'https://lovable.skteam.ir';
        headers['X-Title'] = 'SK AI Platform';
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: settings.model.trim() || config.defaultModel,
          messages: [
            { role: 'system', content: 'You are SK AI, an advanced AI assistant created by SK Team (skteam.ir). Answer helpfully and accurately in Persian or the user language.' },
            ...updatedMessages.slice(-8)
          ],
          temperature: 0.7
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const errMsg = errData.error?.message || `خطای سرور (${res.status})`;
        throw new Error(errMsg);
      }

      const data = await res.json();
      const reply = data.choices?.[0]?.message?.content || 'پاسخی از مدل دریافت نشد.';

      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
      speakText(reply);
    } catch (err: any) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `❌ خطا در برقراری ارتباط با مدل: ${err.message || 'بررسی کلید و اینترنت'}` 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="flex flex-col h-[75vh] max-w-4xl mx-auto rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-2xl">
      <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/30">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-white flex items-center gap-2">
              گفتگوی هوشمند SK AI
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800">
                {PROVIDER_CONFIGS[settings.provider]?.name || 'اتصال زنده'}
              </span>
            </div>
            <div className="text-xs text-slate-400">
              مدل فعال: <span className="text-cyan-400 font-mono">{settings.model || PROVIDER_CONFIGS[settings.provider]?.defaultModel}</span>
            </div>
          </div>
        </div>

        {!settings.apiKey && (
          <button onClick={onOpenSettings} className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold hover:bg-amber-500/30 transition-all flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5" />
            وارد کردن کلید API
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed relative group ${
              m.role === 'user' 
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md' 
                : 'bg-slate-800/80 text-slate-200 border border-slate-700/60'
            }`}>
              <div className="whitespace-pre-wrap">{m.content}</div>
              {m.role === 'assistant' && (
                <button onClick={() => copyToClipboard(m.content, idx)} className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-2 left-2 p-1 rounded bg-slate-900/80 text-slate-400 hover:text-white">
                  {copiedIndex === idx ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-4 flex items-center gap-2 text-cyan-400 text-sm">
              <RefreshCw className="w-4 h-4 animate-spin" />
              در حال پردازش و استخراج پاسخ از مدل...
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

export function CodeTab({ settings }: { settings: AISettings }) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState(`// نمونه کد استودیو هوش مصنوعی SK
export default function SKWidget() {
  return (
    <div style={{ padding: '20px', background: '#0a0c10', color: '#00f0ff', borderRadius: '12px' }}>
      <h2>هوش مصنوعی SK AI فعال است ⚡</h2>
      <p>دستور خود را در کادر زیر بنویسید تا کد شما به صورت خودکار بازنویسی شود.</p>
    </div>
  );
}`);

  const handleGenerate = async () => {
    if (!prompt.trim() || loading || !settings.apiKey.trim()) return;
    setLoading(true);

    try {
      const config = PROVIDER_CONFIGS[settings.provider];
      const endpoint = settings.provider === 'custom' ? settings.customUrl : config.url;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${settings.apiKey.trim()}`
        },
        body: JSON.stringify({
          model: settings.model.trim() || config.defaultModel,
          messages: [
            { role: 'system', content: 'You are an expert AI Coding Agent. Return ONLY valid clean code without markdown backticks if possible, or clean runnable code snippet.' },
            { role: 'user', content: `این قطعه کد را بر اساس خواسته کاربر تولید کن:\n${prompt}` }
          ],
          temperature: 0.3
        })
      });

      const data = await res.json();
      const newCode = data.choices?.[0]?.message?.content || code;
      setCode(newCode.replace(/```(javascript|typescript|tsx|jsx|html)?/g, '').replace(/```/g, '').trim());
      setPrompt('');
    } catch (e) {
      alert('خطا در تولید کد. بررسی کلید API.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900 border border-slate-800">
        <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
          <FileCode className="w-5 h-5" />
          ویرایشگر هوشمند ایجنت کد SK
        </div>
        <span className="text-xs text-slate-400">اتصال مستقیم به موتور مدل</span>
      </div>

      <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 p-4 font-mono text-xs md:text-sm text-cyan-300 min-h-[280px] overflow-x-auto whitespace-pre-wrap">
        {code}
      </div>

      <div className="flex gap-2">
        <input 
          type="text" 
          value={prompt} 
          onChange={e => setPrompt(e.target.value)} 
          onKeyDown={e => e.key === 'Enter' && handleGenerate()}
          placeholder="دستور به ایجنت کدنویسی (مثلاً: یک کامپوننت فرم تماس زیبا با ری‌اکت بنویس)..." 
          className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
        />
        <button 
          onClick={handleGenerate} 
          disabled={loading || !settings.apiKey}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm disabled:opacity-40 flex items-center gap-2"
        >
          {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          تولید کد
        </button>
      </div>
    </div>
  );
}

export function SettingsModal({ 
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
  const [provider, setProvider] = useState<AISettings['provider']>(settings.provider);
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(settings.model);
  const [customUrl, setCustomUrl] = useState(settings.customUrl);
  const [voice, setVoice] = useState(settings.voice);

  if (!open) return null;

  const handleProviderChange = (p: AISettings['provider']) => {
    setProvider(p);
    setModel(PROVIDER_CONFIGS[p].defaultModel);
  };

  const handleSave = () => {
    onSave({ provider, apiKey, model, customUrl, voice });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2 text-white font-bold text-base">
            <Settings className="w-5 h-5 text-cyan-400" />
            تنظیمات موتور هوش مصنوعی و کلید API
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-sm">✕</button>
        </div>

        <div className="space-y-4 text-xs md:text-sm">
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">انتخاب ارائه‌دهنده (Provider):</label>
            <select 
              value={provider} 
              onChange={e => handleProviderChange(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="openrouter">OpenRouter (دسترسی به تمام مدل‌های DeepSeek R1 و GPT و Claude)</option>
              <option value="openai">OpenAI (ChatGPT رسمی)</option>
              <option value="deepseek">DeepSeek (سایت اصلی دیپ‌سیک)</option>
              <option value="groq">Groq (سرعت فوق‌العاده بالا)</option>
              <option value="custom">سرور یا ورکر اختصاصی (Custom)</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">کلید API شما (API Key):</label>
            <input 
              type="password" 
              value={apiKey} 
              onChange={e => setApiKey(e.target.value)}
              placeholder="مثلاً: sk-or-v1-... یا sk-proj-..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
            />
            <p className="text-[11px] text-slate-500 mt-1">کلید شما فقط در مرورگر ذخیره می‌شود و هیچ واسطه‌ای به آن دسترسی ندارد.</p>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">شناسه مدل (Model ID):</label>
            <input 
              type="text" 
              value={model} 
              onChange={e => setModel(e.target.value)}
              placeholder="شناسه مدل دلخواه..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
            />
          </div>

          {provider === 'custom' && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">آدرس Endpoint اختصاصی:</label>
              <input 
                type="text" 
                value={customUrl} 
                onChange={e => setCustomUrl(e.target.value)}
                placeholder="https://my-worker.domain.workers.dev/chat"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
              />
            </div>
          )}

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div>
              <div className="font-semibold text-white text-xs">سنتز و خواندن صوتی پاسخ‌ها (Voice)</div>
              <div className="text-[11px] text-slate-400">تلفظ هوشمند پاسخ ربات</div>
            </div>
            <button 
              onClick={() => setVoice(!voice)} 
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${voice ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40' : 'bg-slate-800 text-slate-400'}`}
            >
              {voice ? 'فعال' : 'غیرفعال'}
            </button>
          </div>
        </div>

        <div className="pt-2 flex justify-end gap-2 border-t border-slate-800">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-slate-400 hover:text-white text-xs font-semibold">انصراف</button>
          <button onClick={handleSave} className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20">
            ذخیره تنظیمات
          </button>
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
        <h3 className="text-lg font-bold text-white">اپلیکیشن اختصاصی اندروید SK AI</h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          نسخه رسمی اندروید با پشتیبانی از ویجت گفتگو، دسترسی سریع، پردازش صوتی و همگام‌سازی کامل با فضای کاری شما.
        </p>
        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400">
          نسخه v1.2.0 • حجم: ۲۴ مگابایت • اندروید ۸ به بالا
        </div>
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

export function AuthModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4 text-center shadow-2xl">
        <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-400 mx-auto flex items-center justify-center">
          <LogIn className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-white">حساب کاربری SK Team</h3>
        <p className="text-xs text-slate-400">برای اتصال مستقیم به حساب کاربری سایت اصلی skteam.ir دکمه زیر را بزنید:</p>
        <a href="https://skteam.ir/auth" target="_blank" rel="noreferrer" className="block w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs">
          ورود با حساب skteam.ir
        </a>
        <button onClick={onClose} className="w-full py-2 text-xs text-slate-400 hover:text-white">بستن</button>
      </div>
    </div>
  );
}
