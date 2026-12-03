# What it does

An agent left alone can skip a step, pass itself or work all night on something that will not pass.
Daggry has seven features. Each one removes one of those problems and adds something to the evidence trail.
Read this page to learn the seven names; the rest of the site uses them.

## The seven features

Each feature removes one problem. The sections name the feature, say what it does and say what it leaves in the trail.

<FeatureGrid />

### 1. Workflows

You describe the work as a file of steps. Each step says what does it, what it needs, what it makes and what must pass on the result. The agent follows the file and cannot change it. The trail pins the digest of the workflow when the run starts, so you know which file the run followed.

Read more: [Write a workflow](/guide/how-to/write-a-workflow)

### 2. Specialists

A specialist is a named agent your team defines once, as a folder with its engine, its instructions and its skills. A workflow step names a specialist and holds no instructions of its own. The trail records the specialist and the digest of its folder on every record of an agent's step.

Read more: [Add the team](/guide/how-to/set-up-a-project#add-the-team)

### 3. Validators and checks

Code decides whether work passes; an agent never decides on its own work. A validator is a command you declare: it measures the work, and a judge decides whether the work passes. A check is a name for a list of validators and judges, so every step that needs the same list names it once. The trail holds a measurement for each validator and a verdict for each decision.

Read more: [Add a validator](/guide/how-to/add-a-validator) and [Add a check](/guide/how-to/add-a-check)

### 4. Approvals

A step lists everything that must pass on its work: code first, people last. Where you name a person, the run stops and asks, and only after the code before them has passed. The trail holds the approval, bound to the digest of the exact plan or change the person saw. A new version needs a new yes.

Read more: [Ask a person to approve](/guide/how-to/add-an-approver)

### 5. Protected paths

An agent cannot change its validators, its instructions or its limits. If a step changes a protected path, Daggry puts the file back. The trail records each restored path.

Read more: [What an agent cannot change](/guide/concepts/protection)

### 6. Catalogs

A catalog holds what several projects share: workflows, specialists, validators and checks, each with a version. A project uses an entry by its name and version, such as `devgate@3`. The trail pins the digest of every definition a run used, so you know which version judged the work.

Read more: [Share a team and its checks across projects](/guide/how-to/use-a-catalog)

### 7. Evidence trail

Every result is a signed record, linked to the one before it, and each record names the records it builds on. Agents work in throwaway runners that never hold the signing key, so no agent can write a record. One command, `daggry verify`, checks the whole trail again on your own machine.

Read more: [Why you can trust a run](/guide/concepts/trust) and [The evidence trail](/reference/evidence-trail)

Next: [Run your first workflow](/guide/getting-started)
