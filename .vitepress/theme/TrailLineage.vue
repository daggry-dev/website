<template>
  <figure class="dgm">
    <ScrollFrame label="Lineage diagram">
    <svg viewBox="0 0 960 456" role="img" :aria-label="label">
      <defs>
        <marker id="lin-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="arrow"/></marker>
        <marker id="lin-ah-hot" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="arrow hot"/></marker>
      </defs>

      <!-- legend -->
      <path d="M612 52H652" class="edge" marker-end="url(#lin-ah)"/>
      <text x="662" y="56" class="sm">names as a parent: it builds on that record</text>
      <path d="M612 76H652" class="edge hot" marker-end="url(#lin-ah-hot)"/>
      <text x="662" y="80" class="sm">a new version names every input since</text>

      <!-- the two records that open a run -->
      <rect x="20" y="40" width="150" height="56" rx="12" class="box"/>
      <text x="95" y="64" text-anchor="middle" class="md mono">run_lock</text>
      <text x="95" y="82" text-anchor="middle" class="sm">pins the rules</text>
      <rect x="20" y="186" width="150" height="56" rx="12" class="box"/>
      <text x="95" y="210" text-anchor="middle" class="md mono">work_item</text>
      <text x="95" y="228" text-anchor="middle" class="sm">the objective</text>

      <!-- the work: spec, plan, change -->
      <rect x="220" y="150" width="500" height="128" rx="20" class="edge dash"/>
      <text x="236" y="172" class="lbl">The work · each new version names the one before</text>
      <g v-for="w in work" :key="w.t">
        <rect :x="w.x" y="186" width="140" height="56" rx="12" class="cool"/>
        <text :x="w.x + 70" y="210" text-anchor="middle" class="md mono">{{ w.t }}</text>
        <text :x="w.x + 70" y="228" text-anchor="middle" class="sm">{{ w.d }}</text>
      </g>
      <path d="M236 214H173" class="edge" marker-end="url(#lin-ah)"/>
      <path d="M400 214H379" class="edge" marker-end="url(#lin-ah)"/>
      <path d="M564 214H543" class="edge" marker-end="url(#lin-ah)"/>
      <text x="236" y="264" class="sm">A version names what its step consumed. A body, such as project/review, does the same.</text>

      <!-- input -->
      <rect x="400" y="40" width="140" height="56" rx="12" class="warm"/>
      <text x="470" y="64" text-anchor="middle" class="md mono">input</text>
      <text x="470" y="82" text-anchor="middle" class="sm">said in the thread</text>
      <path d="M450 96V147" class="edge" marker-end="url(#lin-ah)"/>
      <text x="442" y="126" text-anchor="end" class="sm">names the version it answers</text>
      <path d="M490 150V99" class="edge hot" marker-end="url(#lin-ah-hot)"/>
      <text x="498" y="126" class="sm">is named by the next</text>

      <!-- approval -->
      <rect x="236" y="330" width="140" height="56" rx="12" class="warm"/>
      <text x="306" y="354" text-anchor="middle" class="md mono">approval</text>
      <text x="306" y="372" text-anchor="middle" class="sm">a person's yes</text>
      <path d="M306 330V281" class="edge" marker-end="url(#lin-ah)"/>
      <text x="314" y="310" class="sm">bound to one version</text>

      <!-- measurement and verdict -->
      <rect x="564" y="330" width="140" height="56" rx="12" class="rose"/>
      <text x="634" y="354" text-anchor="middle" class="md mono">measurement</text>
      <text x="634" y="372" text-anchor="middle" class="sm">a validator's report</text>
      <path d="M634 330V281" class="edge" marker-end="url(#lin-ah)"/>
      <text x="626" y="310" text-anchor="end" class="sm">the version it measured</text>
      <rect x="780" y="330" width="150" height="56" rx="12" class="rose"/>
      <text x="855" y="354" text-anchor="middle" class="md mono">verdict</text>
      <text x="855" y="372" text-anchor="middle" class="sm">a validator's decision</text>
      <path d="M780 358H707" class="edge" marker-end="url(#lin-ah)"/>
      <path d="M855 330V262H723" class="edge" marker-end="url(#lin-ah)"/>
      <text x="863" y="300" class="sm">the version</text>
      <text x="863" y="314" class="sm">it decides on</text>

      <!-- observation -->
      <rect x="780" y="186" width="150" height="56" rx="12" class="box"/>
      <text x="855" y="210" text-anchor="middle" class="md mono">observation</text>
      <text x="855" y="228" text-anchor="middle" class="sm">a delivery, a stale step</text>
      <text x="855" y="160" text-anchor="middle" class="sm">For an effect, it is the version</text>
      <text x="855" y="174" text-anchor="middle" class="sm">of a fact kind: daggry/pull_request</text>
      <path d="M780 214H707" class="edge" marker-end="url(#lin-ah)"/>
      <text x="750" y="204" text-anchor="middle" class="sm">consumed</text>

      <!-- the other order -->
      <path d="M20 420H250" class="chain"/>
      <rect v-for="n in 9" :key="n" :x="-4 + n * 26" y="411" width="18" height="18" rx="4" class="rec"/>
      <text x="270" y="424" class="sm">The other order: every record also links to the record sealed just before it, whatever its kind (prev).</text>
    </svg>
    </ScrollFrame>
    <figcaption class="cap">
      Follow an arrow from a record to a record it names in <code>parents</code>. The run lock and the
      work item name nothing. A spec, a plan and a change each name the versions their step consumed: a spec the work
      item, a plan the spec, a change the plan. A body of a kind your project defines, such as <code>project/review</code>,
      does the same. Each new version also names the version before it and every input sealed since. An input names
      the version it answers. An approval is bound to one version. A measurement names the version it measured, and a
      verdict names the version it decides on and the measurements it decided from. An observation names what it concerns.
      The observation of an effect names the versions the effect step consumed, and it is itself the version of the
      fact kind the effect delivers, such as <code>daggry/pull_request</code>. Apart from this lineage, every record links
      to the one sealed just before it.
    </figcaption>
  </figure>
</template>
<script setup lang="ts">
import ScrollFrame from './ScrollFrame.vue'

const work = [
  { x: 236, t: 'spec', d: 'what must be achieved' },
  { x: 400, t: 'plan', d: 'how it is built' },
  { x: 564, t: 'change', d: 'the work itself' },
]
const label =
  'Lineage of the kinds of record. The run lock and the work item name no parent. A spec, a plan and a change each name the versions their step consumed: a spec names the work item, a plan names the spec and a change names the plan. A body of a kind your project defines, such as project/review, does the same. Each new version also names the version before it and every input sealed since. An input names the version it answers. An approval is bound to one version. A measurement names the version it measured. A verdict names the version it decides on and the measurements. An observation names what it concerns. The observation of an effect names the versions its step consumed, and it is the version of the fact kind the effect delivers, such as daggry/pull_request. Separately, every record links to the record sealed just before it.'
</script>
<style scoped>
.chain { stroke: var(--dg-edge); stroke-width: 1.4; fill: none; }
.rec { fill: var(--dg-surface); stroke: var(--dg-edge-hot); stroke-width: 1.4; }
</style>
