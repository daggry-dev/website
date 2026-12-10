<script setup lang="ts">
import { withBase } from 'vitepress'
import { ref, onMounted } from 'vue'
import { SIGNUP_OPEN } from './features'

// Mobile Safari stalls a video that declares its captions track in the markup,
// so the track is added after the video's metadata has loaded.
const film = ref<HTMLVideoElement | null>(null)
onMounted(() => {
  const v = film.value
  if (!v) return
  const add = () => {
    const t = document.createElement('track')
    t.kind = 'captions'
    t.srclang = 'en'
    t.label = 'English'
    t.src = withBase('/film/daggry-explainer.vtt') + '?v=8'
    v.appendChild(t)
  }
  if (v.readyState >= 1) add()
  else v.addEventListener('loadedmetadata', add, { once: true })
})

const proof = [
  { t: 'A changed record shows', d: 'Every result is signed and linked to the one before. Change one byte, and daggry verify shows where.', l: '/guide/concepts/trust' },
  { t: 'Validators decide', d: 'A validator decides what passes, and an agent cannot persuade it. It is code, a model under a rubric a person approved, or a person.', l: '/guide/how-to/add-a-validator' },
  { t: 'Formats are public', d: 'Read and verify the trail with your own tools.', l: '/reference/open-formats' },
]
// The five open formats: four kinds of file you write, and the evidence trail Daggry writes.
const formats = [
  { t: 'Workflow', d: 'The steps of a piece of work: what each one makes and what must pass on it.', l: '/guide/how-to/write-a-workflow' },
  { t: 'Project config', d: 'What the names mean in one project: its team, its validators and what to protect.', l: '/guide/how-to/set-up-a-project' },
  { t: 'Catalog', d: 'What several projects share, such as a team or a set of validators.', l: '/guide/how-to/use-a-catalog' },
  { t: 'Tenant config', d: 'Who can say yes, what starts a run and where a person must approve.', l: '/guide/how-to/set-up-a-tenant' },
  { t: 'Evidence trail', d: 'Every result, signed and linked. Daggry writes it.', l: '/guide/concepts/trust' },
]
// Each chip links to its example's heading on the examples page (VitePress heading slugs), or to `h` when the example has a page of its own.
const kinds: { t: string; a: string; h?: string }[] = [
  { t: 'Review a document', a: 'review-a-document' },
  { t: 'Refresh and publish data', a: 'refresh-and-publish-data' },
  { t: 'Ship a change from an issue', a: 'ship-a-change-from-an-issue', h: '/guide/how-to/issue-to-pr' },
  { t: 'Write a sourced report', a: 'write-a-sourced-report' },
  { t: 'Process a list of items', a: 'process-a-list-of-items' },
  { t: 'Migrate files in batches', a: 'migrate-files-in-batches' },
  { t: 'Update documentation', a: 'update-documentation', h: '/guide/how-to/autonomy' },
  { t: 'Verify a release', a: 'verify-a-release' },
  { t: 'Audit and report', a: 'audit-and-report' },
]

// The example workflow nightly_export, whole: one command step and the validator that must pass on what it wrote.
// Valid against public/schemas/workflow.json. Split into key/value pieces for colouring.
const snippet: { k?: string; v?: string; p?: string }[][] = [
  [{ k: 'format' }, { p: ': ' }, { v: 'daggry/workflow@1' }],
  [{ k: 'workflow' }, { p: ':' }],
  [{ p: '  ' }, { k: 'name' }, { p: ': ' }, { v: '"nightly export"' }],
  [{ p: '  ' }, { k: 'purpose' }, { p: ': ' }, { v: '"Produce the nightly export and verify it."' }],
  [{ p: '  ' }, { k: 'inputs' }, { p: ':  []' }],
  [{ p: '  ' }, { k: 'outputs' }, { p: ': [' }, { v: 'daggry/change' }, { p: ']' }],
  [{ p: '  ' }, { k: 'steps' }, { p: ':' }],
  [{ p: '    ' }, { k: 'run_export' }, { p: ':' }],
  [{ p: '      ' }, { k: 'uses' }, { p: ': ' }, { v: 'daggry/command' }],
  [{ p: '      ' }, { k: 'runs' }, { p: ': ' }, { v: 'project/export_data' }],
  [{ p: '      ' }, { k: 'produces' }, { p: ': [' }, { v: 'daggry/change' }, { p: ']' }],
  [{ p: '      ' }, { k: 'approvals' }, { p: ': [' }, { v: 'project/export_matches' }, { p: ']' }],
]

