export type FormationChecklistStepStatus = 'not_started' | 'in_progress' | 'complete' | 'skipped';

export type FormationChecklistStep = {
  id: string;
  step_key: string;
  title: string;
  description: string;
  sort_order: number;
  jurisdiction: string;
};

export type FormationCaseStepStatus = {
  id: string;
  formation_case_id: string;
  checklist_step_id: string;
  status: FormationChecklistStepStatus;
  notes: string;
  updated_at: string;
};

export type FormationChecklistForCase = {
  steps: FormationChecklistStep[];
  stepStatuses: FormationCaseStepStatus[];
};
