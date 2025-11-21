import * as vscode from 'vscode';
import { chat } from './ollamaClient';

export class ChatPanel {
  static current: ChatPanel | undefined;
  private panel: vscode.WebviewPanel;
  private disposables: vscode.Disposable[] = [];

  static open(_context: vscode.ExtensionContext) {
    if (ChatPanel.current) {
      ChatPanel.current.panel.reveal(vscode.ViewColumn.Beside);
      return;
    }
    const panel = vscode.window.createWebviewPanel(
      'aiChat',
      'AI Assistant',
      vscode.ViewColumn.Beside,
      { enableScripts: true, retainContextWhenHidden: true }
    );
    ChatPanel.current = new ChatPanel(panel);
  }

  private constructor(panel: vscode.WebviewPanel) {
    this.panel = panel;
    this.panel.webview.html = this.html();

    this.panel.webview.onDidReceiveMessage(async (m) => {
      if (m?.type === 'ask') {
        try {
          const ans = await chat([
            { role: 'system', content: 'You are a coding assistant inside VS Code. Be concise.' },
            { role: 'user', content: String(m.text || '') }
          ]);
          this.panel.webview.postMessage({ type: 'answer', text: ans });
        } catch (e: any) {
          this.panel.webview.postMessage({ type: 'answer', text: `Error: ${e?.message || e}` });
        }
      }
    }, undefined, this.disposables);

    panel.onDidDispose(() => this.dispose(), undefined, this.disposables);
  }

  private html(): string {
    const nonce = String(Date.now());
    return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body{font-family:var(--vscode-font-family);padding:10px;}
  #log{height:70vh;overflow:auto;border:1px solid var(--vscode-panel-border);padding:8px;border-radius:8px;}
  textarea{width:100%;height:90px;margin-top:8px;}
  button{margin-top:6px;}
  .msg{margin:6px 0;white-space:pre-wrap;}
  .user{color:var(--vscode-editor-foreground);}
  .assistant{color:var(--vscode-editorInfo-foreground);}
</style>
</head>
<body>
  <div id="log"></div>
  <textarea id="q" placeholder="Ask about your code… (Ctrl+Enter to send)"></textarea>
  <button id="send">Send</button>
  <script nonce="${nonce}">
    const vscode = acquireVsCodeApi();
    const log = document.getElementById('log');
    const q = document.getElementById('q');
    document.getElementById('send').onclick = send;
    q.addEventListener('keydown', e => { if(e.key==='Enter' && (e.ctrlKey || e.metaKey)) send(); });

    function send(){
      const t = q.value.trim(); if(!t) return;
      add('user', t); q.value = '';
      vscode.postMessage({type:'ask', text:t});
    }
    function add(role, text){
      const d = document.createElement('div');
      d.className = 'msg '+role;
      d.textContent = (role==='assistant'?'AI: ':'You: ')+ (text||'');
      log.appendChild(d); log.scrollTop = log.scrollHeight;
    }
    window.addEventListener('message', ev=>{
      if(ev.data?.type==='answer') add('assistant', ev.data.text);
    });
  </script>
</body>
</html>`;
  }

  dispose() {
    this.panel.dispose();
    this.disposables.forEach(d => d.dispose());
    ChatPanel.current = undefined;
  }
}
