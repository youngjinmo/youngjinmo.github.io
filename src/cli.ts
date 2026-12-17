import path from 'node:path';
import { copyFile, lstat, readFile, stat, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { buildResume } from './build.js';

interface CliOptions {
  configPath: string;
  help: boolean;
}

function parseArguments(args: string[]): CliOptions {
  if (args.includes('--help')) {
    return { configPath: 'resume.json', help: true };
  }

  let configPath = 'resume.json';
  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (argument === undefined) {
      continue;
    }
    if (argument === '--config') {
      const value = args[index + 1];
      if (value === undefined) {
        throw new Error('--config 뒤에 설정 파일 경로를 입력하세요.');
      }
      if (value.startsWith('--')) {
        throw new Error('--config 뒤에 설정 파일 경로를 입력하세요.');
      }
      if (value.length === 0) {
        throw new Error('--config 경로는 비어 있을 수 없습니다.');
      }
      configPath = value;
      index += 1;
      continue;
    }
    if (argument.startsWith('-')) {
      throw new Error(`지원하지 않는 옵션입니다: ${argument}`);
    }
    throw new Error(`예상하지 못한 인자입니다: ${argument}`);
  }
  return { configPath, help: false };
}

function printHelp(): void {
  process.stdout.write(
    [
      'Usage: resume-framework [--config <path>] [--help]',
      '',
      'Options:',
      '  --config <path>  JSON 설정 파일 (기본값: ./resume.json)',
      '  --help           사용법을 표시합니다.',
      '',
      '출력 파일은 ./index.html, ./styles.css 및 ./dist 에 생성됩니다.',
      '',
    ].join('\n'),
  );
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

async function ensureRootOutputsSafe(configPath: string): Promise<void> {
  const configInfo = await stat(configPath);
  for (const name of ['index.html', 'styles.css']) {
    const output = path.resolve(process.cwd(), name);
    let outputInfo;
    try {
      outputInfo = await lstat(output);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        continue;
      }
      throw error;
    }
    if (outputInfo.isSymbolicLink()) {
      throw new Error(`출력 파일은 심볼릭 링크일 수 없습니다: ${output}`);
    }
    if (outputInfo.dev === configInfo.dev && outputInfo.ino === configInfo.ino) {
      throw new Error(`출력 파일이 설정 파일과 겹칩니다: ${output}`);
    }
  }
}

async function main(): Promise<void> {
  const options = parseArguments(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  const configPath = path.resolve(process.cwd(), options.configPath);
  const outputPath = path.resolve(process.cwd(), 'dist');
  await ensureRootOutputsSafe(configPath);
  await buildResume(configPath, outputPath);
  const html = await readFile(path.join(outputPath, 'index.html'), 'utf8');
  await copyFile(path.join(outputPath, 'styles.css'), path.resolve(process.cwd(), 'styles.css'));
  await writeFile(
    path.resolve(process.cwd(), 'index.html'),
    html.replaceAll('src="assets/', 'src="dist/assets/'),
    'utf8',
  );
  process.stdout.write(`이력서를 빌드했습니다: ${outputPath}\n`);
}

function isDirectExecution(): boolean {
  const entryPath = process.argv[1];
  if (entryPath === undefined) {
    return false;
  }
  return pathToFileURL(path.resolve(entryPath)).href === import.meta.url;
}

if (isDirectExecution()) {
  main().catch((error: unknown) => {
    process.stderr.write(`빌드 실패: ${errorMessage(error)}\n`);
    process.exitCode = 1;
  });
}
