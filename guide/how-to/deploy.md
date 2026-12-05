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

- A Kubernetes cluster with a default storage class.
- `kubectl` and `helm` on the machine you work from.
- A container registry your cluster can pull from.
- A GitHub account or organisation where you can create a GitHub App.
- A credential for the engine, if your workflows have agent steps.
- A scratch repository with one open issue, to try a first run.

## Install Daggry

Nine steps take you from an empty namespace to a working CLI.

1. **Get the images.** Get the control plane image, the runner image and each job image the tenant config offers. Push them to your registry. Reference each one by digest.

2. **Create a namespace for the release.**

   ```sh
   kubectl create namespace <namespace>
   ```

3. **Connect GitHub.** Daggry reaches GitHub as a GitHub App. The App's private key is the forge key. It stays in the control plane and never enters a runner.

   1. Create a GitHub App.
   2. Grant the repository permissions in the table after these steps. Grant no other permission.
   3. Generate a private key.
   4. Install the App on the repositories Daggry can work on, and no others. Each of these repositories that holds `.daggry/project.yaml` is a project of the tenant. Choose "Only select repositories" unless every repository of the organisation is meant.
   5. Create the Secret in the release namespace. Its keys are `app-id` and `private-key.pem`. Its name must match the chart value `github.secret`. The chart never creates it.

      ```sh
      kubectl --namespace <namespace> create secret generic <github-secret> \
        --from-literal=app-id=<app-id> \
        --from-file=private-key.pem=<path-to-private-key>
      ```

   Without the Secret, the control plane starts but cannot fetch issues, and `daggry run` fails.

   Grant the app these permissions.

   | Permission | Access | What Daggry uses it for |
   |---|---|---|
   | Contents | Read and write | It reads the repository, pushes the branch of each run and merges a pull request. |
   | Pull requests | Read and write | It opens a draft pull request, keeps it up to date, marks it ready and merges it. It reads reviews and review comments, and it posts in the thread there. |
   | Issues | Read and write | It reads an issue, its labels, its comments and its edits. It posts in the thread, and it opens an issue for each scheduled run. |
   | Metadata | Read | It reads the repository itself and who can write to it. |

   The App also needs these events from each repository: an issue is labelled, typed or edited; a label is removed; a comment is added to an issue or a pull request; a pull request is opened; a review or a review comment is added; an issue or a pull request is closed. The App is also installed on a repository or removed from one: GitHub sends these two events to every App, so there is nothing to subscribe to. Of the events you subscribe to, some start runs, some carry what people say and some stop runs. See [Triggers](/reference/tenant-config#triggers) and [Comments and approvals](/reference/conversation).

   Three points are not defined yet: how the events reach the control plane, with a webhook or without one, which the installation events share; how a thumbs-up reaches it; and which permission lets Daggry read the repository's own required status checks. See [Open points](/roadmap#open-points).

4. **Store the engine's credential.** Agent steps need a credential for the engine. Store it in a Secret under the key `key`. The tenant config names the Secret and never holds its value.

   ```sh
   kubectl --namespace <namespace> create secret generic <model-secret> \
     --from-literal=key=<credential>
   ```

   A runner never renews a credential. Replace the Secret before the credential expires.

5. **Write the tenant config.** It says who can approve, what starts a run, what repositories can use and where a person must approve. [Set up a tenant](/guide/how-to/set-up-a-tenant) shows the file. How the file is loaded into the control plane is not defined yet. See [Open points](/roadmap#open-points).

6. **Install the Daggry chart with your values.** Set only the values you need to change. For every value, see [Helm chart values](/reference/helm-chart).

7. **Wait for the control plane.**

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

   Then set the CLI variables. Read the tenant token from the token Secret the chart created. Its name ends in `tenant-token`.

   ```sh
   export DAGGRY_URL=http://127.0.0.1:<port>
   export DAGGRY_TOKEN=$(kubectl --namespace <namespace> get secret <token-secret> \
     --output jsonpath='{.data.token}' | base64 --decode)
   ```

9. **Install the CLI.** Put the `daggry` binary on your path and check that it runs.

   ```sh
   daggry --help
   ```

   For every command, see the [CLI reference](/reference/cli).

::: details What gets installed?
The chart creates one control-plane Deployment with a single replica, a Service, a data volume and two token Secrets. Four parts run on your cluster, and a coding-agent engine runs beside them.

- **Control plane.** Takes in work, seals results and serves the API. It holds the signing key, the forge key and the evidence trail. It also turns each job into a pod, watches it and deletes it when it ends. That part can run in a pod of its own: see [Helm chart values](/reference/helm-chart).
- **Conductor.** Decides which step runs next. It holds no key and seals nothing. By default it runs inside the control plane process.
- **Runner.** Runs the steps of one job inside the pod, with a token for that one job. The setting `network` decides what it can reach on the network. See [`network`](/reference/tenant-config#network).
- **Store.** Keeps the evidence trail and each tenant's state.

The engine is the coding-agent program that a specialist runs on. It runs inside the runner's pod and is not a part of Daggry.

Every connection goes out from the pod. Nothing dials into a pod. If a runner stops responding, Daggry deletes its pod and starts a new one from the last sealed change. See [The parts and where they run](/guide/concepts/parts).
:::

::: details Do I need to install validators?
No. A project defines its validators in `.daggry/project.yaml`, and a catalog holds the ones that several projects share. The three validators that Daggry ships, `daggry/coverage`, `daggry/no_regression` and `daggry/fails_on_baseline`, need no setup. See [Add a validator](/guide/how-to/add-a-validator).
:::

## Upgrade

Upgrade when you have new images. Runs that are in progress keep their old ones.

1. Build the new images and push them to your registry.
2. Install the chart again with the same values and the new digests.
3. Wait for the rollout, as in the first install.

The chart keeps the generated tokens across upgrades, so the CLI variables stay valid. The control plane has one replica and is recreated on upgrade, because the data volume attaches to one pod at a time. The evidence trail survives on the volume.

Next, [set up a tenant](/guide/how-to/set-up-a-tenant) to say who can approve and what starts a run.
