# Prepare images for your stack

A runner starts from an image, and a step runs only the tools that image holds.
Register an image for your stack, label its tools, and let the project ask for them by label.
Follow this page when your project is in Python, Node or Java and the first `setup` fails on a missing tool.

The files are illustrative. A label is a string that an image declares. Daggry does not interpret it: a project's `tools` must be labels that the chosen image declares.

## Give a stack an image

An image holds the tools of one stack. Register it in the tenant config, with its digest and its labels, and choose it for a repository with the setting `image`. A project then lists the labels it needs in `tools`, and a run is refused at its start when the image lacks one.

```yaml
# the tenant config (excerpt)
images:
  python: { image: "registry.example/runner-python@sha256:<digest>", tools: [python-3.12, uv] }
  node:   { image: "registry.example/runner-node@sha256:<digest>",   tools: [node-22, pnpm-9] }
  java:   { image: "registry.example/runner-java@sha256:<digest>",   tools: [jdk-21, gradle-8] }
```

Replace `<digest>` with the digest of the image you pushed to your registry. For the keys, see [`images`](/reference/tenant-config#images).

## Install the dependencies

`setup` prepares a fresh copy of the workspace before the first validator. A step reaches the network only when it asks, so the install asks for the package hosts and nothing else. A list of hosts is all that the install may reach. A step that needs `open` can reach any host, and the tenant's permit must allow it. Validators run later, on a clean copy of the workspace as `setup` left it, with no network, so `setup` must install everything that a test needs.

### Python

```yaml
format: daggry/project@1

tools: [python-3.12, uv]
setup: [project/sync]

areas:
  src:    { paths: ["src/**"] }
  tests:  { paths: ["tests/**"] }
  config: { paths: ["pytest.ini", "tox.ini", ".coveragerc", "**/conftest.py", "ruff.toml"] }
  manifests: { paths: ["pyproject.toml", "uv.lock"] }

commands:
  sync:       { run: [uv, sync, --frozen], needs: { network: [pypi.org, files.pythonhosted.org] } }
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

Use the same project config as for Python, with `tools: [node-22, pnpm-9]`, `install` as `[pnpm, install, --frozen-lockfile]` with `needs.network: [registry.npmjs.org]`, and a test command that writes `reports/junit.xml`.

Write each test so that the module under test is imported inside the test, with a dynamic `import()`. A module that does not exist yet then fails as a test case, and the case name carries the criterion id. An `import` at the top of the file fails the whole file, and no finding carries an id.

### Java

Gradle and Maven write one XML file for each test class, and the `junit` format reads one file. Run the tests through a script that writes the single file `reports/junit.xml`. Until you have one, use `report: exit-code`.

```yaml
format: daggry/project@1

tools: [jdk-21, gradle-8]
setup: [project/prepare]

areas:
  src:    { paths: ["src/main/**"] }
  tests:  { paths: ["src/test/**"] }
  config: { paths: ["settings.gradle.kts", "gradle.properties"] }
  manifests: { paths: ["build.gradle.kts", "gradle.lockfile"] }

commands:
  prepare:   { run: [gradle, --no-daemon, --console=plain, classes], needs: { network: [services.gradle.org, plugins.gradle.org, repo.maven.apache.org] } }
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

`setup` installs from the lock file and stays frozen. To add a dependency, give one specialist a `needs.network` that names the registry host and `writes: [project/manifests]`, or open a pull request yourself first. See [Protected paths](/reference/protected-paths#enforcement).

## Next steps

- [Start with a team](/guide/how-to/start-with-a-team)
