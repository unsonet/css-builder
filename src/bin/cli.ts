#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import process from 'node:process';
import { parseArgs } from '@unsonet/nodejs-utils';
import { buildCssBundle } from '../lib/build-css';

interface PackageJson {
  name?: string;
  version?: string;
}

interface CliArgs {
  input?: string;
  out?: string;
  outMin?: string;
  package?: string;
  name?: string;
  version?: string;
  banner?: string;
  syntax?: 'auto' | 'scss' | 'css' | 'indented';
}

async function readStdin(): Promise<string> {
  return await new Promise((resolvePromise, reject) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', chunk => { data += chunk; });
    process.stdin.on('end', () => { resolvePromise(data); });
    process.stdin.on('error', reject);
  });
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv) as CliArgs;

  let packageInfo: PackageJson = {};
  if (args.package) {
    const packagePath = resolve(process.cwd(), args.package);
    const packageContent = await readFile(packagePath, 'utf8');
    packageInfo = JSON.parse(packageContent) as PackageJson;
  }

  // Читаем из файла или из потока (для проверок)
  const input = args.input
    ? await readFile(resolve(process.cwd(), args.input), 'utf8')
    : await readStdin();

  if (!input.trim()) {
    throw new Error('No SCSS input provided. Pass --input <file> or pipe stdin.');
  }

  let fileUrl: URL | undefined;
  let filePath: string | undefined;

  if (args.input) {
    filePath = resolve(process.cwd(), args.input);
    fileUrl = pathToFileURL(filePath);
  }

  const result = await buildCssBundle(input, {
    filePath,      // Передаем путь для файлового компилятора (решает проблему с \)
    url: fileUrl,  // Передаем URL как фоллбэк для строкового компилятора
    filename: args.input,
    packageName: args.name ?? packageInfo.name ?? '@unsonet/css-builder',
    version: args.version ?? packageInfo.version,
    banner: args.banner,
    syntax: args.syntax ?? 'auto',
    sourceMap: true,
    sourceMapIncludeSources: true,
  });

  if (args.out) {
    const outPath = resolve(process.cwd(), args.out);
    await writeFile(outPath, result.css, 'utf8');
    
    if (result.sourceMap) {
      await writeFile(outPath + '.map', result.sourceMap, 'utf8');
    }
  } else {
    process.stdout.write(result.css);
  }

  if (args.outMin) {
    const outMinPath = resolve(process.cwd(), args.outMin);
    await writeFile(outMinPath, result.minifiedCss, 'utf8');
    
    if (result.minifiedSourceMap) {
      await writeFile(outMinPath + '.map', result.minifiedSourceMap, 'utf8');
    }
  }
}

main().catch(err => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(message);
  process.exit(1);
});