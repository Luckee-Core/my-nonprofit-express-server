import type { SupabaseClient } from '@supabase/supabase-js';
import { listFormationContextFactsForCase } from '../../data/formation-context-facts';
import { listFormationContextSections } from '../../data/formation-context-sections';

export type FormationContextSectionBlock = {
  sectionKey: string;
  label: string;
  facts: Array<{ factKey: string; factValue: string }>;
};

export type LoadFormationContextForPromptResult = {
  blocks: FormationContextSectionBlock[];
  formatted: string;
};

export type LoadFormationContextForPromptOptions = {
  sectionKeys?: readonly string[];
};

/** Formats section blocks into a prompt-ready markdown string. */
export const formatFormationContextForPrompt = (
  blocks: FormationContextSectionBlock[],
): string => {
  if (blocks.length === 0) {
    return '';
  }
  const lines = blocks.flatMap((block) => {
    const header = `## ${block.label}`;
    const factLines =
      block.facts.length > 0
        ? block.facts.map((f) => `- ${f.factKey}: ${f.factValue}`)
        : ['- (no facts yet)'];
    return [header, ...factLines, ''];
  });
  return `# Nonprofit facts\n\n${lines.join('\n').trim()}`;
};

/**
 * Loads formation context facts for a case and formats for AI prompt injection.
 * Optional sectionKeys filters to curated sections (field Generate).
 */
export const loadFormationContextForPrompt = async (
  supabase: SupabaseClient,
  formationCaseId: string,
  options: LoadFormationContextForPromptOptions = {},
): Promise<LoadFormationContextForPromptResult> => {
  const [sections, facts] = await Promise.all([
    listFormationContextSections(supabase),
    listFormationContextFactsForCase(supabase, formationCaseId),
  ]);

  const allowed = options.sectionKeys ? new Set(options.sectionKeys) : null;
  const filteredSections = allowed
    ? sections.filter((section) => allowed.has(section.section_key))
    : sections;

  const factsBySectionId = new Map<string, Array<{ factKey: string; factValue: string }>>();
  for (const fact of facts) {
    const list = factsBySectionId.get(fact.section_id) ?? [];
    list.push({ factKey: fact.fact_key, factValue: fact.fact_value });
    factsBySectionId.set(fact.section_id, list);
  }

  const blocks: FormationContextSectionBlock[] = filteredSections.map((section) => ({
    sectionKey: section.section_key,
    label: section.label,
    facts: factsBySectionId.get(section.id) ?? [],
  }));

  return {
    blocks,
    formatted: formatFormationContextForPrompt(blocks),
  };
};