const doors = [
  { t: 'Understand it', time: '10 minutes', d: 'Read the story of one night, then what you can use Daggry for.', l: '/guide/' },
  { t: 'See a first run', time: 'Hands on', d: 'A small workflow, your approval and a verified trail.', l: '/guide/getting-started' },
  { t: 'See the roadmap', time: '2 minutes', d: 'The three waves, and the points the design leaves open.', l: '/roadmap' },
]
</script>

<template>
  <div class="dg">
    <section class="hero">
      <div class="glow" aria-hidden="true" />
      <img class="mark" :src="withBase('/logo.svg')" alt="" />
      <p class="eyebrow">Daggry · Danish for dawn</p>
      <h1>Agents do the work.<br /><em>Code decides.</em></h1>
      <p class="lede">
        Agents can work all night, and talk with you on the issue while they do. Daggry has validators
        decide whether each finished step passes, and signs the result into a trail you can verify yourself.
      </p>
      <p class="lede">
        Daggry is a factory kit. You set it up as your own factory, for any work where a script can tell pass from fail.
      </p>
      <div class="cta">
        <a class="btn primary" :href="withBase('/guide/')">See one night</a>
        <a class="btn" :href="withBase('/guide/getting-started')">See a first run</a>
      </div>
    </section>

    <Signup v-if="SIGNUP_OPEN" />

    <section class="wide">
      <p class="eyebrow">A short film</p>
      <h2>One criterion, <em>from the plan to the review</em>.</h2>
      <figure class="film">
        <video
          ref="film"
          controls playsinline preload="metadata"
          width="1920" height="1080"
          :src="withBase('/film/daggry-explainer.mp4') + '?v=8'"
          :poster="withBase('/film/daggry-explainer-poster.jpg') + '?v=8'"
          aria-label="A film of 90 seconds with narration, music and optional captions. It says why an agent's own report is not enough, then shows how code decides on the work, how every result is signed into an evidence trail, how a workflow orders its steps, and how one acceptance criterion links to its test, its verdict and the pull request."
        ></video>
      </figure>
    </section>

    <section class="wide">
      <p class="eyebrow">The problem</p>
      <h2>A night of work, and <em>only its word</em> for it.</h2>
      <p class="sub">
        By morning, all you have is the agent's own report.
      </p>
      <Compare />
      <p class="more"><a :href="withBase('/guide/why')">Why use it</a></p>
    </section>

    <section class="wide">
      <p class="eyebrow">Overnight</p>
      <h2>Go to bed. Wake at <em>daggry</em>.</h2>
      <p class="sub">
        A software example: you label an issue, and it becomes a pull request. You agree the plan with the team in
        plain replies on the issue. One agent writes a test for every criterion, and Daggry shows that each test fails.
        Another works until they pass, and Daggry runs them again on the sealed change. If a machine dies at 03:00, a new
        pod starts from the last sealed change. You review the pull request, and your reply is part of the trail.
      </p>
      <Overnight />
    </section>

    <section class="wide">
      <p class="eyebrow">How it works</p>
      <h2>Describe it once. <em>Validate every step.</em></h2>
      <p class="sub">
        A workflow is a short file: the steps, what must pass on each one, and the moments a person decides.
        Daggry runs on your own cluster.
      </p>
      <HowItWorks />
      <p class="more">
        <a :href="withBase('/guide/features')">What it does</a>
        <a :href="withBase('/guide/how-it-works')">How it works</a>
      </p>
    </section>

    <section class="wide">
      <p class="eyebrow">Parts and open formats</p>
      <h2>A factory kit, <em>not one machine</em>.</h2>
      <p class="sub">
        Four parts, each with one job. You set the kit up as your own factory, and you can replace any part.
        Four kinds of file and one trail: you write the workflow, the project config and the tenant config, and can
        share a catalog. Daggry writes the evidence trail. All five formats are published, so your own tools can
        read them.
      </p>
      <KitDiagram />
      <div class="proof five">
        <a v-for="f in formats" :key="f.t" class="card" :href="withBase(f.l)">
          <h3>{{ f.t }}</h3>
          <p>{{ f.d }}</p>
        </a>
      </div>
      <p class="more">
        <a :href="withBase('/guide/how-it-works')">See the parts</a>
        <a :href="withBase('/guide/configure')">Configure Daggry</a>
        <a :href="withBase('/guide/how-to/add-a-validator')">Add a validator</a>
      </p>
    </section>

    <section class="wide">
      <p class="eyebrow">Proof, not promises</p>
      <h2>Trust the <em>trail</em>, not the agent.</h2>
      <p class="sub">
        This is what you read in the morning: every step, what passed and who decided, and a link to the record before.
      </p>
      <MorningTrail />
      <div class="proof">
        <a v-for="p in proof" :key="p.t" class="card" :href="withBase(p.l)">
          <h3>{{ p.t }}</h3>
          <p>{{ p.d }}</p>
        </a>
      </div>
      <p class="honest">
        A seal proves that a validator decided on the result and that the record is unchanged. It does not prove that you chose
        the right validators.
        <a :href="withBase('/guide/concepts/trust')">Read the limits</a>
      </p>
    </section>

    <section class="wide">
      <p class="eyebrow">What you can use it for</p>
      <h2>If a script can tell pass from fail, <em>Daggry can run it</em>.</h2>
      <p class="sub">
        Software, a document review, a data refresh, an audit. This example needs no agent: it runs a script, and a
        validator must pass on what the script wrote.
      </p>
      <div class="work">
        <ul class="chips">
          <li v-for="k in kinds" :key="k.a"><a :href="withBase(k.h ?? `/guide/how-to/workflow-patterns#${k.a}`)">{{ k.t }}</a></li>
        </ul>
        <figure class="code">
          <pre tabindex="0" aria-label="Example workflow file"><code><template v-for="(line, i) in snippet" :key="i"><span v-for="(s, j) in line" :key="j" :class="s.k ? 'k' : s.v ? 'v' : 'p'">{{ s.k ?? s.v ?? s.p }}</span>{{ '\n' }}</template></code></pre>
          <figcaption>A complete workflow. It names a command and a validator. Both are defined in the project config, where the run cannot change them.</figcaption>
        </figure>
      </div>
      <p class="more"><a :href="withBase('/guide/use-cases')">See the nine examples</a></p>
    </section>

    <section class="wide">
      <p class="eyebrow">Where to start</p>
      <h2>Three ways <em>in</em>.</h2>
      <div class="doors">
        <a v-for="d in doors" :key="d.t" class="door" :href="withBase(d.l)">
          <span class="time">{{ d.time }}</span>
          <h3>{{ d.t }}</h3>
          <p>{{ d.d }}</p>
        </a>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* VPHomeContent already pads 24 / 48 / 64px, so .dg adds no gutter of its own below 960px. */
