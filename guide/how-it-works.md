# How it works

Names such as conductor and control plane appear in status output and errors, and they mean little until you have seen a run.
Run a workflow once, then follow that run from the files you write to the trail you verify.

## The whole model

Everything in Daggry leads to one thing: an evidence trail you can verify.

<ModelOverview />

Read the diagram in order. The workflow says how the work is wired. The project config says what the workflow's names mean in one repository: its specialists and validators. The tenant config says who can approve, what starts a run, which variables hold your credentials and what the limits are. A run follows one workflow on one workspace. Every step seals records, the records form the evidence trail, and `daggry verify` checks the trail on your own machine.

You write the workflow, the project config and the tenant config, and can share a catalog. Daggry writes the trail. All five formats are published, so your own tools can read them. See [Formats and versioning](/reference/open-formats). For which setting goes in which file, see [Configure Daggry](/guide/configure).

## A run from start to finish

An agent makes mistakes, and a mistake can damage whatever the agent can reach. So agents work in the run's pod, and the keys stay in the control plane.

<Architecture run />

A run goes through the five numbered stages in the diagram. Note what each stage seals.

1. **Work comes in.** You label an issue, and a trigger in the tenant config starts the workflow for that label. The issue is the objective of the run: what it is asked to do. A schedule or the CLI can start a run too, with an objective of its own. The control plane seals a run lock, which pins the workflow, every reference the workflow uses and the groups of people with their members and who may start the run, and it seals the work item.
2. **The conductor picks the next step.** A step can run when what it needs exists, so the order follows from the workflow. The conductor takes that order and the limits from the tenant config, and has the launcher start the pod of the run. It holds no key and seals nothing.
3. **The runner does the work.** A command step runs a script. An agent step runs the specialist the step names, on that specialist's engine. The specialist gets its standing instructions, the objective and the evidence trail so far: every record of the run, not a chat history. What the runner sends back is only a claim.
4. **The control plane checks and seals.** It checks the claim and seals a change, which carries the specialist and the digest of its folder. When a step hands in its work, its `approvals` decide whether it passes: the validators run in the listed order on the sealed change, and the control plane seals the result of each one as a measurement or a verdict. A validator that does not pass does not stop the code validators after it. Work that does not pass goes back to the step that made it, with every failing finding.
5. **The result goes out.** An effect step delivers the result to the forge, for software a git host. One opens a draft pull request, and another merges it after its approvals pass. An effect runs in the control plane, which seals a record of the delivery.

A step can list a person among what must pass. The run then asks in a comment on the issue or the pull request. You answer in your own words. The control plane seals a clear yes as an approval and anything else as input, each against the digest of what you saw. The run continues in the same pod.

If a pod is lost, Daggry starts a new one that clones the run branch with the last sealed change.

For the four parts and what each one holds, see [The parts and where they run](/guide/concepts/parts). For why a pass is worth something, see [Why you can trust a run](/guide/concepts/trust) and [What an agent cannot change](/guide/concepts/protection).

Next, [install Daggry](/guide/how-to/deploy).
