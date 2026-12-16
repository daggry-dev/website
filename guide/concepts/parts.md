# The parts and where they run

An agent makes mistakes, and a mistake reaches as far as the agent can: another workspace, the signing key, the evidence trail.
So Daggry is built from four parts, and each part can reach only what its job needs.
Know the parts before you install Daggry, review its security or replace one.

<Architecture />

Nothing connects into the runner. It calls the control plane, and its egress to other hosts is open.

Daggry runs on your Kubernetes cluster. To install it, follow [Install Daggry](/guide/how-to/deploy).

## The four parts

You meet these four names in logs and errors. A part runs modules: the runner runs `daggry/agent` and `daggry/command`, and the control plane runs the effects, the triggers, `daggry/limit`, `daggry/rubric` and the reader of replies.

| Part | Its one job |
|---|---|
| Conductor | Decides which step runs next. The launcher of the control plane then creates the pod of the run. |
| Control plane | Holds the keys, checks results, makes the calls of model validators and the reader, writes the evidence trail and runs the egress proxy. |
| Runner | Runs the steps of one run in the run's pod, then is thrown away with it. |
| Store | Keeps the trail and each team's state. |

Daggry also reaches two services outside itself. The engine is the coding-agent program that a specialist runs on. The forge keeps the workspace and its work items and takes the result: for software, a git host. Validators are not parts: each is a module that you list in your project config.

You can replace any part with your own, for example a store for another database. For what a replacement must do, see [Replace a part](/reference/conformance#replace-a-part).

## What each part holds

The keys never enter the place where an agent works. Check what each part that takes part in a job holds.

- **The control plane** holds the signing key, the forge key, the engine credentials and the credential for the calls it makes itself: a rubric and the reader. All of them stay there. It also runs the egress proxy, which is part of the control plane deployment and not a fifth part. An agent's output arrives as a claim. Only the control plane seals a record and adds it to the evidence trail. An effect, such as opening or merging a pull request, also runs in the control plane, so no agent holds the key that delivers a result.
- **The conductor** holds no key and seals nothing. It takes the order of the steps, which follows from what each step needs and makes, and the limits from the team config, such as how many run pods exist at one time.
- **A runner** holds a read-only clone token for one workspace, the token of its one job, the address of the egress proxy and the variables that its commands name in `env`, and nothing else. It holds no key and no model credential. A service that a command needs, such as a database, runs as a sidecar of the same pod. Daggry installs the runner into the project's image when the pod starts: see [What the image needs, and what Daggry adds](/guide/how-to/prepare-images#what-the-image-needs-and-what-daggry-adds). For the rest, see [The run pod](/reference/platform#the-run-pod) and [Runner protocol](/reference/conformance#runner-protocol).
- **The egress proxy** is how a runner calls the engine. It checks the job token and the current step of the run. The engine credential lives in the proxy only, and the proxy rejects an engine call when the current step is not an agent step. It also measures spend where the model call passes it. It does not limit the other hosts that a runner reaches: egress is open.

::: warning Limits
Egress from a runner is open, and the agent shares the run's pod with the runner. See [Why you can trust a run](/guide/concepts/trust) and [Helm chart values](/reference/helm-chart#keep-runners-apart-from-the-secrets).
:::

## What happens inside a runner

Each run gets its own pod. The runner starts from the version of the workspace the conductor names, then runs the steps one after another in the same workspace.

A command step runs a script, and an agent step runs an agent. A command step never starts an agent. Your validator runs on the sealed change in the same pod, after the agent step has ended. No step can write the trail or a [protected path](/guide/concepts/protection).

If a pod is lost, Daggry starts a new pod that clones the run branch, which holds the last sealed change, and repeats the interrupted step. See [Pod starts](/reference/workflow-rules#pod-starts).

Next, look up a key, a command or a term in the [Reference](/reference/).
