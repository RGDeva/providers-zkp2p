const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const repository = path.resolve(__dirname, '..');
const manifest = require('../providers.json');
const requiredPackageFiles = ['LICENSE', 'README.md', 'package.json', 'providers.json'];
// These paths differ between the checked-in manifest and the published layout
// inherited by this fork. Allow the existing differences or their removal.
const missingFromPackage = new Set(['mercury/mercury-wires.json']);
const absentFromManifest = new Set(['wellsfargo/transfer_zelle.json']);

test('the manifest lists unique providers and parseable provider templates', () => {
  assert.ok(Array.isArray(manifest.providers) && manifest.providers.length > 0);
  const providerIds = new Set();

  for (const { id, files } of manifest.providers) {
    assert.match(id, /^[a-z][a-z0-9_]*$/);
    assert.ok(!providerIds.has(id), `Duplicate provider: ${id}`);
    providerIds.add(id);
    assert.ok(Array.isArray(files) && files.length > 0, `Missing templates for ${id}`);
    assert.equal(new Set(files).size, files.length, `Duplicate template path for ${id}`);

    for (const templatePath of files) {
      const [directory, filename, ...extra] = templatePath.split('/');
      assert.equal(directory, id, `Template belongs in ${id}: ${templatePath}`);
      assert.equal(extra.length, 0, `Unexpected nested template: ${templatePath}`);
      assert.match(filename ?? '', /^[a-z][a-z0-9_-]*\.json$/);
      if (!fs.existsSync(path.join(repository, templatePath)) && missingFromPackage.has(templatePath)) {
        continue;
      }
      const template = JSON.parse(fs.readFileSync(path.join(repository, templatePath), 'utf8'));
      assert.match(template.actionType, /^[a-z][a-z0-9_]*$/, templatePath);
    }
  }
});

test('the npm package has no unexpected manifest differences', () => {
  const [preview] = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--ignore-scripts', '--json'], {
    cwd: repository,
    encoding: 'utf8',
  }));
  const expected = [...requiredPackageFiles, ...manifest.providers.flatMap(({ files }) => files)];
  const actual = new Set(preview.files.map(({ path }) => path));
  const expectedPaths = new Set(expected);
  const missing = expected.filter((file) => !actual.has(file) && !missingFromPackage.has(file));
  const unexpected = [...actual].filter((file) => !expectedPaths.has(file) && !absentFromManifest.has(file));
  assert.deepEqual(missing, [], 'Expected package files are missing');
  assert.deepEqual(unexpected, [], 'Unexpected files would ship in the package');
});
