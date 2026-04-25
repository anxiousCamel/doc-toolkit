/**
 * Tech Stack Documentation Generator (Generic)
 *
 * Generates tech stack docs from structured config.
 */

import type { TechStackInput } from '../core/types';
import { heading, table, list } from '../core/markdown-formatter';

export function generateTechStackDocs(input: TechStackInput): string {
  let md = '';

  md += heading(`Stack Tecnológica — ${input.projectName}`, 1);
  md += 'Tecnologias, bibliotecas e ferramentas utilizadas no projeto.\n\n';

  for (const category of input.categories) {
    md += heading(category.name, 2);
    md += table(
      ['Tecnologia', 'Versão', 'Descrição', 'Propósito'],
      category.technologies.map((t) => [t.name, t.version, t.description, t.purpose]),
    );
  }

  if (input.patterns && input.patterns.length > 0) {
    md += heading('Padrões Arquiteturais', 2);
    md += list(
      input.patterns.map((p) => `**${p.name}**: ${p.description}`),
      false,
    );
  }

  return md;
}
