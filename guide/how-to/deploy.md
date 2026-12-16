# Install Daggry

No run can start until Daggry is on a cluster.
Install Daggry on your own Kubernetes cluster, from an empty namespace to a working `daggry` command.
If someone else installs Daggry for you, go to [Run your first workflow](/guide/getting-started).

::: warning
Daggry is not publicly released, so there is no public download or chart address yet.
:::

The install puts the signing key and the evidence trail in the control plane, on your cluster. No runner ever holds the key, so only the control plane can seal a record.

The install is for software work, with GitHub as the code host. The commands and outputs are illustrative. Placeholders in angle brackets, such as `<namespace>`, stand for values you choose.

## Before you start

Each missing item stops the install.

- A Kubernetes cluster of version 1.28 or later, with a storage class for the data volume (`storage.className`) and a network plugin that enforces NetworkPolicy. The control plane and the runner are published for `amd64` and `arm64`. The project image must match the architecture of the nodes.
- `kubectl` and `helm` on the machine you work from.
- A container registry your cluster can pull from.
- A GitHub account or organisation where you can create a GitHub App.
- A credential for the engine, if your workflows have agent steps.
- A scratch repository with one open issue, to try a first run.

## On one machine

A single machine is enough. Install [k3s](https://docs.k3s.io/quick-start) on it, then follow the same steps.

```sh
curl -sfL https://get.k3s.io | sh -
```

The script installs k3s as a service and writes the kubeconfig to `/etc/rancher/k3s/k3s.yaml`. The `kubectl` of k3s uses it by default. An upstream `kubectl` or `helm` needs `KUBECONFIG` set to that file. k3s includes a controller that enforces NetworkPolicy and a `local-path` storage class, which is the chart default for `storage.className`.

## Install Daggry

Nine steps take you from an empty namespace to a working CLI.

1. **Get the images.** Get the control plane image and the default runner image. Push them to your registry. Your projects name their own images, so give the cluster access to those registries as well. Reference each one by digest. A cluster that has no access to the internet needs the chart and the images mirrored by your team: copy the chart to a repository you can reach, push every image to your own registry, and set `images.controlPlane`, and `images.runner`, to the mirrored digests. For a private registry, set `imagePullSecrets`.

2. **Create a namespace for the release.**

   ```sh
   kubectl create namespace <namespace>
   ```

3. **Connect GitHub.** Daggry reaches GitHub as a GitHub App. The App's private key is the forge key. It stays in the control plane and never enters a runner.

   1. Create a GitHub App.
   2. Grant the repository permissions in the table after these steps. Grant no other permission.
   3. Generate a private key.
   4. Install the App on the repositories Daggry can work on, and no others. Each of these repositories that holds `.daggry/project.yaml` is a project of the team. Choose "Only select repositories" unless every repository of the organisation is meant.
   5. Create the Secret in the release namespace. Its keys are `app-id` and `private-key.pem`. Its name must match the chart value `github.secret`. The chart never creates it.

      ```sh
      kubectl --namespace <namespace> create secret generic <github-secret> \
        --from-literal=app-id=<app-id> \
        --from-file=private-key.pem=<path-to-private-key>
      ```

   Without the Secret, the control plane starts but cannot fetch issues, and `daggry run` fails. If a branch protection restricts who can push, add the App to the people and apps that can push: Daggry pushes the branch `daggry/<run-id>` and merges the pull request as the App.

   Grant the app these permissions.

   | Permission | Access | What Daggry uses it for |
   |---|---|---|
   | Contents | Read and write | It reads the repository, pushes the branch of each run and merges a pull request. |
   | Pull requests | Read and write | It opens a draft pull request, keeps it up to date, marks it ready and merges it. It reads reviews and review comments, and it posts in the thread there. |
   | Issues | Read and write | It reads an issue, its labels, its comments and its edits. It posts in the thread, and it opens an issue for each scheduled run. |
   | Checks | Read | It reads the repository's required status checks while the merge waits. |
   | Commit statuses | Read | It reads the statuses that a required check can report as a commit status. |
   | Metadata | Read | It reads the repository itself and who can write to it. |

   The App also needs events from each repository, such as labels, comments, reviews and pushes to a run's branch. For the list and what each does, see [GitHub events and permissions](/reference/platform#github-events-and-permissions). You need no inbound port for them: see [How Daggry learns what happens on GitHub](#how-daggry-learns-what-happens-on-github).

4. **Collect your secrets.** A secret is an environment variable of the control plane. Agent steps need a credential for the engine, so add it. Add any other secret that a project needs, such as a package token. Put them in a values file, from variable name to value. The values file holds secrets, so keep it out of git.

   ```yaml
   # secrets.yaml
   secrets:
     MODEL_CREDENTIAL: <credential>
   ```

   The engine credential never enters a runner: the egress proxy of the control plane holds it, and an agent calls the engine through the proxy. To renew a credential, change the map and run `helm upgrade`. A run whose credential the provider refuses is parked, and waits until you do. See [Secrets](/reference/helm-chart#secrets) and [Engine failure](/reference/workflow-rules#engine-failure).

5. **Write the team config.** It says who can approve, what starts a run, which variables hold your engine and registry credentials and where a person must approve. [Set up a team](/guide/how-to/set-up-a-team) shows the file. Load it with `daggry team apply <file>`, after step 9.

6. **Install the Daggry chart with your values.** Set only the values you need to change. `<chart>` is the chart address that the vendor gives you, and `<release>` is the name you give this installation.

   ```sh
   helm install <release> <chart> \
     --namespace <namespace> \
     --set-string images.controlPlane=<control-plane-image>@sha256:<digest> \
     --set-string images.runner=<runner-image>@sha256:<digest> \
     --set-string github.secret=<github-secret> \
     --values <secrets-file> \
     --set storage.size=<size>
   ```

   Pick `<size>` as [Storage and retention](#storage-and-retention) says. For every value, see [Helm chart values](/reference/helm-chart).

7. **Wait for the control plane.** `<fullname>` is `<release>-daggry`, and `<token-secret>` in step 8 is `<release>-daggry-team-token`.

   ```sh
   kubectl --namespace <namespace> rollout status deployment/<fullname>
   ```

   Expected output:

   ```text
   deployment "<fullname>" successfully rolled out
   ```

8. **Reach the API.** The control plane listens on plain HTTP inside the cluster only. Open a port-forward and leave it running.

   ```sh
   kubectl --namespace <namespace> port-forward service/<fullname> :8080
   ```

   Expected output:

   ```text
   Forwarding from 127.0.0.1:<port> -> 8080
   ```

   Then set the CLI variables. Read the team token from the token Secret the chart created. Its name ends in `team-token`. Hand the team token to the people who run `daggry team apply`, out of band. The chart also creates a read token, in the Secret whose name ends in `read-token`, for people who only read: it can read runs, status, logs, show, usage, export and verify.

   ```sh
   export DAGGRY_URL=http://127.0.0.1:<port>
   export DAGGRY_TOKEN=$(kubectl --namespace <namespace> get secret <token-secret> \
     --output jsonpath='{.data.token}' | base64 --decode)
   export DAGGRY_USER=<login>
   ```

   `<login>` is your GitHub login. `run`, `approve` and `stop` record it.

9. **Install the CLI.** Put the `daggry` binary on your path and check that it runs.

   ```sh
   daggry --help
   ```

   For every command, see the [CLI reference](/reference/cli).

::: details What gets installed?
The chart creates one control-plane Deployment with a single replica, a Service, a data volume, three token Secrets and a Secret for your `secrets`, the runner namespace, the RBAC of the control plane and a NetworkPolicy for runner pods. See [What the chart creates](/reference/helm-chart#what-the-chart-creates). Four parts run on your cluster, and a coding-agent engine runs beside them.

- **Control plane.** Takes in work, seals results and serves the API. It holds the signing key, the forge key and the evidence trail. It runs the calls of model validators and the reader. It also turns each run into a pod, watches it and deletes it when the run ends. That part can run in a pod of its own: see [Helm chart values](/reference/helm-chart).
- **Conductor.** Decides which step runs next. It holds no key and seals nothing. By default it runs inside the control plane process.
- **Runner.** Runs the steps of one run inside a pod in its own namespace, away from the Secrets, with a read-only clone token and a job token. Egress is open: it can reach any host. It calls the engine through the egress proxy of the control plane.
- **Store.** Keeps the evidence trail and each team's state.

The engine is the coding-agent program that a specialist runs on. It runs inside the runner's pod and is not a part of Daggry.

Every connection goes out from the pod. Nothing dials into a pod. If a pod stops responding, Daggry deletes it and starts a new one that clones the run branch, up to `jobs.maxAttempts` starts. See [The parts and where they run](/guide/concepts/parts).
:::

::: details Do I need to install validators?
No. A project defines its validators in `.daggry/project.yaml`, and a catalog holds the ones that several projects share. The three validators that Daggry ships, `daggry/coverage`, `daggry/no_regression` and `daggry/fails_on_baseline`, need no setup. See [Add a validator](/guide/how-to/add-a-validator).
:::

## Run Daggry in production

Four facts decide whether an installation holds up: how events arrive, what the cluster can dial out to, how the API is exposed, and where the trail and the signing key live.

### How Daggry learns what happens on GitHub

Daggry polls GitHub every `github.pollSeconds` seconds (default `30`) for labels, comments, reviews, pushes and the state of pull requests. So no inbound port is needed, and a firewall that blocks every inbound connection does not stop a run.

### What the cluster dials out to

Every connection goes out. Allow at least these hosts from the cluster.

| Who dials | To | Why |
|---|---|---|
| Control plane | The GitHub API: `api.github.com`, or the host in `github.api` | Read events, issues, pull requests and permissions. Push branches, post in the thread and merge. |
| Control plane, and its egress proxy | The API host of the provider of each entry of `engines` in the team config. The engine module of the entry fixes the host, and the credential is the provider's API key. | Model validators, the reader and the agent steps. The agent reaches the engine only through this proxy. |
| Control plane | The registry of each project image | Resolve a tag to a digest when a run starts. |
| Nodes | Your container registry | Pull the control-plane, runner and project images. |
| Runner | The control plane inside the cluster, and any other host that a step reaches | Claim a job, hand in records, call the engine through the relay and the proxy, and anything the step does, such as installing packages. |

To limit where a runner can connect, use the network controls of your cluster. Daggry does not limit it. See [Roadmap](/roadmap#open-points).

### Expose the API with TLS

The control plane listens on plain HTTP inside the cluster, and every request carries a token. To reach it from outside the cluster, put an ingress or a gateway in front of it that ends TLS with your own certificate, and set `DAGGRY_URL` to its address. Do not expose the plain HTTP port. For a single user, a port-forward as in the install steps needs no ingress.

### Storage and retention

The data volume holds the evidence trail, the stored files and the signing key. The trail is append-only, and Daggry prunes nothing: a record and a stored file stay for the life of the volume. Size the volume with this rule.

1. Run a typical piece of work once and export it: `daggry export --run <run-id> <dir>`.
2. Measure `<dir>`.
3. Multiply by the runs a month and by the months you keep the trail, and add a margin of half.

The volume also holds the run logs and the tails of command output, with the trail. Daggry prunes none of them. They can hold personal data, and so can the diff that Daggry sends to a rubric. Keep personal data out of the repositories that Daggry works on.

The default `storage.size` is small. Choose a storage class that can grow, and raise the size before the volume fills. Back up the volume as a whole, so the trail and the key stay together.

### The signing key

Daggry generates the signing key when the control plane first starts. It stays on the data volume and never enters a runner. Nothing is signed until the first `daggry team apply`, which seals the `team-applied` record. Take the first pin right after it: run `daggry export <dir>` and keep `seal-key.pub` outside the cluster. A verifier trusts that first key because you pinned it, and no check can prove it. Treat the key as follows.

- **Back it up with the trail.** A trail you restore without its key cannot be extended under the same `key_id`.
- **Rotate it after a suspected leak.** See [`daggry key rotate`](/reference/cli#daggry-key-rotate).
- **Pin the public key outside the cluster.** `daggry verify --dir <dir> --key <file>` checks against the key you pinned. See [Verify a run](/guide/how-to/verify-a-run).

## Upgrade

Upgrade when you have new images. Runs that are in progress keep their old ones.

1. Build the new images and push them to your registry.
2. Run `helm upgrade <release> <chart> --namespace <namespace> --reuse-values` with the new `--set-string images.controlPlane=...` and `images.runner=...` digests.
3. Wait for the rollout, as in the first install.

The chart keeps the generated tokens across upgrades, so the CLI variables stay valid. The control plane has one replica and is recreated on upgrade, because the data volume attaches to one pod at a time. The evidence trail survives on the volume.

Next, [set up a team](/guide/how-to/set-up-a-team) to say who can approve and what starts a run.
