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
   ```

   An entry is one record in the trail. A blob is a stored file a record points at, such as the workflow file of a run. The line means that all 12 records and both files matched.

The command checks the whole trail of your tenant, not one run. A run is checked as part of it.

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
daggry/run_lock run-lock control 7d3b0c91a4e2
daggry/work_item work-item control c94c24f1751a
daggry/spec spec-1 control 51aa0e3c9d17
daggry/input input-1 control 0c2f7be81a44
daggry/spec spec-2 control e77410b2c6f9
daggry/approval approval-1 control 9b03d5c4a1e2 spec-2
```

The values are illustrative. For what each kind of record holds, see [What is in the trail](/reference/evidence-trail#what-is-in-the-trail). Three walks answer the common questions.

1. **Why was this version written?** Each record names its parents: the records it builds on. `spec-2` names `spec-1` and `input-1`, so you can walk from the second draft back to the reply that caused it, and from there to the issue. A change names the change before it and the replies since. See [What points at what](/reference/evidence-trail#what-points-at-what).
2. **Who approved what?** An approval names one version, here `spec-2`, and stays bound to it. If a later version exists, the line ends with `superseded-by:` and its ID: the person approved the earlier version, and nobody has approved the new one yet. See [Superseded approvals](/reference/evidence-trail#superseded-approvals).
3. **Could they approve, and who did the work?** The run lock, the first record, pins the groups and their members, and each specialist by the digest of its folder. `daggry verify` checks that the author of every approval is a member of the group the approval names. Every record an agent step sealed carries the specialist's reference, such as `project/developer`, and the same digest, so you can confirm which instructions the agent worked under. See [Stamped keys](/reference/envelope#stamped-keys).

The conversation is in the trail too. A comment someone later edits or deletes on GitHub changes nothing: the sealed input and approval records are what count. See [Comments and approvals](/reference/conversation).

## What this does not prove

A verified trail does not say the work was good. A result is only as good as the validator that produced it. For what a verified trail proves and what it does not, see [What a seal does not prove](/guide/concepts/trust#what-a-seal-does-not-prove).

::: details Can I check one record without Daggry?
Yes. Every record format has a published JSON Schema, and any tool that supports draft 2020-12 can check a record's shape. These commands use `check-jsonschema`.

1. Install the checker.

   ```sh
   pip install check-jsonschema
   ```

2. Download the schema for the kind of record, here a plan.

   ```sh
   curl -sO https://daggry.dev/schemas/evidence-plan-v1.json
   ```

3. Save a plan to check as `plan.json`. This one is illustrative.

   ```json
   {
     "criteria": [
       { "id": "AC-1", "text": "Every section cites a source." },
       { "id": "AC-2", "text": "Every link resolves." }
     ]
   }
   ```

4. Check the plan against the schema.

   ```sh
   check-jsonschema --schemafile evidence-plan-v1.json plan.json
   ```

   ```text
   ok -- validation done
   ```

A schema checks shape only, not the digest or the signature, so finish with `daggry verify`. For the formats, see [Artifact kinds](/reference/kinds).
:::

Next, copy a complete file from [Workflow examples](/guide/how-to/workflow-patterns).
