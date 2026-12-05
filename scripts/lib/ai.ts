import Anthropic from '@anthropic-ai/sdk';
import 'dotenv/config';

export const MODEL = process.env.AI_MODEL ?? 'claude-sonnet-5-5';

export function hasApiKey(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

let client: Anthropic | undefined;

/** Sends one prompt and returns the text of the reply. */
export async function ask(system: string, prompt: string, maxTokens = 8000): Promise<string> {
  if (!hasApiKey()) {
    throw new Error('ANTHROPIC_API_KEY is not set. Copy .env.example to .env and add your key.');
  }
  client ??= new Anthropic();
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system,
    messages: [{ role: 'user', content: prompt }],
  });
  return message.content
    .map((block) => (block.type === 'text' ? block.text : ''))
    .join('')
    .trim();
}

/** Returns the first fenced code block with the given language, or the whole text. */
export function extractCodeBlock(text: string, lang: string): string {
  const match = text.match(new RegExp('```' + lang + '\\s*\\n([\\s\\S]*?)```'));
  return (match ? match[1] : text).trim();
}

/** Removes ANSI colour codes that Playwright puts in error messages. */
export function stripAnsi(text: string): string {
  return text.replace(/\u001b\[[0-9;]*m/g, '');
}
