# The parts and where they run

An agent makes mistakes, and a mistake reaches as far as the agent can: another workspace, the signing key, the evidence trail.
So Daggry is built from four parts, and each part can reach only what its job needs.
Know the parts before you install Daggry, review its security or replace one.

<Architecture />

The runner connects out to the control plane. Nothing connects into the runner.

Daggry runs on your Kubernetes cluster. To install it, follow [Install Daggry](/guide/how-to/deploy).

## The four parts

You meet these four names in logs and errors. A part runs modules: the runner runs `daggry/agent` and `daggry/command`, and the control plane runs the effects, the triggers and `daggry/limit`.

| Part | Its one job |
|---|---|
| Conductor | Decides which step runs next and starts runners. |
| Control plane | Holds the keys, checks results and writes the evidence trail. |
| Runner | Runs the steps of one job, then is thrown away. |
| Store | Keeps the trail and each tenant's state. |

Daggry also reaches two services outside itself. The engine is the coding-agent program that a specialist runs on. The forge keeps the workspace and its work items and takes the result: for software, a git host. Validators are not parts: each is a module that you list in your project config.

You can replace any part with your own, for example a store for another database. For what a replacement must do, see [Replace a part](/reference/conformance#replace-a-part).

## What each part holds

The keys never enter the place where an agent works. Check what each part that takes part in a job holds.

- **The control plane** holds the signing key and the forge key, and both stay there. An agent's output arrives as a claim. Only the control plane seals a record and adds it to the evidence trail. An effect, such as opening or merging a pull request, also runs in the control plane, so no agent holds the key that delivers a result.
- **The conductor** holds no key and seals nothing. It takes the order of the steps, which follows from what each step needs and makes, and the limits from the tenant config, such as how many jobs run at one time.
- **A runner** holds a token for its one job and a short-lived token for one workspace. The job token can only submit results for that job. The workspace token never lets a step change what instructs, constrains or validates the run. A runner for an agent step can also hold a model credential. It goes to the engine only.

::: warning Limits
A step reaches the network only when it says `needs.network: open` and the repository's [permit](/reference/tenant-config#network) allows it. The signing key and the forge key never enter a runner. See [Tenant config](/reference/tenant-config).
:::

## What happens inside a runner

You need this to know what a script or an agent in a step can touch. Each job gets its own runner. The runner starts from the version of the workspace the conductor names, then runs the steps one after another.

A runner runs two sorts of step: a command step runs a script, and an agent step runs an agent. A command step never starts an agent. Your validator runs on a clean copy of the workspace, after the agent process has ended. No step can write the trail or a [protected path](/guide/concepts/protection).

A runner never restarts. If a runner stops responding, Daggry starts a new one from the last sealed change and repeats the step that was interrupted. That is a retry of the job, and it does not use one of the step's tries. A step that waits for your approval gives its runner back, and the job continues in a new runner when you approve.

Next, look up a key, a command or a term in the [Reference](/reference/).
