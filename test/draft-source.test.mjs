import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const SHA_PATTERN = /^[0-9a-f]{40}$/;
const MANIFEST_URL = new URL('../draft-source.json', import.meta.url);

function isGitHubPullRequest(env = process.env) {
  return env?.GITHUB_EVENT_NAME === 'pull_request';
}

function isGitHubEnvironment(env = process.env) {
  return env?.GITHUB_ACTIONS === 'true' || Boolean(env?.GITHUB_EVENT_NAME);
}

function validateDraftSource(data, env = process.env) {
  assert.ok(
    data !== null &&
      typeof data === 'object' &&
      !Array.isArray(data) &&
      (Object.getPrototypeOf(data) === Object.prototype || Object.getPrototypeOf(data) === null),
    'draft-source.json must contain a plain JSON object'
  );

  assert.deepEqual(
    Object.keys(data),
    ['sourceSha'],
    'draft-source.json must contain only the sourceSha field'
  );

  const { sourceSha } = data;
  if (sourceSha === null) {
    if (isGitHubPullRequest(env)) {
      assert.fail(
        'draft-source.json sourceSha cannot be null in GitHub pull_request environment; set sourceSha to the full 40-character lowercase hex SHA of the first published commit'
      );
    }
    if (isGitHubEnvironment(env)) {
      assert.fail(
        'draft-source.json sourceSha cannot be null in GitHub Actions (only local authoring may temporarily use null); set sourceSha to the full 40-character lowercase hex SHA of the first published commit'
      );
    }
    return;
  }

  assert.equal(
    typeof sourceSha,
    'string',
    'draft-source.json sourceSha must be null or a 40-character lowercase hex string'
  );
  assert.match(
    sourceSha,
    SHA_PATTERN,
    'draft-source.json sourceSha must be a 40-character lowercase hexadecimal commit SHA'
  );
}

test('draft-source.json matches schema and environment rules', () => {
  const raw = readFileSync(MANIFEST_URL, 'utf8');
  const manifest = JSON.parse(raw);
  validateDraftSource(manifest, process.env);
});

test('validateDraftSource allows null only for local authoring and rejects GitHub environments', () => {
  assert.doesNotThrow(() => validateDraftSource({ sourceSha: null }, {}));
  assert.throws(
    () =>
      validateDraftSource(
        { sourceSha: null },
        { GITHUB_ACTIONS: 'true', GITHUB_EVENT_NAME: 'pull_request' }
      ),
    /full 40-character lowercase hex SHA of the first published commit/
  );
  assert.throws(
    () =>
      validateDraftSource(
        { sourceSha: null },
        { GITHUB_ACTIONS: 'true', GITHUB_EVENT_NAME: 'push' }
      ),
    /full 40-character lowercase hex SHA of the first published commit/
  );
  assert.throws(
    () => validateDraftSource({ sourceSha: null }, { GITHUB_ACTIONS: 'true' }),
    /full 40-character lowercase hex SHA of the first published commit/
  );
});

test('validateDraftSource accepts valid 40-char lowercase hex SHA in all environments', () => {
  const validSha = '0123456789abcdef0123456789abcdef01234567';
  assert.doesNotThrow(() => validateDraftSource({ sourceSha: validSha }, {}));
  assert.doesNotThrow(() =>
    validateDraftSource(
      { sourceSha: validSha },
      { GITHUB_ACTIONS: 'true', GITHUB_EVENT_NAME: 'pull_request' }
    )
  );
  assert.doesNotThrow(() =>
    validateDraftSource(
      { sourceSha: validSha },
      { GITHUB_ACTIONS: 'true', GITHUB_EVENT_NAME: 'push' }
    )
  );
});

test('validateDraftSource rejects invalid object shapes, keys, and SHA formats', () => {
  const invalidPayloads = [
    null,
    [],
    '0123456789abcdef0123456789abcdef01234567',
    {},
    { sourceSha: null, extra: true },
    { sha: '0123456789abcdef0123456789abcdef01234567' },
    { sourceSha: undefined },
    { sourceSha: '' },
    { sourceSha: 12345 },
    { sourceSha: '0123456789abcdef' },
    { sourceSha: '0123456789abcdef0123456789abcdef012345678' },
    { sourceSha: '0123456789ABCDEF0123456789abcdef01234567' },
    { sourceSha: 'g123456789abcdef0123456789abcdef01234567' },
    { sourceSha: ' 0123456789abcdef0123456789abcdef01234567' }
  ];

  for (const payload of invalidPayloads) {
    assert.throws(() => validateDraftSource(payload, {}));
  }
});
