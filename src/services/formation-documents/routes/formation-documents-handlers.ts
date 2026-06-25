import type { Request, Response } from 'express';
import type { FormationDocumentType } from '../../../db/types';
import { AI_GENERATABLE_DOCUMENT_TYPES } from '../../../constants/formation-document-flows';
import { requireSupabaseClient } from '../../managed';
import { processGenerateFormationDocument } from '../process-generate-formation-document';
import { processListFormationDocumentsForCase } from '../process-list-formation-documents-for-case';
import { processUpdateFormationDocument } from '../process-update-formation-document';

/**
 * GET /api/formation-documents/list-for-case?formationCaseId=
 */
export const listFormationDocumentsHandler = async (req: Request, res: Response): Promise<void> => {
  console.log('📥 GET /api/formation-documents/list-for-case');
  try {
    const formationCaseId =
      typeof req.query.formationCaseId === 'string' ? req.query.formationCaseId.trim() : '';
    if (!formationCaseId) {
      res.status(400).json({ success: false, error: 'formationCaseId is required' });
      return;
    }

    const supabase = requireSupabaseClient();
    const data = await processListFormationDocumentsForCase(supabase, formationCaseId);
    console.log('📤 200 GET /api/formation-documents/list-for-case');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to list documents';
    console.error('❌ listFormationDocumentsHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};

/**
 * POST /api/formation-documents/generate
 */
export const generateFormationDocumentHandler = async (req: Request, res: Response): Promise<void> => {
  console.log('📥 POST /api/formation-documents/generate');
  try {
    const formation_case_id =
      typeof req.body?.formation_case_id === 'string' ? req.body.formation_case_id.trim() : '';
    const document_type =
      typeof req.body?.document_type === 'string' ? req.body.document_type.trim() : '';

    if (!formation_case_id || !document_type) {
      res.status(400).json({ success: false, error: 'formation_case_id and document_type are required' });
      return;
    }

    if (!AI_GENERATABLE_DOCUMENT_TYPES.includes(document_type as FormationDocumentType)) {
      res.status(400).json({ success: false, error: 'document_type does not support AI generation' });
      return;
    }

    const supabase = requireSupabaseClient();
    const data = await processGenerateFormationDocument(supabase, {
      formation_case_id,
      document_type: document_type as FormationDocumentType,
    });

    console.log('📤 200 POST /api/formation-documents/generate');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to generate document';
    console.error('❌ generateFormationDocumentHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};

/**
 * PATCH /api/formation-documents/update
 */
export const updateFormationDocumentHandler = async (req: Request, res: Response): Promise<void> => {
  console.log('📥 PATCH /api/formation-documents/update');
  try {
    const id = typeof req.body?.id === 'string' ? req.body.id.trim() : '';
    if (!id) {
      res.status(400).json({ success: false, error: 'id is required' });
      return;
    }

    const supabase = requireSupabaseClient();
    const data = await processUpdateFormationDocument(supabase, {
      id,
      content: typeof req.body?.content === 'string' ? req.body.content : undefined,
      status:
        req.body?.status === 'draft' ||
        req.body?.status === 'reviewed' ||
        req.body?.status === 'approved' ||
        req.body?.status === 'filed'
          ? req.body.status
          : undefined,
    });

    console.log('📤 200 PATCH /api/formation-documents/update');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to update document';
    console.error('❌ updateFormationDocumentHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};
