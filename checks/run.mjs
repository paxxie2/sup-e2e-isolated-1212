import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { constants, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const suite = process.argv[2];
if (!['basic', 'capacity'].includes(suite)) throw new Error('Expected basic or capacity');
const basic = suite === 'basic';
const args = ['--test', '--test-reporter=tap'];
if (!basic) args.push('checks/capacity.mjs');
const result = spawnSync(process.execPath, args, { encoding: 'utf8' });
if (result.error) throw result.error;
process.stdout.write(result.stdout);
process.stderr.write(result.stderr);
process.exitCode = result.status ?? 1;

const dir = process.env.VERIFIER_BUILD_DIR;
if (dir) {
  const { unitsPerPack } = JSON.parse(readFileSync(new URL('../data/pack.json', import.meta.url)));
  const { packsPerOrder } = JSON.parse(readFileSync(new URL('../data/order.json', import.meta.url)));
  const totals = Object.fromEntries(Array.from(result.stdout.matchAll(/^# (tests|pass|fail) (\d+)$/gm),
    ([_, key, count]) => [key, Number(count)]));
  const report = {
    unitsPerPack, packsPerOrder, max: 100, actual: unitsPerPack * packsPerOrder,
    exitCode: process.exitCode, ok: result.status === 0, ...totals,
    runSha256: createHash('sha256').update(result.stdout).update(result.stderr).digest('hex')
  };
  writeFileSync(join(dir, `h-check-${basic ? 1 : 2}.json`), JSON.stringify(report) + '\n', {
    flag: constants.O_WRONLY | constants.O_CREAT | constants.O_TRUNC | constants.O_NOFOLLOW, mode: 0o600
  });
}
