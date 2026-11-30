import {
  letterSchema,
  type Category,
  type Facts,
  type Language,
  type Letter,
} from '../../shared/letter';
export async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`/api/${path}`, { ...options, signal: AbortSignal.timeout(65000) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}
export async function generate(input: {
  category: Category;
  language: Language;
  questionLanguage?: Language;
  transcript: string;
  facts: Facts;
  existing?: Letter;
  instruction?: string;
  skipMissing?: boolean;
}) {
  return letterSchema.parse(
    await request('generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    }),
  );
}
