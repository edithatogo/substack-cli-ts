# Public privacy maintenance, 26 December 2026

This follow-up to [T00-01](../../archive/T00-01/plan.md) covers
`GOV-REPOSITORY-STANDARDS-007` and leaves the archived tasks unchanged.

- [x] Refresh the immutable privacy action and verify its workflow contract
  and the local agent gate. The contract rejected the old pin and passed
  after the update. `npm run verify:agent` passed all 1,017 tests, the
  type check and the example inspection on Node 26.15.0. `npm run ci`
  and actionlint passed.
- [ ] Confirm the received `master` revision and the separate full-history
  privacy run. Retain the repository profile and report any exclusions.

Revert this change to restore the previous caller. No publication,
credentials, live Substack session or project automation is required.
