import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, Code2, Sparkles, Send, Settings, 
  Key, Download, Smartphone, LogIn, 
  Play, RefreshCw, FileCode, Copy, Check, ListFilter
} from 'lucide-react';

export interface AISettings {
  provider: 'openrouter' | 'openai' | 'deepseek' | 'groq' | 'apinex' | 'custom';
  apiKey: string;
  model: string;
  customUrl: string;
  voice: boolean;
}

export const POPULAR_MODELS = [
  { id: 'deepseek/deepseek-chat', name: 'DeepSeek V3 (پیشنهادی - هوشمند و فوق‌العاده سریع)' },
  { id: 'deepseek/deepseek-r1', name: 'DeepSeek R1 (استدلال و برنامه‌نویسی پیشرفته)' },
  { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet (برترین هوش کدنویسی)' },
  { id: 'openai/gpt-4o', name: 'OpenAI GPT-4o (چندمنظوره قدرتمند)' },
  { id: 'meta-llama/llama-3.3-70b-instruct', name: 'Llama 3.3 70B (متا - پرسرعت)' },
  { id: 'openrouter/auto', name: 'انتخاب هوشمند خودکار (OpenRouter Auto)' },
];

export const PROVIDER_CONFIGS = {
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
    name: 'Groq',
    url: 'https://api.groq.com/openai/v1/chat/completions',
    defaultModel: 'llama-3.3-70b-versatile',
  },
  apinex: {
    name: 'Apinex',
    url: 'https://api.apinex.ir/v1/chat/completions',
    defaultModel: 'gpt-4o-mini',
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
          دسترسی مستقیم به مدل‌های برتر دنیا (DeepSeek R1، Claude 3.5 و GPT-4o) با OpenRouter، چت هوشمند و ایجنت کدنویسی اختصاصی.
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
          <h3 className="text-lg font-bold text-white mb-2">چت چندزبانه و فوق‌هوشمند</h3>
          <p className="text-sm text-slate-400 leading-relaxed">پاسخگویی سریع با تحلیل داده، خلاقیت، نگارش و پشتیبانی از فارسی، انگلیسی و ترکی.</p>
        </div>

        <div onClick={onGoCode} className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 transition-all cursor-pointer group">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 mb-4 group-hover:scale-110 transition-transform">
            <Code2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">ایجنت کدنویسی زنده</h3>
          <p className="text-sm text-slate-400 leading-relaxed">تولید ساختار پروژه، رفع باگ‌ها، ساخت ویجت‌ها و ویرایش کدهای برنامه‌نویسی با یک دستور.</p>
        </div>
      </div>
    </div>
  );
}

