import type { FormationAddress } from './formation-cases';

export type FormationBoardMember = {
  id: string;
  formation_case_id: string;
  full_name: string;
  email: string;
  phone: string;
  address: FormationAddress;
  is_incorporator: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};
