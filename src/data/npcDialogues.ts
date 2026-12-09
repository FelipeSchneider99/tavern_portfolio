import { felipeDialogue } from './felipeDialogue'

export type DialogueTopic = {
  id: string
  label: string
  lines: readonly [string, ...string[]]
  repeat?: string
  topics?: readonly DialogueOption[]
  farewell?: true
}

export type DialogueLink = { id: string; label: string; next: string }
export type DialogueOption = DialogueTopic | DialogueLink
export type DialogueNode = Pick<DialogueTopic, 'lines' | 'repeat' | 'topics' | 'farewell'>

export type NpcDialogueScript = {
  name: string
  greeting: readonly [string, ...string[]]
  returnGreeting?: string
  topics: readonly DialogueOption[]
  graph?: {
    nodes: Readonly<Record<string, DialogueNode>>
    boardReminder: string
    boardFollowUp: DialogueNode
    promiseReminder: { node: string; line: string }
    longFarewell: { node: string; line: string }
  }
}

function topic(
  id: string,
  label: string,
  lines: string | DialogueTopic['lines'],
  repeat: string,
  topics?: readonly DialogueTopic[],
): DialogueTopic {
  return { id, label, lines: typeof lines === 'string' ? [lines] : lines, repeat, topics }
}

const varisSymbol = topic(
  'symbol', 'Conhece o símbolo de uma serpente prateada?',
  ['...', 'Quem lhe mostrou isso?'],
  'Se já se esqueceu do que viu, que continue assim.',
  [
    topic('symbol.found', 'Vi em algum lugar.',
      'Então faça um favor a si mesmo. Esqueça o que viu.',
      'Já dei meu conselho. Cabe a você segui-lo.'),
    topic('symbol.knowledge', 'Você conhece esse símbolo?',
      'Conheço o suficiente para saber que não quero encontrá-lo novamente.',
      'O suficiente. Continuo sem querer vê-lo.'),
    topic('symbol.identity', 'Quem são eles?',
      'Pessoas que deveriam ter permanecido enterradas.',
      'Já falei mais do que pretendia.'),
  ],
)

const varisAmulet = topic(
  'amulet', 'Você sempre mantém a mão próxima ao peito. Está escondendo alguma coisa?',
  'Um hábito. Algumas coisas são importantes demais para serem deixadas à vista.',
  'Ainda prefiro deixar certas coisas fora de vista.',
  [
    topic('amulet.value', 'É algum objeto de valor?',
      'Mais do que você imagina. E não, não está à venda.',
      'Continua sem estar à venda.'),
    topic('amulet.gift', 'Foi alguém que lhe deu?',
      'Meu antigo mentor. Thalandor. Foi a última coisa que recebi dele.',
      'Já lhe falei de Thalandor. Não há mais o que dizer.'),
    topic('amulet.purpose', 'O que ele faz?',
      ['Se eu soubesse, talvez minha vida fosse um pouco mais simples.', 'E talvez um pouco mais curta.'],
      'Minha resposta ainda é a mesma.'),
    varisSymbol,
  ],
)

const varisPast = topic(
  'past', 'Você parece alguém que já passou por muita coisa.',
  'Todos que sobrevivem tempo suficiente acabam passando.',
  'Já falamos disso. Prefiro deixar o passado onde está.',
  [
    topic('past.origin', 'De onde você veio?',
      'Floresta das Brumas. Faz muito tempo que não tenho motivos para voltar.',
      'Já lhe disse de onde vim. Não vejo motivo para repetir minha história.'),
    topic('past.family', 'Você tinha uma família?',
      'Tinha. Uma ordem de guardiões. Pessoas que confiavam umas nas outras. Não sobrou muita coisa.',
      'Já lhe falei da ordem. É o bastante.'),
    topic('past.event', 'O que aconteceu?',
      ['Uma noite, homens mascarados vieram até nós. Quando voltei, tudo estava acabado.', 'Prefiro não falar sobre isso.'],
      'Prefiro deixar esse assunto em paz.'),
    varisAmulet,
  ],
)

const varisWork = topic(
  'work', 'Que tipo de trabalho você costuma aceitar?',
  'Depende. Encontrar alguém, recuperar alguma coisa, atravessar uma região sem chamar atenção... Tenho poucas exigências. A primeira é receber.',
  'Já lhe disse minhas condições. A primeira continua sendo receber.',
  [
    topic('work.solo', 'Você trabalha sozinho?',
      'Quase sempre. Companhias fazem barulho, deixam rastros e costumam fazer perguntas demais.',
      'Quase sempre. Sua curiosidade só reforça meu ponto.'),
    topic('work.difficulty', 'Já teve algum trabalho particularmente difícil?',
      'Difícil não significa necessariamente perigoso. Às vezes, o pior trabalho é aquele que parece simples demais.',
      'Já respondi. Desconfie dos trabalhos simples demais.'),
    topic('work.opportunity', 'Talvez encontre algo interessante aqui.',
      'É o que espero. Se encontrar alguma coisa que pareça valer a pena, me avise.',
      'Encontrou algo ou ainda estamos falando de possibilidades?'),
    topic('work.board', 'Algum contrato do quadro chamou sua atenção?',
      'Interessante... Alguns desses contratos parecem exigir mais habilidade do que aparentam.',
      'Ainda acho que alguns anúncios merecem uma segunda leitura.'),
  ],
)

