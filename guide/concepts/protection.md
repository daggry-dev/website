# What an agent cannot change

One way to pass a validator is to change the validator.
An agent that can edit its validators, its instructions or its limits can make any run look good, so Daggry protects those files in code.
See which files an agent can never touch in your project.

<Boundary />

The agent can write files in the areas its specialist can write. It cannot write the validators, its instruction files or its limits. A change to a protected file is put back and recorded, and the step goes on.

The rule is short: an agent never changes what instructs it, constrains it or validates it. The control is code, never a prompt: Daggry does not ask the agent to behave, it checks what the agent did. Only a person can change a rule, through an ordinary pull request.

Daggry enforces the rule twice. The runner puts back a protected file when a step ends, and each file put back is sealed as a record, so the evidence trail shows every time an agent tried to change a protected path. The step does not fail for it. The control plane then checks the change again from outside the runner, where an agent cannot skip it, and the step fails only if that recheck still finds a violation. See [Enforcement](/reference/protected-paths#enforcement).

## Three groups of files are off limits

- **What instructs it.** The folder of its specialist, with its `AGENT.md` and its skills, and your project's own agent configuration: instruction files, agent folders, skills, commands, hooks and project settings. The agent reads them and cannot change them. A specialist can never rewrite itself: a project's folder is read from the baseline, and a catalog's from the digest your tenant pinned.
- **What constrains it.** The workflow, the areas each specialist and each command can write, and the protected paths. A run reads its workflow from the head of the default branch when the run's pod first starts and pins its digest, so nothing a step writes changes the workflow of its own run. The tenant config stays in the control plane, outside every runner.
- **What validates it.** The validators and the commands they run. The files that the `run` of your commands names are protected by default. A run takes a project's validators from the head of the default branch when the run's pod first starts, never from the agent's change.

A project owner can add protected paths in the project config. For the exact list, see [Protected paths](/reference/protected-paths).

## What a step can write

Protected files are what no step can write. You also need to know what one step can write, because the limits are set outside the workflow.

- **Only a step that produces a change can write at all.** The runner discards the writes of a step that produces a spec, a plan or a review.
- **A step writes inside the areas of its specialist or its command.** An area is a named group of paths in your project config. A specialist or a command lists the areas it can write in `writes`.

A write outside these limits is put back and sealed as a record, the same as a write to a protected file, and the step does not fail for it. A workflow cannot widen any of them. For the rules, see [What a step can write](/reference/protected-paths#what-a-step-can-write).

::: warning Limits
These rules guard against an agent that makes mistakes, not one that attacks. A protected path stays protected whatever the agent was told. See [What a seal does not prove](/guide/concepts/trust#what-a-seal-does-not-prove).
:::

## Frozen paths

A run that writes its own test could also rewrite it, so the test is frozen once its step has passed. A step with `freeze` names the areas to freeze, such as `project/tests`. From the end of that step, the whole area is frozen: every file in it, not only the files the step wrote. Daggry records the digest of each file. The work cannot pass by weakening its own proof.

In this illustrative example, a step with `freeze: [project/tests]` writes `tests/leave-policy.sh`. A later step whose specialist can write the area `tests` still cannot change that file, and cannot add a new file there.

If the agent believes a frozen file is wrong, it does not edit it. It asks in the thread and names the path, and a person decides: a member of the group that is asked, or of `default_group`. The path can be new. Daggry names every path that it puts back, with the reason, on its request post and in the pull request description.

::: details How do I let the agent change a frozen path?
You grant it, in the thread or from the command line. From the command line, the run must be waiting for a person or be parked.

```sh
daggry approve <run-id> --unfreeze <path>
```

`<run-id>` is the waiting run. `<path>` is the frozen path to open. Daggry seals the grant as an approval, bound to the digest of the file at that moment. The grant opens that one path for the next attempt only.
:::

## Before you rely on it

Daggry puts back what an agent writes. It cannot stop a person from merging a pull request that rewrites your rules, so close that door in GitHub.

1. **Require a review on the rules.** Add `.daggry/**`, your validator scripts and your rule files to `CODEOWNERS`, and require a code owner's review on them. A run that a pull request starts reads `.daggry/` from the base branch, so the pull request cannot change the rules that decide on it. A change to `.daggry/` goes in through an ordinary pull request, and the next run reads it.
2. **Protect the files a validator reads.** Daggry protects the script that a command names, and not the files the script reads. List the test configuration and any rules file in `protect`, so a step cannot weaken the proof. For a Node or Python project, see [What to protect](/reference/project-config#what-to-protect). For the steps, see [Protect more paths](/guide/how-to/set-up-a-project#protect-more-paths).
3. **Protect what defines "good", and ask a person for the rest.** A protected path has no grant. For a sensitive file that a feature may legitimately change, such as a migration or a manifest, leave it out of `protect` and use a limit with `else: <person validator>`, so a person is asked. Keep the commands of a writable manifest in scripts that you protect. Daggry protects the script and not what it reads, so the limit is the guard. To enforce an area such as `infra/` in every project, put a limit on it in a catalog workflow. See [A sensitive file that a feature may change](/reference/protected-paths#enforcement).

4. **Know which gate counts whom.** The GitHub CODEOWNERS gate counts the reviews of people with write access, so a compliance officer needs the GitHub role for that gate. Daggry's own gate asks the members of a group and needs no write access. Daggry never gates a pull request that a person wrote: it asks for approval only on the runs it makes.

Daggry tells the agent which paths were put back and says so in the thread and in the pull request description when there is one. A limit such as `nothing_restored` in `core` makes one put-back fatal: use it only where you want that.

Next, see [the parts and where they run](/guide/concepts/parts).
