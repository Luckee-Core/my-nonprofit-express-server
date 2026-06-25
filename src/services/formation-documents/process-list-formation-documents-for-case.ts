import type { SupabaseClient } from '@supabase/supabase-js';
import { listFormationDocumentsForCase } from '../../data/formation-documents';
import type { FormationDocument } from '../../db/types';

/**
 * List documents for a formation case.
 */
export const processListFormationDocumentsForCase = async (
  supabase: SupabaseClient,
  formationCaseId: string,
): Promise<FormationDocument[]> => {
  return listFormationDocumentsForCase(supabase, formationCaseId);
};
