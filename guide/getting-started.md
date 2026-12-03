# Run your first workflow

Reading about a signed trail is not the same as checking one yourself.
On this page you run a small workflow, approve its result and verify its evidence trail. It takes about ten minutes once Daggry is installed and your tenant config is in place. After each command, the page names the records Daggry sealed.
Read it if you have a running Daggry. If you do not, start with [Install Daggry](/guide/how-to/deploy).

The workflow has one command step and no agent step, so you need no model credential and no specialist. You write two files and run six commands. The example is software: the workspace is a git repository and the work item is an issue. The files, commands and outputs on this page are illustrative. Placeholders in angle brackets, such as `<owner>`, stand for values you choose.

::: warning
This page shows the design, and the built binary cannot follow it line for line. It reads an earlier shape of the workflow file, takes the workflow as a file path and has no `daggry check`. Before you type a command, read [Names the binary still uses](/roadmap#names-the-binary-still-uses): the table maps each thing on this page to what the binary accepts. For what is built, see [Build status](/roadmap#build-status).
:::

## Before you start

You need three things. Each missing one stops the run.

- **The `daggry` CLI** and two environment variables that point it at your Daggry. [Install Daggry](/guide/how-to/deploy) sets both.
- **A scratch repository on GitHub** with one open issue, with the Daggry GitHub App installed on it. A run pushes a branch named `daggry/<run-id>` to it, so do not use a repository you care about.
- **A tenant config that knows you and the repository.** A tenant is one team's part of a Daggry installation, and its tenant config names the team's people and repositories. The tenant admin writes it. See [Set up a tenant](/guide/how-to/set-up-a-tenant).

The tenant config must say three things for this page to work. The excerpt shows them.

```yaml
# the tenant config (excerpt)
approval:
  default_group: maintainers
projects:
  <owner>/<name>:
    start: [maintainers]
    workflows:
      allowed: [first]
```

- **You can start a run.** You are a member of a group in the repository's `start` list: here, `maintainers`.
- **You can approve.** You are a member of `approval.default_group`. The workflow on this page asks that group for a yes.
- **The workflow is allowed.** `first` is in the repository's `workflows.allowed`.

Check that the CLI is ready.

```sh
daggry --help
```

## Write the two files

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
       writes: [notes]
   ```

   `areas` gives a set of paths a name: `notes`. `commands` defines the command `say_hello`. `run` is a program and its arguments, as a list. `writes` says where the command can write: the area `notes` and nowhere else.

2. Create `.daggry/workflows/first.yaml`. This is the workflow. Its file name, `first`, is the name you run it by.

   ```yaml
   format: "daggry/workflow@1"
   workflow:
     name: "first run"
     purpose: "Write one file and ask a person to approve it."
     inputs:  ["work_item@1"]
     outputs: ["change@1"]
     steps:
       hello:
         uses: "command@1"
         runs: "say_hello"
         produces: ["change@1"]
         approvals: ["human@3"]
   ```

   The workflow has one step, `hello`. The table explains its lines.

   | Line | Meaning |
   |---|---|
   | `uses: "command@1"` | A command does this step. |
   | `runs: "say_hello"` | The command, by its name in the project config. |
   | `produces: ["change@1"]` | The step makes a change: a new version of the workspace. |
   | `approvals: ["human@3"]` | What must pass on that change: here, a person's yes. |

   `approvals` lists everything that must pass: code first, people last. Code seals a verdict; only a person seals an approval. `human@3` is the approver that ships with Daggry. It asks your tenant's default group.

   A name with `@` and a number is one that Daggry or a catalog publishes. A bare name, such as `"say_hello"`, is defined in your project.

3. Check the workflow.

   ```sh
   daggry check .daggry/workflows/first.yaml
   ```

   The command prints what Daggry made of the file: the order of the steps and where every name is defined. A file that is not valid is refused with the reason. This is the part that gives the order.

   ```text
   order
     1  hello   creates change@1
   ```

4. Commit both files and push them. A run reads its workflow and its project config from the version of the repository it starts from.

## Start a run

A run needs three things: a workflow, a workspace and an objective, which says what the run is asked to do. Here the objective is an issue.

5. Start the run. Name the workflow by its file name, the repository as `<owner>/<name>` and the issue by its URL.

   ```sh
   daggry run --workflow first --workspace <owner>/<name> --item https://github.com/<owner>/<name>/issues/<n>
   ```

   The command prints the run ID.

   ```text
   run-0123456789abcdef
   ```

   Daggry has already sealed the first two records of the run. The run lock pins what the run started under: the workflow, every name it uses and the members of each group. The work item holds the objective: the title and the body of your issue.

6. Read the state of the run.

   ```sh
   daggry status run-0123456789abcdef --json
   ```

   ```json
   {"state":"waiting","attempts":[{"job":"main","n":1,"state":"waiting"}],"waiting_for":"approval"}
   ```

   The command ran, and the run waits for a person.

If `daggry run` fails with `refused: ...`, the text after the colon names the cause. See the [CLI reference](/reference/cli).

## Approve the change

The run waits because the step `hello` lists `human@3`. A step passes only when everything in its `approvals` has passed.

7. List what Daggry sealed so far.

   ```sh
   daggry logs run-0123456789abcdef
   ```

   ```text
   daggry/run-lock@1 run-lock control 7d3b0c91a4e2
   daggry/work-item@1 work-item control c94c24f1751a
   daggry/change@1 change-1 control 2019b48c668e
   ```

   Each line is one record, and the last column starts its digest. The first two records open every run. When the command ended, Daggry sealed `change-1`: the commit the step made and the paths it changed.

8. Say yes.

   ```sh
   daggry approve run-0123456789abcdef
   ```

   The command prints nothing and exits with 0. Daggry seals your approval, bound to the digest of `change-1`. It holds for that version only. The step `hello` has passed, and the run has the change that `outputs` names. Run `daggry status` again, and `state` is `succeeded`. The run also pushed its commit to the branch `daggry/run-0123456789abcdef`.

   You can also say yes in the thread of the run. See [Comments and approvals](/reference/conversation).

## Verify the trail

You do not have to trust the run: check its trail.

9. Verify everything Daggry sealed for your tenant.

   ```sh
   daggry verify
   ```

   ```text
   verified 9 entries, 1 blobs
   ```

   An entry is a record, and the numbers depend on what your tenant has sealed so far. The command computes every digest and signature again on your machine. If anything does not match, it exits with 1 and prints a reason. To read a failure, see [Verify a run](/guide/how-to/verify-a-run).

You have started a run, approved its change and verified its trail. To put an agent to work, add an agent step that names a specialist: see [Write a workflow](/guide/how-to/write-a-workflow).

Next: [Configure Daggry](/guide/configure)
