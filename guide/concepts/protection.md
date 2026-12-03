# What an agent cannot change

The easiest way to pass a validator is to change the validator.
An agent that can edit its validators, its instructions or its limits can make any run look good, so Daggry protects those files in code. The control is code, never an instruction to the agent.
Read this page if you own a project or write workflows and want to know what an agent can never touch.

<Boundary />

The diagram shows an agent in its runner. The agent can write files in the areas its specialist can write. It cannot write the validators, its instruction files or its limits. A change to a protected file is put back and recorded, and the step goes on.

The rule is short: an agent never changes what instructs it, constrains it or judges it. The control is code, never a prompt: Daggry does not ask the agent to behave, it checks what the agent did. Only a person can loosen a rule.

Daggry enforces the rule twice. The runner puts back a protected file when a step ends, and each file put back is sealed as a record, so the evidence trail shows every time an agent tried to change a protected path. The step does not fail for it. The control plane then checks the change again from outside the runner, where an agent cannot skip it, and the step fails only if that recheck still finds a violation. See [Enforcement](/reference/protected-paths#enforcement).

## Three groups of files are off limits

You need this list to know which of your files an agent can never edit. Three groups of files are off limits to an agent.

- **What instructs it.** The folder of its specialist, with its `AGENT.md` and its skills, and your project's own agent configuration: instruction files, agent folders, skills, commands, hooks and project settings. The agent reads them and cannot change them. A specialist can never rewrite itself: a project's folder is read from the version the run started from, and a catalog's from the digest your tenant pinned.
- **What constrains it.** The workflow, the areas each specialist and each command can write, and the protected paths. A run reads its workflow from the version of the repository it started from and pins its digest, so nothing a step writes changes the workflow of its own run. The tenant config stays in the control plane, outside every runner.
- **What judges it.** The validators and the judges. The files that the `run` of your validators, judges and commands names are protected by default. A run takes a project's validators from the version of the workspace it started from, never from the agent's change.

A project owner can add protected paths in the project config. For the exact list, see [Protected paths](/reference/protected-paths).

## What a step can write

Protected files are what no step can write. You also need to know what one step can write, because the limits are set outside the workflow.

- **Only a step that produces a change can write at all.** A step that produces a spec, a plan or a review gets the workspace read-only.
- **A step writes inside the areas of its specialist or its command.** An area is a named group of paths in your project config. A specialist or a command lists the areas it can write in `writes`.
- **The tenant can narrow that for the whole repository.** The tenant config can list the areas that any run on a workspace can write.

A write outside these limits is put back and sealed as a record, the same as a write to a protected file, and the step does not fail for it. A workflow cannot widen any of them. For the rules, see [What a step can write](/reference/protected-paths#what-a-step-can-write).

::: warning Limits
These rules guard against an agent that makes mistakes, not one that attacks. Text in a work item or a reply can mislead an agent. Daggry hands such text to a specialist as data and not as instructions, which lowers that risk and does not remove it. A protected path stays protected whatever the agent was told.
:::

## Frozen paths

A run that writes its own test could also rewrite it, so the test is frozen once its step has passed. A step with `freeze` names the areas to freeze, such as `tests`. When the step passes, Daggry records the digest of each file the step wrote there. From then on those are frozen paths, and the work cannot pass by weakening its own proof.

In this illustrative example, a step with `freeze: ["tests"]` writes `tests/leave-policy.sh`. A later step whose specialist can write the area `tests` still cannot change that file.

If the agent believes a frozen file is wrong, it does not edit it. It asks in the thread and names the path, and a person decides: a member of a group the run pinned.

::: details How do I let the agent change a frozen path?
You grant it, in the thread or from the command line. From the command line, the run must be waiting for a person.

```sh
daggry approve <run-id> --unfreeze <path>
```

`<run-id>` is the waiting run. `<path>` is the frozen path to open. Daggry seals the grant as an approval, bound to the digest of the file at that moment. The grant opens that one path for the next attempt only.
:::

Related:

- [When work does not pass](/guide/how-to/rework-and-attempts)
- [Why you can trust a run](/guide/concepts/trust)
- [Protected paths reference](/reference/protected-paths)
