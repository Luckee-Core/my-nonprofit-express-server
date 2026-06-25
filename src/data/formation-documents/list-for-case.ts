import type { SupabaseClient } from '@supabase/supabase-js';
import type { FormationDocument, FormationDocumentStatus, FormationDocumentType } from '../../db/types';

/**
 * List documents for a formation case.
 */
export const listFormationDocumentsForCase = async (
  supabase: SupabaseClient,
  formationCaseId: string,
): Promise<FormationDocument[]> => {
  const { data, error } = await supabase
    .from('formation_documents')
    .select('*')
    .eq('formation_case_id', formationCaseId)
    .order('document_type', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as FormationDocument[];
};

export type UpsertFormationDocumentInput = {
  formation_case_id: string;
  document_type: FormationDocumentType;
  content: string;
  version: number;
  status?: FormationDocumentStatus;
  latest_exchange_id?: string | null;
};

/**
 * Upsert a formation document for a case and document type.
 */
export const upsertFormationDocument = async (
  supabase: SupabaseClient,
  input: UpsertFormationDocumentInput,
): Promise<FormationDocument> => {
  const now = new Date().toISOString();
  const row = {
    formation_case_id: input.formation_case_id,
    document_type: input.document_type,
    content: input.content,
    version: input.version,
    status: input.status ?? 'draft',
    latest_exchange_id: input.latest_exchange_id ?? null,
    updated_at: now,
    created_at: now,
  };

  const { data, error } = await supabase
    .from('formation_documents')
    .upsert(row, { onConflict: 'formation_case_id,document_type' })
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as FormationDocument;
};

export type UpdateFormationDocumentInput = {
  id: string;
  content?: string;
  status?: FormationDocumentStatus;
};

/**
 * Patch an existing formation document.
 */
export const updateFormationDocument = async (
  supabase: SupabaseClient,
  input: UpdateFormationDocumentInput,
): Promise<FormationDocument> => {
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (input.content !== undefined) patch.content = input.content;
  if (input.status !== undefined) patch.status = input.status;

  const { data, error } = await supabase
    .from('formation_documents')
    .update(patch)
    .eq('id', input.id)
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as FormationDocument;
};
