// Every label the new pane draws, in pt-BR and en (coordination-panels D-7 to D-13): one type, two tables. A line's glyph is drawn
// apart from its label (its colour says who acts), so no label here starts with one but the band's line before any read. Pure.

import type { Lang } from './i18n'

/** Who acts on a change (D-13). */
export type Who = 'claude' | 'owner'

/** The band's phase and task part (D-11 #1). */
export type BandPhase = { phase: number; phases: number; done: number; total: number }

/** One command of the help panel and what it does. */
export type HelpCommand = { command: string; text: string }

/** The labels of the pane, one table per language. */
export type PanelText = {
  /** The pane's title and its Refresh button. */
  title: string
  refresh: string
  /** The one line outside a devkit project, and in one with no devkit-openspec scripts. */
  notDevkit: string
  noScripts: string
  /** The line of a project with no roadmap (D-7). */
  noRoadmap: string
  /** A read that failed (its error line), passed its time limit, is newer than the panel, or found no board; a state read names its change. */
  failed: { board: (line: string) => string; state: (id: string, line: string) => string }
  timeout: { board: (seconds: number) => string; state: (id: string, seconds: number) => string }
  newer: string
  noBoard: string
  /** The footer: the pane's own clock in whole minutes. */
  footer: { updated: (agoMinutes: number, nextMinutes: number) => string; reading: string; paused: (minutes: number) => string; notRead: string }
  /** How long a state has lasted (change-state-time D-7): under a minute, then whole minutes, hours and days. */
  since: { now: string; minutes: (n: number) => string; hours: (n: number) => string; days: (n: number) => string }
  /** The roadmap panel (D-7). */
  roadmap: {
    title: string
    /** The header caption of the first board, and of each next board. */
    caption: string
    nextCaption: string
    count: (archived: number, total: number) => string
    /** The counts line under the Now box and the who-owes line after the last board. */
    counts: (delivered: number, working: number, forYou: number, inLine: number, afterAnother: number) => string
    owes: (you: number, agents: number) => string
    places: (places: number) => string
    noRun: string
    rounds: string
    roundsComplete: (complete: number, rounds: number) => string
    /** The line drawn instead of the wagons when every round with lines is complete (D-7 #9). */
    allComplete: string
    inProgress: string
    ofPlaces: (n: number, places: number) => string
    stages: (done: number, stages: number) => string
    phase: (phase: number, phases: number) => string
    otherMachine: (machine: string) => string
    anotherMachine: string
    /** What a card of this clone draws for its machine when the pane has no name, and the label of its Open press. */
    thisMachine: string
    open: string
    ready: string
    nextInLine: string
    waiting: string
    after: (id: string) => string
    stuck: string
    noneStuck: string
    archived: string
    more: (n: number) => string
    /** An invalid roadmap file (D-1: the pane draws only that the file is invalid). */
    invalid: (file: string) => string
    /** The block of the unfinished changes no roadmap lists: its heading and its note. */
    outside: string
    outsideNote: string
  }
  /** The Now box of the roadmap panel and of the change panel (D-7 #6 to #8, D-8 #7 to #9). */
  now: {
    caption: string
    who: Record<Who, string>
    nothingWaits: string
    oneWaits: (id: string) => string
    manyWait: (n: number) => string
    goesOn: (inProgress: number) => string
    foot: string
  }
  /** The help link under the last board and on the change panel (D-7 #19). */
  helpLink: { label: string; hint: string }
  /** The change panel (D-8). */
  change: {
    title: string
    captionSession: string
    caption: string
    repoBranch: (repo: string, branch: string) => string
    driverDelivery: (driver: string, delivery: string) => string
    atStage: (role: string) => string
    then: (stages: readonly string[]) => string
    footClaude: string
    stagesHeading: string
    count: (done: number, stages: number) => string
    phasesTasks: (phases: number, tasks: number) => string
    attempt: (n: number) => string
    stateWord: { failed: string; stale: string }
    current: (phase: number, phases: number, done: number, total: number) => string
    noStages: { branch: string; previous: string; marker: string; archived: string; unknown: string }
    notRead: (id: string, line: string) => string
    noRoot: (id: string) => string
    subagents: string
    running: (n: number) => string
    agentRunning: string
    delivered: string
    approvedOn: (n: number) => string
    notApplicable: string
    foldDelivered: (n: number) => string
    documents: string
    docs: { requirements: string; decisions: string; proposal: string; design: string; tasks: string }
    roadmapLink: string
    roadmapCount: (archived: number, total: number) => string
    noRoadmap: string
  }
  /** The stage detail (D-9). */
  stage: {
    back: (id: string) => string
    esc: string
    place: (n: number, stages: number) => string
    phaseTasks: (phase: number, phases: number, done: number, total: number) => string
    bar: (done: number, total: number) => string
    phases: string
    closed: (closed: number, phases: number) => string
    phaseRow: (n: number, title: string) => string
    doneOf: (done: number, total: number) => string
    gateGreen: string
    inProgress: string
    who: string
    running: string
    skills: (skills: readonly string[]) => string
    gate: string
    gateText: string
    lastGreen: (phase: number) => string
    openTasks: (phase: number) => string
    file: string
  }
  /** The document screen (D-20): the line under a cut body, and the one line of a file that cannot be read. */
  document: { cut: (path: string) => string; unreadable: (path: string) => string }
  /** The help panel (D-10). */
  help: {
    title: string
    esc: string
    intro: string
    start: string
    startCommands: HelpCommand[]
    follow: string
    followCommands: HelpCommand[]
    deliver: string
    deliverCommands: HelpCommand[]
    waits: string
    waitsText: string
    symbols: string
    symbolRows: { glyph: string; text: string }[]
    project: string
    driver: (driver: string) => string
    delivery: (delivery: string) => string
    files: (files: string, conversation: string) => string
    jira: string
    e2e: (command: string) => string
    noE2e: string
  }
  /** The delivery words (D-10): by `delivery.model`, else by the schema's `ship:` mode, else not set. */
  delivery: { 'trunk-auto': string; trunk: string; 'two-prs': string; merge: string; pr: string; plan: string; unset: string }
  /** The drivers' names (D-10 #13). */
  drivers: { claude: string; compozy: string; script: string }
  /** The languages' names (D-10 #13); any other tag is drawn as written. */
  languages: { en: string; 'pt-BR': string }
  /** The band above the prompt box (D-11): its line before any read, its one button, the change line and the roadmap line. */
  band: {
    line: string
    open: string
    change: (id: string, stage: string, part: BandPhase | undefined, who: Who) => string
    roadmap: (inProgress: number, waiting: number, archived: number, total: number) => string
  }
  /** `/devkit-panel status <word>` (D-12): no change read, and the usage line of an unknown word. */
  status: { noChange: string; usage: string }
  /** What `/devkit-panel` answers. */
  command: { opened: string; closed: string; waiting: string }
}

