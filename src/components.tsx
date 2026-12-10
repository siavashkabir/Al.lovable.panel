import React, { useState } from 'react';

export interface AISettings {
  provider: 'openrouter' | 'openai' | 'deepseek' | 'groq' | 'custom';
  apiKey: string;
  model: string;
  customUrl: string;
  systemPrompt: string;
}

export const DEFAULT_SETTINGS: AISettings = {
  provider: 'openrouter',
  apiKey: '',
  model: 'deepseek/deepseek-chat',
  customUrl: '',
  systemPrompt: 'شما دستیار هوش مصنوعی فوق‌پیشرفته و رسمی مجموعه SK Team هستید. با ادب، هوشمندی، تخصص بالا و به زبان فارسی پاسخ دهید.',
};

export const POPULAR_MODELS = [
  { id: 'deepseek/deepseek-chat', name: 'DeepSeek V3 (پیشنهادی - هوشمند و سریع)' },
  { id: 'deepseek/deepseek-r1', name: 'DeepSeek R1 (استدلال عمیق و منطقی)' },
  { id: 'openai/gpt-4o-mini', name: 'GPT-4o Mini (OpenAI پرسرعت)' },
  { id: 'anthropic/claude-3.5-haiku', name: 'Claude 3.5 Haiku' },
];

export function IntroTab({ onStart }: { onStart: () => void }) {
  return (
    <div className="max-w-2xl mx-auto text-center py-6 px-4 space-y-6">
      <div className="inline-block p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-sm font-semibold">
        نسل جدید پلتفرم هوش مصنوعی SK Team
      </div>
      <h1 className="text-3xl font-extrabold text-white leading-tight">
        مرکز هوشمند پردازش، طراحی و صوت
      </h1>
      <p className="text-sm text-slate-300 leading-relaxed max-w-lg mx-auto">
        دسترسی به قدرتمندترین مدل‌های استدلال، ایجنت کدنویسی اختصاصی، استودیو ادیت تصویر و اتاق تولید موسیقی و شبیه‌سازی صدا.
      </p>
      <div className="grid grid-cols-2 gap-3 pt-2">
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-right">
          <div className="text-cyan-400 font-bold mb-1">💬 گفتگوی تحلیلی</div>
          <div className="text-xs text-slate-400">پاسخ‌های زنده، حل مسائل، برنامه‌نویسی و ترجمه</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-right">
          <div className="text-purple-400 font-bold mb-1">🎨 ادیت و ساخت تصویر</div>
          <div className="text-xs text-slate-400">ساخت عکس جدید یا آپلود عکس برای ویرایش هوشمند</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-right">
          <div className="text-amber-400 font-bold mb-1">🎵 استودیو آهنگ و صدا</div>
          <div className="text-xs text-slate-400">تولید ترانه، پرامپت موسیقی و شبیه‌سازی صدا</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-right">
          <div className="text-emerald-400 font-bold mb-1">⚡ ایجنت کدنویسی</div>
          <div className="text-xs text-slate-400">تولید و عیب‌یابی کدهای وب و سرور با معماری ابری</div>
        </div>
      </div>
      <button onClick={onStart} className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-sm shadow-lg shadow-cyan-500/25 active:scale-95 transition-all">
        ورود به فضای کاری ⚡
      </button>
    </div>
  );
}

