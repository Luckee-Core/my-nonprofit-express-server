import type { FormationFilingType } from '../db/types';

/** Default filing tracker rows seeded for each new formation case. */
export const DEFAULT_FORMATION_FILING_TYPES: FormationFilingType[] = [
  'pa_articles',
  'pa_publication',
  'irs_ein',
  'irs_1023_ez',
  'pa_bco_10',
  'philly_tax_account',
  'philly_activity_license',
];
