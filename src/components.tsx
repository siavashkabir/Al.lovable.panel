import React, { useState } from 'react';
import {
  PROVIDERS,
  fetchLiveModels,
  pickSmartestModel,
  getModelBadge
} from './services';

export interface SettingsConfig {
  provider: string;
  apiKey: string;
  baseUrl: string;
  model: string;
  autoModel: boolean;
  modelsList: string[];
  githubToken: string;
  githubRepo: string;
  tursoUrl: string;
  tursoToken: string;
}

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: SettingsConfig;
  onSave: (newConfig: SettingsConfig) => void;
}

export function SettingsModal({ isOpen, onClose, config, onSave }: SettingsModalProps) {
  if (!isOpen) return null;

  const [form, setForm] = useState<SettingsConfig>({
    ...config,
    provider: config.provider || 'openrouter',
    baseUrl: config.baseUrl || 'https://openrouter.ai/api/v1',
    autoModel: config.autoModel !== false,
    modelsList: config.modelsList || []
  });

  const [activeTab, setActiveTab] = useState<'ai' | 'github' | 'turso'>('ai');
  const [loadingModels, setLoadingModels] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; isError: boolean } | null>(null);

  const selectedProviderDef = PROVIDERS.find(p => p.id === form.provider) || PROVIDERS[0];

  const handleProviderChange = (newProviderId: string) => {
    const prov = PROVIDERS.find(p => p.id === newProviderId) || PROVIDERS[0];
    const newModels = prov.recommendedModels || [];
    const best = pickSmartestModel(newModels);
    setForm(prev => ({
      ...prev,
      provider: prov.id,
      baseUrl: prov.defaultBaseUrl,
      modelsList: newModels,
      model: best
    }));
    setStatusMsg(null);
  };

  const handleFetchModels = async () => {
    setStatusMsg(null);
    setLoadingModels(true);
    try {
      const models = await fetchLiveModels(form.baseUrl, form.apiKey);
      if (models.length === 0) {
        throw new Error('هیچ مدلی برای این کلید برگردانده نشد.');
      }
      const best = pickSmartestModel(models);
      setForm(prev => ({
        ...prev,
        modelsList: models,
        model: prev.autoModel ? best : (models.includes(prev.model) ? prev.model : best)
      }));
      setStatusMsg({
        text: `✅ ${models.length} مدل لایو با موفقیت شناسایی شد. ${form.autoModel ? `(بهترین مدل انتخاب شد: ${best})` : ''}`,
        isError: false
      });
    } catch (err: any) {
      setStatusMsg({ text: `❌ ${err.message || 'خطا در ارتباط با سرور'}`, isError: true });
    } finally {
      setLoadingModels(false);
    }
  };

  const handleSave = () => {
    onSave(form);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 text-white font-sans" dir="rtl">
      <div className="w-full max-w-2xl rounded-2xl border border-cyan-500/30 bg-[#0d1117] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4 bg-[#161b22]">
          <div className="flex items-center gap-2">
            <span className="text-xl">⚙</span>
            <h2 className="text-lg font-bold text-cyan-400">تنظیمات پیشرفته هوش مصنوعی و اتصالات</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl leading-none px-2 py-1 rounded hover:bg-white/5"
          >
            ×
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/10 bg-[#0a0c10] px-6 pt-2 gap-2 text-sm">
          <button
            onClick={() => setActiveTab('ai')}
            className={`pb-3 px-4 font-semibold border-b-2 transition ${
              activeTab === 'ai' ? 'border-cyan-400 text-cyan-400' : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            🤖 پرووایدرها و انتخاب مدل
          </button>
          <button
            onClick={() => setActiveTab('github')}
            className={`pb-3 px-4 font-semibold border-b-2 transition ${
              activeTab === 'github' ? 'border-cyan-400 text-cyan-400' : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            🐙 مخزن GitHub
          </button>
          <button
            onClick={() => setActiveTab('turso')}
            className={`pb-3 px-4 font-semibold border-b-2 transition ${
              activeTab === 'turso' ? 'border-cyan-400 text-cyan-400' : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            ⚡ پایگاه داده Turso
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {activeTab === 'ai' && (
            <div className="space-y-4">
              {/* Provider Selection */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-2">انتخاب ارائه‌دهنده هوش مصنوعی (Provider):</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PROVIDERS.map(p => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleProviderChange(p.id)}
                      className={`p-2.5 rounded-xl border text-xs font-bold text-center transition ${
                        form.provider === p.id
                          ? 'border-cyan-400 bg-cyan-950/40 text-cyan-300 shadow-md shadow-cyan-900/30'
                          : 'border-white/10 bg-[#161b22] text-gray-300 hover:border-white/30'
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* API Key */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  کلید API ارائه‌دهنده ({selectedProviderDef.name}):
                </label>
                <input
                  type="password"
                  dir="ltr"
                  placeholder="sk-..."
                  value={form.apiKey}
                  onChange={e => setForm(prev => ({ ...prev, apiKey: e.target.value }))}
                  className="w-full rounded-xl border border-white/10 bg-[#161b22] px-4 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none font-mono"
                />
              </div>

              {/* Base URL (Optional or for Custom) */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  آدرس پایه اندپوینت (Base URL):
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={form.baseUrl}
                  onChange={e => setForm(prev => ({ ...prev, baseUrl: e.target.value }))}
                  className="w-full rounded-xl border border-white/10 bg-[#161b22] px-4 py-2 text-xs text-gray-300 focus:border-cyan-400 focus:outline-none font-mono"
                />
              </div>

              {/* Model Fetch Button & Auto toggle */}
              <div className="rounded-xl border border-cyan-500/20 bg-cyan-950/20 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleFetchModels}
                    disabled={loadingModels || !form.apiKey}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-bold text-black transition hover:opacity-90 disabled:opacity-50"
                  >
                    {loadingModels ? '⏳ در حال شناسایی مدل‌ها...' : '⚡ دریافت و استعلام لیست مدل‌ها'}
                  </button>

                  <label className="flex items-center gap-2 cursor-pointer text-xs text-cyan-200">
                    <input
                      type="checkbox"
                      checked={form.autoModel}
                      onChange={e => {
                        const checked = e.target.checked;
                        const best = pickSmartestModel(form.modelsList);
                        setForm(prev => ({
                          ...prev,
                          autoModel: checked,
                          model: checked ? best : prev.model
                        }));
                      }}
                      className="rounded accent-cyan-400"
                    />
                    <span>انتخاب هوشمند بهترین مدل (اتوماتیک)</span>
                  </label>
                </div>

                {statusMsg && (
                  <p className={`text-xs ${statusMsg.isError ? 'text-red-400' : 'text-green-400'}`}>
                    {statusMsg.text}
                  </p>
                )}

                {/* Model Selector */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-gray-300">مدل انتخاب شده:</label>
                    {form.autoModel && (
                      <span className="text-[11px] text-cyan-300 bg-cyan-900/40 px-2 py-0.5 rounded-full border border-cyan-500/30">
                        حالت اتوماتیک فعال
                      </span>
                    )}
                  </div>

                  {form.modelsList.length > 0 ? (
                    <select
                      dir="ltr"
                      value={form.model}
                      disabled={form.autoModel}
                      onChange={e => setForm(prev => ({ ...prev, model: e.target.value }))}
                      className="w-full rounded-xl border border-white/10 bg-[#161b22] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none font-mono disabled:opacity-75"
                    >
                      {form.modelsList.map(m => {
                        const badge = getModelBadge(m);
                        return (
                          <option key={m} value={m}>
                            {m} {badge ? `[${badge}]` : ''}
                          </option>
                        );
                      })}
                    </select>
                  ) : (
                    <input
                      type="text"
                      dir="ltr"
                      placeholder="شناسه مدل مثل deepseek/deepseek-chat"
                      value={form.model}
                      onChange={e => setForm(prev => ({ ...prev, model: e.target.value }))}
                      className="w-full rounded-xl border border-white/10 bg-[#161b22] px-4 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none font-mono"
                    />
                  )}

                  {form.model && getModelBadge(form.model) && (
                    <p className="mt-1 text-[11px] text-cyan-400">
                      نشان مدل: {getModelBadge(form.model)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'github' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">نام ریپازیتوری (owner/repo):</label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="siavashkabir/Al.lovable.panel"
                  value={form.githubRepo}
                  onChange={e => setForm(prev => ({ ...prev, githubRepo: e.target.value }))}
                  className="w-full rounded-xl border border-white/10 bg-[#161b22] px-4 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Personal Access Token (گیت‌هاب):</label>
                <input
                  type="password"
                  dir="ltr"
                  placeholder="ghp_..."
                  value={form.githubToken}
                  onChange={e => setForm(prev => ({ ...prev, githubToken: e.target.value }))}
                  className="w-full rounded-xl border border-white/10 bg-[#161b22] px-4 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none font-mono"
                />
                <p className="text-[11px] text-gray-400 mt-1">
                  توکن دسترسی شخصی با دسترسی `repo` برای خواندن فایل‌ها و اعمال کامیت.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'turso' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">آدرس دیتابیس Turso (Database URL):</label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="libsql://your-db.turso.io"
                  value={form.tursoUrl}
                  onChange={e => setForm(prev => ({ ...prev, tursoUrl: e.target.value }))}
                  className="w-full rounded-xl border border-white/10 bg-[#161b22] px-4 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">توکن احراز هویت دیتابیس (Auth Token):</label>
                <input
                  type="password"
                  dir="ltr"
                  placeholder="eyJhbGci..."
                  value={form.tursoToken}
                  onChange={e => setForm(prev => ({ ...prev, tursoToken: e.target.value }))}
                  className="w-full rounded-xl border border-white/10 bg-[#161b22] px-4 py-2.5 text-xs text-white focus:border-cyan-400 focus:outline-none font-mono"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-white/10 bg-[#161b22] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 px-5 py-2 text-xs font-bold text-gray-300 hover:bg-white/5"
          >
            انصراف
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-2 text-xs font-bold text-black transition hover:opacity-90 shadow-lg shadow-cyan-500/20"
          >
            ذخیره تنظیمات
          </button>
        </div>
      </div>
    </div>
  );
}

// Live Sandbox Component
export function LiveSandboxPreview({ htmlCode }: { htmlCode: string }) {
  const iframeDoc = htmlCode || `
    <!DOCTYPE html>
    <html dir="rtl">
      <head>
        <meta charset="utf-8">
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body class="bg-[#0a0c10] text-gray-300 min-h-screen flex items-center justify-center p-6 text-center">
        <div>
          <div class="text-4xl mb-3">⚡</div>
          <h1 class="text-cyan-400 font-bold text-lg mb-1">پیش‌نمایش زنده</h1>
          <p class="text-xs text-gray-400">کدی برای اجرا وجود ندارد. به ایجنت بگویید یک صفحه برای شما طراحی کند.</p>
        </div>
      </body>
    </html>
  `;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0a0c10]">
      <div className="flex items-center justify-between border-b border-white/10 bg-[#161b22] px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-500/80 inline-block"></span>
          <span className="h-3 w-3 rounded-full bg-yellow-500/80 inline-block"></span>
          <span className="h-3 w-3 rounded-full bg-green-500/80 inline-block"></span>
          <span className="text-xs font-mono text-gray-400 ml-2">sandbox://preview</span>
        </div>
        <button
          onClick={() => {
            const w = window.open();
            if (w) {
              w.document.open();
              w.document.write(iframeDoc);
              w.document.close();
            }
          }}
          className="text-xs text-cyan-400 hover:underline"
        >
          باز کردن در پنجره مجزا ↗
        </button>
      </div>
      <iframe
        title="Live Sandbox"
        srcDoc={iframeDoc}
        sandbox="allow-scripts allow-modals"
        className="h-full w-full border-none bg-[#0a0c10]"
      />
    </div>
  );
}
