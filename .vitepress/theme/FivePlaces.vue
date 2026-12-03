<script setup lang="ts">
import DgArrow from './DgArrow.vue'
import DgIcon from './DgIcon.vue'

// The five places, from the top down: who owns each and where it lives.
const places = [
  { t: 'Platform', who: 'A release of Daggry', where: 'What ships with Daggry', icon: 'stack' },
  { t: 'Tenant config', who: 'The tenant admin', where: 'One YAML document in the control plane', icon: 'doc' },
  { t: 'Catalog', who: 'A publisher: your organisation or a third party', where: 'A workspace at a pinned digest', icon: 'doc' },
  { t: 'Project config', who: 'The project owner', where: '.daggry/project.yaml in the repository', icon: 'doc' },
  { t: 'Workflow file', who: "The workflow's author", where: '.daggry/workflows/<name>.yaml, or a catalog entry', icon: 'doc' },
]

const label =
  'The five places that feed a run, from the top down. ' +
  places.map((p) => `${p.t}: owned by ${p.who.charAt(0).toLowerCase()}${p.who.slice(1)}. ${p.where}.`).join(' ') +
  ' A lower place can only narrow what a higher place allows. Only a person widens a rule, and the act is sealed. An agent can change none of the five.'
</script>

<template>
  <figure class="dgm cfg">
    <div class="dg-body">
      <div class="lay" role="img" :aria-label="label">
        <ol class="places">
          <li v-for="p in places" :key="p.t" class="dg-node cool place">
            <b><DgIcon :name="p.icon" />{{ p.t }}</b>
            <span class="who"><DgIcon name="person" />{{ p.who }}</span>
            <span>{{ p.where }}</span>
          </li>
        </ol>
        <DgArrow hot />
        <div class="dg-node warm run">
          <span class="dg-who">feeds</span>
          <b>A run</b>
          <span>A run uses all five places.</span>
          <span class="rule">A lower place can only narrow what a higher place allows.</span>
          <span>Only a person widens a rule, and the act is sealed.</span>
          <span class="dg-chip"><DgIcon name="lock" />no agent can change them</span>
        </div>
      </div>
    </div>
    <figcaption class="cap">
      The five places, from the top down. A release of Daggry owns the platform. The tenant admin owns the
      tenant config, one YAML document in the control plane. A publisher owns a catalog, a workspace at a pinned
      digest. The project owner owns the project config, <code>.daggry/project.yaml</code> in the repository. The
      workflow's author owns the workflow file. A run uses all five. A lower place can only narrow what a higher
      place allows, only a person widens a rule, and an agent can change none of them.
    </figcaption>
  </figure>
</template>

<style scoped>
.lay { display: grid; grid-template-columns: minmax(0, 3fr) auto minmax(0, 2fr); gap: 10px; align-items: stretch; }
.dgm .places { list-style: none; counter-reset: p; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.dgm .places li { counter-increment: p; margin: 0; }
.dg-node b { display: flex; align-items: center; gap: 7px; }
.dg-node b svg { color: var(--dg-edge-hot); }
.places li b::after { content: counter(p); margin-left: auto; font-family: var(--vp-font-family-mono); font-size: 11px; font-weight: 400; color: var(--dg-muted); }
.dg-node .who { display: flex; align-items: flex-start; gap: 6px; color: var(--dg-ink); }
.who svg { margin-top: 3px; width: 12px; height: 12px; }
.run { justify-content: center; }
.run .rule {
  margin: 6px 0; padding: 5px 10px; border-radius: 8px; font-size: 12.5px; line-height: 1.5;
  background: var(--dg-surface); border: 1px solid var(--dg-warm-stroke); color: var(--dg-ink);
}
.dg-chip { align-self: flex-start; margin-top: 4px; }
.cap code { font-size: .85em; }
@container dgm (max-width: 560px) {
  .lay { grid-template-columns: minmax(0, 1fr); }
  .lay > .dg-arrow { justify-self: center; transform: rotate(90deg); }
}
</style>
