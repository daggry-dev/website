import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import '@fontsource-variable/inter'
import '@fontsource/instrument-serif'
import '@fontsource/instrument-serif/400-italic.css'
import '@fontsource-variable/jetbrains-mono'
import './style.css'
import './diagram.css'
import '@fontsource-variable/outfit'
import './airy.css'
import Landing from './Landing.vue'
import Overnight from './Overnight.vue'
import Architecture from './Architecture.vue'
import ChainDiagram from './ChainDiagram.vue'
import WorkflowGraph from './WorkflowGraph.vue'
import Compare from './Compare.vue'
import MorningTrail from './MorningTrail.vue'
import HowItWorks from './HowItWorks.vue'
import SealFlow from './SealFlow.vue'
import VerdictFlow from './VerdictFlow.vue'
import ValidatorFlow from './ValidatorFlow.vue'
import Boundary from './Boundary.vue'
import Notice from './Notice.vue'
import Signup from './Signup.vue'
import KitDiagram from './KitDiagram.vue'
import ExampleGallery from './ExampleGallery.vue'
import FeatureGrid from './FeatureGrid.vue'
import FivePlaces from './FivePlaces.vue'
import FileTree from './FileTree.vue'
import SealedRecord from './SealedRecord.vue'
import ModelOverview from './ModelOverview.vue'
import WhereThingsLive from './WhereThingsLive.vue'
import WorkflowAnatomy from './WorkflowAnatomy.vue'
import StepTrail from './StepTrail.vue'
import NameShapes from './NameShapes.vue'
import ReworkRound from './ReworkRound.vue'
import WorkKinds from './WorkKinds.vue'
import SpecialistReceives from './SpecialistReceives.vue'
import AttemptRounds from './AttemptRounds.vue'
import IssueThread from './IssueThread.vue'
import TeamFlow from './TeamFlow.vue'
import TriggerRouting from './TriggerRouting.vue'
import AutonomyLevels from './AutonomyLevels.vue'
import RunStates from './RunStates.vue'
import CliFlow from './CliFlow.vue'
import PathMap from './PathMap.vue'
import FactClasses from './FactClasses.vue'
import WhoValidates from './WhoValidates.vue'
import KindMap from './KindMap.vue'
import ProjectConfigMap from './ProjectConfigMap.vue'
import TenantConfigMap from './TenantConfigMap.vue'
import VerifyFlow from './VerifyFlow.vue'
import TrailLineage from './TrailLineage.vue'
import TrailTimeline from './TrailTimeline.vue'

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, { 'layout-top': () => h(Notice) }),
  enhanceApp({ app }) {
    app.component('Landing', Landing)
    app.component('Overnight', Overnight)
    app.component('Architecture', Architecture)
    app.component('ChainDiagram', ChainDiagram)
    app.component('WorkflowGraph', WorkflowGraph)
    app.component('Compare', Compare)
    app.component('MorningTrail', MorningTrail)
    app.component('HowItWorks', HowItWorks)
    app.component('SealFlow', SealFlow)
    app.component('VerdictFlow', VerdictFlow)
    app.component('ValidatorFlow', ValidatorFlow)
    app.component('Boundary', Boundary)
    app.component('Signup', Signup)
    app.component('KitDiagram', KitDiagram)
    app.component('ExampleGallery', ExampleGallery)
    app.component('FeatureGrid', FeatureGrid)
    app.component('FivePlaces', FivePlaces)
    app.component('FileTree', FileTree)
    app.component('SealedRecord', SealedRecord)
    app.component('ModelOverview', ModelOverview)
    app.component('WhereThingsLive', WhereThingsLive)
    app.component('WorkflowAnatomy', WorkflowAnatomy)
    app.component('StepTrail', StepTrail)
    app.component('NameShapes', NameShapes)
    app.component('ReworkRound', ReworkRound)
    app.component('WorkKinds', WorkKinds)
    app.component('SpecialistReceives', SpecialistReceives)
    app.component('AttemptRounds', AttemptRounds)
    app.component('IssueThread', IssueThread)
    app.component('TeamFlow', TeamFlow)
    app.component('TriggerRouting', TriggerRouting)
    app.component('AutonomyLevels', AutonomyLevels)
    app.component('RunStates', RunStates)
    app.component('CliFlow', CliFlow)
    app.component('PathMap', PathMap)
    app.component('FactClasses', FactClasses)
    app.component('WhoValidates', WhoValidates)
    app.component('KindMap', KindMap)
    app.component('ProjectConfigMap', ProjectConfigMap)
    app.component('TenantConfigMap', TenantConfigMap)
    app.component('VerifyFlow', VerifyFlow)
    app.component('TrailLineage', TrailLineage)
    app.component('TrailTimeline', TrailTimeline)
  },
} satisfies Theme
