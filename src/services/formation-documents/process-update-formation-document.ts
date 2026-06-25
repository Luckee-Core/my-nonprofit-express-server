import type { SupabaseClient } from '@supabase/supabase-js';
import { updateFormationDocument, type UpdateFormationDocumentInput } from '../../data/formation-documents';
import type { FormationDocument } from '../../db/types';

/**
 * Patch a formation document (content or review status).
 */
export const processUpdateFormationDocument = async (
  supabase: SupabaseClient,
  input: UpdateFormationDocumentInput,
): Promise<FormationDocument> => {
  return updateFormationDocument(supabase, input);
};
