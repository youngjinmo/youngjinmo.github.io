import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

const cliPath = fileURLToPath(new URL('../.build/src/cli.js', import.meta.url));

async function withTempDirectory(run) {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'resume-cli-'));
  try {
    await run(directory);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

function assertFailureAtConfigLine(result, line) {
  assert.notEqual(result.status, 0);
  const output = `${result.stderr}\n${result.stdout}`;
  assert.match(output, /빌드 실패/);
  assert.match(output, /resume\.json/);
  const lineIndicators = [
    new RegExp(`\\bline\\s+${line}\\b`, 'i'),
    new RegExp(`\\b${line}\\s*(?:번째)?\\s*(?:줄|행)`),
    new RegExp(`resume\\.json:${line}(?::|\\b)`),
  ];
  assert.ok(
    lineIndicators.some((pattern) => pattern.test(output)),
    `오류에 resume.json ${line}행 위치가 표시되어야 함: ${output}`,
  );
}

describe('cli', () => {
  it('주어진 현재 폴더의 사용자 설정 경로로 실행하면 정적 페이지를 빌드한다', async () => {
    await withTempDirectory(async (directory) => {
      await writeFile(
        path.join(directory, 'custom.json'),
        JSON.stringify({
          theme: 'minimal',
          profile: { name: 'CLI 사용자', headline: 'Backend Developer' },
        }),
      );

      const result = spawnSync(process.execPath, [cliPath, '--config', 'custom.json'], {
        cwd: directory,
        encoding: 'utf8',
      });

      assert.equal(result.status, 0, result.stderr || result.stdout);
      const html = await readFile(path.join(directory, 'dist', 'index.html'), 'utf8');
      assert.match(html, /CLI 사용자/);
    });
  });

  it('주어진 기본 설정으로 실행하면 현재 폴더에 페이지와 스타일을 만들고 기존 파일을 보존한다', async () => {
    await withTempDirectory(async (directory) => {
      await writeFile(
        path.join(directory, 'resume.json'),
        JSON.stringify({
          theme: 'minimal',
          profile: { name: '루트 출력 사용자', headline: 'Backend Developer' },
        }),
      );
      await writeFile(path.join(directory, 'keep.txt'), '기존 파일');

      const result = spawnSync(process.execPath, [cliPath], {
        cwd: directory,
        encoding: 'utf8',
      });

      assert.equal(result.status, 0, result.stderr || result.stdout);
      const html = await readFile(path.join(directory, 'index.html'), 'utf8');
      const css = await readFile(path.join(directory, 'styles.css'), 'utf8');
      assert.match(html, /루트 출력 사용자/);
      assert.ok(css.length > 0);
      assert.equal(await readFile(path.join(directory, 'keep.txt'), 'utf8'), '기존 파일');
    });
  });

  it('주어진 잘못된 기본 설정으로 실행하면 기존 루트 출력 파일을 보존한다', async () => {
    await withTempDirectory(async (directory) => {
      await writeFile(path.join(directory, 'resume.json'), '{ invalid json');
      await writeFile(path.join(directory, 'index.html'), '기존 페이지');
      await writeFile(path.join(directory, 'styles.css'), '기존 스타일');

      const result = spawnSync(process.execPath, [cliPath], {
        cwd: directory,
        encoding: 'utf8',
      });

      assert.notEqual(result.status, 0);
      assert.equal(await readFile(path.join(directory, 'index.html'), 'utf8'), '기존 페이지');
      assert.equal(await readFile(path.join(directory, 'styles.css'), 'utf8'), '기존 스타일');
    });
  });

  it('주어진 루트 출력 파일 또는 심볼릭 링크를 설정 파일로 지정하면 원본을 덮어쓰지 않는다', async () => {
    for (const configName of ['index.html', 'styles.css', 'config-alias.json']) {
      await withTempDirectory(async (directory) => {
        const configPath = path.join(directory, configName);
        const targetName = configName === 'styles.css' ? 'styles.css' : 'index.html';
        const targetPath = path.join(directory, targetName);
        const config = JSON.stringify({
          theme: 'minimal',
          profile: { name: '설정 파일 보호', headline: 'Backend Developer' },
        });

        await writeFile(targetPath, config);
        if (configName === 'config-alias.json') {
          await symlink(targetName, configPath);
        }

        const result = spawnSync(process.execPath, [cliPath, '--config', configName], {
          cwd: directory,
          encoding: 'utf8',
        });

        assert.notEqual(result.status, 0, `${configName} 설정은 출력 파일과 겹치므로 실패해야 함`);
        assert.equal(await readFile(targetPath, 'utf8'), config);
      });
    }
  });

  it('주어진 지원하지 않는 옵션으로 실행하면 실패 코드로 종료한다', async () => {
    await withTempDirectory(async (directory) => {
      const result = spawnSync(process.execPath, [cliPath, '--not-a-real-option'], {
        cwd: directory,
        encoding: 'utf8',
      });

      assert.notEqual(result.status, 0);
    });
  });

  it('주어진 중첩 배열 항목이 잘못되면 해당 JSON 줄을 표시한다', async () => {
    await withTempDirectory(async (directory) => {
      await writeFile(path.join(directory, 'resume.json'), [
        '{',
        '  "theme": "minimal",',
        '  "profile": { "name": "CLI 사용자", "headline": "Backend Developer" },',
        '  "experience": [',
        '    { "company": "첫 회사", "role": "Developer", "startDate": "2023-01" },',
        '    { "company": "둘째 회사", "startDate": "2024-01" }',
        '  ]',
        '}',
      ].join('\n'));

      const result = spawnSync(process.execPath, [cliPath], {
        cwd: directory,
        encoding: 'utf8',
      });

      assertFailureAtConfigLine(result, 6);
      assert.match(result.stderr, /experience\[1\]\.role/);
    });
  });

  it('주어진 필수 필드가 빠진 프로필을 설정하면 프로필 객체 줄을 표시한다', async () => {
    await withTempDirectory(async (directory) => {
      await writeFile(path.join(directory, 'resume.json'), [
        '{',
        '  "theme": "minimal",',
        '  "profile": {',
        '    "name": "CLI 사용자"',
        '  }',
        '}',
      ].join('\n'));

      const result = spawnSync(process.execPath, [cliPath], {
        cwd: directory,
        encoding: 'utf8',
      });

      assertFailureAtConfigLine(result, 3);
      assert.match(result.stderr, /profile\.headline/);
    });
  });

  it('주어진 JSON 오류 토큰이 앞선 문자열에 있어도 실제 오류 줄을 표시한다', async () => {
    await withTempDirectory(async (directory) => {
      await writeFile(path.join(directory, 'resume.json'), [
        '{',
        '  "theme": "minimal",',
        '  "profile": {',
        '    "headline": "문의: mail @example.com",',
        '    "name": @',
        '  }',
        '}',
      ].join('\n'));

      const result = spawnSync(process.execPath, [cliPath], {
        cwd: directory,
        encoding: 'utf8',
      });

      assertFailureAtConfigLine(result, 5);
      assert.match(result.stderr, /Unexpected token '@'/);
    });
  });

  it('주어진 중복 프로필 키의 이전 값에만 필수 필드가 있으면 마지막 객체 줄을 표시한다', async () => {
    await withTempDirectory(async (directory) => {
      await writeFile(path.join(directory, 'resume.json'), [
        '{',
        '  "theme": "minimal",',
        '  "profile": {',
        '    "name": "이전 프로필",',
        '    "headline": "이전 값에만 있는 필드"',
        '  },',
        '  "profile": {',
        '    "name": "마지막 프로필"',
        '  }',
        '}',
      ].join('\n'));

      const result = spawnSync(process.execPath, [cliPath], {
        cwd: directory,
        encoding: 'utf8',
      });

      assertFailureAtConfigLine(result, 7);
      assert.match(result.stderr, /profile\.headline/);
    });
  });
});
