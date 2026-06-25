export type FormationDocumentType =
  | 'articles'
  | 'bylaws'
  | 'conflict_of_interest'
  | 'board_consent'
  | 'mission_draft'
  | 'form_1023_ez_checklist'
  | 'bco_10_checklist'
  | 'philly_license_checklist';

export type FormationDocumentStatus = 'draft' | 'reviewed' | 'approved' | 'filed';

export type FormationDocument = {
  id: string;
  formation_case_id: string;
  document_type: FormationDocumentType;
  content: string;
  version: number;
  status: FormationDocumentStatus;
  latest_exchange_id: string | null;
  created_at: string;
  updated_at: string;
};
