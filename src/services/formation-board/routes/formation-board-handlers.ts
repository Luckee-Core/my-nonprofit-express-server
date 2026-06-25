import type { Request, Response } from 'express';
import type { FormationOfficerRole } from '../../../db/types';
import { requireSupabaseClient } from '../../managed';
import {
  processCreateFormationBoardMember,
  processDeleteFormationBoardMember,
  processGetFormationBoardForCase,
  processUpdateFormationBoardMember,
  processUpsertFormationOfficer,
} from '../process-formation-board';

const OFFICER_ROLES: FormationOfficerRole[] = ['president', 'secretary', 'treasurer', 'other'];

/**
 * GET /api/formation-board/get-for-case?formationCaseId=
 */
export const getFormationBoardHandler = async (req: Request, res: Response): Promise<void> => {
  console.log('📥 GET /api/formation-board/get-for-case');
  try {
    const formationCaseId =
      typeof req.query.formationCaseId === 'string' ? req.query.formationCaseId.trim() : '';
    if (!formationCaseId) {
      res.status(400).json({ success: false, error: 'formationCaseId is required' });
      return;
    }

    const supabase = requireSupabaseClient();
    const data = await processGetFormationBoardForCase(supabase, formationCaseId);
    console.log('📤 200 GET /api/formation-board/get-for-case');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to get board';
    console.error('❌ getFormationBoardHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};

/**
 * POST /api/formation-board/create-member
 */
export const createFormationBoardMemberHandler = async (req: Request, res: Response): Promise<void> => {
  console.log('📥 POST /api/formation-board/create-member');
  try {
    const formation_case_id =
      typeof req.body?.formation_case_id === 'string' ? req.body.formation_case_id.trim() : '';
    const full_name = typeof req.body?.full_name === 'string' ? req.body.full_name.trim() : '';
    if (!formation_case_id || !full_name) {
      res.status(400).json({ success: false, error: 'formation_case_id and full_name are required' });
      return;
    }

    const supabase = requireSupabaseClient();
    const data = await processCreateFormationBoardMember(supabase, {
      formation_case_id,
      full_name,
      email: typeof req.body?.email === 'string' ? req.body.email : undefined,
      phone: typeof req.body?.phone === 'string' ? req.body.phone : undefined,
      is_incorporator: typeof req.body?.is_incorporator === 'boolean' ? req.body.is_incorporator : undefined,
    });

    console.log('📤 200 POST /api/formation-board/create-member');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to create board member';
    console.error('❌ createFormationBoardMemberHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};

/**
 * PATCH /api/formation-board/update-member
 */
export const updateFormationBoardMemberHandler = async (req: Request, res: Response): Promise<void> => {
  console.log('📥 PATCH /api/formation-board/update-member');
  try {
    const id = typeof req.body?.id === 'string' ? req.body.id.trim() : '';
    if (!id) {
      res.status(400).json({ success: false, error: 'id is required' });
      return;
    }

    const supabase = requireSupabaseClient();
    const data = await processUpdateFormationBoardMember(supabase, {
      id,
      full_name: typeof req.body?.full_name === 'string' ? req.body.full_name : undefined,
      email: typeof req.body?.email === 'string' ? req.body.email : undefined,
      phone: typeof req.body?.phone === 'string' ? req.body.phone : undefined,
      is_incorporator:
        typeof req.body?.is_incorporator === 'boolean' ? req.body.is_incorporator : undefined,
    });

    console.log('📤 200 PATCH /api/formation-board/update-member');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to update board member';
    console.error('❌ updateFormationBoardMemberHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};

/**
 * DELETE /api/formation-board/delete-member?id=
 */
export const deleteFormationBoardMemberHandler = async (req: Request, res: Response): Promise<void> => {
  console.log('📥 DELETE /api/formation-board/delete-member');
  try {
    const id = typeof req.query.id === 'string' ? req.query.id.trim() : '';
    if (!id) {
      res.status(400).json({ success: false, error: 'id is required' });
      return;
    }

    const supabase = requireSupabaseClient();
    await processDeleteFormationBoardMember(supabase, id);
    console.log('📤 200 DELETE /api/formation-board/delete-member');
    res.status(200).json({ success: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to delete board member';
    console.error('❌ deleteFormationBoardMemberHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};

/**
 * POST /api/formation-board/upsert-officer
 */
export const upsertFormationOfficerHandler = async (req: Request, res: Response): Promise<void> => {
  console.log('📥 POST /api/formation-board/upsert-officer');
  try {
    const formation_case_id =
      typeof req.body?.formation_case_id === 'string' ? req.body.formation_case_id.trim() : '';
    const full_name = typeof req.body?.full_name === 'string' ? req.body.full_name.trim() : '';
    const role =
      typeof req.body?.role === 'string' && OFFICER_ROLES.includes(req.body.role as FormationOfficerRole)
        ? (req.body.role as FormationOfficerRole)
        : null;

    if (!formation_case_id || !full_name || !role) {
      res.status(400).json({ success: false, error: 'formation_case_id, role, and full_name are required' });
      return;
    }

    const supabase = requireSupabaseClient();
    const data = await processUpsertFormationOfficer(supabase, {
      formation_case_id,
      role,
      full_name,
      email: typeof req.body?.email === 'string' ? req.body.email : undefined,
    });

    console.log('📤 200 POST /api/formation-board/upsert-officer');
    res.status(200).json({ success: true, data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to upsert officer';
    console.error('❌ upsertFormationOfficerHandler:', msg);
    res.status(500).json({ success: false, error: msg });
  }
};
