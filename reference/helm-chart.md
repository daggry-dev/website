# Helm chart values

Install the Daggry chart with its defaults on a first cluster. Set a value from this page only when you must change it, or to run the launcher in its own pod. For the steps, follow [Install Daggry](/guide/how-to/deploy).

The chart holds what is true of the installation. How a tenant's factory works is in the [Tenant config](/reference/tenant-config): the groups, the limits, the private registries and each engine's credential. A tenant cannot change how Daggry leases a job and replaces a pod: those are the four job values below. The chart also decides where the signing key and the evidence trail are kept: both stay with the control plane, on its data volume, and never enter a runner.

## Chart values

Set only the values you need to change. A pod start is never an attempt of a step: see [Pod starts](/reference/workflow-rules#pod-starts).

| Key | Default | Meaning |
|---|---|---|
| `images.controlPlane` | placeholder | Control-plane and launcher image, by digest |
| `images.runner` | placeholder | The image that holds the runner, by digest, for `amd64` and `arm64`. The launcher copies the runner from it onto the `cache` claim of each project, as [The run pod](/reference/platform#the-run-pod) says. A project that names no `image` runs in it too |
| `imagePullSecrets` | `[]` | Names of the Secrets that the cluster uses to pull the chart's images from a private registry. The control plane, the launcher and every runner pod use them. The chart copies each Secret into the runner namespace |
| `controlPlane.port` | `8080` | API port of the Service and probes |
| `controlPlane.url` | `""` | In-cluster URL the runners use. Empty means the Service's cluster address |
| `storage.className` | `local-path` | Storage class of the data volume |
| `storage.size` | `1Gi` | Size of the data volume |
| `launcher.separatePod` | `false` | `true` runs the launcher as its own pod |
| `runner.namespace` | `daggry-runners` | The namespace where runner pods run, apart from the namespace that holds the Secrets. The chart creates it |
| `runner.storageClass` | `local-path` | Storage class of the `cache` claim that the control plane creates for each project |
| `runner.cacheSize` | `10Gi` | Size of the `cache` claim of each project |
| `runner.workspaceSize` | `20Gi` | Size limit of the `workspace` volume of a run pod |
| `runner.startTimeout` | `10m` | How long a run pod can take to reach `Running`, image pull included. A pod that takes longer counts as a failed start and costs one pod start |
| `runner.resources` | requests `cpu: 2`, `memory: 4Gi`; limits `cpu: 4`, `memory: 8Gi` | Resource requests and limits of the `runner` container, sized for a Rust build. A command that runs out of memory ends with `error`, so raise the limit for a larger build |
| `runner.podSecurity` | `restricted` | The Pod Security profile of the runner namespace. Runner pods run as a non-root user, with `automountServiceAccountToken: false`, and the namespace enforces the `restricted` profile. No container is privileged. See [The run pod](/reference/platform#the-run-pod) |
| `jobs.leaseSeconds` | `60` | How long a runner holds the job of a run before the lease lapses |
| `jobs.maxAttempts` | `3` | The most pod starts of one run, the first included. The count restarts only when a parked run is resumed. What counts as a start is in [Pod starts](/reference/workflow-rules#pod-starts). `3` allows two replacements after a lost pod, a lost lease, a service that is not ready or an `error`. A run that needs one more ends `failed` with `attempts-exhausted` and the reason `failed`, except after a provider failure: then the run is parked |
| `jobs.retryBackoffSeconds` | `30` | The wait before a replacement pod starts after a lapsed lease |
| `jobs.parkingTimeoutSeconds` | `86400` | The longest a run stays `parked` before it ends `failed` with `parking-expired` |
| `tokens.tenantToken` | `""` | The tenant token, for everything. Empty means generate one on first install |
| `tokens.readToken` | `""` | The read token, for readers: it can read runs, status, logs, show, usage, export and verify, and nothing else. Empty means generate one on first install |
| `tokens.launcherToken` | `""` | Launcher token. Empty means generate one on first install |
| `github.secret` | a Secret name | Secret that holds the GitHub App ID and key |
| `secrets` | `{}` | A map from a variable name to its value. Every key becomes an environment variable of the control plane. See [Secrets](#secrets) |
| `github.installation` | `""` | App installation ID. Empty means look it up per repository |
| `github.pollSeconds` | `30` | How often Daggry reads GitHub for new events. The default needs no inbound port. See [Install Daggry](/guide/how-to/deploy#how-daggry-learns-what-happens-on-github) |
| `github.api` | `""` | GitHub API root. Empty means the public GitHub API |
| `resources` | `{}` | Resource requests and limits for the control plane |

A restart of the control plane, by `helm upgrade` or by a change of a secret, leaves running and waiting pods alone. The new control plane finds them again by the label `daggry.dev/run`, adopts them and renews their leases. The restart costs no pod start.

The `github.*` values are for software projects, where the workspace is a git repository on GitHub. See [Workspaces and work items](/reference/project-config#workspaces-and-work-items).

## Tokens

Give the tokens with `--set-string`, not `--set`. If you leave them empty, the chart generates 40-character tokens on first install and keeps them on upgrade. Hand the tenant token to the people who run `daggry tenant apply`, out of band, and hand the read token to everyone who only reads. Nobody needs the right to read a Kubernetes Secret to use Daggry: the people who install it read the tokens once and pass them on.

## Secrets

A secret is an environment variable of the control plane. Set it in the `secrets` map, from a variable name to its value. The chart builds one cluster Secret from the map and exposes every key to the control plane as an environment variable.

```yaml
secrets:
  MODEL_CREDENTIAL: <value>
  NPM_TOKEN: <value>
```

Configs name a variable and never hold a value: `credential` in the tenant config, and `env` of a command. The values file holds secrets, so keep it out of git and pass it with `--values` or `--set-file` from a protected place. To change a secret, change the map and run `helm upgrade`: the control plane restarts and reads the new value. Names that start with `DAGGRY_` are reserved. See [Secrets](/reference/project-config#secrets) for how a command receives one.

## What the chart creates

The chart creates these objects. It never creates the Secret that `github.secret` names. You create that Secret yourself.

- One control-plane Deployment with a single replica, a Service and a data volume. The egress proxy is part of the control plane, and its endpoint is the same Service at `controlPlane.url`.
- Three token Secrets (tenant, read and launcher), and one Secret that holds the `secrets` map.
- The runner namespace, with the Pod Security label of `runner.podSecurity`.
- The RBAC of the control plane and, with `launcher.separatePod=true`, of the launcher: the rights in [Run the launcher in its own pod](#run-the-launcher-in-its-own-pod).
- A NetworkPolicy in the runner namespace that denies every inbound connection to a runner pod and allows egress.

## Keep runners apart from the Secrets

A runner pod runs code that an agent wrote or that a project defines, so it must not sit next to a Secret. The chart takes three steps.

- **Another namespace.** Runner pods run in `runner.namespace`. The Secrets of the release stay in the release namespace.
- **No service-account token, and a restricted profile.** Every runner pod runs as a non-root user (see [The run pod](/reference/platform#the-run-pod)) with `automountServiceAccountToken: false`, under the profile that `runner.podSecurity` names. A runner cannot call the Kubernetes API.
- **No inbound connections.** Nothing connects in to a runner pod. Egress is open, so a runner can reach any host.

The runner namespace holds no Secret of the release. It holds the copies of the image pull secrets, which the cluster uses to pull images and no container mounts. A runner holds a read-only clone token for its workspace, the token of its one job, the address of the proxy and the variables that the commands of its job name in `env`, and nothing else. See [The parts and where they run](/guide/concepts/parts#what-each-part-holds).

## Run the launcher in its own pod

The launcher is the program that turns each run into a pod, watches it and deletes it when the run ends. By default it runs in the control-plane process. Run it in its own pod when the control plane must hold no right to create pods.

With `launcher.separatePod=true`, each pod holds only what it needs.

| Pod | Holds |
|---|---|
| Launcher | A separate Deployment with the rights to create, get, list, watch and delete pods, to create and delete Secrets, and to create, get and delete persistent volume claims, in the runner namespace only. A holder of the right to create pods can mount any Secret that is in the namespace of those pods. That is why the runner namespace holds no Secret of the release. |
| Control plane | No service-account token, and only the hash of the launcher token. |

## Next steps

Next, read how formats are named and versioned in [Formats and versioning](/reference/open-formats).