.dg { max-width: 1080px; margin: 0 auto; padding: 0 24px 120px; text-align: left; }
.hero { position: relative; text-align: center; padding: 120px 0 140px; }
/* Never wider than the viewport, so it cannot cause sideways scrolling
   (.VPContent.is-home clips as a backstop). */
.glow {
  position: absolute; left: 50%; top: 20px; transform: translateX(-50%);
  width: min(900px, 100vw); height: min(620px, 130vw);
  z-index: -1; filter: blur(30px); pointer-events: none;
  background:
    radial-gradient(closest-side at 50% 60%, var(--dg-glow-amber), transparent 70%),
    radial-gradient(closest-side at 22% 40%, var(--dg-glow-sky), transparent 70%),
    radial-gradient(closest-side at 80% 35%, var(--dg-glow-rose), transparent 70%);
}
.mark { width: clamp(64px, 14vw, 84px); margin: 0 auto 36px; display: block; }
.eyebrow { font-size: .78rem; letter-spacing: .18em; text-transform: uppercase; color: var(--dg-muted); margin: 0 0 28px; }
.hero h1 {
  font-family: var(--font-display); font-weight: 400; font-size: clamp(2.6rem, 1.2rem + 7vw, 6.2rem);
  line-height: .98; letter-spacing: -0.025em; margin: 0; border: 0; padding: 0;
}
.hero h1 em, .wide h2 em {
  font-style: italic; background: var(--dg-grad-text);
  -webkit-background-clip: text; background-clip: text; color: transparent;
  -webkit-box-decoration-break: clone; box-decoration-break: clone;
}
.hero h1 em { padding-right: .08em; }
.lede { max-width: 580px; margin: 36px auto 0; font-size: clamp(1.02rem, .95rem + .4vw, 1.15rem); line-height: 1.75; color: var(--dg-muted); }
.cta { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; margin-top: 44px; }
.dg .btn {
  display: inline-flex; align-items: center; justify-content: center; min-height: 44px;
  padding: 11px 24px; border-radius: 999px; font-size: .95rem; font-weight: 500; line-height: 1.4;
  border: 1px solid var(--dg-btn-border); color: var(--dg-ink); background: var(--dg-btn-bg);
  text-decoration: none; transition: transform .2s, box-shadow .2s;
}
.dg .btn:hover { color: var(--dg-ink); transform: translateY(-1px); box-shadow: 0 8px 24px -10px var(--dg-btn-shadow); }
.dg .btn:focus-visible, .card:focus-visible, .door:focus-visible, .chips a:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 3px; }
.dg .btn.primary, .dg .btn.primary:hover { background: var(--dg-btn-primary-bg); color: var(--dg-btn-primary-fg); border-color: var(--dg-btn-primary-bg); }

