import type {
  FormationBoardMember,
  FormationCase,
  FormationDocumentType,
  FormationOfficer,
} from '../../db/types';

export type BuildFormationDocumentUserMessageInput = {
  formationCase: FormationCase;
  boardMembers: FormationBoardMember[];
  officers: FormationOfficer[];
  documentType: FormationDocumentType;
};

/**
 * Build the user message sent to Anthropic for document generation.
 */
export const buildFormationDocumentUserMessage = (
  input: BuildFormationDocumentUserMessageInput,
): string => {
  const { formationCase, boardMembers, officers, documentType } = input;

  const incorporators = boardMembers
    .filter((member) => member.is_incorporator)
    .map((member) => member.full_name)
    .join(', ');

  const officerLines = officers.map((officer) => `${officer.role}: ${officer.full_name}`).join('\n');

  return [
    `Document type: ${documentType}`,
    `Working name: ${formationCase.working_name}`,
    `Legal name: ${formationCase.legal_name}`,
    `Mission statement: ${formationCase.mission_statement}`,
    `Charitable purpose summary: ${formationCase.charitable_purpose_summary}`,
    `Registered office: ${JSON.stringify(formationCase.registered_office_address)}`,
    `EIN: ${formationCase.ein || '(not yet assigned)'}`,
    `Incorporators: ${incorporators || '(none listed yet)'}`,
    officerLines ? `Officers:\n${officerLines}` : 'Officers: (none listed yet)',
    '',
    'Generate a draft suitable for Pennsylvania / Philadelphia nonprofit formation.',
    'This is for human review only — not legal advice.',
  ].join('\n');
};
