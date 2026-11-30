import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

test('compiled Vercel entry starts in plain Node without TypeScript source files', () => {
  const tempRoot = resolve('tmp');
  mkdirSync(tempRoot, { recursive: true });
  const output = mkdtempSync(join(tempRoot, 'deployment-smoke-'));
  try {
    const compilation = spawnSync(
      process.execPath,
      ['node_modules/typescript/bin/tsc', '--project', 'tsconfig.server.json', '--outDir', output],
      { encoding: 'utf8', timeout: 60000 },
    );
    assert.equal(compilation.status, 0, compilation.stdout + compilation.stderr);
    const entryPath = join(output, 'api/index.js');
    assert.match(readFileSync(entryPath, 'utf8'), /server\/app\.js/);
    assert.match(readFileSync(join(output, 'server/app.js'), 'utf8'), /shared\/letter\.js/);
    const env = { ...process.env };
    delete env.ELEVENLABS_API_KEY;
    delete env.GEMINI_API_KEY;
    delete env.NODE_OPTIONS;
    const script = `
      const { default: app } = await import(process.argv[1]);
      const server = app.listen(0, '127.0.0.1');
      await new Promise(resolve => server.once('listening', resolve));
      try {
        const response = await fetch('http://127.0.0.1:' + server.address().port + '/api/config');
        console.log(JSON.stringify({status: response.status, data: await response.json()}));
      } finally { server.close(); }
    `;
    const runtime = spawnSync(
      process.execPath,
      ['--input-type=module', '-e', script, pathToFileURL(entryPath).href],
      {
        encoding: 'utf8',
        env,
        timeout: 20000,
      },
    );
    assert.equal(runtime.status, 0, runtime.stderr);
    assert.deepEqual(JSON.parse(runtime.stdout), {
      status: 200,
      data: { transcription: false, generation: false },
    });
  } finally {
    assert.ok(output.startsWith(tempRoot + sep));
    rmSync(output, { recursive: true, force: true });
  }
});
