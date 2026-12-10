import React, { useState, useEffect } from 'react';
import { SettingsModal, LiveSandboxPreview } from './components';
import { getRepoTree, getFileContent, commitFileToGitHub, executeTursoQuery, sendAIChat } from './services';

export function App()
export default App; {
  const [activeTab, setActiveTab] = useState<'agent' | 'github' | 'turso' | 'preview'>('agent');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // تنظیمات ذخیره شده
  const [config, setConfig] = useState(() => {
    const saved = localStorage.getItem('sk_agent_config');
    return saved
      ? JSON.parse(saved)
      : {
          aiBaseUrl: 'https://openrouter.ai/api/v1',
          aiApiKey: '',
          aiModel: 'deepseek/deepseek-chat',
          githubToken: '',
          githubOwner: 'siavashkabir',
          githubRepo: 'Al.lovable.panel',
          tursoUrl: '',
          tursoToken: '',
        };
  });

  const saveConfig = (newCfg: any) => {
    setConfig(newCfg);
    localStorage.setItem('sk_agent_config', JSON.stringify(newCfg));
  };

  // چت ایجنت
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([
    {
      role: 'assistant',
      content:
        'سلام سیاوش عزیز! من ایجنت توسعه نرم‌افزار SK Team هستم. با تنظیم کلیدها می‌توانم فایل‌های گیت‌هاب را بخوانم، ادیت کنم، کامیت بزنم و دستورات دیتابیس تورزو را اجرا کنم.',
    },
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  // پیش‌نمایش کد فرانت‌اند
  const [previewCode, setPreviewCode] = useState('<div class="p-6 text-center text-cyan-400 font-bold text-lg">پیش‌نمایش زنده SK AI آماده است 🚀</div>');

  // گیت‌هاب
  const [files, setFiles] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState('');
  const [fileContent, setFileContent] = useState('');
  const [fileSha, setFileSha] = useState('');
  const [commitMessage, setCommitMessage] = useState('');
  const [isGithubLoading, setIsGithubLoading] = useState(false);
  const [githubStatus, setGithubStatus] = useState('');

  // دیتابیس تورزو
  const [sqlQuery, setSqlQuery] = useState('SELECT name FROM sqlite_master WHERE type="table";');
  const [tursoResult, setTursoResult] = useState<{ cols: string[]; rows: any[][] } | null>(null);
  const [tursoStatus, setTursoStatus] = useState('');
  const [isTursoLoading, setIsTursoLoading] = useState(false);

  // ارسال چت
  const handleSendChat = async () => {
    if (!inputMsg.trim()) return;
    if (!config.aiApiKey) {
      alert('لطفاً ابتدا از آیکون چرخ‌دنده، کلید API هوش مصنوعی را وارد کنید.');
      setIsSettingsOpen(true);
      return;
    }

    const newMsgs = [...messages, { role: 'user', content: inputMsg }];
    setMessages(newMsgs);
    setInputMsg('');
    setIsAiLoading(true);

    try {
      const systemPrompt = {
        role: 'system',
        content:
          'شما مهندس نرم‌افزار ارشد و دستیار هوشمند اختصاصی SK Team هستید. با دقت بالا کدنویسی و خطایابی می‌کنید. اگر کد فرانت‌اند HTML/Tailwind دادید آن را طوری ارائه دهید که بتوان در مرورگر رندر کرد.',
      };
      const reply = await sendAIChat(config.aiApiKey, config.aiBaseUrl, config.aiModel, [systemPrompt, ...newMsgs]);
      setMessages([...newMsgs, { role: 'assistant', content: reply }]);

      // استخراج اتوماتیک کد html برای پیش‌نمایش در صورت وجود
      const codeMatch = reply.match(/```html([\s\S]*?)```/);
      if (codeMatch && codeMatch[1]) {
        setPreviewCode(codeMatch[1].trim());
      }
    } catch (err: any) {
      setMessages([...newMsgs, { role: 'assistant', content: `❌ خطا: ${err.message}` }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  // دریافت لیست فایل‌های ریپازیتوری
  const handleFetchRepoFiles = async () => {
    if (!config.githubToken || !config.githubOwner || !config.githubRepo) {
      alert('لطفاً در تنظیمات، توکن گیت‌هاب، مالک و نام ریپازیتوری را کامل کنید.');
      setIsSettingsOpen(true);
      return;
    }
    setIsGithubLoading(true);
    setGithubStatus('در حال دریافت لیست فایل‌ها از گیت‌هاب...');
    try {
      const tree = await getRepoTree(config.githubToken, config.githubOwner, config.githubRepo);
      setFiles(tree);
      setGithubStatus(`تعداد ${tree.length} فایل از ریپازیتوری بارگذاری شد.`);
    } catch (err: any) {
      setGithubStatus(`خطا: ${err.message}`);
    } finally {
      setIsGithubLoading(false);
    }
  };

  // خواندن فایل از گیت‌هاب
  const handleOpenFile = async (path: string) => {
    setSelectedFile(path);
    setIsGithubLoading(true);
    setGithubStatus(`در حال خواندن فایل ${path}...`);
    try {
      const data = await getFileContent(config.githubToken, config.githubOwner, config.githubRepo, path);
      setFileContent(data.content);
      setFileSha(data.sha);
      setGithubStatus(`فایل ${path} با موفقیت بارگذاری شد.`);
    } catch (err: any) {
      setGithubStatus(`خطا: ${err.message}`);
    } finally {
      setIsGithubLoading(false);
    }
  };

  // پوش و کامیت فایل به گیت‌هاب
  const handleCommitFile = async () => {
    if (!selectedFile || !fileContent) return;
    setIsGithubLoading(true);
    setGithubStatus(`در حال ارسال کامیت برای ${selectedFile}...`);
    try {
      await commitFileToGitHub(
        config.githubToken,
        config.githubOwner,
        config.githubRepo,
        selectedFile,
        fileContent,
        commitMessage || `fix(ai): update ${selectedFile}`,
        fileSha
      );
      setGithubStatus(`✅ فایل ${selectedFile} مستقیماً در شاخه main گیت‌هاب کامیت و پوش شد.`);
      setCommitMessage('');
    } catch (err: any) {
      setGithubStatus(`❌ خطا در کامیت: ${err.message}`);
    } finally {
      setIsGithubLoading(false);
    }
  };

  // اجرای کوئری در تورزو
  const handleRunTurso = async () => {
    if (!config.tursoUrl || !config.tursoToken) {
      alert('لطفاً آدرس و توکن دیتابیس Turso را در تنظیمات وارد کنید.');
      setIsSettingsOpen(true);
      return;
    }
    setIsTursoLoading(true);
    setTursoStatus('در حال اجرای کوئری روی تورزو...');
    try {
      const res = await executeTursoQuery(config.tursoUrl, config.tursoToken, sqlQuery);
      setTursoResult({ cols: res.cols, rows: res.rows });
      setTursoStatus('✅ کوئری با موفقیت اجرا شد.');
    } catch (err: any) {
      setTursoStatus(`❌ خطا: ${err.message}`);
      setTursoResult(null);
    } finally {
      setIsTursoLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-screen flex-col bg-[#0a0c10] text-gray-200 font-sans overflow-hidden">
      {/* هدر ساده و بدون اورفلو */}
      <header className="flex items-center justify-between border-b border-gray-800 bg-[#0d1117]/90 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400 font-bold border border-cyan-500/30">
            SK
          </div>
          <div>
            <h1 className="text-sm font-bold text-white">SK AI · ایجنت مهندسی نرم‌افزار</h1>
            <p className="text-[10px] text-gray-400">متصل به GitHub و Turso Database</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs text-cyan-300 hover:bg-cyan-500/20 transition"
          >
            ⚙ تنظیمات کلیدها
          </button>
        </div>
      </header>

      {/* تب‌های ناوبری اصلی */}
      <div className="flex border-b border-gray-800 bg-[#161b22] px-4 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('agent')}
          className={`px-4 py-2.5 border-b-2 transition ${
            activeTab === 'agent' ? 'border-cyan-400 text-cyan-400' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          💬 چت و ایجنت کدنویسی
        </button>
        <button
          onClick={() => setActiveTab('github')}
          className={`px-4 py-2.5 border-b-2 transition ${
            activeTab === 'github' ? 'border-purple-400 text-purple-400' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          🐙 گیت‌هاب و کامیت
        </button>
        <button
          onClick={() => setActiveTab('turso')}
          className={`px-4 py-2.5 border-b-2 transition ${
            activeTab === 'turso' ? 'border-emerald-400 text-emerald-400' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          ⚡ دیتابیس Turso
        </button>
        <button
          onClick={() => setActiveTab('preview')}
          className={`px-4 py-2.5 border-b-2 transition ${
            activeTab === 'preview' ? 'border-amber-400 text-amber-400' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          🌐 پیش‌نمایش مرورگر
        </button>
      </div>

      {/* محتوای تب‌ها */}
      <main className="flex-1 overflow-hidden p-3">
        {/* تب ۱: ایجنت چت */}
        {activeTab === 'agent' && (
          <div className="flex h-full flex-col rounded-xl border border-gray-800 bg-[#0d1117] p-3">
            <div className="flex-1 overflow-y-auto space-y-3 p-2 text-xs">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3 leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-cyan-600 text-white'
                        : 'border border-gray-800 bg-[#161b22] text-gray-200'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {isAiLoading && (
                <div className="text-xs text-cyan-400 animate-pulse">ایجنت در حال تحلیل و پردازش است...</div>
              )}
            </div>

            <div className="mt-2 flex gap-2 border-t border-gray-800 pt-2">
              <input
                type="text"
                value={inputMsg}
                onChange={(e) => setInputMsg(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                placeholder="دستور خود را بنویسید (مثلاً: یک صفحه لاگین با Tailwind بساز)..."
                className="flex-1 rounded-lg border border-gray-700 bg-black/50 p-2.5 text-xs text-white outline-none focus:border-cyan-500"
              />
              <button
                onClick={handleSendChat}
                disabled={isAiLoading}
                className="rounded-lg bg-cyan-500 px-4 py-2.5 text-xs font-bold text-black hover:bg-cyan-400 disabled:opacity-50"
              >
                ارسال
              </button>
            </div>
          </div>
        )}

        {/* تب ۲: گیت‌هاب */}
        {activeTab === 'github' && (
          <div className="grid h-full grid-cols-1 md:grid-cols-3 gap-3">
            {/* لیست فایل‌ها */}
            <div className="flex flex-col rounded-xl border border-gray-800 bg-[#0d1117] p-3 overflow-hidden">
              <div className="flex items-center justify-between pb-2 border-b border-gray-800 mb-2">
                <span className="text-xs font-bold text-purple-400">ریپازیتوری: {config.githubRepo || 'تعیین‌نشده'}</span>
                <button
                  onClick={handleFetchRepoFiles}
                  disabled={isGithubLoading}
                  className="rounded bg-purple-600/20 border border-purple-500/30 px-2 py-1 text-[11px] text-purple-300 hover:bg-purple-600/30"
                >
                  دریافت فایل‌ها ↻
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-1 text-xs font-mono" dir="ltr">
                {files.map((file) => (
                  <button
                    key={file}
                    onClick={() => handleOpenFile(file)}
                    className={`w-full text-left truncate px-2 py-1.5 rounded transition ${
                      selectedFile === file ? 'bg-purple-600 text-white' : 'text-gray-400 hover:bg-gray-800/60'
                    }`}
                  >
                    📄 {file}
                  </button>
                ))}
                {files.length === 0 && (
                  <div className="text-center text-gray-500 mt-10 text-xs">
                    دکمه «دریافت فایل‌ها» را بزنید تا فایل‌های ریپازیتوری لود شوند.
                  </div>
                )}
              </div>
            </div>

            {/* ویرایشگر و کامیت */}
            <div className="md:col-span-2 flex flex-col rounded-xl border border-gray-800 bg-[#0d1117] p-3 overflow-hidden">
              <div className="flex items-center justify-between pb-2 border-b border-gray-800 mb-2 text-xs">
                <span className="font-mono text-cyan-300 truncate" dir="ltr">
                  {selectedFile || 'هیچ فایلی باز نشده است'}
                </span>
                <span className="text-[10px] text-gray-400">{githubStatus}</span>
              </div>

              <textarea
                dir="ltr"
                value={fileContent}
                onChange={(e) => setFileContent(e.target.value)}
                placeholder="محتوای فایل در اینجا نمایش داده می‌شود و قابل ویرایش است..."
                className="flex-1 w-full rounded-lg border border-gray-800 bg-black/60 p-3 font-mono text-xs text-gray-200 outline-none resize-none focus:border-purple-500"
              />

              <div className="mt-2 flex flex-wrap items-center gap-2 pt-2 border-t border-gray-800">
                <input
                  type="text"
                  value={commitMessage}
                  onChange={(e) => setCommitMessage(e.target.value)}
                  placeholder="پیام کامیت (مثلاً: fix: update component logic)..."
                  className="flex-1 rounded-lg border border-gray-700 bg-black/50 p-2 text-xs text-white outline-none"
                />
                <button
                  onClick={handleCommitFile}
                  disabled={isGithubLoading || !selectedFile}
                  className="rounded-lg bg-purple-600 px-4 py-2 text-xs font-bold text-white hover:bg-purple-500 disabled:opacity-50"
                >
                  ثبت کامیت مستقیم در GitHub 🚀
                </button>
              </div>
            </div>
          </div>
        )}

        {/* تب ۳: دیتابیس تورزو */}
        {activeTab === 'turso' && (
          <div className="flex h-full flex-col rounded-xl border border-gray-800 bg-[#0d1117] p-3 gap-3">
            <div className="flex items-center justify-between border-b border-gray-800 pb-2 text-xs">
              <span className="font-bold text-emerald-400">کنسول اجرای دستورات SQL در دیتابیس Turso</span>
              <span className="text-[11px] text-gray-400">{tursoStatus}</span>
            </div>

            <div className="flex gap-2">
              <textarea
                dir="ltr"
                value={sqlQuery}
                onChange={(e) => setSqlQuery(e.target.value)}
                rows={3}
                placeholder="دستور SQL خود را بنویسید..."
                className="flex-1 rounded-lg border border-gray-700 bg-black/50 p-2.5 font-mono text-xs text-emerald-300 outline-none focus:border-emerald-500"
              />
              <button
                onClick={handleRunTurso}
                disabled={isTursoLoading}
                className="rounded-lg bg-emerald-500 px-5 text-xs font-bold text-black hover:bg-emerald-400 disabled:opacity-50"
              >
                اجرای کوئری
              </button>
            </div>

            <div className="flex-1 overflow-auto rounded-lg border border-gray-800 bg-black/40 p-2">
              {tursoResult && tursoResult.cols.length > 0 ? (
                <table className="w-full text-left text-xs font-mono" dir="ltr">
                  <thead className="border-b border-gray-700 bg-gray-800/40 text-gray-300">
                    <tr>
                      {tursoResult.cols.map((col, i) => (
                        <th key={i} className="p-2 border-r border-gray-800 last:border-none">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tursoResult.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="border-b border-gray-800/50 hover:bg-gray-800/20">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="p-2 border-r border-gray-800/50 last:border-none text-gray-300">
                            {String(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center text-gray-500 mt-10 text-xs">
                  نتیجه کوئری در این جدول نمایش داده می‌شود.
                </div>
              )}
            </div>
          </div>
        )}

        {/* تب ۴: پیش‌نمایش زنده مرورگر */}
        {activeTab === 'preview' && (
          <LiveSandboxPreview code={previewCode} />
        )}
      </main>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        config={config}
        onSave={saveConfig}
      />
    </div>
  );
}