const ryuTofu = topic(
  'tofu', 'Quem foi seu mestre?',
  'Mestre Tofu. Foi ele quem me encontrou quando eu ainda era um filhote. Ensinou-me praticamente tudo que sei.',
  'Hah! Já contei sobre o velho Tofu. Está interessado nele ou apenas gosta de ouvir histórias?',
  [
    topic('tofu.skill', 'Ele era um bom mestre?',
      'O melhor que eu poderia ter tido.',
      'Já respondi. Não costumo chamar ninguém de melhor duas vezes.'),
    topic('tofu.separation', 'Por que não está mais com ele?',
      'Porque ele se esqueceu do que realmente importa.',
      'Já falei sobre isso. Duvido que eu e ele concordemos agora.'),
    topic('tofu.relationship', 'O que aconteceu entre vocês?',
      [
        'Eu acreditava que estava pronto para receber o título de Punho Celestial. Todos sabiam que eu era o mais habilidoso. Todos, exceto aqueles que precisavam reconhecer isso.',
        'Inclusive meu próprio mestre.',
      ],
      'Hah. Já lhe contei como escolheram. Minha opinião continua a mesma.'),
    topic('tofu.reunion', 'Você gostaria de vê-lo novamente?',
      'Gostaria que ele pudesse ver o quanto estava errado.',
      'A resposta continua sendo sim. Quem não gostaria de ver a cara dele?'),
  ],
)

const ryuMonastery = topic(
  'monastery', 'Conte mais sobre o monastério.',
  'Um lugar extraordinário. Disciplina, treinamento, tradição... Passei boa parte da minha vida lá.',
  'Já lhe falei do lugar. Treinávamos muito. De vez em quando até dormíamos.',
  [
    topic('monastery.longing', 'Você sente falta de lá?',
      'Do treinamento? Talvez. Da rotina? Nem um pouco. Já havia aprendido tudo o que aquele lugar poderia me ensinar.',
      'Da rotina? Continuo sem sentir saudade, caso esteja se perguntando.'),
    topic('monastery.departure', 'Por que foi embora?',
      'Digamos que nossos objetivos deixaram de ser os mesmos.',
      'Já falei da minha partida. Nada me faria dar meia-volta naquele dia.'),
    topic('monastery.expelled', 'Você foi expulso?',
      'Expulso? Não. Eu saí por vontade própria. Existe uma diferença bastante importante.',
      'Hah! Ainda está torcendo por uma história de expulsão?'),
    ryuTofu,
  ],
)

const ryuCombat = topic(
  'combat', 'Você parece bastante confiante nas suas habilidades.',
  'E por que não estaria? Dediquei minha vida inteira ao aperfeiçoamento do meu corpo.',
  'Já falamos da minha confiança. Ela sobreviveu à conversa.',
  [
    topic('combat.strength', 'Força é realmente tudo?',
      'Não. Velocidade, precisão, disciplina... Mas, no fim, tudo isso precisa ser provado diante de alguém.',
      'Já respondi. Quer mesmo testar a teoria?'),
    topic('combat.challenge', 'Você aceitaria um desafio?',
      'Agora estamos falando minha língua!',
      'Hah! Já aceitei em palavras. Qual é o desafio?'),
    topic('combat.stronger', 'E se encontrasse alguém mais forte?',
      'Então teria encontrado um excelente professor. Embora eu prefira aprender sem precisar perder.',
      'Eu já disse: adoraria aprender. Ganhar seria um bom começo.'),
  ],
)

const ryuTravel = topic(
  'travel', 'O que está fazendo nesta taverna?',
  'Descansando, naturalmente. E talvez esperando que apareça alguém interessante.',
  'Ainda estou descansando. Você já encontrou uma cadeira melhor?',
  [
    topic('travel.adversaries', 'Está procurando algum adversário?',
      'Sempre. O mundo é grande demais para passar a vida enfrentando os mesmos rostos.',
      'Ainda estou procurando. Está se oferecendo?'),
    topic('travel.encounters', 'Já encontrou alguém interessante?',
      'Alguns são habilidosos. Outros são apenas barulhentos. Ainda estou esperando alguém que realmente me surpreenda.',
      'Já falei dos barulhentos. Continuo esperando uma surpresa.'),
    topic('travel.prospects', 'E quando encontrar?',
      'Então será um bom dia.',
      'Um bom dia, como eu disse. Melhor ainda se sobrar tempo para tocar.'),
    topic('travel.board', 'O que acha dos anúncios no quadro?',
      'Uma coleção de desafios, é? Hah! Finalmente algo que parece valer meu tempo.',
      'O desafio que der mais trabalho ainda é o que mais me interessa.'),
  ],
)

