import type { CssBuilderMeta } from './types';

export function buildBanner(options: CssBuilderMeta = {}): string {
  const { banner, packageName = '@unsonet/css-builder', version } = options;

  if (banner?.trim()) {
    return banner.endsWith('\n') ? banner : `${banner}\n`;
  }

  const label = version ? `${packageName} v${version}` : packageName;
  return `/*! ${label} */\n`;
}