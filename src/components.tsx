import React, { useState } from 'react';

// پنل تنظیمات واقعی کلیدها و ارائه‌دهندگان
export function SettingsModal({
  isOpen,
  onClose,
  config,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  config: any;
  onSave: (cfg: any) => void;
}) {
  const [form, setForm] = useState(config);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-cyan-500/30 bg-[#0d1117] p-6 text-gray-200 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-4">
          <h3 className="text-lg font-bold text-cyan-400">تنظیمات هسته هوش مصنوعی و اتصالات</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-xl">✕</button>
        </div>

        <div className="space-y-4 text-xs">
          {/* هوش مصنوعی */}
          <div className="rounded-xl border border-gray-800 bg-[#161b22] p-3 space-y-2">
            <div className="font-semibold text-cyan-300">موتور هوش مصنوعی (AI Provider)</div>
            <div>
              <label className="text-gray-400 block mb-1">آدرس API Base URL (پیش‌فرض Apinex یا OpenRouter):</label>
              <input
                type="text"
                dir="ltr"
                value={form.aiBaseUrl || ''}
                onChange={(e) => setForm({ ...form, aiBaseUrl: e.target.value })}
                placeholder="https://openrouter.ai/api/v1"
                className="w-full rounded-lg border border-gray-700 bg-black/50 p-2 text-cyan-300 focus:border-cyan-500 outline-none"
              />
            </div>
            <div>
              <label className="text-gray-400 block mb-1">کلید API Key هوش مصنوعی:</label>
              <input
                type="password"
                dir="ltr"
                value={form.aiApiKey || ''}
                onChange={(e) => setForm({ ...form, aiApiKey: e.target.value })}
                placeholder="sk-or-v1-..."
                className="w-full rounded-lg border border-gray-700 bg-black/50 p-2 text-white focus:border-cyan-500 outline-none"
              />
            </div>
            <div>
              <label className="text-gray-400 block mb-1">شناسه مدل (Model ID):</label>
              <input
                type="text"
                dir="ltr"
                value={form.aiModel || ''}
                onChange={(e) => setForm({ ...form, aiModel: e.target.value })}
                placeholder="deepseek/deepseek-chat"
                className="w-full rounded-lg border border-gray-700 bg-black/50 p-2 text-white focus:border-cyan-500 outline-none"
              />
            </div>
          </div>

          {/* گیت‌هاب */}
          <div className="rounded-xl border border-gray-800 bg-[#161b22] p-3 space-y-2">
            <div className="font-semibold text-purple-400">اتصال گیت‌هاب (GitHub Copilot Integration)</div>
            <div>
              <label className="text-gray-400 block mb-1">توکن دسترسی گیت‌هاب (Personal Access Token):</label>
              <input
                type="password"
                dir="ltr"
                value={form.githubToken || ''}
                onChange={(e) => setForm({ ...form, githubToken: e.target.value })}
                placeholder="ghp_..."
                className="w-full rounded-lg border border-gray-700 bg-black/50 p-2 text-white focus:border-purple-500 outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-gray-400 block mb-1">مالک (GitHub Owner):</label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.githubOwner || ''}
                  onChange={(e) => setForm({ ...form, githubOwner: e.target.value })}
                  placeholder="siavashkabir"
                  className="w-full rounded-lg border border-gray-700 bg-black/50 p-2 text-white outline-none"
                />
              </div>
              <div>
                <label className="text-gray-400 block mb-1">نام ریپازیتوری (Repo):</label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.githubRepo || ''}
                  onChange={(e) => setForm({ ...form, githubRepo: e.target.value })}
                  placeholder="Al.lovable.panel"
                  className="w-full rounded-lg border border-gray-700 bg-black/50 p-2 text-white outline-none"
                />
              </div>
            </div>
          </div>

          {/* دیتابیس تورزو */}
          <div className="rounded-xl border border-gray-800 bg-[#161b22] p-3 space-y-2">
            <div className="font-semibold text-emerald-400">اتصال دیتابیس Turso (Database SQL Engine)</div>
            <div>
              <label className="text-gray-400 block mb-1">آدرس دیتابیس تورزو (Database URL):</label>
              <input
                type="text"
                dir="ltr"
                value={form.tursoUrl || ''}
                onChange={(e) => setForm({ ...form, tursoUrl: e.target.value })}
                placeholder="https://your-db-org.turso.io"
                className="w-full rounded-lg border border-gray-700 bg-black/50 p-2 text-emerald-300 outline-none"
              />
            </div>
            <div>
              <label className="text-gray-400 block mb-1">توکن احراز هویت دیتابیس (Turso Auth Token):</label>
              <input
                type="password"
                dir="ltr"
                value={form.tursoToken || ''}
                onChange={(e) => setForm({ ...form, tursoToken: e.target.value })}
                placeholder="eyJh..."
                className="w-full rounded-lg border border-gray-700 bg-black/50 p-2 text-white outline-none"
              />
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg bg-gray-800 px-4 py-2 text-xs font-semibold text-gray-300 hover:bg-gray-700"
          >
            انصراف
          </button>
          <button
            onClick={() => {
              onSave(form);
              onClose();
            }}
            className="rounded-lg bg-cyan-500 px-5 py-2 text-xs font-bold text-black hover:bg-cyan-400 shadow-lg shadow-cyan-500/20"
          >
            ذخیره تنظیمات
          </button>
        </div>
      </div>
    </div>
  );
}

// پنجره مرورگر و پیش‌نمایش زنده در فرانت‌اند
export function LiveSandboxPreview({ code }: { code: string }) {
  const iframeDoc = `
    <!DOCTYPE html>
    <html lang="fa" dir="rtl">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <script src="https://cdn.tailwindcss.com"></script>
        <style>body { background: #0a0c10; color: #e5e7eb; font-family: sans-serif; padding: 12px; }</style>
      </head>
      <body>
        ${code || '<div class="text-center text-gray-500 mt-10 text-sm">هیچ پیش‌نمایشی فعال نیست. کدی تولید کنید تا اینجا اجرا شود.</div>'}
      </body>
    </html>
  `;

  return (
    <div className="flex h-full flex-col rounded-xl border border-gray-800 bg-[#0d1117] overflow-hidden">
      <div className="flex items-center justify-between border-b border-gray-800 bg-[#161b22] px-3 py-2 text-xs text-gray-400">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-mono text-gray-300">مرورگر آنلاین (Live Web Preview)</span>
        </div>
        <button
          onClick={() => {
            const blob = new Blob([code], { type: 'text/html' });
            const url = URL.createObjectURL(blob);
            window.open(url, '_blank');
          }}
          className="text-cyan-400 hover:underline"
        >
          باز کردن در تب جدید ↗
        </button>
      </div>
      <iframe
        title="Live Sandbox"
        srcDoc={iframeDoc}
        sandbox="allow-scripts"
        className="h-full w-full border-none bg-[#0a0c10]"
      />
    </div>
  );
}
