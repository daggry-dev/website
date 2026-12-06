# Run your first workflow

Reading about a signed trail is not the same as checking one yourself.
Run a small workflow, approve its result and verify its evidence trail. It takes about 10 minutes once Daggry is installed and your tenant config is in place. If Daggry is not running yet, start with [Install Daggry](/guide/how-to/deploy).

The workflow has one command step and no agent step, so you need no model credential and no specialist. You write two files and follow nine steps. After each command, check the records Daggry sealed.

The example is software: the workspace is a git repository and the work item is an issue. The files, commands and outputs on this page are illustrative. Placeholders in angle brackets, such as `<owner>`, stand for values you choose.

## Before you start

You need three things. Each missing one stops the run.

- **The `daggry` CLI** and two environment variables that point it at your Daggry. [Install Daggry](/guide/how-to/deploy) sets both. To approve from the command line you also set `DAGGRY_USER` to your GitHub login: see [CLI](/reference/cli#environment-variables).
- **A scratch repository on GitHub** with one open issue, with the Daggry GitHub App installed on it. A run pushes a branch named `daggry/<run-id>` to it, so do not use a repository you care about.
- **A tenant config that knows you and the repository.** A tenant is one team's part of a Daggry installation, and its tenant config names who can approve and what each repository can use. The tenant admin writes it. See [Set up a tenant](/guide/how-to/set-up-a-tenant).

Check that your tenant config says three things.

```yaml
# the tenant config (excerpt)
groups:
  maintainers: [github:<login>]
default_group: maintainers
defaults:
  workflows: [project/first]
```

`<login>` is your GitHub login.

- **You can start a run.** You can write to the repository, and the tenant config has no `start` list that leaves you out.
- **You can approve.** You are a member of `default_group`. The workflow on this page asks that group for a yes.
- **The workflow is allowed.** `first` is in `defaults.workflows`, so a person can start it with `daggry run`.

Check that the CLI is ready.

```sh
daggry --help
```

## Write the files and start a run

A workflow holds no command line, only names. So you write two files in the scratch repository: the project config, which defines a command, and the workflow, which names it.

1. Create `.daggry/project.yaml`. This is the project config.

   ```yaml
   format: daggry/project@1
   areas:
     notes:
       paths: ["notes/**"]
   commands:
     say_hello:
       run: [sh, -c, "mkdir -p notes && echo hello > notes/hello.txt"]
       writes: [project/notes]
   ```

   `areas` gives a set of paths a name: `notes`. `commands` defines the command `say_hello`. `run` is a program and its arguments, as a list. `writes` says where the command can write: the area `notes` and nowhere else.

2. Create `.daggry/workflows/first.yaml`. This is the workflow. Its file name, `first`, gives its reference: `project/first`.

   ```yaml
   format: daggry/workflow@1
   workflow:
     name: "first run"
     purpose: "Write one file and ask a person to approve it."
     inputs:  [daggry/work_item]
     outputs: [daggry/change]
     steps:
       hello:
         uses: daggry/command
         runs: project/say_hello
         produces: [daggry/change]
         approvals: [daggry/human]
   ```

   The workflow has one step, `hello`. Check each line against this table.

   | Line | Meaning |
   |---|---|
   | `uses: daggry/command` | A command does this step. |
   | `runs: project/say_hello` | The command, by its name in the project config. |
   | `produces: [daggry/change]` | The step makes a change: a new version of the workspace. |
   | `approvals: [daggry/human]` | What must pass on that change: here, a person's yes. |

   `daggry/human` is the person validator that ships with Daggry. It asks your tenant's default group. For how a step's `approvals` run, see [Approvals](/reference/approvals).

   **The origin says where a name is defined.** `daggry/command` ships with Daggry, `project/say_hello` is defined in your project, and `org/devgate` comes from a catalog that is pinned for your project.

3. Inspect the workflow.

   ```sh
   daggry inspect .daggry/workflows/first.yaml
   ```

   The command prints what Daggry made of the file: the order of the steps and every reference it uses, with what fixes each one: the release of Daggry, or a catalog at its digest. A file that is not valid is refused with the reason.

   ```text
   order
     1  hello   creates daggry/change
   ```

4. Commit both files and push them to the default branch. A run reads them from the head of the default branch when its first job starts.

A run needs three things: a workflow, a workspace and an objective, which says what the run is asked to do. Here the objective is an issue.

5. Start the run. Name the workflow by its reference, the repository as `<owner>/<name>` and the issue by its URL.

   ```sh
   daggry run --workflow project/first --workspace <owner>/<name> --item https://github.com/<owner>/<name>/issues/<n>
   ```

   The command prints the run ID.

   ```text
   run-0123456789abcdef
   ```

   Daggry has already sealed the work item, the first record of the run. It holds the objective: the title and the body of your issue. Daggry seals the run lock when the first job starts. It pins what the run started under: the workflow, every reference it uses and the members of each group.

6. Read the state of the run.

   ```sh
   daggry status run-0123456789abcdef --json
   ```

   ```json
   {"state":"waiting","attempts":[{"job":"main","n":1,"state":"waiting"}],"waiting_for":"approval","asking":{"id":"change-1","digest":"2019b48c668e7a31d54f0b8c92e6a7d1f3c5b09e48a2d6f7013b5c8e9a4d7f60"},"spend":0}
   ```

   The command ran, and the run waits for a person. `asking` names the version it asks about, and its digest.

If `daggry run` fails with `refused: ...`, the text after the colon names the cause. See the [CLI reference](/reference/cli).

## Approve the change

The run waits because the step `hello` lists `daggry/human`. A step passes only when everything in its `approvals` has passed.

7. List what Daggry sealed so far.

   ```sh
   daggry logs run-0123456789abcdef
   ```

   ```text
   daggry/work_item work-item control c94c24f1751a
   daggry/run_lock run-lock control 7d3b0c91a4e2
   daggry/change change-1 control 2019b48c668e
   ```

   Each line is one record, and the last column starts its digest. The work item and the run lock open every run. When the command ended, Daggry sealed `change-1`: the commit the step made and the paths it changed.

8. Approve the change.

   ```sh
   daggry approve run-0123456789abcdef --digest <digest>
   ```

   `<digest>` is the digest from `asking` in the step before. The command prints nothing and exits with 0. Daggry seals your approval, bound to that digest, the one of `change-1`. It holds for that version only. The step `hello` has passed, and the run has the change that `outputs` names. Run `daggry status` again, and `state` is `succeeded`. The run also pushed its commit to the branch `daggry/run-0123456789abcdef`.

   You can also say yes in the thread of the run. See [Comments and approvals](/reference/conversation).

## Verify the trail

You do not have to trust the run: check its trail.

9. Verify everything Daggry sealed for your tenant.

   ```sh
   daggry verify
   ```

   ```text
   verified 9 entries, 1 blobs
   head 4be1d27a90c3f5681e0b7a2d94c6f8135a7e0b2c4d6f8a1b3c5e7092d4f6a8b1
   ```

   An entry is a record, and the numbers depend on what your tenant has sealed so far. The head is the link of the newest entry: keep it somewhere you trust. The command computes every digest and signature again on your machine. If anything does not match, it exits with 1 and prints a reason. To read a failure, see [Verify a run](/guide/how-to/verify-a-run).

You have started a run, approved its change and verified its trail. To put an agent to work, add an agent step that names a specialist: see [Write a workflow](/guide/how-to/write-a-workflow).

Next, [configure Daggry](/guide/configure).