.wide { padding: 90px 0 0; border-top: 1px solid var(--vp-c-divider); }
.wide .eyebrow { margin-bottom: 18px; }
.wide h2 { font-family: var(--font-display); font-weight: 400; font-size: clamp(2rem, 4.6vw, 3.4rem); line-height: 1.05; letter-spacing: -0.02em; margin: 0 0 20px; border: 0; padding: 0; }
.wide h2 em { padding-right: .06em; }
.sub { max-width: 640px; color: var(--dg-muted); line-height: 1.75; font-size: 1.05rem; margin: 0 0 8px; }
.wide + .wide { margin-top: 64px; }

.proof { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; margin-top: 8px; }
/* Five cards: three in the first row, two in the second. */
.proof.five { grid-template-columns: repeat(6, minmax(0, 1fr)); }
.proof.five .card { grid-column: span 2; }
.proof.five .card:nth-child(n + 4) { grid-column: span 3; }
.card, .door { display: block; min-width: 0; padding: 26px; border-radius: 22px; border: 1px solid var(--vp-c-divider); background: var(--dg-btn-bg); text-decoration: none; color: inherit; transition: transform .2s, box-shadow .2s; }
.card:hover, .door:hover { transform: translateY(-2px); box-shadow: 0 14px 34px -18px var(--dg-btn-shadow); }
.card h3, .door h3 { font-family: var(--font-display); font-weight: 400; font-size: 1.6rem; line-height: 1.1; margin: 0 0 10px; letter-spacing: -0.01em; color: var(--dg-ink); }
.card p, .door p { margin: 0; color: var(--dg-muted); line-height: 1.7; font-size: .95rem; }
.honest { max-width: 640px; margin: 28px 0 0; padding-left: 16px; border-left: 2px solid var(--dg-warm-stroke); color: var(--dg-ink); line-height: 1.7; font-size: 1rem; }

