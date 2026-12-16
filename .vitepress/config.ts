import { defineConfig } from 'vitepress'

// GitHub Pages serves the site under /website/; another host serves it at /.
const base = process.env.SITE_BASE ?? '/'

export default defineConfig({
  base,
  title: 'Daggry',
  description: 'A factory kit: set it up as your own factory, where agents do the work, code checks every step, and each result is signed in an evidence trail you can verify yourself.',
  cleanUrls: true,
  srcExclude: ['research/**', 'README.md'],
  // Light and dark, following the OS preference until the reader picks one.
  appearance: true,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}favicon.svg` }],
    ['meta', { name: 'theme-color', content: '#fdfcfb', media: '(prefers-color-scheme: light)' }],
    ['meta', { name: 'theme-color', content: '#16131a', media: '(prefers-color-scheme: dark)' }],
  ],
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Daggry',
    nav: [
      { text: 'Guide', link: '/guide/' },
      { text: 'First principles', link: '/principles' },
      { text: 'Reference', link: '/reference/' },
      { text: 'Roadmap', link: '/roadmap' },
    ],
    sidebar: {
      '/guide/': [
        { text: 'Start here', items: [
          { text: '1. What is Daggry?', link: '/guide/' },
          { text: '2. What you can use it for', link: '/guide/use-cases' },
          { text: '3. Why use it', link: '/guide/why' },
          { text: '4. What it does', link: '/guide/features' },
          { text: '5. Run your first workflow', link: '/guide/getting-started' },
          { text: '6. Configure Daggry', link: '/guide/configure' },
          { text: '7. How it works', link: '/guide/how-it-works' },
        ] },
        { text: 'Set up', items: [
          { text: 'Install Daggry', link: '/guide/how-to/deploy' },
          { text: 'Build an image for your stack', link: '/guide/how-to/prepare-images' },
          { text: 'Set up a team', link: '/guide/how-to/set-up-a-team' },
          { text: 'Set up a project', link: '/guide/how-to/set-up-a-project' },
        ] },
        { text: 'Write and run', items: [
          { text: 'Write a workflow', link: '/guide/how-to/write-a-workflow' },
          { text: 'Workflow examples', link: '/guide/how-to/workflow-patterns' },
          { text: 'Add a validator', link: '/guide/how-to/add-a-validator' },
          { text: 'When work does not pass', link: '/guide/how-to/rework-and-attempts' },
          { text: 'From a labelled issue to a merged pull request', link: '/guide/how-to/issue-to-pr' },
          { text: 'Verify a run', link: '/guide/how-to/verify-a-run' },
        ] },
        { text: 'Go further', collapsed: true, items: [
          { text: 'Start with a crew', link: '/guide/how-to/start-with-a-crew' },
          { text: 'Share a crew and its validators across projects', link: '/guide/how-to/use-a-catalog' },
          { text: 'Run work on a schedule or without a person', link: '/guide/how-to/autonomy' },
          { text: 'Deliver to production', link: '/guide/how-to/deliver-to-production' },
          { text: 'Undo a merged change', link: '/guide/how-to/undo-a-merged-change' },
        ] },
        { text: 'Go deeper', items: [
          { text: 'Why you can trust a run', link: '/guide/concepts/trust' },
          { text: 'What an agent cannot change', link: '/guide/concepts/protection' },
          { text: 'The parts and where they run', link: '/guide/concepts/parts' },
        ] },
      ],
      '/reference/': [
        { text: 'Overview', items: [
          { text: 'Reference', link: '/reference/' },
          { text: 'The evidence trail', link: '/reference/evidence-trail' },
        ] },
        { text: 'What you write', items: [
          { text: 'Workflow file', link: '/reference/workflow-schema' },
          { text: 'Workflow rules', link: '/reference/workflow-rules' },
          { text: 'References', link: '/reference/names' },
          { text: 'Project config', link: '/reference/project-config' },
          { text: 'Catalog', link: '/reference/catalog' },
          { text: 'Team config', link: '/reference/team-config' },
          { text: 'What Daggry ships', link: '/reference/platform' },
        ] },
        { text: 'Rules', items: [
          { text: 'Approvals', link: '/reference/approvals' },
          { text: 'Validators', link: '/reference/validators' },
          { text: 'Protected paths', link: '/reference/protected-paths' },
          { text: 'Comments and approvals', link: '/reference/conversation' },
        ] },
        { text: 'Commands', items: [
          { text: 'CLI', link: '/reference/cli' },
          { text: 'HTTP API', link: '/reference/api' },
          { text: 'Helm chart values', link: '/reference/helm-chart' },
        ] },
        { text: 'Specification', collapsed: true, items: [
          { text: 'Formats and versioning', link: '/reference/open-formats' },
          { text: 'Evidence envelope', link: '/reference/envelope' },
          { text: 'Artifact kinds', link: '/reference/kinds' },
          { text: 'Conformance and part contracts', link: '/reference/conformance' },
        ] },
        { text: 'Terms', items: [
          { text: 'Glossary', link: '/reference/glossary' },
        ] },
      ],
    },
    footer: {
      message: `Sponsored by <a class="sponsor" href="https://thinkability.dk" target="_blank" rel="noopener"><img class="sponsor-logo sponsor-light" src="${base}thinkability-logo-light-theme.svg" alt="thinkability" height="28"><img class="sponsor-logo sponsor-dark" src="${base}thinkability-logo-dark-theme.svg" alt="thinkability" height="28"></a>`,
      copyright: 'Copyright © 2026 <a href="https://github.com/larsbaunwall" target="_blank" rel="noopener">Lars Baunwall</a>. Released under the Apache License 2.0.',
    },
    outline: [2, 3],
    search: { provider: 'local' },
  },
})
