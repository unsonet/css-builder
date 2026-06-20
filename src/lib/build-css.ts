import { compileAsync, compileStringAsync } from 'sass';
import { buildBanner } from './banner';
import { resolveSyntax } from './detect-syntax';
import type { CssBuilderOptions, CssBuilderOutput } from './types';
import type { StringOptions, Options } from 'sass';

export async function buildCssBundle(
  input: string, 
  options: CssBuilderOptions = {},
): Promise<CssBuilderOutput> {
  const syntax = resolveSyntax(options.syntax, options.filename);
  
  // Базовые опции, общие для обоих типов компиляции
  const baseOptions = {
    syntax,
    importers: options.importers,
    functions: options.functions,
    logger: options.logger,
    quietDeps: options.quietDeps,
    sourceMap: options.sourceMap ?? false,
    sourceMapIncludeSources: options.sourceMapIncludeSources ?? true,
    charset: options.charset,
  };

  let expanded, compressed;

  // ЕСЛИ ЕСТЬ filePath -> Используем File Compiler (для Node.js)
  // Он читает файл сам, не боится \ и делает идеальные Source Map
  if (options.filePath) {
    const fileOpts: Options<'async'> = {
      ...baseOptions,
      style: 'expanded',
    };

    const expPromise = compileAsync(options.filePath, fileOpts);
    const compPromise = compileAsync(options.filePath, { ...fileOpts, style: 'compressed' });
    [expanded, compressed] = await Promise.all([expPromise, compPromise]);
    
  } 
  // ИНАЧЕ -> Используем String Compiler (для браузера или stdin)
  else {
    const stringOpts: StringOptions<'async'> = {
      ...baseOptions,
      url: options.url,
      style: 'expanded',
    };

    const expPromise = compileStringAsync(input, stringOpts);
    const compPromise = compileStringAsync(input, { ...stringOpts, style: 'compressed' });
    [expanded, compressed] = await Promise.all([expPromise, compPromise]);
  }

  const banner = buildBanner(options);
  const result: CssBuilderOutput = {
    css: banner + expanded.css,
    minifiedCss: banner + compressed.css,
  };

  if (expanded.sourceMap) {
    result.sourceMap = JSON.stringify(expanded.sourceMap);
  }
  
  if (compressed.sourceMap) {
    result.minifiedSourceMap = JSON.stringify(compressed.sourceMap);
  }

  return result;
}