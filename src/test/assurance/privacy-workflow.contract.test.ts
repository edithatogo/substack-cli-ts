import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "js-yaml";
import { describe, it } from "vitest";

describe("GOV-REPOSITORY-STANDARDS-007 privacy workflow", () => {
  it("preserves scheduled history checks and the read-only repository profile", () => {
    const path = resolve(import.meta.dirname, "../../../.github/workflows/privacy-secrets.yml");
    const workflow = load(readFileSync(path, "utf8")) as {
      on: { schedule: { cron: string }[]; push: { branches: string[] } };
      permissions: Record<string, string>;
      jobs: Record<string, { steps: { uses: string; with: Record<string, unknown> }[] }>;
    };
    assert.deepEqual(workflow.permissions, { contents: "read" });
    assert.deepEqual(workflow.on.push.branches, ["master"]);
    assert.ok(workflow.on.schedule.some((event) => event.cron.trim()));
    for (const trigger of ["pull_request", "merge_group", "workflow_dispatch"]) {
      assert.ok(Object.hasOwn(workflow.on, trigger));
    }
    const [checkout, scan] = workflow.jobs["privacy-and-secrets"]?.steps ?? [];
    assert.ok(checkout && scan);
    assert.match(checkout.uses, /^actions\/checkout@[a-f0-9]{40}$/);
    assert.equal(checkout.with["fetch-depth"], 0);
    assert.equal(checkout.with["persist-credentials"], false);
    assert.match(
      scan.uses,
      /^edithatogo\/repository-standards\/\.github\/actions\/privacy-secrets@[a-f0-9]{40}$/,
    );
    // The earlier scanner did not recognize the reviewed repository fixtures.
    assert.notEqual(scan.uses.split("@")[1], "985503bc8eae58e7d6ef36a6e5427d0077e0193c");
    assert.equal(scan.with.profile, `\${{ inputs.profile || 'repository' }}`);
  });
});