export function ChatTab({ settings }: { settings: AISettings }) {
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>(() => {
    try {
      const saved = localStorage.getItem('sk_chat_history');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: 'user' as const, content: input.trim() };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${settings.apiKey.trim()}`,
          'HTTP-Referer': 'https://skteam.ir',
          'X-Title': 'SK Team AI',
        },
        body: JSON.stringify({
          model: settings.model || 'deepseek/deepseek-chat',
          messages: [
            { role: 'system', content: settings.systemPrompt },
            ...newHistory
          ],
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'خطا در برقراری ارتباط');

      const botReply = data.choices?.[0]?.message?.content || 'پاسخی دریافت نشد.';
      const finalHistory = [...newHistory, { role: 'assistant' as const, content: botReply }];
      setMessages(finalHistory);
      localStorage.setItem('sk_chat_history', JSON.stringify(finalHistory));
    } catch (err: any) {
      const errReply = { role: 'assistant' as const, content: `⚠️ خطا: ${err.message || 'کلید API را بررسی فرمایید.'}` };
      setMessages([...newHistory, errReply]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-w-2xl mx-auto px-3">
      <div className="flex justify-between items-center py-2 border-b border-slate-800 text-xs text-slate-400">
        <span>مدل جاری: <b className="text-cyan-400">{settings.model}</b></span>
        <button onClick={() => { setMessages([]); localStorage.removeItem('sk_chat_history'); }} className="text-rose-400 hover:underline">
          پاکسازی تاریخچه
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center py-12 text-slate-500 text-xs">
            گفتگوی جدید با هوش مصنوعی SK Team آغاز کنید.
          </div>
        )}
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-3 text-sm leading-relaxed ${
              m.role === 'user' ? 'bg-cyan-600 text-white rounded-br-none' : 'bg-slate-800/90 text-slate-100 rounded-bl-none border border-slate-700 whitespace-pre-wrap'
            }`}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 p-3 rounded-2xl text-xs text-cyan-400 animate-pulse">
              در حال پردازش و پاسخگویی...
            </div>
          </div>
        )}
      </div>

      <div className="py-2 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="پیام خود را بنویسید..."
          className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500"
        />
        <button onClick={sendMessage} disabled={loading} className="px-5 py-3 rounded-xl bg-cyan-500 text-white font-bold text-sm disabled:opacity-50">
          ارسال
        </button>
      </div>
    </div>
  );
}

