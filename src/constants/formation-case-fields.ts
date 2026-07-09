/**
 * Formation case profile field keys that support AI Generate.
 */
export const FORMATION_CASE_FIELD_KEYS = [
  'working_name',
  'legal_name',
  'mission_statement',
  'charitable_purpose_summary',
  'address_street',
  'address_city',
  'address_state',
  'address_zip',
  'ein',
  'fiscal_year_end_month',
  'irs_exemption_status',
] as const;

export type FormationCaseFieldKey = (typeof FORMATION_CASE_FIELD_KEYS)[number];

export type FormationCaseFieldConfig = {
  fieldKey: FormationCaseFieldKey;
  aiPromptType: string;
  tablePrefix: string;
  label: string;
  sectionKeys: readonly string[];
};

const ALWAYS = ['identity', 'constraints'] as const;

/**
 * Registry: fieldKey → ai_prompts.type, ledger table prefix, context sections.
 */
export const FORMATION_CASE_FIELD_CONFIGS: Record<FormationCaseFieldKey, FormationCaseFieldConfig> = {
  working_name: {
    fieldKey: 'working_name',
    aiPromptType: 'formation_case_working_name',
    tablePrefix: 'formation_case_working_name_generate',
    label: 'Working name',
    sectionKeys: [...ALWAYS, 'programs', 'community', 'goals'],
  },
  legal_name: {
    fieldKey: 'legal_name',
    aiPromptType: 'formation_case_legal_name',
    tablePrefix: 'formation_case_legal_name_generate',
    label: 'Legal name',
    sectionKeys: [...ALWAYS, 'programs', 'governance'],
  },
  mission_statement: {
    fieldKey: 'mission_statement',
    aiPromptType: 'formation_case_mission_statement',
    tablePrefix: 'formation_case_mission_statement_generate',
    label: 'Mission statement',
    sectionKeys: [...ALWAYS, 'programs', 'community', 'goals', 'future'],
  },
  charitable_purpose_summary: {
    fieldKey: 'charitable_purpose_summary',
    aiPromptType: 'formation_case_charitable_purpose',
    tablePrefix: 'formation_case_charitable_purpose_generate',
    label: 'Charitable purpose',
    sectionKeys: [...ALWAYS, 'programs', 'community', 'goals', 'future'],
  },
  address_street: {
    fieldKey: 'address_street',
    aiPromptType: 'formation_case_address_street',
    tablePrefix: 'formation_case_address_street_generate',
    label: 'Street',
    sectionKeys: [...ALWAYS, 'community'],
  },
  address_city: {
    fieldKey: 'address_city',
    aiPromptType: 'formation_case_address_city',
    tablePrefix: 'formation_case_address_city_generate',
    label: 'City',
    sectionKeys: [...ALWAYS, 'community'],
  },
  address_state: {
    fieldKey: 'address_state',
    aiPromptType: 'formation_case_address_state',
    tablePrefix: 'formation_case_address_state_generate',
    label: 'State',
    sectionKeys: [...ALWAYS, 'community'],
  },
  address_zip: {
    fieldKey: 'address_zip',
    aiPromptType: 'formation_case_address_zip',
    tablePrefix: 'formation_case_address_zip_generate',
    label: 'ZIP',
    sectionKeys: [...ALWAYS, 'community'],
  },
  ein: {
    fieldKey: 'ein',
    aiPromptType: 'formation_case_ein',
    tablePrefix: 'formation_case_ein_generate',
    label: 'EIN',
    sectionKeys: [...ALWAYS, 'governance'],
  },
  fiscal_year_end_month: {
    fieldKey: 'fiscal_year_end_month',
    aiPromptType: 'formation_case_fiscal_year_end_month',
    tablePrefix: 'formation_case_fiscal_year_end_month_generate',
    label: 'Fiscal year end month',
    sectionKeys: [...ALWAYS, 'governance'],
  },
  irs_exemption_status: {
    fieldKey: 'irs_exemption_status',
    aiPromptType: 'formation_case_irs_exemption_status',
    tablePrefix: 'formation_case_irs_exemption_status_generate',
    label: 'IRS exemption status',
    sectionKeys: [...ALWAYS, 'governance'],
  },
};

export const isFormationCaseFieldKey = (value: string): value is FormationCaseFieldKey =>
  (FORMATION_CASE_FIELD_KEYS as readonly string[]).includes(value);

export const getFormationCaseFieldConfig = (fieldKey: FormationCaseFieldKey): FormationCaseFieldConfig =>
  FORMATION_CASE_FIELD_CONFIGS[fieldKey];
