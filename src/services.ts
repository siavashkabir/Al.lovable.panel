// Provider definitions and default endpoints
export interface ProviderConfig {
  id: string;
  name: string;
  defaultBaseUrl: string;
  recommendedModels: string[];
}

export const PROVIDERS: ProviderConfig[] = [
  {
    id: 'openrouter',
    name: 'OpenRouter',
    defaultBaseUrl: 'https://openrouter.ai/api/v1',
    recommendedModels: [
      'anthropic/claude-3.5-sonnet',
      'deepseek/deepseek-chat',
      'deepseek/deepseek-r1',
      'openai/gpt-4o',
      'qwen/qwen-2.5-coder-32b-instruct'
    ]
  },
  {
    id: 'apinex',
    name: 'Apinex',
    defaultBaseUrl: 'https://api.apinex.ir/v1',
    recommendedModels: ['deepseek-v3', 'gpt-4o', 'claude-3-5-sonnet']
  },
  {
    id: 'deepseek',
    name: 'DeepSeek Official',
    defaultBaseUrl: 'https://api.deepseek.com/v1',
    recommendedModels: ['deepseek-chat', 'deepseek-reasoner']
  },
  {
    id: 'groq',
    name: 'Groq (فوق سریع)',
    defaultBaseUrl: 'https://api.groq.com/openai/v1',
    recommendedModels: ['llama-3.3-70b-versatile', 'qwen-2.5-coder-32b']
  },
  {
    id: 'openai',
    name: 'OpenAI',
    defaultBaseUrl: 'https://api.openai.com/v1',
    recommendedModels: ['gpt-4o', 'gpt-4o-mini', 'o1-preview']
  },
  {
    id: 'custom',
    name: 'سرویس دلخواه (Custom OpenAI API)',
    defaultBaseUrl: 'https://api.example.com/v1',
    recommendedModels: []
  }
];

// Priority rank for automatic model picking
const MODEL_PRIORITY_PATTERNS = [
  /claude-3[.-]5-sonnet/i,
  /deepseek[.-]coder/i,
  /deepseek[.-](chat|v3)/i,
  /qwen[.-]2\.5[.-]coder/i,
  /gpt-4o(?!-mini)/i,
  /llama-3\.[123]-70b/i,
  /gpt-4o-mini/i
];

// Fetch live models from provider
export async function fetchLiveModels(baseUrl: string, apiKey: string): Promise<string[]> {
  if (!apiKey) throw new Error('لطفاً ابتدا کلید API را وارد کنید.');
  
  const cleanUrl = baseUrl.replace(/\/+$/, '');
  const res = await fetch(`${cleanUrl}/models`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${apiKey.trim()}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://skteam.ir',
      'X-Title': 'SK Team AI Engine'
    }
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `خطا در دریافت مدل‌ها (${res.status})`);
  }

  const data = await res.json();
  const list: any[] = Array.isArray(data) ? data : (data.data || []);
  const modelIds = list
    .map(m => (typeof m === 'string' ? m : m.id))
    .filter(Boolean);

  return Array.from(new Set(modelIds));
}

// Select smartest model automatically
export function pickSmartestModel(availableModels: string[], fallback = 'deepseek-chat'): string {
  if (!availableModels || availableModels.length === 0) return fallback;

  for (const pattern of MODEL_PRIORITY_PATTERNS) {
    const match = availableModels.find(m => pattern.test(m));
    if (match) return match;
  }

  return availableModels[0] || fallback;
}

// Model capability tag
export function getModelBadge(modelId: string): string | null {
  if (/claude-3[.-]5-sonnet/i.test(modelId)) return '⭐ قهرمان کدنویسی';
  if (/deepseek.*(coder|v3|chat)/i.test(modelId)) return '🧠 استدلال عمیق و برنامه‌نویسی';
  if (/deepseek.*r1/i.test(modelId)) return '🔬 فوق منطقی (CoT)';
  if (/qwen.*coder/i.test(modelId)) return '💻 تخصصی نرم‌افزار';
  if (/gpt-4o(?!-mini)/i.test(modelId)) return '⚡ چندمنظوره پرچمدار';
  if (/mini|flash|groq|llama/i.test(modelId)) return '🚀 سریع و بهینه';
  return null;
}

// AI Chat Completion
export async function callAiApi(
  messages: Array<{ role: string; content: string }>,
  config: {
    provider: string;
    apiKey: string;
    baseUrl?: string;
    model: string;
  }
): Promise<string> {
  const { apiKey, baseUrl, model } = config;
  if (!apiKey) throw new Error('کلید API وارد نشده است. از چرخ‌دنده بالا تنظیم کنید.');

  const targetUrl = (baseUrl || 'https://openrouter.ai/api/v1').replace(/\/+$/, '');
  const res = await fetch(`${targetUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey.trim()}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://skteam.ir',
      'X-Title': 'SK Team AI Engine'
    },
    body: JSON.stringify({
      model: model || 'deepseek/deepseek-chat',
      messages,
      temperature: 0.2
    })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `خطای هوش مصنوعی (${res.status})`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content || 'پاسخی از مدل دریافت نشد.';
}

// GitHub & Turso integration helpers
export async function getRepoTree(token: string, repo: string) {
  const res = await fetch(`https://api.github.com/repos/${repo}/git/trees/main?recursive=1`, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/vnd.github.v3+json'
    }
  });
  if (!res.ok) throw new Error(`خطای دریافت گیت‌هاب: ${res.statusText}`);
  const data = await res.json();
  return data.tree || [];
}

export async function getFileContent(token: string, repo: string, path: string) {
  const res = await fetch(`https://api.github.com/repos/${repo}/contents/${path}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/vnd.github.v3+json'
    }
  });
  if (!res.ok) throw new Error(`خطا در باز کردن فایل: ${res.statusText}`);
  const data = await res.json();
  return {
    content: decodeURIComponent(escape(atob(data.content.replace(/\s/g, '')))),
    sha: data.sha
  };
}

export async function commitFileToGitHub(
  token: string,
  repo: string,
  path: string,
  content: string,
  message: string,
  sha?: string
) {
  const body: any = {
    message,
    content: btoa(unescape(encodeURIComponent(content)))
  };
  if (sha) body.sha = sha;

  const res = await fetch(`https://api.github.com/repos/${repo}/contents/${path}`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/vnd.github.v3+json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`خطا در ارسال کامیت: ${res.statusText}`);
  return await res.json();
}

export async function executeTursoQuery(url: string, token: string, sql: string) {
  const httpUrl = url.replace('libsql://', 'https://');
  const endpoint = httpUrl.endsWith('/v2/pipeline') ? httpUrl : `${httpUrl.replace(/\/+$/, '')}/v2/pipeline`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      requests: [{ type: 'execute', stmt: { sql } }]
    })
  });
  if (!res.ok) throw new Error(`خطای پایگاه داده تورزو: ${res.statusText}`);
  const data = await res.json();
  return data.results?.[0]?.response?.result || data;
}
