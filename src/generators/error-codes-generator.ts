/**
 * Error Codes Documentation Generator (Generic)
 *
 * Generates error code reference from structured definitions.
 */

import type { ErrorCodesInput, ErrorCodeEntry } from '../core/types';
import { heading, codeBlock, table, list } from '../core/markdown-formatter';

export function generateErrorCodesDocs(input: ErrorCodesInput): string {
  let md = '';

  md += heading(`Códigos de Erro — ${input.projectName}`, 1);
  md += `Total: **${input.errors.length}** códigos de erro documentados.\n\n`;

  // Response format
  if (input.responseFormat) {
    md += heading('Formato de Resposta de Erro', 2);
    md += codeBlock(input.responseFormat, 'json');
  }

  // Full reference table
  md += heading('Referência Completa', 2);
  md += table(
    ['Código', 'HTTP Status', 'Mensagem', 'Contexto'],
    input.errors.map((e) => [e.code, e.httpStatus.toString(), e.message, e.context ?? '-']),
  );

  // Grouped by HTTP status
  md += heading('Agrupado por Status HTTP', 2);
  const grouped = groupByStatus(input.errors);
  const sortedStatuses = Array.from(grouped.keys()).sort((a, b) => a - b);

  for (const status of sortedStatuses) {
    const errors = grouped.get(status)!;
    const label = STATUS_LABELS[status] ?? 'Unknown';

    md += heading(`${status} — ${label}`, 3);
    md += list(
      errors.map((e) => {
        let item = `**${e.code}**: ${e.message}`;
        if (e.context) item += ` _(${e.context})_`;
        return item;
      }),
      false,
    );
  }

  return md;
}

function groupByStatus(errors: ErrorCodeEntry[]): Map<number, ErrorCodeEntry[]> {
  const groups = new Map<number, ErrorCodeEntry[]>();
  for (const error of errors) {
    if (!groups.has(error.httpStatus)) groups.set(error.httpStatus, []);
    groups.get(error.httpStatus)!.push(error);
  }
  return groups;
}

const STATUS_LABELS: Record<number, string> = {
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  409: 'Conflict',
  422: 'Unprocessable Entity',
  500: 'Internal Server Error',
};
