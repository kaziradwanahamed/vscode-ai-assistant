import * as vscode from 'vscode';
import { complete } from './ollamaClient';

export class InlineProvider implements vscode.InlineCompletionItemProvider {
  async provideInlineCompletionItems(
    doc: vscode.TextDocument,
    pos: vscode.Position
  ): Promise<vscode.InlineCompletionList | undefined> {

    const start = new vscode.Position(Math.max(0, pos.line - 30), 0);
    const context = doc.getText(new vscode.Range(start, pos));
    const prompt = `Continue the following code. Return code only, no comments.\n\n${context}`;

    try {
      const text = await complete(prompt);
      if (!text) return;
      return { items: [{ insertText: text }] };
    } catch (e) {
      console.error(e);
    }
  }
}

