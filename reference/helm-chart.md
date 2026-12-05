# Helm chart values

Install the Daggry chart with its defaults on a first cluster. Set a value from this page only when you must change it, or to run the launcher in its own pod. For the steps, follow [Install Daggry](/guide/how-to/deploy).

The chart holds what is true of the installation. How a tenant's factory works is in the [Tenant config](/reference/tenant-config): the groups, the limits, the runner images and each engine's credential. A tenant cannot change how Daggry leases and retries jobs: those are the four job values below. The chart also decides where the signing key and the evidence trail are kept: both stay with the control plane, on its data volume, and never enter a runner.

## Chart values

Set only the values you need to change. A retry of a job is a new runner that takes over after a crash. It is never an attempt of a step: see [Bounds](/reference/workflow-rules#bounds).

| Key | Default | Meaning |
|---|---|---|
| `images.controlPlane` | placeholder | Control-plane and launcher image, by digest |
| `images.runnerInstall` | placeholder | Runner image, by digest |
| `controlPlane.port` | `8080` | API port of the Service and probes |
| `controlPlane.url` | `""` | In-cluster URL the runners use. Empty means the Service's cluster address |
| `storage.className` | `local-path` | Storage class of the data volume |
| `storage.size` | `1Gi` | Size of the data volume |
| `launcher.separatePod` | `false` | `true` runs the launcher as its own pod |
| `jobs.leaseSeconds` | `60` | How long a runner holds a job before the lease lapses |
| `jobs.maxAttempts` | `3` | The most times one job is started, including the retries after a crash. A job that needs one more fails the run |
| `jobs.retryBackoffSeconds` | Built-in | The wait before a retry of a job starts after a lapsed lease |
| `jobs.parkingTimeoutSeconds` | Built-in | The longest a run stays `parked` before it fails |
| `tokens.tenantToken` | `""` | The tenant token. Empty means generate one on first install |
| `tokens.launcherToken` | `""` | Launcher token. Empty means generate one on first install |
| `github.secret` | a Secret name | Secret that holds the GitHub App ID and key |
| `github.installation` | `""` | App installation ID. Empty means look it up per repository |
| `github.api` | `""` | GitHub API root. Empty means the public GitHub API |
| `resources` | `{}` | Resource requests and limits for the control plane |

The `github.*` values are for software projects, where the workspace is a git repository on GitHub. See [Workspaces and work items](/reference/project-config#workspaces-and-work-items).

## Tokens

Give the tokens with `--set-string`, not `--set`. If you leave them empty, the chart generates 40-character tokens on first install and keeps them on upgrade.

## What the chart creates

The chart creates one control-plane Deployment with a single replica, a Service, a data volume and two token Secrets. It never creates the Secret that `github.secret` names. You create that Secret yourself.

## Run the launcher in its own pod

The launcher is the program that turns each try of a job into a pod, watches it and deletes it when it ends. By default it runs in the control-plane process. Run it in its own pod when the control plane must hold no right to create pods.

With `launcher.separatePod=true`, each pod holds only what it needs.

| Pod | Holds |
|---|---|
| Launcher | A separate Deployment with the rights to create, get, list, watch and delete pods, and to create and delete Secrets, in the release namespace only. It cannot read Secrets. |
| Control plane | No service-account token, and only the hash of the launcher token. |

## Next steps

Next, read how formats are named and versioned in [Formats and versioning](/reference/open-formats).
