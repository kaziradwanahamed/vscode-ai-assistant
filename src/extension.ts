import * as vscode from 'vscode';
import { ChatPanel } from './chatPanel';
import { InlineProvider } from './inlineCompletion';

export function activate(context: vscode.ExtensionContext) {
  context.subscriptions.push(
    vscode.commands.registerCommand('ai.chat.open', () => {
      ChatPanel.open(context);
    })
  );

  context.subscriptions.push(
    vscode.languages.registerInlineCompletionItemProvider({ pattern: '**' }, new InlineProvider())
  );
}

export function deactivate() {}

