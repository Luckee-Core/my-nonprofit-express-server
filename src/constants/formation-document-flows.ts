import type { FormationDocumentType } from '../db/types';

/** Maps document types to formation_ai_flow_prompt.flow values. */
export const FORMATION_DOCUMENT_TYPE_TO_FLOW: Partial<Record<FormationDocumentType, string>> = {
  mission_draft: 'formation_mission_draft',
  articles: 'formation_articles_draft',
  bylaws: 'formation_bylaws_draft',
  conflict_of_interest: 'formation_conflict_policy_draft',
  board_consent: 'formation_board_consent_draft',
};

/** Document types that support AI generation in v1. */
export const AI_GENERATABLE_DOCUMENT_TYPES: FormationDocumentType[] = [
  'mission_draft',
  'articles',
  'bylaws',
  'conflict_of_interest',
  'board_consent',
];