const USAGE = '/devkit-panel [status [roadmap|change|stage|help]]'

const PT_WHO: Record<Who, string> = { claude: 'Claude age', owner: 'você age' }
const EN_WHO: Record<Who, string> = { claude: 'Claude acts', owner: 'you act' }

/** `a`, `a e b`, `a, b e c`: a list in a sentence, joined by `and`. */
const joined = (items: readonly string[], and: string): string =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} ${and} ${items[items.length - 1] ?? ''}`

export const PT_BR: PanelText = {
  title: 'devkit',
  refresh: '↻ Atualizar',
  notDevkit: 'Não é um projeto OpenSpec devkit.',
  noScripts: 'Sem devkit-openspec: instale devkit-openspec@devkit --scope project.',
  noRoadmap: 'Este projeto não tem roadmap',
  failed: { board: line => `Não foi possível ler o roadmap: ${line}`, state: (id, line) => `Não foi possível ler o estado de ${id}: ${line}` },
  timeout: { board: s => `A leitura do roadmap passou do limite de ${s} s`, state: (id, s) => `A leitura do estado de ${id} passou do limite de ${s} s` },
  newer: 'O devkit-openspec é mais novo que este painel.',
  noBoard: 'Este devkit-openspec não tem o quadro: atualize-o.',
  since: { now: 'agora', minutes: n => `${n} min`, hours: n => `${n} h`, days: n => `${n} d` },
  footer: {
    updated: (ago, next) => `Atualizado ${ago < 1 ? 'agora' : `há ${ago} min`} · próxima em ${next < 1 ? 'agora' : `${next} min`}`,
    reading: 'Atualizando…',
    paused: m => `Leituras pausadas: o GitHub limitou as chamadas. Voltam em ${m} min.`,
    notRead: 'Nada lido ainda.',
  },
  roadmap: {
    title: 'devkit · manager',
    caption: 'Esta conversa cuida do roadmap',
    nextCaption: 'Roadmap',
    count: (a, t) => `${a} de ${t} changes arquivadas. ${t - a === 1 ? 'Falta 1' : `Faltam ${t - a}`}.`,
    counts: (d, w, y, l, o) => `entregues ${d} · trabalhando ${w} · esperando você ${y} · na fila ${l} · esperando outra change ${o}`,
    owes: (y, a) => `quem deve: você (${y}) · agentes (${a})`,
    places: p => `até ${p} changes ao mesmo tempo, nesta execução`,
    noRun: 'sem execução em andamento',
    rounds: 'Rodadas',
    roundsComplete: (c, r) => `${c} de ${r} completas`,
    allComplete: 'Todas as rodadas completas.',
    inProgress: 'Em andamento',
    ofPlaces: (n, p) => `${n} de ${p}`,
    stages: (k, m) => `${k} de ${m} etapas ›`,
    phase: (p, ps) => `fase ${p} de ${ps}`,
    otherMachine: m => `aberta em ${m}`,
    anotherMachine: 'aberta em outra máquina',
    thisMachine: 'esta máquina',
    open: 'Abrir',
    ready: 'Prontas para começar',
    nextInLine: 'próxima da fila',
    waiting: 'Esperando outra change',
    after: id => `depois de ${id}`,
    stuck: 'Travadas',
    noneStuck: 'Nenhuma. Uma change travada aparece aqui com o motivo.',
    archived: '› Arquivadas',
    more: n => `… e ${n} mais`,
    invalid: file => `Roadmap inválido: ${file}`,
    outside: 'Fora dos roadmaps',
    outsideNote: 'Changes não terminadas que nenhum roadmap lista',
  },
  now: {
    caption: 'Agora',
    who: PT_WHO,
    nothingWaits: 'Nada espera a sua aprovação',
    oneWaits: id => `${id} espera você`,
    manyWait: n => `${n} changes esperam você`,
    goesOn: k => `As ${k} changes em andamento seguem sozinhas. Quando uma precisar de você, ela aparece aqui.`,
    foot: 'Responda na conversa. O painel só mostra.',
  },
  helpLink: { label: '› Como usar', hint: 'comandos' },
  change: {
    title: 'devkit · tech lead',
    captionSession: 'Esta conversa conduz',
    caption: 'Change',
    repoBranch: (repo, branch) => `${repo} · branch ${branch}`,
    driverDelivery: (driver, delivery) => `motor ${driver} · entrega ${delivery}`,
    atStage: role => `O ${role} está nesta etapa.`,
    then: stages => `Depois: ${joined(stages, 'e')}.`,
    footClaude: 'Nada espera você agora.',
    stagesHeading: 'Etapas',
    count: (k, m) => `${k} de ${m}`,
    phasesTasks: (ps, t) => `${ps} fases, ${t} tarefas`,
    attempt: n => `na ${n}ª tentativa`,
    stateWord: { failed: 'falhou', stale: 'desatualizada' },
    current: (p, ps, d, t) => `fase ${p} de ${ps} · ${d} de ${t} tarefas ›`,
    noStages: {
      branch: 'As etapas desta change não podem ser lidas: a pasta dela está num branch com outro nome.',
      previous: 'As etapas desta change não podem ser lidas: ela começou no roteiro anterior.',
      marker: 'As etapas desta change não podem ser lidas: um arquivo dela perdeu a primeira linha, o comentário devkit-stage.',
      archived: 'As etapas desta change não podem ser lidas: ela está arquivada.',
      unknown: 'As etapas desta change não podem ser lidas.',
    },
    notRead: (id, line) => `Não foi possível ler a change ${id}: ${line}`,
    noRoot: id => `A change ${id} não tem worktree neste clone.`,
    subagents: 'Subagentes',
    running: n => `${n} rodando`,
    agentRunning: 'rodando ›',
    delivered: 'entregou',
    approvedOn: n => `aprovou na ${n}ª`,
    notApplicable: 'não se aplica',
    foldDelivered: n => (n === 1 ? `› ${n} que já entregou` : `› ${n} que já entregaram`),
    documents: 'Documentos',
    docs: { requirements: 'Requisitos', decisions: 'Decisões', proposal: 'Proposta', design: 'Design', tasks: 'Tarefas' },
    roadmapLink: '› Roadmap',
    roadmapCount: (a, t) => `${a} de ${t} arquivadas`,
    noRoadmap: 'sem roadmap',
  },
  stage: {
    back: id => `‹ ${id}`,
    esc: 'Esc fecha',
    place: (k, m) => `Etapa ${k} de ${m}`,
    phaseTasks: (p, ps, d, t) => `Fase ${p} de ${ps} · ${d} de ${t} tarefas`,
    bar: (d, t) => `${d} de ${t} tarefas feitas`,
    phases: 'Fases',
    closed: (c, ps) => `${c} de ${ps} fechadas`,
    phaseRow: (n, title) => `${n} · ${title}`,
    doneOf: (d, t) => `${d} de ${t}`,
    gateGreen: 'portão verde',
    inProgress: 'em andamento',
    who: 'Quem está nesta etapa',
    running: 'rodando',
    skills: skills => `skills: ${skills.join(', ')}`,
    gate: 'Portão desta etapa',
    gateText: 'O comando de teste de cada fase precisa sair verde.',
    lastGreen: p => `Último portão verde: fase ${p}.`,
    openTasks: p => `Tarefas abertas da fase ${p}`,
    file: 'Arquivo desta etapa',
  },
  document: { cut: path => `… continua em ${path}`, unreadable: path => `Não foi possível ler ${path}.` },
  help: {
    title: 'devkit · como usar',
    esc: 'Esc fecha',
    intro: 'Você digita o comando na caixa de texto da conversa, com o pedido junto. O painel só mostra.',
    start: 'Começar um trabalho',
    startCommands: [
      { command: '/devkit change <tarefa ou link>', text: 'Uma tarefa só, pelo código ou pelo link do Jira.' },
      { command: '/devkit change <texto>', text: 'Uma tarefa só, descrita em texto.' },
      { command: '/devkit roadmap [<nome>]', text: 'Um roadmap inteiro, uma change por vez: sem nome, o default.' },
      { command: '/devkit roadmap [<nome>] <n>', text: 'Um roadmap inteiro, com até n changes ao mesmo tempo.' },
      { command: '/devkit project <fatia>', text: 'Planejar a fundo nas quatro fases. Termina no roadmap.' },
    ],
    follow: 'Acompanhar',
    followCommands: [{ command: '/devkit status', text: 'Onde está cada coisa e o que espera você.' }],
    deliver: 'Entregar e preparar',
    deliverCommands: [
      { command: '/devkit train', text: 'Despacha juntas, num trem de entrega, as changes revisadas.' },
      { command: '/devkit setup', text: 'Deixa o projeto pronto para o /devkit change, ou atualiza o que já está.' },
    ],
    waits: 'Quando ele espera você',
    waitsText: 'Responda na conversa, no seu idioma. Se a conversa fechou, chame o mesmo comando de novo: ele continua de onde parou.',
    symbols: 'Os símbolos',
    symbolRows: [
      { glyph: '✓', text: 'feita' },
      { glyph: '●', text: 'é o que está acontecendo agora' },
      { glyph: '◐', text: 'em andamento, sem precisar de você' },
      { glyph: '○', text: 'ainda não começou' },
      { glyph: '–', text: 'não se aplica a esta change ou a este projeto' },
    ],
    project: 'Este projeto',
    driver: d => `Motor: ${d}`,
    delivery: e => `Entrega: ${e}`,
    files: (files, conversation) => `Arquivos em ${files}, conversa em ${conversation}`,
    jira: 'Tarefas do Jira: pelo conector da sessão',
    e2e: c => `Testes E2E: ${c}`,
    noE2e: 'Testes E2E: não roda',
  },
  delivery: {
    'trunk-auto': 'trunk com merge automático',
    trunk: 'trunk, você faz o merge',
    'two-prs': 'dois pull requests',
    merge: 'com merge automático',
    pr: 'até o pull request',
    plan: 'até o plano',
    unset: 'não definida',
  },
  drivers: { claude: 'Claude', compozy: 'CompozyOS', script: 'script' },
  languages: { en: 'inglês', 'pt-BR': 'português' },
  band: {
    line: '◐ devkit',
    open: 'Abrir painel',
    change: (id, stage, part, who) =>
      `${id} · ${stage}${part === undefined ? '' : `, fase ${part.phase} de ${part.phases} · ${part.done} de ${part.total} tarefas`} · ${PT_WHO[who]}`,
    roadmap: (k, n, a, t) =>
      `roadmap · ${k} em andamento · ${n === 0 ? 'nada espera você' : n === 1 ? '1 espera você' : `${n} esperam você`} · ${a} de ${t} arquivadas`,
  },
  status: { noChange: 'Nenhuma change lida.', usage: USAGE },
  command: { opened: 'painel devkit aberto', closed: 'painel devkit fechado', waiting: 'painel devkit aguardando espaço' },
}

export const EN: PanelText = {
  title: 'devkit',
  refresh: '↻ Refresh',
  notDevkit: 'Not an OpenSpec devkit project.',
  noScripts: 'No devkit-openspec: install devkit-openspec@devkit --scope project.',
  noRoadmap: 'This project has no roadmap',
  failed: { board: line => `Could not read the roadmap: ${line}`, state: (id, line) => `Could not read the state of ${id}: ${line}` },
  timeout: { board: s => `The read of the roadmap passed its ${s} s limit`, state: (id, s) => `The read of the state of ${id} passed its ${s} s limit` },
  newer: 'devkit-openspec is newer than this panel.',
  noBoard: 'This devkit-openspec has no board: update it.',
  since: { now: 'now', minutes: n => `${n} min`, hours: n => `${n} h`, days: n => `${n} d` },
  footer: {
    updated: (ago, next) => `Updated ${ago < 1 ? 'now' : `${ago} min ago`} · next in ${next < 1 ? 'now' : `${next} min`}`,
    reading: 'Updating…',
    paused: m => `Reads paused: GitHub limited the calls. Back in ${m} min.`,
    notRead: 'Nothing read yet.',
  },
  roadmap: {
    title: 'devkit · manager',
    caption: 'This conversation looks after the roadmap',
    nextCaption: 'Roadmap',
    count: (a, t) => `${a} of ${t} changes archived. ${t - a} left.`,
    counts: (d, w, y, l, o) => `delivered ${d} · working ${w} · waiting for you ${y} · in line ${l} · waiting on another change ${o}`,
    owes: (y, a) => `who owes: you (${y}) · agents (${a})`,
    places: p => `up to ${p} changes at a time, in this run`,
    noRun: 'no run under way',
    rounds: 'Rounds',
    roundsComplete: (c, r) => `${c} of ${r} complete`,
    allComplete: 'Every round complete.',
    inProgress: 'In progress',
    ofPlaces: (n, p) => `${n} of ${p}`,
    stages: (k, m) => `${k} of ${m} stages ›`,
    phase: (p, ps) => `phase ${p} of ${ps}`,
    otherMachine: m => `open on ${m}`,
    anotherMachine: 'open on another machine',
    thisMachine: 'this machine',
    open: 'Open',
    ready: 'Ready to start',
    nextInLine: 'next in line',
    waiting: 'Waiting for another change',
    after: id => `after ${id}`,
    stuck: 'Stuck',
    noneStuck: 'None. A stuck change shows here with its reason.',
    archived: '› Archived',
    more: n => `… and ${n} more`,
    invalid: file => `Invalid roadmap: ${file}`,
    outside: 'Outside the roadmaps',
    outsideNote: 'Unfinished changes that no roadmap lists',
  },
  now: {
    caption: 'Now',
    who: EN_WHO,
    nothingWaits: 'Nothing waits for your approval',
    oneWaits: id => `${id} waits for you`,
    manyWait: n => `${n} changes wait for you`,
    goesOn: k => `The ${k} changes in progress go on by themselves. When one needs you, it shows here.`,
    foot: 'Answer in the conversation. The panel only shows.',
  },
  helpLink: { label: '› How to use', hint: 'commands' },
  change: {
    title: 'devkit · tech lead',
    captionSession: 'This conversation runs',
    caption: 'Change',
    repoBranch: (repo, branch) => `${repo} · branch ${branch}`,
    driverDelivery: (driver, delivery) => `${driver} driver · ${delivery} delivery`,
    atStage: role => `The ${role} is at this stage.`,
    then: stages => `Then: ${joined(stages, 'and')}.`,
    footClaude: 'Nothing waits for you now.',
    stagesHeading: 'Stages',
    count: (k, m) => `${k} of ${m}`,
    phasesTasks: (ps, t) => `${ps} phases, ${t} tasks`,
    attempt: n => `on attempt ${n}`,
    stateWord: { failed: 'failed', stale: 'stale' },
    current: (p, ps, d, t) => `phase ${p} of ${ps} · ${d} of ${t} tasks ›`,
    noStages: {
      branch: "This change's stages cannot be read: its folder is on a branch with another name.",
      previous: "This change's stages cannot be read: it began under the previous script.",
      marker: "This change's stages cannot be read: one of its files lost its first line, the devkit-stage comment.",
      archived: "This change's stages cannot be read: it is archived.",
      unknown: "This change's stages cannot be read.",
    },
    notRead: (id, line) => `Could not read the change ${id}: ${line}`,
    noRoot: id => `The change ${id} has no worktree on this clone.`,
    subagents: 'Subagents',
    running: n => `${n} running`,
    agentRunning: 'running ›',
    delivered: 'delivered',
    approvedOn: n => `approved on attempt ${n}`,
    notApplicable: 'does not apply',
    foldDelivered: n => `› ${n} that already delivered`,
    documents: 'Documents',
    docs: { requirements: 'Requirements', decisions: 'Decisions', proposal: 'Proposal', design: 'Design', tasks: 'Tasks' },
    roadmapLink: '› Roadmap',
    roadmapCount: (a, t) => `${a} of ${t} archived`,
    noRoadmap: 'no roadmap',
  },
  stage: {
    back: id => `‹ ${id}`,
    esc: 'Esc closes',
    place: (k, m) => `Stage ${k} of ${m}`,
    phaseTasks: (p, ps, d, t) => `Phase ${p} of ${ps} · ${d} of ${t} tasks`,
    bar: (d, t) => `${d} of ${t} tasks done`,
    phases: 'Phases',
    closed: (c, ps) => `${c} of ${ps} closed`,
    phaseRow: (n, title) => `${n} · ${title}`,
    doneOf: (d, t) => `${d} of ${t}`,
    gateGreen: 'gate green',
    inProgress: 'in progress',
    who: 'Who is at this stage',
    running: 'running',
    skills: skills => `skills: ${skills.join(', ')}`,
    gate: "This stage's gate",
    gateText: "Each phase's test command must exit green.",
    lastGreen: p => `Last green gate: phase ${p}.`,
    openTasks: p => `Open tasks of phase ${p}`,
    file: "This stage's file",
  },
  document: { cut: path => `… continues in ${path}`, unreadable: path => `Could not read ${path}.` },
  help: {
    title: 'devkit · how to use',
    esc: 'Esc closes',
    intro: "You type the command in the conversation's text box, with your request. The panel only shows.",
    start: 'Start some work',
    startCommands: [
      { command: '/devkit change <task or link>', text: 'One task, by its key or its Jira link.' },
      { command: '/devkit change <text>', text: 'One task, described in text.' },
      { command: '/devkit roadmap [<name>]', text: 'A whole roadmap, one change at a time: with no name, the default one.' },
      { command: '/devkit roadmap [<name>] <n>', text: 'A whole roadmap, up to n changes at once.' },
      { command: '/devkit project <slice>', text: 'Plan in depth in the four phases. It ends in the roadmap.' },
    ],
    follow: 'Follow',
    followCommands: [{ command: '/devkit status', text: 'Where everything is and what waits for you.' }],
    deliver: 'Deliver and prepare',
    deliverCommands: [
      { command: '/devkit train', text: 'Sends the reviewed changes together, on a delivery train.' },
      { command: '/devkit setup', text: 'Gets the project ready for /devkit change, or updates what is there.' },
    ],
    waits: 'When it waits for you',
    waitsText: 'Answer in the conversation, in your language. If the conversation closed, call the same command again: it goes on where it stopped.',
    symbols: 'The symbols',
    symbolRows: [
      { glyph: '✓', text: 'done' },
      { glyph: '●', text: 'what is happening now' },
      { glyph: '◐', text: 'in progress, not needing you' },
      { glyph: '○', text: 'not started yet' },
      { glyph: '–', text: 'does not apply to this change or project' },
    ],
    project: 'This project',
    driver: d => `Driver: ${d}`,
    delivery: e => `Delivery: ${e}`,
    files: (files, conversation) => `Files in ${files}, conversation in ${conversation}`,
    jira: "Jira tasks: through the session's connector",
    e2e: c => `E2E tests: ${c}`,
    noE2e: 'E2E tests: not run',
  },
  delivery: {
    'trunk-auto': 'trunk with automatic merge',
    trunk: 'trunk, you merge',
    'two-prs': 'two pull requests',
    merge: 'with automatic merge',
    pr: 'up to the pull request',
    plan: 'up to the plan',
    unset: 'not set',
  },
  drivers: { claude: 'Claude', compozy: 'CompozyOS', script: 'script' },
  languages: { en: 'English', 'pt-BR': 'Portuguese' },
  band: {
    line: '◐ devkit',
    open: 'Open panel',
    change: (id, stage, part, who) =>
      `${id} · ${stage}${part === undefined ? '' : `, phase ${part.phase} of ${part.phases} · ${part.done} of ${part.total} tasks`} · ${EN_WHO[who]}`,
    roadmap: (k, n, a, t) =>
      `roadmap · ${k} in progress · ${n === 0 ? 'nothing waits for you' : n === 1 ? '1 waits for you' : `${n} wait for you`} · ${a} of ${t} archived`,
  },
  status: { noChange: 'No change read.', usage: USAGE },
  command: { opened: 'devkit panel opened', closed: 'devkit panel closed', waiting: 'devkit panel waiting for room' },
}

/** The labels of the pack's language. */
export const panelText = (lang: Lang): PanelText => (lang === 'en' ? EN : PT_BR)
