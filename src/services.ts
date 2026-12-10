// اتصال واقعی به GitHub REST API
export async function getRepoTree(token: string, owner: string, repo: string, branch = 'main') {
  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github.v3+json',
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `خطا در دریافت فایل‌های گیت‌هاب (${res.status})`);
  }
  const data = await res.json();
  return (data.tree || []).filter((item: any) => item.type === 'blob').map((item: any) => item.path as string);
}

export async function getFileContent(token: string, owner: string, repo: string, path: string) {
  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github.v3+json',
    },
  });
  if (!res.ok) throw new Error(`فایل ${path} یافت نشد.`);
  const data = await res.json();
  // تبدیل محتوای base64 به متن UTF-8
  const binary = atob(data.content.replace(/\s/g, ''));
  const bytes = Uint8Array.from(binary, (m) => m.charCodeAt(0));
  const decoded = new TextDecoder('utf-8').decode(bytes);
  return { content: decoded, sha: data.sha };
}

export async function commitFileToGitHub(
  token: string,
  owner: string,
  repo: string,
  path: string,
  content: string,
  message: string,
  sha?: string
) {
  // تبدیل متن UTF-8 به base64
  const bytes = new TextEncoder().encode(content);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64Content = btoa(binary);

  const body: any = {
    message: message || `fix(ai): update ${path}`,
    content: base64Content,
  };
  if (sha) body.sha = sha;

  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${path}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github.v3+json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'خطا در ثبت کامیت در گیت‌هاب');
  }
  return await res.json();
}

// اتصال واقعی به دیتابیس Turso HTTP API
export async function executeTursoQuery(tursoUrl: string, token: string, sql: string) {
  let endpoint = tursoUrl.trim();
  if (endpoint.startsWith('libsql://')) {
    endpoint = endpoint.replace('libsql://', 'https://');
  }
  if (!endpoint.startsWith('http')) {
    endpoint = 'https://' + endpoint;
  }
  if (!endpoint.endsWith('/v2/pipeline')) {
    endpoint = endpoint.replace(/\/+$/, '') + '/v2/pipeline';
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: [
        { type: 'execute', stmt: { sql } },
        { type: 'close' },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`خطای ارتباط با تورزو (${res.status})`);
  }

  const data = await res.json();
  const execResult = data.results?.[0]?.response?.result;
  if (!execResult) {
    const errorMsg = data.results?.[0]?.response?.error?.message;
    if (errorMsg) throw new Error(`خطای کوئری تورزو: ${errorMsg}`);
    return { cols: [], rows: [], message: 'کوئری با موفقیت اجرا شد.' };
  }

  const cols = execResult.cols?.map((c: any) => c.name) || [];
  const rows = execResult.rows?.map((r: any) => r.map((cell: any) => cell.value)) || [];
  return { cols, rows };
}

// ارسال درخواست به هوش مصنوعی (Apinex / OpenRouter)
export async function sendAIChat(
  apiKey: string,
  baseUrl: string,
  model: string,
  messages: Array<{ role: string; content: string }>
) {
  let url = baseUrl.trim() || 'https://openrouter.ai/api/v1/chat/completions';
  if (!url.endsWith('/chat/completions')) {
    url = url.replace(/\/+$/, '') + '/chat/completions';
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: model || 'deepseek/deepseek-chat',
      messages,
      temperature: 0.2,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `خطای هوش مصنوعی (${res.status})`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content || 'پاسخی دریافت نشد.';
}