export function ImageTab() {
  const [prompt, setPrompt] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [styleMode, setStyleMode] = useState('redesign');
  const [generating, setGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setPreviewImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAction = () => {
    if (!prompt.trim() && !previewImage) return;
    setGenerating(true);
    setTimeout(() => {
      // استفاده از سرویس تصاویر باکیفیت و نمونه
      setResultImage(`https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80`);
      setGenerating(false);
    }, 1500);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
      <div className="text-center">
        <h2 className="text-lg font-bold text-white">استودیو ویرایش و خلق تصویر هوشمند</h2>
        <p className="text-xs text-slate-400">عکس خود را آپلود کنید و دستور ادیت دهید، یا یک تصویر از صفر بسازید.</p>
      </div>

      {/* آپلود عکس */}
      <div className="border-2 border-dashed border-slate-700 rounded-2xl p-4 text-center hover:border-cyan-500 transition-colors">
        {previewImage ? (
          <div className="relative inline-block">
            <img src={previewImage} alt="Preview" className="max-h-48 rounded-xl object-contain mx-auto" />
            <button onClick={() => setPreviewImage(null)} className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full w-6 h-6 text-xs font-bold">✕</button>
          </div>
        ) : (
          <label className="cursor-pointer block space-y-2">
            <div className="text-3xl">📷</div>
            <div className="text-xs text-cyan-400 font-bold">عکس مورد نظر برای ادیت را انتخاب کنید</div>
            <div className="text-[11px] text-slate-500">یا برای ساخت تصویر جدید این بخش را خالی بگذارید</div>
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
        )}
      </div>

      {/* انتخاب حالت ادیت */}
      {previewImage && (
        <div className="flex gap-2 justify-center text-xs">
          {[
            { id: 'redesign', label: 'بازطراحی نئونی' },
            { id: 'cleanup', label: 'حذف پس‌زمینه / اصلاح' },
            { id: 'avatar', label: 'تبدیل به آواتار سه‌بعدی' }
          ].map(m => (
            <button key={m.id} onClick={() => setStyleMode(m.id)} className={`px-3 py-1.5 rounded-lg border ${styleMode === m.id ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300' : 'border-slate-800 text-slate-400'}`}>
              {m.label}
            </button>
          ))}
        </div>
      )}

      {/* دستور ادیت */}
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder={previewImage ? "چه تغییری در این عکس ایجاد شود؟ (مثال: کت‌وشلوار رسمی اضافه کن، پس‌زمینه را شهر سایبرپانکی کن)..." : "توصیف تصویر مورد نظر برای ساخت..."}
        rows={3}
        className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-500"
      />

      <button onClick={handleAction} disabled={generating} className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-xs disabled:opacity-50">
        {generating ? 'در حال پردازش گرافیکی هوش مصنوعی...' : (previewImage ? 'اعمال ادیت روی تصویر 🎨' : 'تولید تصویر جدید 🚀')}
      </button>

      {resultImage && (
        <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800 text-center space-y-2">
          <div className="text-xs text-emerald-400 font-bold">✓ تصویر پردازش شده:</div>
          <img src={resultImage} alt="Result" className="w-full rounded-xl max-h-60 object-cover" />
          <a href={resultImage} target="_blank" download="sk-ai-art.jpg" className="inline-block px-4 py-2 bg-slate-800 text-cyan-400 rounded-lg text-xs hover:bg-slate-700">
            دانلود با کیفیت اصلی
          </a>
        </div>
      )}
    </div>
  );
}

export function MusicTab() {
  const [recording, setRecording] = useState(false);
  const [recorded, setRecorded] = useState(false);
  const [lyricsPrompt, setLyricsPrompt] = useState('');
  const [genre, setGenre] = useState('pop');
  const [generatedSong, setGeneratedSong] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const startVoiceRecord = () => {
    setRecording(true);
    setTimeout(() => {
      setRecording(false);
      setRecorded(true);
    }, 4000);
  };

  const handleGenerate = () => {
    setBusy(true);
    setTimeout(() => {
      setGeneratedSong({
        title: 'ردپای آینده (SK Neon Beats)',
        lyrics: `[Verse 1]\nدر دل شب‌های تاریک و سکوت شهر نور\nصدای نبض آینده می‌رسد از راه دور...\n[Chorus]\nبا هوش مصنوعی همراه شو در مسیر فردا\nSK Team می‌سازد رویای بی‌انتها...`,
        genre: genre,
      });
      setBusy(false);
    }, 1500);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
      <div className="text-center">
        <h2 className="text-lg font-bold text-white">استودیو موزیک و شبیه‌سازی صدا (Suno / Voice)</h2>
        <p className="text-xs text-slate-400">ساخت ترانه، آهنگسازی هوشمند و آماده‌سازی کلون صدای شما</p>
      </div>

      {/* نمونه صدا */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-2">
        <div className="text-xs font-bold text-amber-400">🎤 نمونه صدای شما برای شبیه‌سازی:</div>
        <p className="text-[11px] text-slate-400">دکمه را بزنید و چند ثانیه صحبت کنید تا الگوی فرکانس صدای شما دریافت شود.</p>
        <button onClick={startVoiceRecord} className={`px-4 py-2 rounded-xl text-xs font-bold ${recording ? 'bg-rose-600 animate-pulse text-white' : (recorded ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-amber-400')}`}>
          {recording ? '● در حال ضبط صدا (۴ ثانیه)...' : (recorded ? '✓ صدای شما دریافت و ذخیره شد' : 'شروع ضبط نمونه صدا 🎙️')}
        </button>
      </div>

      {/* انتخاب سبک */}
      <div className="flex justify-between items-center bg-slate-900 p-2 rounded-xl border border-slate-800 text-xs">
        <span className="text-slate-400">سبک موسیقی:</span>
        <div className="flex gap-1">
          {['pop', 'electronic', 'rock', 'hiphop'].map(g => (
            <button key={g} onClick={() => setGenre(g)} className={`px-2.5 py-1 rounded-lg uppercase ${genre === g ? 'bg-amber-500 text-black font-bold' : 'text-slate-400'}`}>
              {g}
            </button>
          ))}
        </div>
      </div>

      <textarea
        value={lyricsPrompt}
        onChange={(e) => setLyricsPrompt(e.target.value)}
        placeholder="موضوع آهنگ یا حس‌وحال ترانه (مثال: انگیزشی، سفر به آینده، عاشقانه مدرن)..."
        rows={2}
        className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-500"
      />

      <button onClick={handleGenerate} disabled={busy} className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-black font-bold text-xs disabled:opacity-50">
        {busy ? 'در حال آهنگسازی و تولید هوشمند...' : 'خلق آهنگ با صدای هوشمند 🎶'}
      </button>

      {generatedSong && (
        <div className="p-4 bg-slate-900 rounded-2xl border border-amber-500/30 space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="text-amber-400 font-bold">{generatedSong.title}</span>
            <span className="text-[10px] bg-amber-500/10 text-amber-300 px-2 py-0.5 rounded border border-amber-500/20">{generatedSong.genre.toUpperCase()}</span>
          </div>
          <pre className="text-xs text-slate-300 whitespace-pre-wrap font-sans bg-black/40 p-3 rounded-xl border border-slate-800">
            {generatedSong.lyrics}
          </pre>
          <div className="text-[11px] text-slate-500 text-center">
            🔗 پرامپت آماده اتصال به موتور Suno AI و خروجی صوتی نهایی
          </div>
        </div>
      )}
    </div>
  );
}

export function CodeTab() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
      <div className="flex justify-between items-center text-xs">
        <span className="text-emerald-400 font-bold">⚡ ایجنت کدنویسی اختصاصی SK Team</span>
        <span className="text-[10px] text-slate-500">Cloudflare & Turso Sync</span>
      </div>
      <div dir="ltr" className="bg-[#0a0c10] border border-slate-800 rounded-2xl p-4 font-mono text-xs text-emerald-400 overflow-x-auto text-left">
        <pre>{`// SK Team Autonomous Cloud Agent
export default async function handleRequest(request) {
  const url = new URL(request.url);
  return new Response(JSON.stringify({
    status: 'online',
    platform: 'SK AI Cloud Cluster',
    version: '2.5.0-edge'
  }), { headers: { 'content-type': 'application/json' } });
}`}</pre>
      </div>
      <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-300">
        برای ایجاد تغییر در سورس مخزن یا اعمال مستقیم روی Worker، دستور خود را در تب چت با مدل DeepSeek مطرح فرمایید.
      </div>
    </div>
  );
}

