/**
 * Estimates USD cost for a single Messages completion from token counts and model id.
 */
export const estimateAnthropicMessageCostUsd = (
  model: string,
  inputTokens: number,
  outputTokens: number,
): number | null => {
  const m = model.toLowerCase();
  let inputPerMillionUsd = 0;
  let outputPerMillionUsd = 0;
  if (m.includes('haiku')) {
    inputPerMillionUsd = 1;
    outputPerMillionUsd = 5;
  } else if (m.includes('sonnet')) {
    inputPerMillionUsd = 3;
    outputPerMillionUsd = 15;
  } else if (m.includes('opus')) {
    inputPerMillionUsd = 15;
    outputPerMillionUsd = 75;
  } else {
    return null;
  }
  const usd =
    (inputTokens / 1_000_000) * inputPerMillionUsd +
    (outputTokens / 1_000_000) * outputPerMillionUsd;
  if (!Number.isFinite(usd)) return null;
  return Math.round(usd * 1_000_000) / 1_000_000;
};
