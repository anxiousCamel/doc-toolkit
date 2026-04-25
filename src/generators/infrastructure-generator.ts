/**
 * Infrastructure Documentation Generator (Generic)
 *
 * Generates infrastructure docs from structured config.
 */

import type { InfrastructureInput } from '../core/types';
import { heading, table, list, codeBlock } from '../core/markdown-formatter';

export function generateInfrastructureDocs(input: InfrastructureInput): string {
  let md = '';

  md += heading(`Infraestrutura — ${input.projectName}`, 1);
  md += 'Configuração de ambiente, serviços e scripts disponíveis.\n\n';

  // Service ports
  if (input.services.length > 0) {
    md += heading('Serviços e Portas', 2);
    md += table(
      ['Serviço', 'Porta', 'Descrição'],
      input.services.map((s) => [s.name, s.port.toString(), s.description]),
    );
  }

  // Environment variables
  if (input.envFiles.length > 0) {
    md += heading('Variáveis de Ambiente', 2);
    for (const envFile of input.envFiles) {
      md += heading(envFile.filename, 3);
      const envContent = envFile.vars
        .map((v) => `${v.name}=${v.example}${v.required ? '' : '  # opcional'}`)
        .join('\n');
      md += codeBlock(envContent, 'bash');

      md += table(
        ['Variável', 'Obrigatória', 'Descrição'],
        envFile.vars.map((v) => [
          `\`${v.name}\``,
          v.required ? 'Sim' : 'Não',
          v.description,
        ]),
      );
    }
  }

  // Setup steps
  if (input.setupSteps.length > 0) {
    md += heading('Setup Local', 2);
    md += list(input.setupSteps, true);
  }

  // Scripts
  if (input.scripts.length > 0) {
    md += heading('Scripts Disponíveis', 2);
    md += table(
      ['Comando', 'Descrição'],
      input.scripts.map((s) => [`\`${s.command}\``, s.description]),
    );
  }

  // Troubleshooting
  if (input.troubleshooting.length > 0) {
    md += heading('Troubleshooting', 2);
    for (const tip of input.troubleshooting) {
      md += heading(tip.problem, 3);
      md += tip.solution + '\n\n';
    }
  }

  return md;
}