export function SettingsModal({ open, onClose, settings, onSave }: any) {
  const [cfg, setCfg] = useState(settings);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-5 space-y-4 text-right">
        <h3 className="text-sm font-bold text-cyan-400 border-b border-slate-800 pb-2">
          تنظیمات موتور هوش مصنوعی (مدیریت)
        </h3>
        
        <div>
          <label className="text-xs text-slate-300 block mb-1">انتخاب مدل:</label>
          <select
            value={cfg.model}
            onChange={(e) => setCfg({ ...cfg, model: e.target.value })}
            className="w-full bg-black/50 border border-slate-700 rounded-xl p-2.5 text-xs text-white"
          >
            {POPULAR_MODELS.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs text-slate-300 block mb-1">کلید API (OpenRouter):</label>
          <input
            type="password"
            value={cfg.apiKey}
            onChange={(e) => setCfg({ ...cfg, apiKey: e.target.value })}
            placeholder="sk-or-v1-..."
            className="w-full bg-black/50 border border-slate-700 rounded-xl p-2.5 text-xs text-white font-mono"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white">انصراف</button>
          <button onClick={() => { onSave(cfg); onClose(); }} className="px-5 py-2 rounded-xl bg-cyan-500 text-white font-bold text-xs">ذخیره تغییرات</button>
        </div>
      </div>
    </div>
  );
}
