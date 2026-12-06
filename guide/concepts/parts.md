# The parts and where they run

An agent makes mistakes, and a mistake reaches as far as the agent can: another workspace, the signing key, the evidence trail.
So Daggry is built from four parts, and each part can reach only what its job needs.
Know the parts before you install Daggry, review its security or replace one.

<Architecture />

The runner connects out to the control plane, and to nothing else. Nothing connects into the runner.

Daggry runs on your Kubernetes cluster. To install it, follow [Install Daggry](/guide/how-to/deploy).

## The four parts

You meet these four names in logs and errors. A part runs modules: the runner runs `daggry/agent` and `daggry/command`, and the control plane runs the effects, the triggers, `daggry/limit`, `daggry/rubric` and the reader of replies.

| Part | Its one job |
|---|---|
| Conductor | Decides which step runs next and starts runners. |
| Control plane | Holds the keys, checks results, makes the calls of model validators and the reader, writes the evidence trail and runs the egress proxy. |
| Runner | Runs the steps of one job, then is thrown away. |
| Store | Keeps the trail and each tenant's state. |

Daggry also reaches two services outside itself. The engine is the coding-agent program that a specialist runs on. The forge keeps the workspace and its work items and takes the result: for software, a git host. Validators are not parts: each is a module that you list in your project config.

You can replace any part with your own, for example a store for another database. For what a replacement must do, see [Replace a part](/reference/conformance#replace-a-part).

## What each part holds

The keys never enter the place where an agent works. Check what each part that takes part in a job holds.

- **The control plane** holds the signing key, the forge key, the engine credentials and the credential for the calls it makes itself: a rubric and the reader. All of them stay there. It also runs the egress proxy, which is part of the control plane deployment and not a fifth part. An agent's output arrives as a claim. Only the control plane seals a record and adds it to the evidence trail. An effect, such as opening or merging a pull request, also runs in the control plane, so no agent holds the key that delivers a result.
- **The conductor** holds no key and seals nothing. It takes the order of the steps, which follows from what each step needs and makes, and the limits from the tenant config, such as how many jobs run at one time.
- **A runner** holds a read-only clone token for one workspace (Contents: read), the token of its one job and the address of the egress proxy, and nothing else. The job token can only submit results for that job and call the engine through the proxy. The changes leave the runner as the sealed change, and the control plane pushes the branch `daggry/<run-id>`, so no runner holds a token that can write the workspace. A runner holds no model credential.
- **The egress proxy** is the only way out of a runner pod: the pod's network policy allows the proxy and the control plane, and nothing else. The proxy checks the job token and the current step of the job. It allows only the hosts that the step's `needs.network` and the tenant's permit allow, resolves host names itself and, for an agent step, adds the engine hosts. The engine credential lives in the proxy only, and the proxy rejects an engine call when the current step is not an agent step.

::: warning Limits
The network of a step is `none`, `engine`, a list of hosts or `open`, and the repository's [permit](/reference/tenant-config#network) narrows it. An agent step defaults to `engine`: only the engine's hosts, through the proxy. A command or a validator defaults to `none`. An agent that follows a prompt injected into the work can reach only the engine and the hosts its step names, and `run_max_spend` bounds what it can spend. The signing key, the forge key and the engine credential never enter a runner. Runner pods run in a namespace of their own, away from the Secrets of the release, with no service-account token. See [Tenant config](/reference/tenant-config) and [Helm chart values](/reference/helm-chart#keep-runners-apart-from-the-secrets).
:::

## What happens inside a runner

You need this to know what a script or an agent in a step can touch. Each job gets its own runner. The runner starts from the version of the workspace the conductor names, then runs the steps one after another.

A runner runs two sorts of step: a command step runs a script, and an agent step runs an agent. A command step never starts an agent. Your validator runs on a clean copy of the workspace, after the agent process has ended. No step can write the trail or a [protected path](/guide/concepts/protection).

A runner never restarts. If a runner stops responding, Daggry starts a new one from the last sealed change and repeats the step that was interrupted. That is a retry of the job, and it does not use one of the step's attempts. A step that waits for your approval gives its runner back, and the job continues in a new runner when you approve.

Next, look up a key, a command or a term in the [Reference](/reference/).
