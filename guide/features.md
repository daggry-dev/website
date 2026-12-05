# What it does

An agent left alone can skip a step, pass its own work or work all night on something that will not pass.
Daggry has seven features. Each one removes one of those problems and adds something to the evidence trail.

## The seven features

<FeatureGrid />

### 1. Workflows

A workflow is a file of steps. Each step says what does the work, what it needs, what it makes and what must pass on the result. The agent follows the file and cannot change it. The trail pins the digest of the workflow when the run starts.

Read more: [Write a workflow](/guide/how-to/write-a-workflow)

### 2. Specialists

A specialist is a named agent your team defines once, as a folder with its engine, its instructions and its skills. A step names a specialist and holds no instructions of its own. Every record of an agent's step carries the specialist and the digest of its folder.

Read more: [Add the team](/guide/how-to/set-up-a-project#add-the-team)

### 3. Validators

A validator decides whether work passes: a command you declare, a model under a rubric a person approved, or a person you ask. A limit is a validator that decides on a number, such as the lines a run has added and removed. A named list of validators lets every step that needs the same set name it once. The trail holds a measurement, a verdict or an approval for each.

Read more: [Add a validator](/guide/how-to/add-a-validator)

### 4. Approvals

A step lists what must pass on its work in `approvals`. Where you name a person, the run stops and asks. The approval is bound to the digest of the exact plan or change the person saw. See [Approvals](/reference/approvals).

Read more: [Ask a person](/guide/how-to/add-a-validator#ask-a-person)

### 5. Protected paths

An agent cannot change its validators, its instructions or its limits. If a step changes a protected path, Daggry puts the file back and records it.

Read more: [What an agent cannot change](/guide/concepts/protection)

### 6. Catalogs

A catalog holds what several projects share: workflows, specialists, commands, validators (including named lists) and kinds. A project uses an entry by its reference, such as `org/devgate`: the alias your tenant gave the catalog, a slash and the name of the entry. The trail pins the digest of every definition a run used.

Read more: [Share a team and its validators across projects](/guide/how-to/use-a-catalog)

### 7. Evidence trail

Every result is a signed record, linked to the one before it. Agents work in runners that never hold the signing key, so no agent can write a record. `daggry verify` checks the whole trail again on your own machine.

Read more: [Why you can trust a run](/guide/concepts/trust) and [The evidence trail](/reference/evidence-trail)

Next, [run your first workflow](/guide/getting-started).
