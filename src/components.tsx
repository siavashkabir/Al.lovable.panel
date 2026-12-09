import React from 'react';
import { Bot, User, Send, FolderTree, Play, Terminal, Sliders, Volume2, Smartphone, Download, Lock, X } from 'lucide-react';

export function ChatTab({ messages, input, setInput, sendMsg, engine }: any) {
  return (
    <div className="max-w-3xl mx-auto h-[550px] flex flex-col bg-[#12161f] rounded-2xl border border-[#232b3e] overflow-hidden">
      <div className="px-4 py-3 bg-[#0a0c10] border-b border-[#232b3e] flex items-center justify-between text-xs text-slate-400">
        <span className="flex items-center gap-1.5 text-white font-bold">
          <Bot className="w-4 h-4 text-[#00f0ff]" /> چت هوشمند SK AI
        </span>
        <span className="text-[11px] bg-[#00f0ff]/10 text-[#00f0ff] px-2 py-0.5 rounded-full">
          {engine === 'lovable' ? 'سرور ابری Lovable' : 'سرور اختصاصی'}
        </span>
      </div>
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((m: any) => (
          <div key={m.id} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${m.role === 'user' ? 'bg-[#00f0ff] text-black' : 'bg-[#1e2329] text-[#00f0ff]'}`}>
              {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            <div className={`max-w-[80%] p-3 rounded-2xl text-xs leading-relaxed ${m.role === 'user' ? 'bg-[#00f0ff] text-black font-semibold' : 'bg-[#1a202c] text-slate-200 border border-[#232b3e]'}`}>
              {m.text}
            </div>
          </div>
        ))}
      </div>
      <div className="p-3 bg-[#0a0c10] border-t border-[#232b3e] flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMsg()}
          placeholder="پیام یا دستور خود را بنویسید..."
          className="flex-1 bg-[#12161f] border border-[#232b3e] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00f0ff]"
        />
        <button onClick={sendMsg} className="px-4 py-2 rounded-xl bg-[#00f0ff] text-black font-bold text-xs flex items-center gap-1">
          <Send className="w-3.5 h-3.5" />
          <span>ارسال</span>
        </button>
      </div>
    </div>
  );
}

export function CodingTab({ activeFile, setActiveFile, runAgent, agentLogs }: any) {
  return (
    <div className="grid lg:grid-cols-4 gap-4 h-[550px]">
      <div className="bg-[#12161f] rounded-2xl border border-[#232b3e] p-3 flex flex-col">
        <div className="text-xs font-bold text-slate-400 mb-3 flex items-center gap-1.5">
          <FolderTree className="w-4 h-4 text-[#00f0ff]" /> ساختار فایل‌ها
        </div>
        {['App.tsx', 'Workspace.tsx', 'api.ts'].map(f => (
          <button
            key={f}
            onClick={() => setActiveFile(f)}
            className={`w-full text-right px-3 py-2 rounded-xl text-xs font-mono transition-all mb-1 ${activeFile === f ? 'bg-[#00f0ff]/20 text-[#00f0ff] border border-[#00f0ff]/40' : 'text-slate-400 hover:bg-[#1a202c]'}`}
          >
            {f}
          </button>
        ))}
      </div>
      <div className="lg:col-span-3 flex flex-col gap-3">
        <div className="flex-1 bg-[#12161f] rounded-2xl border border-[#232b3e] p-4 flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-[#232b3e] text-xs">
            <span className="font-mono text-[#00f0ff] font-bold">{activeFile}</span>
            <button onClick={runAgent} className="px-3 py-1.5 rounded-xl bg-[#00f0ff] text-black font-bold text-xs flex items-center gap-1 shadow">
              <Play className="w-3 h-3" /> اجرای تحلیل ایجنت
            </button>
          </div>
          <div className="flex-1 font-mono text-xs text-emerald-400 py-3 overflow-y-auto">
            <p>// فایل فعال: {activeFile}</p>
            <p>export default function Component() {"{"}</p>
            <p>&nbsp;&nbsp;return &lt;div className="ai-workspace"&gt;SK AI Engine&lt;/div&gt;;</p>
            <p>{"}"}</p>
          </div>
        </div>
        <div className="h-40 bg-[#0a0c10] rounded-2xl border border-[#232b3e] p-3 font-mono text-[11px] overflow-y-auto">
          <div className="text-slate-500 pb-1 flex items-center gap-1 border-b border-[#1e2329] mb-2">
            <Terminal className="w-3.5 h-3.5 text-slate-400" /> لاگ ترمینال ایجنت
          </div>
          {agentLogs.map((l: string, i: number) => (
            <div key={i} className="text-slate-300 py-0.5">{l}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Modals({ showSettings, setShowSettings, engine, setEngine, voice, setVoice, showAndroid, setShowAndroid, showAuth, setShowAuth }: any) {
  return (
    <>
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12161f] border border-[#232b3e] rounded-3xl p-6 w-full max-w-md relative space-y-4">
            <button onClick={() => setShowSettings(false)} className="absolute top-4 left-4 text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            <h3 className="text-base font-bold text-white flex items-center gap-2"><Sliders className="w-5 h-5 text-[#00f0ff]" /> تنظیمات موتور هوش مصنوعی</h3>
            <p className="text-xs text-slate-400">سوییچ بین سرور لوابل یا سرور اختصاصی:</p>
            <div className="space-y-2">
              <label onClick={() => setEngine('lovable')} className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer ${engine === 'lovable' ? 'bg-[#00f0ff]/10 border-[#00f0ff]' : 'bg-[#0a0c10] border-[#232b3e]'}`}>
                <div><div className="text-xs font-bold text-white">سرور کلاستر Lovable (پیشنهادی)</div><div className="text-[11px] text-slate-400">سریع‌ترین سرعت بدون نیاز به سرور اضافه</div></div>
                <input type="radio" checked={engine === 'lovable'} readOnly />
              </label>
              <label onClick={() => setEngine('custom')} className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer ${engine === 'custom' ? 'bg-[#00f0ff]/10 border-[#00f0ff]' : 'bg-[#0a0c10] border-[#232b3e]'}`}>
                <div><div className="text-xs font-bold text-white">سرور اختصاصی / Cloudflare Worker</div><div className="text-[11px] text-slate-400">اتصال به ورکر شخصی در آینده</div></div>
                <input type="radio" checked={engine === 'custom'} readOnly />
              </label>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#0a0c10] border border-[#232b3e]">
              <span className="text-xs text-white font-bold flex items-center gap-1.5"><Volume2 className="w-4 h-4 text-[#00f0ff]" /> سنتز و تولید صدا (Voice)</span>
              <button onClick={() => setVoice(!voice)} className={`px-3 py-1 rounded-lg text-xs font-bold ${voice ? 'bg-emerald-500 text-black' : 'bg-slate-700 text-white'}`}>{voice ? 'فعال' : 'غیرفعال'}</button>
            </div>
            <button onClick={() => setShowSettings(false)} className="w-full py-2.5 rounded-xl bg-[#00f0ff] text-black font-bold text-xs">ذخیره</button>
          </div>
        </div>
      )}
      {showAndroid && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12161f] border border-[#232b3e] rounded-3xl p-6 w-full max-w-sm text-center relative space-y-4">
            <button onClick={() => setShowAndroid(false)} className="absolute top-4 left-4 text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            <Smartphone className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
            <h3 className="text-base font-bold text-white">اپلیکیشن اختصاصی اندروید SK AI</h3>
            <p className="text-xs text-slate-400">نسخه رسمی برای اندروید ۸ به بالا با نهایت سرعت.</p>
            <a href="https://ai.skteam.ir/downloads/sk-ai-workspace.apk" target="_blank" rel="noreferrer" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-[#00f0ff] text-black font-bold text-xs flex items-center justify-center gap-2">
              <Download className="w-4 h-4" /><span>دانلود فایل APK</span>
            </a>
          </div>
        </div>
      )}
      {showAuth && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12161f] border border-[#232b3e] rounded-3xl p-6 w-full max-w-xs text-center relative space-y-4">
            <button onClick={() => setShowAuth(false)} className="absolute top-4 left-4 text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            <Lock className="w-10 h-10 text-[#00f0ff] mx-auto" />
            <h3 className="text-base font-bold text-white">ورود به فضای کاری</h3>
            <p className="text-xs text-slate-400">یک حساب واحد برای چت و ایجنت</p>
            <input type="email" placeholder="ایمیل شما" className="w-full bg-[#0a0c10] border border-[#232b3e] rounded-xl px-3 py-2 text-xs text-white" />
            <input type="password" placeholder="کلمه عبور" className="w-full bg-[#0a0c10] border border-[#232b3e] rounded-xl px-3 py-2 text-xs text-white" />
            <button onClick={() => { alert('ورود موفق!'); setShowAuth(false); }} className="w-full py-2 rounded-xl bg-[#00f0ff] text-black font-bold text-xs">ورود</button>
          </div>
        </div>
      )}
    </>
  );
}
