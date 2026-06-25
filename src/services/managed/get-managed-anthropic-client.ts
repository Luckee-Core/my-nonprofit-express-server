import Anthropic from '@anthropic-ai/sdk';

let cached: Anthropic | null | undefined;

/**
 * Returns a lazy singleton Anthropic client, or null if ANTHROPIC_API_KEY is not set.
 */
export const getManagedAnthropicClient = (): Anthropic | null => {
  if (cached !== undefined) {
    return cached;
  }
  const key = process.env.ANTHROPIC_API_KEY?.trim();
  cached = key ? new Anthropic({ apiKey: key }) : null;
  return cached;
};
