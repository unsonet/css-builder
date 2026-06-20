import type { Logger, StringOptions } from 'sass';

export type CssSyntaxKind = 'auto' | 'scss' | 'css' | 'indented';

export interface CssBuilderMeta {
  packageName?: string;
  version?: string;
  banner?: string;
}

export interface CssBuilderOptions extends CssBuilderMeta {
  filePath?: string; // Используется в Node.js для прямого компилятора файлов
  url?: URL;         // Используется в браузере для строкового компилятора
  filename?: string; // Только для автоопределения синтаксиса
  syntax?: CssSyntaxKind;
  importers?: StringOptions<'async'>['importers'];
  functions?: StringOptions<'async'>['functions'];
  logger?: Logger;
  quietDeps?: boolean;
  sourceMap?: boolean;
  sourceMapIncludeSources?: boolean;
  charset?: boolean;
}

export interface CssBuilderOutput {
  css: string;
  minifiedCss: string;
  sourceMap?: string;
  minifiedSourceMap?: string;
}