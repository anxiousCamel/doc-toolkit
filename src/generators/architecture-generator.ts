/**
 * Architecture Documentation Generator (Generic)
 *
 * Generates architecture docs from structured config — works with any project.
 */

import type { ArchitectureInput } from '../core/types';
import { heading, list, mermaidDiagram, table } from '../core/markdown-formatter';

export function generateArchitectureDocs(input: ArchitectureInput): string {
  let md = '';

  md += heading(`Arquitetura — ${input.projectName}`, 1);
  md += input.description + '\n\n';

  // Architecture type
  md += heading('Tipo de Arquitetura', 2);
  md += `**${input.architectureType}**\n\n`;

  // Container diagram from services
  if (input.services.length > 0) {
    md += heading('Diagrama de Containers', 2);
    md += 'Visão geral dos serviços e suas conexões:\n\n';

    let diagram = '';
    for (const svc of input.services) {
      const label = svc.port ? `${svc.name}\\n${svc.tech} :${svc.port}` : `${svc.name}\\n${svc.tech}`;
      diagram += `    ${sanitizeId(svc.name)}["${label}"]\n`;
    }
    for (const dep of input.dependencies) {
      const label = dep.label ? ` -->|${dep.label}|` : ' -->';
      diagram += `    ${sanitizeId(dep.from)}${label} ${sanitizeId(dep.to)}\n`;
    }
    md += mermaidDiagram('graph TD', diagram);
  }

  // Layers
  if (input.layers && input.layers.length > 0) {
    md += heading('Camadas', 2);
    for (const layer of input.layers) {
      md += heading(layer.name, 3);
      md += list(layer.components, false);
    }
  }

  // Services table
  if (input.services.length > 0) {
    md += heading('Serviços', 2);
    md += table(
      ['Serviço', 'Tecnologia', 'Tipo', 'Porta', 'Descrição'],
      input.services.map((s) => [
        s.name,
        s.tech,
        s.type,
        s.port?.toString() ?? '-',
        s.description,
      ]),
    );
  }

  return md;
}

function sanitizeId(name: string): string {
  return name.replace(/[^a-zA-Z0-9]/g, '_');
}
