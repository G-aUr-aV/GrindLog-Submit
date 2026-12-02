const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const { runInNewContext } = require('node:vm');

const root = join(__dirname, '..');
const source = readFileSync(join(root, 'background.js'), 'utf8');
const problem = { url: 'https://leetcode.com/problems/two-sum/', id: 23 };

function browser({ title = 'Two Sum', accepts = true } = {}) {
  const requests = [];
  const messages = [];
  let click;

  runInNewContext(source, {
    chrome: {
      action: { onClicked: { addListener(callback) { click = callback; } } },
      scripting: {
        async executeScript({ target, func }) {
          assert.equal(target.tabId, problem.id);
          assert.equal(typeof func, 'function');
          const document = {
            querySelector: () => title ? { innerText: title, href: problem.url } : null,
          };
          return [{ result: runInNewContext('(' + func + ')()', { document }) }];
        },
      },
      notifications: { create({ message }) { messages.push(message); } },
    },
    async fetch(url, options) {
      requests.push({ url, options });
      return { ok: accepts };
    },
  });

  return { click, requests, messages };
}

test('submits the problem read from the clicked tab to the local GrindLog API', async () => {
  const fixture = browser();
  await fixture.click(problem);
  assert.equal(fixture.requests.length, 1);
  const [{ url, options }] = fixture.requests;
  assert.equal(url, 'http://localhost:5000/api/problems');
  assert.equal(options.method, 'POST');
  const { platform, title, url: problemUrl, timestamp } = JSON.parse(options.body);
  assert.deepEqual({ platform, title, problemUrl }, {
    platform: 'LeetCode', title: 'Two Sum', problemUrl: problem.url,
  });
  assert.ok(Number.isFinite(Date.parse(timestamp)));
  assert.deepEqual(fixture.messages, ['Problem added successfully.']);
});

test('unsupported tabs and missing tab metadata trigger no requests', async () => {
  const fixture = browser();
  await fixture.click({ id: problem.id, url: 'https://codeforces.com/' });
  await fixture.click({ id: problem.id });
  await fixture.click({ url: problem.url });
  assert.deepEqual(fixture.requests, []);
  assert.deepEqual(fixture.messages, []);
});

test('reports unreadable pages and rejected submissions', async () => {
  const missing = browser({ title: '' });
  await missing.click(problem);
  assert.deepEqual(missing.requests, []);
  assert.match(missing.messages[0], /Could not read/);

  const rejected = browser({ accepts: false });
  await rejected.click(problem);
  assert.match(rejected.messages[0], /Could not submit/);
});

test('the Manifest V3 worker and icons are present and host access stays local', () => {
  const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));
  assert.equal(manifest.manifest_version, 3);
  for (const path of [manifest.background.service_worker, ...Object.values(manifest.icons)]) {
    assert.ok(readFileSync(join(root, path)).length);
  }
  assert.deepEqual(manifest.host_permissions, ['http://localhost:5000/*']);
});
