import type { FormationDocumentType } from '../db/types';

/** AI studio domain keys — each maps to three ledger tables and one coach prompt flow. */
export type FormationStudioDomain =
  | 'mission'
  | 'charitable_purpose'
  | 'articles'
  | 'bylaws'
  | 'conflict_policy'
  | 'board_consent';

export type FormationStudioApplyTarget =
  | { kind: 'case_field'; field: 'mission_statement' | 'charitable_purpose_summary' }
  | { kind: 'document'; documentType: FormationDocumentType };

export type FormationStudioDomainConfig = {
  domain: FormationStudioDomain;
  tablePrefix: string;
  coachFlow: string;
  applyTarget: FormationStudioApplyTarget;
  label: string;
};

export const FORMATION_STUDIO_DOMAINS: FormationStudioDomain[] = [
  'mission',
  'charitable_purpose',
  'articles',
  'bylaws',
  'conflict_policy',
  'board_consent',
];

export const FORMATION_STUDIO_DOMAIN_CONFIG: Record<
  FormationStudioDomain,
  FormationStudioDomainConfig
> = {
  mission: {
    domain: 'mission',
    tablePrefix: 'formation_mission_studio',
    coachFlow: 'formation_mission_studio_coach',
    applyTarget: { kind: 'case_field', field: 'mission_statement' },
    label: 'Mission statement',
  },
  charitable_purpose: {
    domain: 'charitable_purpose',
    tablePrefix: 'formation_charitable_purpose_studio',
    coachFlow: 'formation_charitable_purpose_studio_coach',
    applyTarget: { kind: 'case_field', field: 'charitable_purpose_summary' },
    label: 'Charitable purpose',
  },
  articles: {
    domain: 'articles',
    tablePrefix: 'formation_articles_studio',
    coachFlow: 'formation_articles_studio_coach',
    applyTarget: { kind: 'document', documentType: 'articles' },
    label: 'Articles of incorporation',
  },
  bylaws: {
    domain: 'bylaws',
    tablePrefix: 'formation_bylaws_studio',
    coachFlow: 'formation_bylaws_studio_coach',
    applyTarget: { kind: 'document', documentType: 'bylaws' },
    label: 'Bylaws',
  },
  conflict_policy: {
    domain: 'conflict_policy',
    tablePrefix: 'formation_conflict_policy_studio',
    coachFlow: 'formation_conflict_policy_studio_coach',
    applyTarget: { kind: 'document', documentType: 'conflict_of_interest' },
    label: 'Conflict of interest policy',
  },
  board_consent: {
    domain: 'board_consent',
    tablePrefix: 'formation_board_consent_studio',
    coachFlow: 'formation_board_consent_studio_coach',
    applyTarget: { kind: 'document', documentType: 'board_consent' },
    label: 'Board consent',
  },
};

/** Returns config or null when domain string is invalid. */
export const getFormationStudioDomainConfig = (
  domain: string,
): FormationStudioDomainConfig | null => {
  if (domain in FORMATION_STUDIO_DOMAIN_CONFIG) {
    return FORMATION_STUDIO_DOMAIN_CONFIG[domain as FormationStudioDomain];
  }
  return null;
};