const scripts = {
  varis: {
    name: 'Varis',
    greeting: ['Se veio procurar trabalho, o quadro está ali. Se veio me oferecer algum, espero que seja melhor do que esses.'],
    returnGreeting: 'Você novamente. Espero que desta vez tenha encontrado algo interessante.',
    topics: [
      topic('introduction.identity', 'Quem é você?',
        'Varis. Alguns me chamam de Sem-Rastro. Não costumo perguntar o nome de quem acabei de conhecer. Normalmente não faz diferença.',
        'Varis. O resto do nome já lhe disse.', [varisPast]),
      topic('introduction.seeking', 'Está procurando alguma coisa?',
        'Algo que valha o esforço. Já encontrei trabalhos que pagam pouco, trabalhos que pagam tarde... e trabalhos que não pagam porque o contratante morreu.',
        'Ainda estou à procura de um trabalho que valha o esforço.', [varisWork]),
      topic('introduction.impression', 'Não parece muito impressionado com as missões.',
        'Experiência. Quando se passa tempo suficiente nas estradas, aprende-se a reconhecer problemas disfarçados de oportunidades.',
        'Os anúncios continuam aqui. Minha impressão também.', [varisWork]),
      {
        id: 'farewell',
        label: 'Só estava passando.',
        lines: ['Então não vou tomar seu tempo.'],
        farewell: true,
      },
    ],
  },
  ryu: {
    name: 'Ryu',
    greeting: [
      'Oh? Um rosto novo.',
      'Sente-se, se quiser. Mas escolha bem a cadeira. Algumas pessoas aqui parecem não saber o que fazer com as próprias pernas.',
    ],
    returnGreeting: 'Ora, se não é meu visitante favorito! Voltou em busca de uma conversa ou de um desafio?',
    topics: [
      topic('music.song', 'O que estava tocando?',
        'Uma melodia que aprendi durante minhas viagens. Não é muito conhecida por aqui.',
        'A mesma melodia de que lhe falei. Pelo visto, ficou na sua cabeça.', [
          topic('music.training', 'Você toca há muito tempo?',
            'Desde que me entendo por gente. Meu antigo mestre insistia que um guerreiro deveria aprender a controlar não apenas os punhos, mas também a respiração.',
            'Desde pequeno, como eu disse. Experimente tocar sem prender a respiração.', [ryuTofu]),
          topic('music.encore', 'Pode tocar novamente?',
            'Ora, finalmente alguém com bom gosto nesta taverna.',
            'De novo? Daqui a pouco vou ter de cobrar pelo recital.'),
        ]),
      topic('comfortable', 'Você parece bastante confortável.',
        'E deveria estar! Depois de uma longa viagem, encontrar uma cadeira decente é quase tão importante quanto encontrar um adversário digno.',
        'Encontrei uma boa cadeira. Por que me levantaria?', [
          topic('comfortable.feet', 'Não deveria colocar os pés na mesa.',
            'E quem vai me impedir?',
            'A mesa ainda não reclamou.'),
          topic('comfortable.habit', 'Você sempre é assim?',
            'Assim como? Confortável? Naturalmente.',
            'Ainda confortável. Posso confirmar toda vez que você perguntar.'),
          ryuTravel,
        ]),
      topic('martial', 'Você é algum tipo de guerreiro?',
        'Algum tipo? Hah! Sou um monge do Caminho da Mão Aberta. Embora alguns prefiram me chamar de artista marcial.',
        'Monge, artista marcial... Já lhe dei duas opções. Pode escolher.', [
          topic('martial.background', 'Onde aprendeu a lutar?',
            'No Monastério do Punho Celeste. Tive um mestre bastante exigente.',
            'No Punho Celeste, como eu disse. As lições ainda rendem boas histórias.', [ryuMonastery, ryuTofu]),
          topic('martial.skill', 'Você é bom?',
            'Bom? Essa é uma palavra bastante modesta.',
            'Hah! Ainda acha que “bom” dá conta do recado?', [ryuCombat]),
          topic('martial.rival', 'Já encontrou alguém mais forte que você?',
            'Ainda estou procurando.',
            'Continuo procurando. Conhece alguém?', [ryuCombat, ryuTravel]),
        ]),
      {
        id: 'farewell',
        label: 'Só vim dar uma olhada.',
        lines: ['Então olhe à vontade. Só não fique parado na frente da luz. Estou tentando aproveitar o momento.'],
        farewell: true,
      },
    ],
  },
  felipe: felipeDialogue,
} satisfies Record<string, NpcDialogueScript>

export type NpcId = keyof typeof scripts
export const npcDialogues: Record<NpcId, NpcDialogueScript> = scripts
const npcIds = Object.keys(npcDialogues) as NpcId[]

export function getNpcId(name: string) {
  const normalizedName = name.trim().toLowerCase()
  return npcIds.find((id) => npcDialogues[id].name.toLowerCase() === normalizedName)
}
