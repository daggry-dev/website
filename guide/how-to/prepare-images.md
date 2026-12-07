# Build an image for your stack

A job starts from an image, and a command runs only the tools that image holds.
Build an image for your stack, push it to a registry, and name it in `project.yaml`.
Follow this page when your project is in Python, Node or Java and the first `setup` fails on a missing tool.

The files are illustrative. You need no tenant approval for an image. A private registry is the one tenant entry.

## Build and use an image

An image holds the tools of one stack. To use it:

1. Write a Dockerfile that starts from a base image and installs the tools of your stack.
2. Build the image, give it a tag, and push it to a registry.
3. Name it with `image` in `.daggry/project.yaml`.

```yaml
format: daggry/project@1
image: ghcr.io/acme/runner-python:3.12
setup: [project/sync]
```

The reference is `<origin>/<name>`. `ghcr.io` is the registry host, `acme/runner-python` is the name, and `:3.12` is the tag. Daggry resolves the tag to a digest when the run starts and pins the digest in the run lock, so the trail shows which image a run used. To fix the image yourself, end the reference with `@sha256:<digest>`. For the form, see [Image references](/reference/names#image-references).

A public registry needs nothing else. For an image on Docker Hub, write the host: `docker.io/library/node:22`. The image alone carries the tools, so the project config lists none.

### What the image needs, and what Daggry adds

The image needs a Linux userland that matches the architecture of the cluster, and the tools of your project. It holds no Daggry software. Daggry installs the runner into the pod when a job starts:

1. An init container copies a self-contained runner bundle into a shared volume. The bundle holds the runner program, git and the runtime of the engine.
2. The containers of your image mount that volume read-only and start the bundle as their entrypoint: the runner as the user id 10001, and the agent and the validators as two other users. Daggry sets the users, so an image that runs as root works too. See [The job pod](/reference/platform#the-job-pod).
3. Daggry hands the runner the job token and the job as it starts. The runner needs nothing else to be configured.

The workspace, the home directory and the temporary directory are writable volumes. The runner needs no shell in the image. A command is an argv list, so the image needs `sh` only for a command that you write as `[sh, -c, ...]`. The pod runs under the `restricted` Pod Security profile, and no container is privileged.

A service image, such as a database, is not changed. It keeps its own entrypoint and runs as a sidecar of the pod.

## Register a private registry

An image on a private registry needs a credential. Your tenant admin adds the registry to the tenant config with an alias and the name of the control-plane variable that holds the credential.

```yaml
# the tenant config (excerpt)
registries:
  acme: { host: registry.acme.example, credential: REGISTRY_CREDENTIAL }
```

Use the alias as the origin in the project config: `image: acme/runner-python:3.12`. The document never holds the value. For the keys, see [`registries`](/reference/tenant-config#registries).

### Give a service an image

A project can declare a service, such as a database, that its commands use. A service names its image the same way, and needs no tenant entry. Daggry starts it with the pod of each job, as the previous section describes.

```yaml
services:
  db:
    image: docker.io/library/postgres:16
    ready: [pg_isready, -U, test]
```

See [Add a service](/guide/how-to/set-up-a-project#add-a-service).

## Install the dependencies

`setup` prepares the baseline before the agent step and fills the caches. Validators run later, on a clean copy that reads those caches, so `setup` must install everything that a test needs.

A private package index needs a token. Name the variable in `env` of the `setup` command only, as in `sync: { run: [uv, sync, --frozen], env: [UV_INDEX_PRIVATE_TOKEN] }`. See [Secrets](/reference/project-config#secrets).

### Python

```yaml
format: daggry/project@1

image: ghcr.io/acme/runner-python:3.12
setup: [project/sync]

areas:
  src:    { paths: ["src/**"] }
  tests:  { paths: ["tests/**"] }
  config: { paths: ["pytest.ini", "tox.ini", ".coveragerc", "**/conftest.py", "ruff.toml"] }
  manifests: { paths: ["pyproject.toml", "uv.lock"] }

commands:
  sync:       { run: [uv, sync, --frozen] }
  run_pytest: { run: [uv, run, --frozen, --no-sync, pytest, --junitxml=reports/junit.xml], timeout: 900 }

validators:
  test:
    uses: daggry/command
    runs: project/run_pytest
    report: junit
    report_file: reports/junit.xml
  core: [project/test]

canonical: project/test
protect: [project/config]
```

### Node

Use the same project config as for Python, with `image: ghcr.io/acme/runner-node:22`, `install` as `[pnpm, install, --frozen-lockfile]`, and a test command that writes `reports/junit.xml`.

Write each test so that the module under test is imported inside the test, with a dynamic `import()`. A module that does not exist yet then fails as a test case, and the case name carries the criterion id. An `import` at the top of the file fails the whole file, and no finding carries an id.

### Rust

Use `cargo nextest`, which writes JUnit XML. Add a profile to `.config/nextest.toml` that names the file and runs every test, and run the tests with that profile. The report is `target/nextest/ci/junit.xml`.

```toml
# .config/nextest.toml
[profile.ci]
fail-fast = false

[profile.ci.junit]
path = "junit.xml"
```

The image holds the Rust toolchain and `cargo-nextest`. For the whole project config of a crate, see [A first set for a Rust crate](/guide/how-to/write-a-workflow#a-first-set-for-a-rust-crate). A test of a function that does not exist yet must compile before it can fail: see the Rust rule in [Baseline proof](/reference/validators#baseline-proof).

### Java

Gradle and Maven write one XML file for each test class, and the `junit` format reads one file. Run the tests through a script that writes the single file `reports/junit.xml`. Until you have one, use `report: exit-code`.

```yaml
format: daggry/project@1

image: ghcr.io/acme/runner-java:21
setup: [project/prepare]

areas:
  src:    { paths: ["src/main/**"] }
  tests:  { paths: ["src/test/**"] }
  config: { paths: ["settings.gradle.kts", "gradle.properties"] }
  manifests: { paths: ["build.gradle.kts", "gradle.lockfile"] }

commands:
  prepare:   { run: [gradle, --no-daemon, --console=plain, classes] }
  run_tests: { run: [sh, scripts/test.sh], timeout: 1800 }

validators:
  test:
    uses: daggry/command
    runs: project/run_tests
    report: junit
    report_file: reports/junit.xml
  core: [project/test]

canonical: project/test
protect: [project/config]
```

## Choose what to protect

An agent can write every path that is not protected. Put the files that decide what a pass means in an area, and list the area in `protect`: the test configuration and the build files that set the test task. Keep a manifest that a feature must change, such as `package.json`, `pyproject.toml` or `build.gradle.kts`, and its lock file in an area such as `manifests`, out of `protect`, and run the tool directly in the `run` of a command, as the examples do, instead of through a script that the manifest holds. A script in a writable manifest is a file that an agent can change, and a validator that runs it then runs the agent's version. `build.gradle.kts` holds both the dependencies and the test task, so a writable one can change what a pass means: put it under a limit with `else`, so a person is asked.

`setup` runs at the start of every pod, on the baseline. A specialist that has `writes: [project/manifests]` can add a dependency, and the changed lock file shows in the diff of the pull request. Open a pull request first when a person must decide on a dependency. See [Protected paths](/reference/protected-paths#enforcement).

## Next steps

- [Start with a team](/guide/how-to/start-with-a-team)