export function ChatTab({ settings, onOpenSettings }: { settings: AISettings; onOpenSettings: () => void }) {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    { role: 'assistant', content: 'سلام! من دستیار هوش مصنوعی SK AI هستم که با کلید OpenRouter شما به مدل‌های هوشمند متصل شده‌ام. چه کمکی از دست من ساخته است؟' }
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
        { role: 'assistant', content: '⚠️ لطفاً ابتدا کلید OpenRouter خود را در بخش تنظیمات موتور هوش مصنوعی (آیکون اسلایدر بالای صفحه) وارد و ذخیره کنید.' }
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
      const config = PROVIDER_CONFIGS[settings.provider] || PROVIDER_CONFIGS.openrouter;
      const endpoint = settings.provider === 'custom' ? settings.customUrl : config.url;

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${settings.apiKey.trim()}`
      };

      if (settings.provider === 'openrouter') {
        headers['HTTP-Referer'] = 'https://lovable.skteam.ir';
        headers['X-Title'] = 'SK AI Platform';
      }

      const activeModel = settings.model.trim() || 'deepseek/deepseek-chat';

      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: activeModel,
          messages: [
            { role: 'system', content: 'You are SK AI, a powerful, accurate and friendly AI assistant by SK Team (skteam.ir). Answer helpfully and clearly in Persian or the user language.' },
            ...updatedMessages.slice(-8)
          ],
          temperature: 0.7
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const errMsg = errData.error?.message || `خطا از سمت سرویس دهنده (${res.status})`;
        throw new Error(errMsg);
      }

      const data = await res.json();
      const reply = data.choices?.[0]?.message?.content || 'پاسخی دریافت نشد.';

      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
      speakText(reply);
    } catch (err: any) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `❌ خطا در برقراری ارتباط: ${err.message || 'بررسی کلید و اتصال اینترنت'}` 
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
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800 font-mono">
                {settings.provider.toUpperCase()}
              </span>
            </div>
            <div className="text-xs text-slate-400">
              مدل فعال: <span className="text-cyan-400 font-mono font-bold">{settings.model || 'deepseek/deepseek-chat'}</span>
            </div>
          </div>
        </div>

        {!settings.apiKey && (
          <button onClick={onOpenSettings} className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold hover:bg-amber-500/30 transition-all flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5" />
            وارد کردن کلید OpenRouter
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
              در حال دریافت پاسخ از OpenRouter...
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
          placeholder="پیام یا سوال خود را بپرسید..." 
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
  const [code, setCode] = useState(`// استودیو ایجنت هوش مصنوعی SK
export default function SKWidget() {
  return (
    <div style={{ padding: '24px', background: '#0a0c10', color: '#00f0ff', borderRadius: '16px' }}>
      <h2>هوش مصنوعی SK AI فعال است ⚡</h2>
      <p>هر تغییری در کد مدنظرتان است در کادر زیر بنویسید تا ایجنت آن را بازنویسی کند.</p>
    </div>
  );
}`);

  const handleGenerate = async () => {
    if (!prompt.trim() || loading || !settings.apiKey.trim()) return;
    setLoading(true);

    try {
      const config = PROVIDER_CONFIGS[settings.provider] || PROVIDER_CONFIGS.openrouter;
      const endpoint = settings.provider === 'custom' ? settings.customUrl : config.url;

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${settings.apiKey.trim()}`
      };

      if (settings.provider === 'openrouter') {
        headers['HTTP-Referer'] = 'https://lovable.skteam.ir';
        headers['X-Title'] = 'SK AI Platform';
      }

      const activeModel = settings.model.trim() || 'deepseek/deepseek-chat';

      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: activeModel,
          messages: [
            { role: 'system', content: 'You are an expert AI Coding Agent. Return ONLY valid clean runnable code snippet without extra markdown or text.' },
            { role: 'user', content: `کد زیر را بر اساس این دستور بازنویسی یا تکمیل کن:\n${prompt}\n\nکد فعلی:\n${code}` }
          ],
          temperature: 0.2
        })
      });

      const data = await res.json();
      const newCode = data.choices?.[0]?.message?.content || code;
      setCode(newCode.replace(/```(javascript|typescript|tsx|jsx|html)?/g, '').replace(/```/g, '').trim());
      setPrompt('');
    } catch (e: any) {
      alert(`خطا در ارتباط با مدل: ${e?.message || 'بررسی کلید API'}`);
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
        <span className="text-xs text-slate-400 font-mono">مدل: {settings.model || 'deepseek/deepseek-chat'}</span>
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
          placeholder="دستور به ایجنت (مثلاً: یک دکمه گرادینت نئونی و تایمر به این کامپوننت اضافه کن)..." 
          className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
        />
        <button 
          onClick={handleGenerate} 
          disabled={loading || !settings.apiKey}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm disabled:opacity-40 flex items-center gap-2"
        >
          {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          تولید و اعمال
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
  const [provider, setProvider] = useState<AISettings['provider']>(settings.provider || 'openrouter');
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(settings.model || 'deepseek/deepseek-chat');
  const [customUrl, setCustomUrl] = useState(settings.customUrl);
  const [voice, setVoice] = useState(settings.voice);

  const [fetchingModels, setFetchingModels] = useState(false);
  const [fetchedModelsList, setFetchedModelsList] = useState<Array<{ id: string; name: string }>>([]);

  if (!open) return null;

  const handleFetchOnlineModels = async () => {
    if (!apiKey.trim()) {
      alert('لطفاً ابتدا کلید API خود را وارد کنید.');
      return;
    }
    setFetchingModels(true);
    try {
      if (provider === 'openrouter') {
        const res = await fetch('https://openrouter.ai/api/v1/models', {
          headers: { 'Authorization': `Bearer ${apiKey.trim()}` }
        });
        const data = await res.json();
        if (Array.isArray(data.data)) {
          const list = data.data.slice(0, 50).map((m: any) => ({
            id: m.id,
            name: `${m.name || m.id}`
          }));
          setFetchedModelsList(list);
          alert(`✅ تعداد ${list.length} مدل با موفقیت از OpenRouter دریافت شد.`);
        }
      } else {
        alert('استعلام زنده مدل‌ها برای OpenRouter بهینه‌سازی شده است.');
      }
    } catch {
      alert('خطا در استعلام آنلاین مدل‌ها. از لیست مدل‌های آماده استفاده کنید.');
    } finally {
      setFetchingModels(false);
    }
  };

  const handleSave = () => {
    onSave({ provider, apiKey, model: model.trim() || 'deepseek/deepseek-chat', customUrl, voice });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2 text-white font-bold text-base">
            <Settings className="w-5 h-5 text-cyan-400" />
            تنظیمات OpenRouter و انتخاب مدل
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-sm">✕</button>
        </div>

        <div className="space-y-4 text-xs md:text-sm">
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">ارائه‌دهنده (Provider):</label>
            <select 
              value={provider} 
              onChange={e => {
                const p = e.target.value as any;
                setProvider(p);
                if (p === 'openrouter') setModel('deepseek/deepseek-chat');
                else if (p === 'apinex') setModel('gpt-4o-mini');
              }}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="openrouter">OpenRouter (پیشنهاد اصلی - همه مدل‌ها با ۱ کلید)</option>
              <option value="apinex">Apinex</option>
              <option value="openai">OpenAI (رسمی)</option>
              <option value="deepseek">DeepSeek (مستقیم)</option>
              <option value="groq">Groq</option>
              <option value="custom">سرور اختصاصی (Custom)</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">کلید API شما (API Key):</label>
            <input 
              type="password" 
              value={apiKey} 
              onChange={e => setApiKey(e.target.value)}
              placeholder="کلید OpenRouter خود را اینجا بگذارید (مثلاً: sk-or-v1-...)"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-slate-300 font-semibold">انتخاب مدل (آماده و خودکار):</label>
              <button 
                onClick={handleFetchOnlineModels} 
                disabled={fetchingModels || !apiKey}
                className="text-[11px] text-cyan-400 hover:underline flex items-center gap-1 disabled:opacity-40"
              >
                <RefreshCw className={`w-3 h-3 ${fetchingModels ? 'animate-spin' : ''}`} />
                استعلام زنده مدل‌ها از کلید
              </button>
            </div>

            <select 
              value={model} 
              onChange={e => setModel(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-cyan-500 mb-2"
            >
              {(fetchedModelsList.length > 0 ? fetchedModelsList : POPULAR_MODELS).map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>

            <input 
              type="text" 
              value={model} 
              onChange={e => setModel(e.target.value)}
              placeholder="یا شناسه مدل دلخواه را دستی تایپ کنید..."
              className="w-full bg-slate-950/60 border border-slate-800/80 rounded-xl px-3 py-1.5 text-slate-400 font-mono text-[11px] focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div>
              <div className="font-semibold text-white text-xs">سنتز صوتی پاسخ‌ها (Voice)</div>
              <div className="text-[11px] text-slate-400">خواندن خودکار پیام‌ها با صدای مرورگر</div>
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
            ذخیره و فعال‌سازی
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
        <p className="text-xs text-slate-400">اتصال به حساب کاربری سایت اصلی skteam.ir:</p>
        <a href="https://skteam.ir/auth" target="_blank" rel="noreferrer" className="block w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs">
          ورود با حساب skteam.ir
        </a>
        <button onClick={onClose} className="w-full py-2 text-xs text-slate-400 hover:text-white">بستن</button>
      </div>
    </div>
  );
}
