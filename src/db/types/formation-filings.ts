export type FormationFilingType =
  | 'pa_articles'
  | 'pa_publication'
  | 'irs_ein'
  | 'irs_1023_ez'
  | 'pa_bco_10'
  | 'philly_tax_account'
  | 'philly_activity_license';

export type FormationFilingStatus =
  | 'not_started'
  | 'in_progress'
  | 'submitted'
  | 'confirmed'
  | 'not_applicable';

export type FormationFiling = {
  id: string;
  formation_case_id: string;
  filing_type: FormationFilingType;
  status: FormationFilingStatus;
  filed_at: string | null;
  confirmation_ref: string;
  notes: string;
  updated_at: string;
};
