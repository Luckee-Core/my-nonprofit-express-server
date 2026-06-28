export type FormationContextSection = {
  id: string;
  section_key: string;
  label: string;
  description: string;
  sort_order: number;
  created_at: string;
};

export type FormationContextFact = {
  id: string;
  formation_case_id: string;
  section_id: string;
  fact_key: string;
  fact_value: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type FormationStudioMessageRole = 'user' | 'assistant';

export type FormationStudioChatMessage = {
  id: string;
  role: FormationStudioMessageRole;
  content: string;
  suggestedValue?: string;
  rationale?: string;
  createdAt: string;
};

export type FormationAiFlowPrompt = {
  id: string;
  flow: string;
  name: string;
  version: number;
  system_prompt: string;
  is_active: boolean;
  created_at: string;
};
