import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

/**
 * Static structural & invariant test suite for firestore.rules.
 * Verifies every security invariant defined in security_spec.md is present
 * and no unsafe patterns exist before deployment.
 */
describe('Firestore Security Rules Specification Audit', () => {
  const rules = fs.readFileSync('firestore.rules', 'utf8');

  it('enforces rules_version 2 and global default-deny catch-all', () => {
    assert.match(rules, /rules_version\s*=\s*'2';/);
    assert.match(rules, /match\s+\/\{document=\*\*\}\s*\{\s*allow\s+read,\s*write:\s*if\s+false;\s*\}/);
  });

  it('requires verified email on authentication helper', () => {
    assert.match(rules, /request\.auth\s*!=\s*null/);
    assert.match(rules, /request\.auth\.token\.email_verified\s*==\s*true/);
  });

  it('prohibits user enumeration on /users/{userId}', () => {
    assert.match(rules, /match\s+\/users\/\{userId\}[\s\S]*?allow\s+list:\s*if\s+false;/);
  });

  it('enforces strict schema whitelisting (hasOnly) and bounded queries', () => {
    assert.match(rules, /hasOnly\(/);
    assert.match(rules, /request\.query\.limit\s*!=\s*null\s*&&\s*request\.query\.limit\s*<=\s*100/);
  });

  it('enforces immutable ownerId and createdAt on updates', () => {
    assert.match(rules, /request\.resource\.data\.ownerId\s*==\s*resource\.data\.ownerId/);
    assert.match(rules, /request\.resource\.data\.createdAt\s*==\s*resource\.data\.createdAt/);
  });

  it('locks report and suggestion initial status to Pending Review / Submitted', () => {
    assert.match(rules, /data\.status\s*==\s*'Pending Review'/);
    assert.match(rules, /data\.status\s*==\s*'Submitted'/);
  });
});
