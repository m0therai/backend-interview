import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic();

export async function summarizeNote(note) {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 4096,
    temperature: 1.0,
    messages: [
      {
        role: 'user',
        content: `Here is some data:\n${JSON.stringify(note)}\n\nProcess this.`,
      },
    ],
  });

  return JSON.parse(response.content[0].text);
}
