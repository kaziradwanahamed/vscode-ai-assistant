import * as vscode from 'vscode';

type ChatMsg = { role: 'system' | 'user' | 'assistant'; content: string };

export async function chat(messages: ChatMsg[]): Promise<string> {
  const cfg = vscode.workspace.getConfiguration('ai');
  const endpoint = cfg.get<string>('endpoint') || 'http://127.0.0.1:11434';
  const model = cfg.get<string>('model') || 'qwen2.5-coder:7b';
  const temperature = cfg.get<number>('temperature') ?? 0.2;
  const maxTokens = cfg.get<number>('maxTokens') ?? 512;

  const res = await fetch(`${endpoint}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, stream: false, options: { temperature, num_predict: maxTokens }, messages })
  });

  if (!res.ok) throw new Error(`LLM HTTP ${res.status} ${await res.text().catch(()=> '')}`);
  const data = await res.json() as any;
  return data?.message?.content || '';
}

export async function complete(prompt: string): Promise<string> {
  const cfg = vscode.workspace.getConfiguration('ai');
  const endpoint = cfg.get<string>('endpoint') || 'http://127.0.0.1:11434';
  const model = cfg.get<string>('model') || 'qwen2.5-coder:7b';
  const temperature = cfg.get<number>('temperature') ?? 0.2;
  const maxTokens = cfg.get<number>('maxTokens') ?? 96;

  const res = await fetch(`${endpoint}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, stream: false, options: { temperature, num_predict: maxTokens }, prompt })
  });

  if (!res.ok) throw new Error(`LLM HTTP ${res.status} ${await res.text().catch(()=> '')}`);
  const data = await res.json() as any;
  return data?.response || '';
}
