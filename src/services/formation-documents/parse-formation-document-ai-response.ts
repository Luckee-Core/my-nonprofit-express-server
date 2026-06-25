import type { FormationDocumentType } from '../../db/types';

export type ParsedFormationDocumentAiResponse = {
  content: string;
  mission_statement?: string;
  charitable_purpose_summary?: string;
};

/**
 * Parse Anthropic JSON output into document content and optional case field updates.
 */
export const parseFormationDocumentAiResponse = (
  documentType: FormationDocumentType,
  rawResponse: string,
): ParsedFormationDocumentAiResponse => {
  const strip = rawResponse.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

  try {
    const parsed = JSON.parse(strip) as Record<string, unknown>;

    if (documentType === 'mission_draft') {
      const mission_statement =
        typeof parsed.mission_statement === 'string' ? parsed.mission_statement.trim() : '';
      const charitable_purpose_summary =
        typeof parsed.charitable_purpose_summary === 'string'
          ? parsed.charitable_purpose_summary.trim()
          : '';
      const content = [mission_statement, charitable_purpose_summary].filter(Boolean).join('\n\n');
      return { content, mission_statement, charitable_purpose_summary };
    }

    const content = typeof parsed.content === 'string' ? parsed.content.trim() : strip;
    return { content };
  } catch {
    return { content: strip || rawResponse };
  }
};