.work { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 32px; align-items: start; margin-top: 32px; }
.chips { list-style: none; display: flex; flex-wrap: wrap; gap: 10px; padding: 0; margin: 0; }
.chips li { min-width: 0; max-width: 100%; }
.chips li a { display: block; padding: 9px 16px; border-radius: 999px; font-size: .9rem; border: 1px solid var(--dg-btn-border); background: var(--dg-btn-bg); color: var(--dg-ink); text-decoration: none; transition: transform .2s; }
.chips li a:hover { transform: translateY(-1px); }
.code { margin: 0; min-width: 0; }
.code pre {
  margin: 0; padding: 20px 22px; border-radius: 18px; overflow-x: auto;
  background: var(--dg-code-bg); border: 1px solid var(--dg-surface-stroke);
  font: 13px/1.7 var(--vp-font-family-mono); color: var(--dg-ink);
}
.code pre:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.code code { font: inherit; background: transparent; padding: 0; color: inherit; }
.code .k { color: var(--vp-c-brand-1); }
.code .v { color: var(--dg-ink); }
.code .p { color: var(--dg-muted); }
.code figcaption { margin-top: 10px; font-size: .85rem; line-height: 1.6; color: var(--dg-muted); }
.film { margin: 40px 0 0; }
.film video {
  display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; border-radius: 32px;
  border: 1px solid var(--vp-c-divider); background: var(--vp-c-bg-alt); box-shadow: var(--g-shadow);
}
.film video:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 3px; }
.more { display: flex; flex-wrap: wrap; gap: 8px 24px; margin: 24px 0 0; }
.more a { color: var(--vp-c-brand-1); text-decoration: none; font-weight: 500; }
.more a:hover { text-decoration: underline; text-underline-offset: 3px; }

.doors { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; margin-top: 32px; }
.door { display: flex; flex-direction: column; gap: 10px; }
.door h3 { margin: 0; }
.time { font-size: .82rem; font-weight: 500; color: var(--vp-c-brand-1); }
.door:first-child { background: linear-gradient(135deg, var(--dg-warm-fill), var(--dg-rose-fill)); border-color: var(--dg-warm-stroke); }

@media (max-width: 959px) { .dg { padding-inline: 0; } }
@media (max-width: 880px) { .work { grid-template-columns: minmax(0, 1fr); gap: 24px; } }
@media (max-width: 800px) {
  .proof, .proof.five, .doors { grid-template-columns: minmax(0, 1fr); gap: 14px; }
  .proof.five .card, .proof.five .card:nth-child(n + 4) { grid-column: auto; }
  .hero { padding: 72px 0 90px; }
  .wide { padding-top: 64px; }
  .wide + .wide { margin-top: 48px; }
  .dg { padding-bottom: 80px; }
}
@media (max-width: 480px) {
  .hero { padding: 48px 0 72px; }
  .mark { margin-bottom: 28px; }
  .eyebrow { letter-spacing: .14em; margin-bottom: 22px; }
  .lede { margin-top: 28px; }
  .cta { margin-top: 36px; }
  .cta .btn { flex: 1 1 140px; }
  .card, .door { padding: 22px; border-radius: 18px; }
  .film video { border-radius: 18px; }
  .code pre { padding: 16px; font-size: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .dg .btn, .card, .door, .chips li a { transition: none; }
  .dg .btn:hover, .card:hover, .door:hover, .chips li a:hover { transform: none; }
}
/* Gradient text disappears in forced-colours mode; fall back to system text. */
@media (forced-colors: active) { .hero h1 em, .wide h2 em { background: none; color: CanvasText; } }
</style>
