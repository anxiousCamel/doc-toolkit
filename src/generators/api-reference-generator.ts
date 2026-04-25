/**
 * API Reference Documentation Generator (Generic)
 *
 * Generates API docs from structured endpoint definitions.
 */

import type { ApiReferenceInput, ApiEndpointEntry } from '../core/types';
import { heading, codeBlock, table } from '../core/markdown-formatter';

export function generateApiReferenceDocs(input: ApiReferenceInput): string {
  let md = '';

  md += heading(`API Reference — ${input.projectName}`, 1);
  md += `Base URL: \`${input.baseUrl}\`\n\n`;

  // Auth
  if (input.authDescription) {
    md += heading('Autenticação', 2);
    md += input.authDescription + '\n\n';
  }

  // Response format
  if (input.responseFormat) {
    md += heading('Formato de Resposta', 2);
    md += codeBlock(input.responseFormat, 'json');
  }

  // Resources
  md += heading('Endpoints', 2);

  for (const resource of input.resources) {
    md += heading(resource.name, 3);
    md += resource.description + '\n\n';

    for (const endpoint of resource.endpoints) {
      md += generateEndpointSection(endpoint);
    }
  }

  return md;
}

function generateEndpointSection(ep: ApiEndpointEntry): string {
  let md = '';

  md += heading(`${ep.method} ${ep.path}`, 4);
  md += ep.description + '\n\n';

  // Parameters
  if (ep.parameters && ep.parameters.length > 0) {
    md += '**Parâmetros:**\n\n';
    md += table(
      ['Nome', 'Local', 'Tipo', 'Obrigatório', 'Descrição'],
      ep.parameters.map((p) => [
        p.name,
        p.location,
        p.type,
        p.required ? 'Sim' : 'Não',
        p.description,
      ]),
    );
  }

  // Request body
  if (ep.requestBody) {
    md += '**Corpo da Requisição:**\n\n';
    md += `- Content-Type: \`${ep.requestBody.contentType}\`\n`;
    if (ep.requestBody.schema) md += `- Schema: \`${ep.requestBody.schema}\`\n`;
    md += `- ${ep.requestBody.description}\n\n`;
  }

  // Responses
  if (ep.responses.length > 0) {
    md += '**Respostas:**\n\n';
    md += table(
      ['Status', 'Descrição'],
      ep.responses.map((r) => [r.status.toString(), r.description]),
    );
  }

  md += '---\n\n';
  return md;
}
