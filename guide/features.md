# What it does

An agent left alone can skip a step, pass its own work or work all night on something that will not pass.
Daggry has seven features. Each one removes one of those problems and adds something to the evidence trail.

## The seven features

<FeatureGrid />

### 1. Workflows

A workflow is a file of steps. Each step says what does the work, what it needs, what it makes and what must pass on the result. The agent follows the file and cannot change it.

Read more: [Write a workflow](/guide/how-to/write-a-workflow)

### 2. Specialists

A specialist is a named agent your project defines once, as a folder with its engine, its instructions and its skills. A step names a specialist and holds no instructions of its own.

Read more: [Add the crew](/guide/how-to/set-up-a-project#add-the-crew)

### 3. Validators

A validator decides whether work passes: a command you declare, a model under a rubric a person approved, or a person you ask. A limit is a validator that decides on a number, such as the lines a run has added and removed.

Read more: [Add a validator](/guide/how-to/add-a-validator)

### 4. Approvals

A step lists what must pass on its work in `approvals`. Where you name a person, the run stops and asks.

Read more: [Ask a person](/guide/how-to/add-a-validator#ask-a-person)

### 5. Protected paths

An agent cannot change its validators, its instructions or its limits. If a step changes a protected path, Daggry puts the file back and records it.

Read more: [What an agent cannot change](/guide/concepts/protection)

### 6. Catalogs

A catalog holds what several projects share: workflows, specialists, commands, validators (including named lists) and kinds. A project uses an entry by its reference, such as `org/devgate`.

Read more: [Share a crew and its validators across projects](/guide/how-to/use-a-catalog)

### 7. Evidence trail

Every result is a signed record, linked to the one before it. `daggry verify` checks the whole trail again on your own machine.

Read more: [Why you can trust a run](/guide/concepts/trust) and [The evidence trail](/reference/evidence-trail)

Next, [run your first workflow](/guide/getting-started).
