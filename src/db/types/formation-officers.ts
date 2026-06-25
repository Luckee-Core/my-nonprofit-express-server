export type FormationOfficerRole = 'president' | 'secretary' | 'treasurer' | 'other';

export type FormationOfficer = {
  id: string;
  formation_case_id: string;
  role: FormationOfficerRole;
  full_name: string;
  email: string;
  created_at: string;
  updated_at: string;
};
