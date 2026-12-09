# Verify a run

An agent's report is only a claim, and a record someone can edit later proves nothing.
One command recomputes the evidence trail on your own machine and tells you whether anybody changed it.
Run `daggry verify` after any run you want to rely on.

## Verify the trail

You do not have to trust the run. Check it.

1. Set `DAGGRY_URL` and `DAGGRY_TOKEN`. See [Run your first workflow](/guide/getting-started).

2. Run the command. It takes no argument.

   ```sh
   daggry verify
   ```

3. Read the result. On success, the command prints one line and exits with 0. The numbers are illustrative.

   ```text
   verified 12 entries, 2 blobs
   head 7d3b0c91a4e2f68b05c1d93e47a8b2f60c15d9e3a7b4f82c06d1e5a93b7c4f08
   ```

   An entry is one record in the trail. A blob is a stored file a record points at, such as the workflow file of a run. The first line means that all 12 records and both files matched. The second line is the head, the link of the newest entry.

4. Keep the head somewhere you trust, away from the cluster, such as a ticket or a signed note. Records that someone drops after the last head you kept are then detectable.

By default the command checks the whole trail of your tenant. To check one run, add `--run <run-id>`. A walk of one run cannot show that records of other runs were dropped. A full walk can, and `--head <digest>` with the head you kept shows that the newest records were cut off. You can run the command with the read token: it needs no right to write.

::: details Check the trail without the control plane
Export the trail, pin the public key once, on the day you install Daggry, and verify offline against the key you pinned.

```sh
daggry export <dir>
daggry verify --dir <dir> --key <file>
```

To hand one run to someone else, export that run only with `daggry export --run <run-id> <dir>`. The directory then holds the entries of the run and the stored files they point at, and the same `verify` command checks it. `<dir>` is an empty directory for the trail, the stored files and the public key. `<file>` is a copy of the public key file that your team saved when it first trusted the installation. After `daggry key rotate`, the old key signs the record that names the new key, so the key you pinned first still checks the whole trail, and an entry that the old key signs after a rotation fails. A key taken from the same control plane proves less, because whoever runs it can offer a key of their own. See [Who can forge what](/guide/concepts/trust#what-a-seal-does-not-prove).
:::

<VerifyFlow />

The command fetches the records, walks the chain and the lineage, hashes the stored files and checks who approved. For each step, see [How daggry verify walks the trail](/reference/evidence-trail#how-daggry-verify-walks-the-trail). For how sealing works, see [Why you can trust a run](/guide/concepts/trust).

## Read a failure

A failure tells you which record to stop trusting. On a mismatch, the command prints one line that starts with `daggry:` and exits with 1.

```text
daggry: entry 2: prev does not match the link of the entry before it
```

- **A mismatch** means a record was changed or damaged. Treat that record and every later one as untrusted.
- **A line with `refused:` or `transport failure:`** means the command could not finish, for example because the CLI could not reach Daggry. That is not a mismatch. Fix the connection and run the command again.

In a script, treat any exit code other than 0 as "not verified". For each message and code, see the [CLI reference](/reference/cli).

## Read who did what

A verified trail is worth reading, because it answers questions a report cannot. `daggry logs <run-id>` lists the records of one run in order, one line for each, with its kind, its ID and the start of its digest.

```text
daggry/work_item work-item control c94c24f1751a
daggry/run_lock run-lock control 7d3b0c91a4e2
daggry/spec spec-1 control 51aa0e3c9d17
daggry/input input-1 control 0c2f7be81a44
daggry/spec spec-2 control e77410b2c6f9
daggry/approval approval-1 control 9b03d5c4a1e2 spec-2
```

The values are illustrative. For what each kind of record holds, see [What is in the trail](/reference/evidence-trail#what-is-in-the-trail). Three walks answer the common questions.

1. **Why was this version written?** Each record names its parents: the records it builds on. `spec-2` names `spec-1` and `input-1`, so you can walk from the second draft back to the reply that caused it, and from there to the issue. A change names the change before it and the replies since. See [What points at what](/reference/evidence-trail#what-points-at-what).
2. **Who approved what?** An approval names one version, here `spec-2`, and stays bound to it. If a later version exists, the line ends with `superseded-by:` and its ID: the person approved the earlier version, and nobody has approved the new one yet. See [Superseded approvals](/reference/evidence-trail#superseded-approvals).
3. **Could they approve, and who did the work?** The run lock, sealed when the run's pod first starts, pins the groups and their members, and each specialist by the sha-256 digest of its folder (`sha256:<hex>`). `daggry verify` checks that the author of every approval is a member of the group the approval names. Every record an agent step sealed carries the specialist's reference, such as `project/developer`, and the same digest, so you can confirm which instructions the agent worked under. See [Stamped keys](/reference/envelope#stamped-keys).

The conversation is in the trail too. A comment someone later edits or deletes on GitHub changes nothing: the sealed input and approval records are what count. See [Comments and approvals](/reference/conversation).

## Answer an auditor

An auditor asks one thing: for this change, what happened, and who agreed to it? Answer from the trail, in four commands. The values are illustrative.

1. **Find the runs for the change.** Give the URL of the issue.

   ```sh
   daggry runs --item https://github.com/example/shop-web/issues/118
   ```

   ```text
   run-89abcdef01234567 example/shop-web factory_label succeeded - 340 https://github.com/example/shop-web/pull/42
   ```

   The columns are the run id, the workspace, the trigger, the state, the reason (a dash when there is none), the spend and the pull request. A change that was reworked in a second run, or reverted, shows more than one line. The `related` field of the work item of a later run names the run it follows, and `reverts` names the run it reverts.

2. **Read the records.** `daggry logs` lists what was sealed, with the time and, for a failure, the reason.

   ```sh
   daggry logs run-89abcdef01234567
   ```

3. **Read a yes in full.** `daggry show` prints one record: the login of the author, the route, the group, the digest, the times, the phrase that Daggry read as a yes, what Daggry understood, and the body.

   ```sh
   daggry show run-89abcdef01234567 approval-3
   ```

   The output names the author with their login at the time, the route (`review`, `reply` or `command`), the cited phrase and the digest the yes is bound to. A person who changed their login since is still the same `github:<id>`. The approval names a digest, D. To see what the person approved, find the record whose digest starts like D in the output of `daggry logs`, and run `daggry show` on its id, such as `plan-2`.

4. **Verify and hand over the run.** Export the run, and let the auditor verify it with the key that your team pinned.

   ```sh
   daggry export --run run-89abcdef01234567 <dir>
   daggry verify --dir <dir> --key <file>
   ```

What the auditor can conclude, and what they cannot, depends on what the check covers.

| The auditor can conclude | Because |
|---|---|
| The records are the ones Daggry sealed, in that order. | The chain, the digests and the signatures match. |
| Each yes came from a member of the group that was asked, when the run started. | The run lock pins the groups with their members, and `verify` checks each approval against it. |
| The yes is about the change that was merged. | The approval is bound to the digest of the change, and the merge names it in `approved_change`. |
| Which instructions the agents worked under, and which tenant view the run ran under. | The run lock holds the digest of each specialist's folder and `view_digest`. |
| The work was good. | Not proven. A result is only as good as the validator behind it, and a seal does not change that. |
| The start by write access was allowed. | Not proven offline: the control plane read it from GitHub and sealed it. |

For what a seal proves and what it does not, see [What a seal does not prove](/guide/concepts/trust#what-a-seal-does-not-prove).

Next, copy a complete file from [Workflow examples](/guide/how-to/workflow-patterns).
