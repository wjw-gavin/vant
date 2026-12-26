import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

// `npx @vant/icons`, the migration helper
const scan = (cwd: string, ...args: string[]) =>
  spawnSync(
    process.execPath,
    [resolve('node_modules/@vant/icons/bin/scan.mjs'), ...args],
    { cwd, encoding: 'utf8' },
  );

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'vant-scan-'));
});

afterEach(() => {
  rmSync(dir, { recursive: true });
});

test('should print the code to register the icons of a project', () => {
  mkdirSync(join(dir, 'src'));
  writeFileSync(
    join(dir, 'src/a.vue'),
    '<van-icon name="cart-o" />\n<van-icon name="unknown" />',
  );
  symlinkSync(join(dir, 'missing'), join(dir, 'src/broken'), 'junction');

  const { status, stdout, stderr } = scan(dir);
  expect(stderr).toContain('1 icons found');
  expect(stdout).toContain(`  IconCartO, // ${join('src', 'a.vue')}:1`);
  expect(stdout).toContain('registerIcons({\n  IconCartO,\n});');
  expect(status).toBe(0);
});

test('should print the usage when a folder does not exist', () => {
  const { status, stdout, stderr } = scan(dir);
  expect(stderr.trim()).toBe(
    'src not found. Usage: npx @vant/icons [files or folders]',
  );
  expect(stdout).toBe('');
  expect(status).toBe(1);
});
