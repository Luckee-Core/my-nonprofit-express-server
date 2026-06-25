export type FormationCaseStatus =
  | 'draft'
  | 'in_progress'
  | 'incorporated'
  | 'exempt_pending'
  | 'active'
  | 'archived';

export type IrsExemptionStatus = 'not_started' | 'submitted' | 'approved' | 'denied';

export type FormationAddress = {
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
};

export type FormationCase = {
  id: string;
  working_name: string;
  legal_name: string;
  mission_statement: string;
  charitable_purpose_summary: string;
  status: FormationCaseStatus;
  registered_office_address: FormationAddress;
  ein: string;
  fiscal_year_end_month: number | null;
  irs_exemption_status: IrsExemptionStatus;
  created_at: string;
  updated_at: string;
};

export type FormationCaseRow = FormationCase;
