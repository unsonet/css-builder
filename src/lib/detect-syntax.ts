import type { CssSyntaxKind } from './types';

const EXTENSION_MAP: Record<string, Exclude<CssSyntaxKind, 'auto'>> = {
  '.scss': 'scss',
  '.sass': 'indented',
  '.css': 'css',
};

export function resolveSyntax(
  syntax: CssSyntaxKind = 'auto',
  filename?: string,
): Exclude<CssSyntaxKind, 'auto'> {
  if (syntax !== 'auto') {
    return syntax;
  }

  if (!filename) {
    return 'scss';
  }

  const dotIndex = filename.lastIndexOf('.');
  if (dotIndex === -1) {
    return 'scss';
  }

  const ext = filename.slice(dotIndex).toLowerCase();
  return EXTENSION_MAP[ext] ?? 'scss';
}