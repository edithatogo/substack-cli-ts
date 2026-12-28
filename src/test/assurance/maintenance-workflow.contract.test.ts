import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "js-yaml";
import { it } from "vitest";

it("GOV-REPOSITORY-STANDARDS-007 keeps candidate writes manual and owner-only", () => {
  const path = new URL("../../../.github/workflows/local-agent-maintenance.yml", import.meta.url);
  const workflow = load(readFileSync(path, "utf8")) as {
    on: { workflow_dispatch: { inputs: Record<string, { default: unknown }> } };
    permissions: Record<string, string>;
    jobs: { maintain: { if: string; uses: string; with: Record<string, string> } };
  };
  assert.deepEqual(Object.keys(workflow.on), ["workflow_dispatch"]);
  assert.deepEqual(workflow.permissions, {});
  assert.deepEqual(Object.keys(workflow.jobs), ["maintain"]);
  const inputs = workflow.on.workflow_dispatch.inputs;
  assert.equal(inputs.dry_run?.default, true);
  assert.equal(inputs.allow_write_branch?.default, false);

  const job = workflow.jobs.maintain;
  assert.deepEqual(job.if.trim().split(/\s+&&\s+/), [
    "github.event.repository.private == false",
    "github.repository_owner_id == '15080672'",
    "github.actor_id == github.repository_owner_id",
    "github.triggering_actor == github.repository_owner",
    "github.ref == format('refs/heads/{0}', github.event.repository.default_branch)",
  ]);
  assert.match(job.with.standards_ref ?? "", /^[a-f0-9]{40}$/);
  assert.equal(
    job.uses,
    `edithatogo/repository-standards/.github/workflows/local-agent-maintenance.yml@${job.with.standards_ref}`,
  );
  assert.equal(job.with.dry_run, `\${{ inputs.dry_run != false }}`);
  assert.equal(job.with.allow_write_branch, `\${{ inputs.allow_write_branch == true }}`);
});
