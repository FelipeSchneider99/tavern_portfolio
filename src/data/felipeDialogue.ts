import type { NpcDialogueScript } from './npcDialogues'

export const felipeDialogue = {
  name: 'Felipe',
  greeting: ['Seja muito bem-vindo! Entre, fique à vontade. Depois de uma longa viagem, nada melhor do que um lugar para descansar, não acha? Temos boas bebidas, histórias interessantes e, quem sabe, algumas oportunidades esperando por você. Sou Felipe, o proprietário desta taverna. O que posso fazer por você?'],
  returnGreeting: 'Ora, veja só quem voltou! Seja bem-vindo de novo. Espero que a viagem tenha rendido boas descobertas. Como posso ajudá-lo desta vez?',
  topics: [
    { id: 'inicio.a1', label: 'Gostaria de conhecer melhor a taverna.', next: 'A1' },
    { id: 'inicio.b1', label: 'Então você é o proprietário? Conte-me sobre você.', next: 'B1' },
    { id: 'inicio.c1', label: 'Você parece ter vivido muitas aventuras.', next: 'C1' },
    { id: 'inicio.d1', label: 'Que tipo de trabalho ou experiência você tem?', next: 'D1' },
    { id: 'inicio.e1', label: 'Ouvi dizer que você conhece algumas artes e conhecimentos curiosos.', next: 'E1' },
    { id: 'inicio.f1', label: 'E quanto aos seus estudos?', next: 'F1' },
    { id: 'inicio.g1', label: 'Há algum trabalho disponível?', next: 'G1' },
    { id: 'inicio.h1', label: 'Quais são seus planos daqui para frente?', next: 'H1' },
    { id: 'inicio.encerrar', label: 'Por enquanto, só quero descansar.', next: 'ENCERRAR' },
  ],
  graph: {
    boardReminder: 'E então, conseguiu dar uma olhada nos trabalhos do mural? Sempre gosto de saber o que chamou a atenção dos visitantes.',
    promiseReminder: {
      node: 'H2A',
      line: 'Você comentou que talvez encontrasse algo interessante pelo caminho. Por acaso trouxe alguma novidade?',
    },
    longFarewell: {
      node: 'ENCERRAR',
      line: 'Gostei da conversa! É sempre bom encontrar alguém disposto a trocar ideias. Vá explorar um pouco; quem sabe não encontra algo interessante pelo caminho?',
    },
    boardFollowUp: {
      lines: ['E então, conseguiu encontrar algo interessante no mural? Espero que alguma das folhas tenha chamado sua atenção.'],
      topics: [
        { id: 'mural_retorno.g3', label: 'Gostei de um dos trabalhos.', next: 'G3' },
        { id: 'mural_retorno.d1', label: 'Quero saber mais sobre sua experiência.', next: 'D1' },
        { id: 'mural_retorno.retornar_menu', label: 'Tenho outra pergunta.', next: 'RETORNAR_MENU' },
      ],
    },
    nodes: {
      A1: {
        lines: ['Pois fique à vontade! Este lugar começou bem menor do que você vê agora. Aos poucos fui organizando tudo, melhorando o salão e dando um jeito de fazer viajantes de todos os cantos se sentirem em casa. Gosto de pensar que uma taverna deve ser mais do que um teto e uma mesa: deve ser um ponto de encontro.'],
        repeat: 'Ah, já lhe contei um pouco sobre este lugar, não é? Mas sempre há algo novo acontecendo por aqui. Hoje, por exemplo, quase tivemos uma discussão entre um mercador e um aventureiro por causa de um mapa!',
        topics: [
          { id: 'a1.a2', label: 'Que tipo de gente costuma passar por aqui?', next: 'A2' },
          { id: 'a1.a3', label: 'Você recebe muitos aventureiros?', next: 'A3' },
          { id: 'a1.a4', label: 'O que costuma servir?', next: 'A4' },
          { id: 'a1.b1', label: 'Como decidiu abrir este lugar?', next: 'B1' },
          { id: 'a1.retornar_menu', label: 'Vou dar uma olhada por aí.', next: 'RETORNAR_MENU' },
        ],
      },
      A2: {
        lines: ['De todo tipo! Mercadores que chegam carregados de novidades, aventureiros procurando a próxima missão, estudiosos que se perdem nos próprios livros e viajantes que, às vezes, nem sabem muito bem como vieram parar aqui. (risos) Cada pessoa traz alguma história. É uma das coisas de que mais gosto neste lugar.'],
        topics: [
          { id: 'a2.a2a', label: 'Algum visitante já trouxe uma história especialmente estranha?', next: 'A2A' },
          { id: 'a2.a2b', label: 'Você gosta de ouvir as histórias deles?', next: 'A2B' },
          { id: 'a2.a3', label: 'E os aventureiros? São bons clientes?', next: 'A3' },
          { id: 'a2.retornar_menu', label: 'Entendi. Obrigado pela conversa.', next: 'RETORNAR_MENU' },
        ],
      },
      A2A: {
        lines: ['Bah! Se eu contasse todas, você provavelmente acharia que estou inventando metade. Já ouvi relatos de mapas que mudam de lugar, artefatos que ninguém consegue explicar e criaturas que parecem ter saído de um pesadelo. Naturalmente, algumas histórias ficam melhores depois de uma caneca ou duas.'],
        topics: [
          { id: 'a2a.a2b', label: 'Você acredita em todas essas histórias?', next: 'A2B' },
          { id: 'a2a.retornar_menu', label: 'Espero ouvir uma dessas histórias algum dia.', next: 'RETORNAR_MENU' },
        ],
      },
      A2B: {
        lines: ['Gosto, sim. Às vezes uma conversa ensina mais do que uma viagem inteira. Você descobre como outras pessoas resolvem problemas, o que encontraram pelo caminho e até maneiras diferentes de enxergar algo que parecia simples. Nunca se sabe quando uma boa história vai trazer uma ideia útil.'],
        topics: [
          { id: 'a2b.c1', label: 'Parece que você continua sendo um explorador.', next: 'C1' },
          { id: 'a2b.a1', label: 'É uma boa razão para manter a taverna aberta.', next: 'A1' },
          { id: 'a2b.retornar_menu', label: 'Obrigado por compartilhar.', next: 'RETORNAR_MENU' },
        ],
      },
      A3: {
        lines: ['Com bastante frequência. Alguns vêm atrás de uma refeição e uma cama; outros querem saber se há alguma missão interessante no mural. Há também aqueles que entram dizendo que só vão tomar uma bebida e acabam contando a história de uma expedição inteira. Esses costumam ser meus favoritos.'],
        topics: [
          { id: 'a3.c1', label: 'Você ainda sente falta de sair em aventuras?', next: 'C1' },
          { id: 'a3.g1', label: 'O mural tem trabalhos disponíveis?', next: 'G1' },
          { id: 'a3.a4', label: 'Qual bebida eles mais pedem?', next: 'A4' },
          { id: 'a3.retornar_menu', label: 'Obrigado.', next: 'RETORNAR_MENU' },
        ],
      },
      A4: {
        lines: ['Temos algumas opções para cada tipo de viajante. Uma boa cerveja para quem quer descansar, hidromel para quem prefere algo mais tradicional e algumas bebidas especiais para os mais curiosos. E, claro, não poderia faltar café. Há dias em que até o aventureiro mais experiente precisa de uma boa dose para continuar de pé.'],
        topics: [
          { id: 'a4.a4a', label: 'Um café parece uma boa ideia.', next: 'A4A' },
          { id: 'a4.a4b', label: 'E qual é a bebida mais popular?', next: 'A4B' },
          { id: 'a4.a4c', label: 'Você prepara tudo sozinho?', next: 'A4C' },
          { id: 'a4.retornar_menu', label: 'Talvez mais tarde.', next: 'RETORNAR_MENU' },
        ],
      },
      A4A: {
        lines: ['Uma escolha sensata! Bah, tem gente que subestima o poder de uma boa xícara de café. Já vi muita ideia sair do papel depois de uma dessas. Só cuidado: algumas pessoas ficam tão animadas que começam três projetos antes de terminar o primeiro. (risos)'],
      },
      A4B: {
        lines: ['Depende muito de quem está viajando. Os mercadores costumam preferir cerveja; quem chega de regiões mais frias geralmente pede hidromel. Mas sempre aparece alguém querendo experimentar alguma coisa diferente. Acho que a curiosidade vence a tradição por aqui.'],
      },
      A4C: {
        lines: ['Na maior parte do tempo, sim. Gosto de manter as coisas em ordem e saber o que está acontecendo por aqui. Nem sempre é possível fazer tudo sozinho, mas aprendi que uma boa organização evita muitos problemas. E, convenhamos, alguém precisa garantir que os copos estejam limpos!'],
      },
      B1: {
        lines: ['Sou, sim! Felipe, ao seu dispor. Passei boa parte da vida viajando, conhecendo lugares e aprendendo coisas que nem sabia que existiam. Em algum momento percebi que queria construir algo meu. Um lugar onde pudesse reunir um pouco de tudo o que encontrei pelo caminho. E foi assim que esta taverna começou a tomar forma.'],
        repeat: 'Claro, podemos falar disso novamente! Às vezes uma história ganha novos detalhes conforme lembramos dela. O que gostaria de saber?',
        topics: [
          { id: 'b1.b2', label: 'O que fez você trocar as aventuras por uma taverna?', next: 'B2' },
          { id: 'b1.b3', label: 'Você sempre quis ter seu próprio negócio?', next: 'B3' },
          { id: 'b1.c1', label: 'O que mais aprendeu durante as viagens?', next: 'C1' },
          { id: 'b1.b4', label: 'Você parece gostar bastante do que faz.', next: 'B4' },
          { id: 'b1.retornar_menu', label: 'Quero perguntar sobre outra coisa.', next: 'RETORNAR_MENU' },
        ],
      },
      B2: {
        lines: ['Não diria que troquei uma coisa pela outra. As viagens me deram muita coisa, mas chegou um momento em que encontrei um lugar onde queria criar raízes. Também comecei a pensar que não precisava guardar todas aquelas histórias e descobertas só para mim. Poderia construir um lugar onde outras pessoas trouxessem as próprias experiências. E, bem, eu também queria ter algo que fosse meu. Um projeto para cuidar, organizar e fazer crescer.'],
        topics: [
          { id: 'b2.b2a', label: 'Então a taverna é uma continuação das suas aventuras?', next: 'B2A' },
          { id: 'b2.b3', label: 'Você gosta de administrar o lugar?', next: 'B3' },
          { id: 'b2.b2b', label: 'Foi uma mudança muito grande?', next: 'B2B' },
          { id: 'b2.retornar_menu', label: 'Entendi. Obrigado por contar.', next: 'RETORNAR_MENU' },
        ],
      },
      B2A: {
        lines: ['Exatamente! Antes eu precisava ir até onde as coisas aconteciam. Agora, muitas vezes, são as histórias que vêm até mim. Cada visitante traz um pedaço do mundo consigo. E ainda tenho a liberdade de sair por aí quando aparece uma boa oportunidade. Não vejo isso como um ponto final, mas como uma nova base de operações.'],
      },
      B2B: {
        lines: ['Foi, sem dúvida. Viajar e cuidar de um estabelecimento exigem coisas diferentes. Aqui preciso pensar no funcionamento do lugar, manter tudo organizado, resolver problemas e garantir que as pessoas sejam bem recebidas. Mas descobri que gosto desse tipo de desafio. É gratificante ver algo que você construiu funcionando bem.'],
      },
      B3: {
        lines: ['A ideia foi crescendo com o tempo. Depois de tantas viagens, comecei a querer algo que pudesse construir com minhas próprias mãos e decisões. Administrar uma taverna também é uma aventura, só que com outro tipo de mapa: fornecedores, organização, pessoas, imprevistos... (risos) Nem todo desafio vem acompanhado de um monstro para enfrentar.'],
        topics: [
          { id: 'b3.b3a', label: 'Parece exigir bastante organização.', next: 'B3A' },
          { id: 'b3.b3b', label: 'Você gosta de resolver esses imprevistos?', next: 'B3B' },
          { id: 'b3.b4', label: 'E qual é a parte mais gratificante?', next: 'B4' },
          { id: 'b3.retornar_menu', label: 'Vamos falar de outra coisa.', next: 'RETORNAR_MENU' },
        ],
      },
      B3A: {
        lines: ['Exige, sim. Um lugar como este depende de várias coisas funcionando em conjunto. Se uma parte falha, logo aparece algum problema em outra. Aprendi a prestar atenção nos detalhes, planejar o que posso e me adaptar quando algo sai diferente do esperado.'],
      },
      B3B: {
        lines: ['Gosto do desafio. Nem sempre existe uma solução pronta esperando por nós. Às vezes é preciso observar, entender o que está acontecendo, testar possibilidades e corrigir o caminho. Acho que minhas viagens me ensinaram justamente isso: manter a cabeça no lugar quando as coisas não saem como planejado.'],
      },
      B4: {
        lines: ['Gosto mesmo. Dá trabalho, claro, mas é muito bom olhar ao redor e ver o resultado de algo que começou como uma ideia. E o melhor é que ainda está em movimento. Sempre aparece uma melhoria para fazer, uma história para ouvir ou alguém com uma ideia que eu nunca teria imaginado sozinho.'],
        topics: [
          { id: 'b4.h1', label: 'Parece que você nunca para de aprender.', next: 'H1' },
          { id: 'b4.b4a', label: 'A taverna tem a sua personalidade.', next: 'B4A' },
          { id: 'b4.encerrar', label: 'Vou deixar você voltar ao trabalho.', next: 'ENCERRAR' },
        ],
      },
      B4A: {
        lines: ['Fico feliz que tenha percebido. Acho que um lugar acaba refletindo um pouco de quem o construiu. Gosto de organização, mas não quero que tudo seja rígido. Gosto de histórias, então sempre há espaço para uma boa conversa. E acredito que uma porta aberta pode levar a encontros e oportunidades inesperadas.'],
      },
      C1: {
        lines: ['Bah, algumas! Passei bastante tempo viajando. Nunca fui do tipo que aceitava uma missão apenas pela recompensa. Claro que moedas ajudam, mas eu queria saber o que havia depois da próxima colina, como viviam outros povos e que conhecimentos existiam além dos que eu já conhecia. A curiosidade sempre me colocou em movimento.'],
        topics: [
          { id: 'c1.c2', label: 'Você viajava sozinho?', next: 'C2' },
          { id: 'c1.c3', label: 'Qual foi o maior aprendizado dessas viagens?', next: 'C3' },
          { id: 'c1.c4', label: 'Você sente falta dessa vida?', next: 'C4' },
          { id: 'c1.e1', label: 'Alguma dessas viagens levou você a conhecer artes incomuns?', next: 'E1' },
          { id: 'c1.retornar_menu', label: 'Conte-me outra coisa.', next: 'RETORNAR_MENU' },
        ],
      },
      C2: {
        lines: ['Algumas vezes, sim; em outras, encontrei pessoas pelo caminho. Viajar com outros aventureiros tem suas vantagens. Cada pessoa observa o mundo de um jeito e costuma ter habilidades diferentes. Aprendi que uma boa equipe não é formada por pessoas que sabem fazer exatamente a mesma coisa, mas por pessoas que conseguem se complementar.'],
        topics: [
          { id: 'c2.c2a', label: 'Você prefere trabalhar em equipe?', next: 'C2A' },
          { id: 'c2.c3', label: 'E quando precisava resolver algo sozinho?', next: 'C3' },
          { id: 'c2.retornar_menu', label: 'Interessante. Obrigado.', next: 'RETORNAR_MENU' },
        ],
      },
      C2A: {
        lines: ['Quando a situação permite, sim. Saber ouvir, dividir responsabilidades e confiar no trabalho dos outros faz muita diferença. Mas também é importante conseguir agir por conta própria quando necessário. Uma coisa não exclui a outra.'],
      },
      C3: {
        lines: ['Acho que foi aprender a não presumir que já sei o suficiente. Você pode estudar um mapa durante semanas e ainda encontrar algo inesperado quando chega ao destino. Isso me ensinou a observar, fazer perguntas e mudar de estratégia quando necessário. Curiosidade é uma ótima companheira, desde que venha acompanhada de um pouco de bom senso.'],
        topics: [
          { id: 'c3.b3b', label: 'Isso ainda influencia seu trabalho?', next: 'B3B' },
          { id: 'c3.f1', label: 'Você continua estudando coisas novas?', next: 'F1' },
          { id: 'c3.h1', label: 'Tem algum conhecimento que gostaria de dominar?', next: 'H1' },
          { id: 'c3.retornar_menu', label: 'Obrigado pela história.', next: 'RETORNAR_MENU' },
        ],
      },
      C4: {
        lines: ['Às vezes, claro. Sinto falta de acordar sem saber exatamente o que vou encontrar no fim do dia. Mas não trocaria o que construí aqui. A taverna me deu um ponto de partida, não uma prisão. Se surgir uma oportunidade interessante, ainda posso preparar a mochila e partir.'],
        topics: [
          { id: 'c4.h1', label: 'Então ainda há muitas aventuras pela frente.', next: 'H1' },
          { id: 'c4.a2b', label: 'E por enquanto, o balcão é seu posto de observação.', next: 'A2B' },
          { id: 'c4.retornar_menu', label: 'Boa sorte nas próximas jornadas.', next: 'RETORNAR_MENU' },
        ],
      },
      D1: {
        lines: ['Já trabalhei em lugares bem diferentes, cada um com seus próprios desafios. Em alguns, precisei manter estruturas e equipamentos funcionando; em outros, lidar com informações, sistemas e processos que exigiam bastante atenção. Gosto de aprender como cada organização funciona e encontrar maneiras de resolver os problemas que aparecem.'],
        repeat: 'Já conversamos sobre alguns dos lugares onde trabalhei. Se quiser, posso explicar melhor alguma parte. Nem sempre consigo contar tudo de uma vez.',
        topics: [
          { id: 'd1.d2', label: 'Você trabalhou para alguma grande cidade ou reino?', next: 'D2' },
          { id: 'd1.d3', label: 'Já fez parte de alguma guilda ligada a grandes redes e registros?', next: 'D3' },
          { id: 'd1.d4', label: 'E em uma instituição de cura?', next: 'D4' },
          { id: 'd1.d5', label: 'Como essas experiências se conectam?', next: 'D5' },
          { id: 'd1.f1', label: 'Quero conhecer seus estudos.', next: 'F1' },
          { id: 'd1.g1', label: 'Quero ver os trabalhos que você desenvolveu.', next: 'G1' },
        ],
      },
      D2: {
        lines: ['Sim. Atualmente ajudo a manter em funcionamento a infraestrutura de tecnologia da Prefeitura de Novo Hamburgo. Pense em uma cidade com muitos setores, cada um dependendo de equipamentos, sistemas e conexões para realizar seu trabalho. Quando alguma dessas partes deixa de funcionar, é preciso investigar o problema e encontrar uma solução para que tudo volte a operar.'],
        topics: [
          { id: 'd2.d2a', label: 'Que tipo de problema você costuma resolver?', next: 'D2A' },
          { id: 'd2.d2b', label: 'Você também cuida dos equipamentos?', next: 'D2B' },
          { id: 'd2.d2c', label: 'É preciso conhecer bem a rede?', next: 'D2C' },
          { id: 'd2.d5', label: 'Parece exigir bastante responsabilidade.', next: 'D5' },
          { id: 'd2.d1', label: 'Vamos falar de outra experiência.', next: 'D1' },
        ],
      },
      D2A: {
        lines: ['Os problemas variam bastante. Às vezes é algo físico, como um equipamento que precisa de manutenção. Em outras, é uma configuração, um programa ou uma dificuldade de comunicação entre máquinas. O primeiro passo é entender o que está falhando. Depois, vou isolando as possibilidades até encontrar a causa e testar uma solução.'],
      },
      D2B: {
        lines: ['Sim. Também realizo manutenção de hardware e instalação e configuração de sistemas Windows e programas. É importante deixar cada estação pronta para que a pessoa consiga trabalhar sem precisar se preocupar com o equipamento.'],
      },
      D2C: {
        lines: ['Sim. Lido com configurações de rede, endereçamento IP, DNS e problemas de conectividade. Uma rede pode parecer invisível quando está funcionando, mas basta uma configuração sair do lugar para vários setores sentirem o efeito. Também utilizo ferramentas de acesso remoto quando isso ajuda a investigar e resolver uma ocorrência.'],
      },
      D3: {
        lines: ['Já participei de uma operação ligada à Meta, por meio da Insi, trabalhando como Assistente de BPO I. Era um trabalho que exigia cuidado com informações e atualização de dados em sistemas de CRM. Nem toda missão envolve ferramentas ou equipamentos: às vezes, o mais importante é lidar corretamente com informações que precisam ser tratadas com responsabilidade.'],
        topics: [
          { id: 'd3.d3a', label: 'O que você fazia nos registros?', next: 'D3A' },
          { id: 'd3.d3b', label: 'Era um trabalho que exigia atenção?', next: 'D3B' },
          { id: 'd3.d3c', label: 'Como lidava com informações confidenciais?', next: 'D3C' },
          { id: 'd3.d1', label: 'Vamos falar de outra experiência.', next: 'D1' },
        ],
      },
      D3A: {
        lines: ['Eu trabalhava com CRM e atualização de informações de contas. Era importante manter os registros corretos e seguir os procedimentos definidos. Um dado atualizado de maneira errada pode causar problemas para quem depende dele depois.'],
      },
      D3B: {
        lines: ['Bastante. Processos desse tipo exigem consistência. Não basta concluir uma tarefa rapidamente; é preciso conferir se ela foi feita corretamente e seguir as orientações da operação.'],
      },
      D3C: {
        lines: ['As informações precisavam ser tratadas com confidencialidade e responsabilidade, respeitando as regras de proteção de dados, incluindo os princípios da LGPD. Aprendi a importância de ter cuidado não só com o que se faz, mas também com o acesso e o uso das informações.'],
      },
      D4: {
        lines: ['Também tive uma experiência no Hospital Regina, como Jovem Aprendiz na área de Suporte de TI. Foi uma oportunidade de conhecer de perto a rotina de tecnologia em uma instituição onde muitas pessoas dependem de sistemas e equipamentos para realizar suas atividades. Mesmo quando o trabalho acontece nos bastidores, ele tem impacto no funcionamento de todo o lugar.'],
        topics: [
          { id: 'd4.d4a', label: 'O que você aprendeu lá?', next: 'D4A' },
          { id: 'd4.d4b', label: 'Foi seu primeiro contato com suporte?', next: 'D4B' },
          { id: 'd4.d5', label: 'Como essa experiência ajudou nas seguintes?', next: 'D5' },
          { id: 'd4.d1', label: 'Obrigado por contar.', next: 'D1' },
        ],
      },
      D4A: {
        lines: ['Aprendi a importância de prestar atenção às necessidades de quem solicita ajuda. Nem sempre a pessoa sabe explicar tecnicamente o que está acontecendo, então precisamos ouvir, fazer as perguntas certas e traduzir o problema em algo que possamos investigar.'],
      },
      D4B: {
        lines: ['Foi uma das minhas primeiras experiências profissionais na área de tecnologia. Serviu para entender melhor a rotina de suporte, a importância da comunicação e como o trabalho técnico precisa acompanhar as necessidades das pessoas.'],
      },
      D5: {
        lines: ['Cada uma me ensinou algo diferente. O suporte técnico reforçou meu raciocínio para investigar problemas e minha capacidade de explicar soluções. O trabalho com registros me ensinou a ter cuidado com informações e processos. E as experiências em ambientes diferentes me ajudaram a me adaptar e entender que tecnologia só faz sentido quando resolve uma necessidade real.'],
        topics: [
          { id: 'd5.f1', label: 'Você gosta de aprender áreas diferentes?', next: 'F1' },
          { id: 'd5.b3b', label: 'Parece que você gosta de resolver problemas.', next: 'B3B' },
          { id: 'd5.e1', label: 'Quais conhecimentos técnicos você tem?', next: 'E1' },
          { id: 'd5.g1', label: 'Quero ver seus trabalhos.', next: 'G1' },
        ],
      },
      E1: {
        lines: ['Ah, as artes do conhecimento! Algumas encontrei durante meus estudos, outras conheci por meio de viajantes e estudiosos. Há aquelas com que já tive algum contato prático e outras que ainda conheço apenas por livros e relatos. Não vou fingir que domino todas — seria uma péssima maneira de começar uma conversa! (risos)'],
        repeat: 'Ah, as velhas artes! Quanto mais estudo, mais percebo que ainda há muito para aprender. Podemos voltar a qualquer uma delas.',
        topics: [
          { id: 'e1.e2', label: 'Conte-me sobre o Dragão de Sete Cabeças.', next: 'E2' },
          { id: 'e1.e3', label: 'E a Serpente Lendária?', next: 'E3' },
          { id: 'e1.e4', label: 'Quem foi o Mago Excêntrico?', next: 'E4' },
          { id: 'e1.e5', label: 'O que é a antiga magia dos bibliotecários?', next: 'E5' },
          { id: 'e1.e6', label: 'E a Grande Biblioteca?', next: 'E6' },
          { id: 'e1.e7', label: 'Como os construtores erguiam suas obras?', next: 'E7' },
          { id: 'e1.e8', label: 'E os decoradores?', next: 'E8' },
          { id: 'e1.e9', label: 'O que são os recipientes mágicos?', next: 'E9' },
          { id: 'e1.retornar_menu', label: 'Quero falar de outra coisa.', next: 'RETORNAR_MENU' },
        ],
      },
      E2: {
        lines: ['Ah, o Dragão de Sete Cabeças! Já ouvi muitas histórias sobre essa criatura. Dizem que é extremamente exigente e que muitos aventureiros desistem antes mesmo de enfrentar a primeira cabeça. Eu, pessoalmente, ainda não tive um encontro com ele. Conheço mais as lendas e os relatos de quem estudou suas escrituras.'],
        topics: [
          { id: 'e2.e2a', label: 'Por que tantos aventureiros têm dificuldade?', next: 'E2A' },
          { id: 'e2.e2b', label: 'Existe alguma maneira de derrotá-lo?', next: 'E2B' },
          { id: 'e2.e2c', label: 'Você pretende enfrentá-lo algum dia?', next: 'E2C' },
          { id: 'e2.e1', label: 'Conte-me sobre outra arte.', next: 'E1' },
        ],
      },
      E2A: {
        lines: ['Pelo que dizem, ele exige disciplina e atenção aos fundamentos. Não adianta tentar vencer pela força bruta. É preciso compreender suas regras, organizar bem os encantamentos e ter paciência para aprender. Talvez seja por isso que tantos aventureiros o respeitem — ou evitem chegar perto!'],
      },
      E2B: {
        lines: ['Há uma lenda curiosa que diz que a única maneira de derrotá-lo é com uma xícara de café. (risos) Não sei se é verdade, mas, considerando a quantidade de concentração que ele exige, não me parece uma ideia tão absurda.'],
      },
      E2C: {
        lines: ['Talvez um dia. Por enquanto, prefiro estudar suas escrituras e entender melhor o que me espera. Não há vergonha em se preparar antes de entrar em uma batalha. Na verdade, costuma ser uma ótima ideia.'],
      },
      E3: {
        lines: ['Essa eu tive a oportunidade de encontrar! Primeiro ouvi histórias de outros aventureiros, até que a curiosidade falou mais alto e resolvi procurá-la. É uma criatura versátil, capaz de assumir formas diferentes conforme a situação. Durante nosso contato, consegui aprender alguns de seus truques. Ainda tenho muito a descobrir, mas foi uma experiência interessante.'],
        topics: [
          { id: 'e3.e3a', label: 'Por que dizem que ela é tão versátil?', next: 'E3A' },
          { id: 'e3.e3b', label: 'Você aprendeu a usar seus truques?', next: 'E3B' },
          { id: 'e3.e3c', label: 'Pretende estudá-la mais?', next: 'E3C' },
          { id: 'e3.e1', label: 'Conte-me sobre outra arte.', next: 'E1' },
        ],
      },
      E3A: {
        lines: ['Porque ela parece se adaptar a muitos tipos de tarefa. Não precisa ser sempre a mesma ferramenta ou assumir sempre a mesma forma. Isso a torna útil em situações bem diferentes. É uma das coisas que mais me chamaram a atenção.'],
      },
      E3B: {
        lines: ['Aprendi alguns truques e consegui utilizá-los em pequenos desafios. Ainda não diria que conheço todos os seus segredos, mas já tive contato suficiente para entender por que tantos aventureiros gostam de trabalhar com ela.'],
      },
      E3C: {
        lines: ['Sem dúvida. Quanto mais aprendo, mais percebo que há outras maneiras de usar o que já conheço. É uma arte que recompensa a curiosidade, e isso combina bastante comigo.'],
      },
      E4: {
        lines: ['Ah, essa é uma história peculiar! Dizem que, em vida, ele era um mago extraordinário, capaz de dar movimento e vida a construções que antes eram completamente estáticas. Mas, depois de sua morte, algo estranho aconteceu: ele retornou como um espírito travesso. Desde então, dizem que gosta de alterar o comportamento das coisas quando ninguém está esperando.'],
        topics: [
          { id: 'e4.e4a', label: 'Por que ele se tornou um espírito?', next: 'E4A' },
          { id: 'e4.e4b', label: 'Ele era perigoso?', next: 'E4B' },
          { id: 'e4.e4c', label: 'Você chegou a estudar seus feitiços?', next: 'E4C' },
          { id: 'e4.e1', label: 'Conte-me sobre outra arte.', next: 'E1' },
        ],
      },
      E4A: {
        lines: ['Ninguém sabe ao certo. Algumas histórias dizem que ele deixou tantos encantamentos em movimento que nem a morte conseguiu encerrar seus trabalhos. Outras afirmam que simplesmente não queria ficar parado nem depois de partir. Conhecendo a fama dele, não duvido de nenhuma das versões.'],
      },
      E4B: {
        lines: ['Perigoso talvez seja uma palavra forte. Travesso, certamente! Seus feitiços podem reagir a acontecimentos, mudar conforme o ambiente e produzir resultados inesperados. É preciso compreender bem as condições antes de invocá-los. Caso contrário, você pode acabar perseguindo um problema que nem sabia que tinha criado.'],
      },
      E4C: {
        lines: ['Já tive contato com alguns de seus ensinamentos e com as ideias por trás de suas artes. É fascinante como ele consegue dar comportamento a estruturas que, sozinhas, seriam apenas formas paradas. Ainda há muito para estudar, especialmente quando seus encantamentos começam a reagir a eventos e ações.'],
      },
      E5: {
        lines: ['SQL? Ah, sim! Uma antiga arte dos bibliotecários. Dizem que foi criada para que ninguém precisasse passar dias procurando um único livro em bibliotecas intermináveis. Com alguns encantamentos bem formulados, é possível encontrar exatamente o que se procura entre milhares de registros. Já precisei recorrer a essa magia algumas vezes. É impressionante o que se consegue descobrir quando se sabe fazer as perguntas certas.'],
        topics: [
          { id: 'e5.e5a', label: 'Como funcionam esses encantamentos?', next: 'E5A' },
          { id: 'e5.e5b', label: 'É possível relacionar informações de arquivos diferentes?', next: 'E5B' },
          { id: 'e5.e5c', label: 'Você já utilizou essa magia?', next: 'E5C' },
          { id: 'e5.e6', label: 'Conte-me sobre a Grande Biblioteca.', next: 'E6' },
          { id: 'e5.e1', label: 'Conte-me sobre outra arte.', next: 'E1' },
        ],
      },
      E5A: {
        lines: ['Cada encantamento é uma pergunta feita aos registros. Você pode pedir que a biblioteca encontre informações específicas, filtre o que não interessa e organize os resultados. O segredo está em formular a pergunta corretamente. Uma consulta mal planejada pode trazer muita coisa inútil — ou deixar passar justamente o que você procurava.'],
      },
      E5B: {
        lines: ['Sim! Há encantamentos capazes de relacionar informações que estão guardadas em seções diferentes. Imagine procurar o nome de uma pessoa em um livro e, a partir dele, encontrar todos os documentos relacionados a ela em outras partes da biblioteca. É uma das partes mais interessantes dessa arte.'],
      },
      E5C: {
        lines: ['Já estudei e utilizei essa magia em atividades práticas. Ainda tenho muito a aprender, mas compreendo seus fundamentos e já consegui consultar e organizar informações com ela.'],
      },
      E6: {
        lines: ['PostgreSQL! Uma das grandes bibliotecas do mundo conhecido. É uma instituição ancestral, organizada e protegida por guardiões experientes, construída para armazenar enormes quantidades de informação. A magia SQL é usada para fazer perguntas e trabalhar com os registros; a Grande Biblioteca é o lugar onde esses registros são guardados e administrados. Já visitei seus arquivos e aprendi a consultar parte de seu conhecimento.'],
        topics: [
          { id: 'e6.e6a', label: 'Então SQL e PostgreSQL são coisas diferentes?', next: 'E6A' },
          { id: 'e6.e6b', label: 'Como os arquivos são organizados?', next: 'E6B' },
          { id: 'e6.e6c', label: 'Você já trabalhou com essa biblioteca?', next: 'E6C' },
          { id: 'e6.e1', label: 'Voltemos às outras artes.', next: 'E1' },
        ],
      },
      E6A: {
        lines: ['Exatamente. Uma coisa é a linguagem usada para fazer as consultas; outra é o sistema que armazena e administra os dados e entende essas consultas. É como diferenciar o idioma usado para pedir um livro da própria biblioteca que guarda os livros.'],
      },
      E6B: {
        lines: ['Os registros são organizados em estruturas próprias, para que possam ser encontrados, relacionados e mantidos com consistência. Uma biblioteca desorganizada não seria muito útil, por maior que fosse seu acervo. O mesmo vale para os dados.'],
      },
      E6C: {
        lines: ['Já tive contato prático com PostgreSQL durante meus estudos e projetos. Ainda estou desenvolvendo minha experiência, mas já utilizei a biblioteca para armazenar informações e realizar consultas com SQL.'],
      },
      E7: {
        lines: ['HTML é uma das artes fundamentais dos construtores. No começo, pedreiros, carpinteiros e outros artesãos precisavam de uma maneira de definir a estrutura das construções: onde ficariam as paredes, portas, janelas, salões e corredores. Essa arte determina a organização e a estrutura do que será erguido. Sem ela, teríamos materiais espalhados, mas nenhuma construção de verdade.'],
        topics: [
          { id: 'e7.e7a', label: 'Então HTML define a estrutura?', next: 'E7A' },
          { id: 'e7.e8', label: 'E quem cuida da aparência?', next: 'E8' },
          { id: 'e7.e7b', label: 'Você já utilizou essa arte?', next: 'E7B' },
          { id: 'e7.e1', label: 'Conte-me sobre outra arte.', next: 'E1' },
        ],
      },
      E7A: {
        lines: ['Isso mesmo. Ela organiza os elementos e define o que cada parte representa. É como a planta e a estrutura de uma construção. Não é a decoração, mas é o que permite que tudo tenha seu lugar.'],
      },
      E7B: {
        lines: ['Já utilizei HTML em estudos e projetos para estruturar páginas e interfaces. É uma das bases para construir experiências na web. Ainda que uma construção possa ficar muito mais bonita depois, primeiro precisamos garantir que ela tenha uma boa estrutura.'],
      },
      E8: {
        lines: ['Depois que os construtores estabeleceram a estrutura, surgiu a arte dos decoradores: CSS. Com ela, é possível definir cores, formas, dimensões, espaçamentos e a disposição dos elementos. Dois salões podem ter exatamente a mesma estrutura e, ainda assim, transmitir sensações completamente diferentes dependendo de como são decorados.'],
        topics: [
          { id: 'e8.e8a', label: 'Então CSS trabalha junto com HTML?', next: 'E8A' },
          { id: 'e8.e8b', label: 'Você já utilizou essa arte?', next: 'E8B' },
          { id: 'e8.e8c', label: 'O que acontece se a decoração for mal planejada?', next: 'E8C' },
          { id: 'e8.e1', label: 'Conte-me sobre outra arte.', next: 'E1' },
        ],
      },
      E8A: {
        lines: ['Sim. HTML define a estrutura; CSS define como essa estrutura será apresentada. Um fornece a organização, o outro cuida da aparência e da disposição visual. Trabalham melhor quando são pensados em conjunto, cada um cumprindo seu papel.'],
      },
      E8B: {
        lines: ['Já utilizei CSS em estudos e projetos para estilizar páginas e interfaces. É interessante perceber como pequenos ajustes de espaçamento, cores e alinhamento podem mudar bastante a experiência de quem utiliza uma página.'],
      },
      E8C: {
        lines: ['Uma decoração mal planejada pode dificultar a circulação, esconder informações importantes ou simplesmente tornar o lugar desconfortável. Na web acontece algo parecido: aparência também precisa servir à clareza e à usabilidade, não apenas ser bonita.'],
      },
      E9: {
        lines: ['Docker é uma magia curiosa. Ela permite encapsular uma construção inteira dentro de um recipiente especial, levando junto os componentes, ferramentas e condições necessários para que tudo funcione. Assim, a construção pode ser transportada para outro reino sem depender tanto das particularidades do lugar onde será instalada.'],
        topics: [
          { id: 'e9.e9a', label: 'O recipiente leva tudo de que a construção precisa?', next: 'E9A' },
          { id: 'e9.e9b', label: 'E como se prepara um recipiente?', next: 'E9B' },
          { id: 'e9.e9c', label: 'Você já utilizou essa magia?', next: 'E9C' },
          { id: 'e9.e1', label: 'Conte-me sobre outra arte.', next: 'E1' },
        ],
      },
      E9A: {
        lines: ['Essa é a ideia. O recipiente mantém a aplicação e suas dependências organizadas em um ambiente isolado. Isso ajuda a reduzir aquelas situações em que uma construção funciona perfeitamente em um reino, mas deixa de funcionar quando é levada para outro.'],
      },
      E9B: {
        lines: ['Há pergaminhos de instruções que descrevem como preparar o ambiente e construir o recipiente. Também existe um molde — uma imagem — que serve como base para criar recipientes. Depois de preparado, cada recipiente pode ser iniciado e executado de maneira independente.'],
      },
      E9C: {
        lines: ['Já tive contato com Docker durante meus estudos, especialmente em atividades envolvendo ambientes de desenvolvimento e banco de dados. Ainda estou aprofundando esse conhecimento, mas já compreendo a finalidade dos recipientes e sua utilidade para padronizar ambientes.'],
      },
      F1: {
        lines: ['Atualmente estou estudando Análise e Desenvolvimento de Sistemas. É uma jornada que combina lógica, programação, bancos de dados e desenvolvimento de soluções. Gosto especialmente da possibilidade de aprender uma ferramenta nova e depois descobrir como ela pode ser aplicada a um problema real.'],
        repeat: 'Continuo estudando, naturalmente. Sempre aparece alguma coisa nova para investigar. O aprendizado nunca fica parado por muito tempo.',
        topics: [
          { id: 'f1.f2', label: 'O que você está aprendendo?', next: 'F2' },
          { id: 'f1.f3', label: 'Por que escolheu essa área?', next: 'F3' },
          { id: 'f1.f4', label: 'Você prefere estudar sozinho ou com outros?', next: 'F4' },
          { id: 'f1.e1', label: 'Quais conhecimentos já colocou em prática?', next: 'E1' },
          { id: 'f1.g1', label: 'Quero conhecer seus trabalhos.', next: 'G1' },
        ],
      },
      F2: {
        lines: ['Tenho estudado programação, orientação a objetos, bancos de dados e desenvolvimento web. Também tive contato com ferramentas que ajudam a preparar ambientes de desenvolvimento. É um campo amplo, então procuro construir uma base sólida e praticar o que aprendo em projetos.'],
        topics: [
          { id: 'f2.e2', label: 'Você já estudou Java?', next: 'E2' },
          { id: 'f2.e5', label: 'E bancos de dados?', next: 'E5' },
          { id: 'f2.e7', label: 'Você já desenvolveu páginas?', next: 'E7' },
          { id: 'f2.f5', label: 'Como transforma o estudo em prática?', next: 'F5' },
          { id: 'f2.retornar_menu', label: 'Obrigado.', next: 'RETORNAR_MENU' },
        ],
      },
      F3: {
        lines: ['Sempre tive curiosidade sobre como as coisas funcionam. Durante minhas experiências, percebi que gosto de investigar problemas, entender sistemas e encontrar maneiras de melhorar processos. Desenvolvimento de software reúne várias dessas coisas: lógica, criatividade, aprendizado contínuo e a oportunidade de construir algo que outras pessoas possam utilizar.'],
        topics: [
          { id: 'f3.f6', label: 'Você pretende trabalhar com desenvolvimento?', next: 'F6' },
          { id: 'f3.f5', label: 'O que mais gosta na programação?', next: 'F5' },
          { id: 'f3.h1', label: 'Quais são seus próximos objetivos?', next: 'H1' },
        ],
      },
      F4: {
        lines: ['Os dois têm seu valor. Estudar sozinho ajuda a manter o foco e descobrir até onde consigo chegar por conta própria. Mas trabalhar em grupo ensina a comunicar ideias, dividir tarefas e considerar soluções diferentes. Em um projeto, muitas vezes o resultado melhora justamente porque cada pessoa enxerga uma parte que as outras não perceberam.'],
        topics: [
          { id: 'f4.f4a', label: 'Você já participou de projetos em grupo?', next: 'F4A' },
          { id: 'f4.f5', label: 'O que faz quando fica preso em um problema?', next: 'F5' },
          { id: 'f4.retornar_menu', label: 'Entendi.', next: 'RETORNAR_MENU' },
        ],
      },
      F4A: {
        lines: ['Sim. Durante minha formação, participei de um projeto em grupo no qual desenvolvemos um jogo de console. Foi uma oportunidade de aplicar conceitos de programação e orientação a objetos, além de aprender a organizar o trabalho em conjunto.'],
      },
      F5: {
        lines: ['Procuro entender o fundamento, experimentar e depois aplicar em alguma tarefa concreta. Ler sobre uma ferramenta é importante, mas só quando começamos a utilizá-la é que aparecem as dúvidas que realmente nos fazem aprender. Também gosto de investigar por que algo funciona, em vez de apenas repetir uma solução pronta.'],
        topics: [
          { id: 'f5.b3b', label: 'Você gosta de resolver problemas difíceis?', next: 'B3B' },
          { id: 'f5.g1', label: 'Onde posso ver o que você já construiu?', next: 'G1' },
          { id: 'f5.e1', label: 'Quais tecnologias você está estudando?', next: 'E1' },
        ],
      },
      F6: {
        lines: ['Sim. Quero continuar evoluindo na área de tecnologia e ampliar minha experiência com desenvolvimento de software. Tenho interesse em construir soluções, aprender boas práticas e trabalhar com ferramentas que me permitam resolver problemas reais. Também valorizo as experiências que já tive com suporte e processos, porque elas me deram uma visão prática das necessidades das pessoas e das organizações.'],
        topics: [
          { id: 'f6.g1', label: 'Você já tem projetos para mostrar?', next: 'G1' },
          { id: 'f6.h1', label: 'Quais áreas gostaria de explorar?', next: 'H1' },
          { id: 'f6.encerrar', label: 'Boa sorte nessa jornada.', next: 'ENCERRAR' },
        ],
      },
      G1: {
        lines: ['Ah, veio procurar trabalho! Então recomendo dar uma olhada no mural ali. Deixei cada projeto em sua própria folha, com os detalhes, ferramentas utilizadas e o que foi aprendido durante a execução. Assim você pode explorar cada trabalho com calma, sem depender da minha memória — que, depois de tantas viagens, já tem bastante coisa para guardar! (risos)'],
        topics: [
          { id: 'g1.mural_encerrar', label: 'Vou olhar o mural.', next: 'MURAL_ENCERRAR' },
          { id: 'g1.g2', label: 'Você pode me explicar como organizou os trabalhos?', next: 'G2' },
          { id: 'g1.g3', label: 'Qual deles é seu favorito?', next: 'G3' },
          { id: 'g1.retornar_menu', label: 'Prefiro continuar conversando.', next: 'RETORNAR_MENU' },
        ],
      },
      G2: {
        lines: ['Cada folha apresenta um trabalho individualmente. Você encontrará uma descrição, o objetivo, as ferramentas utilizadas e alguns detalhes sobre o resultado ou os aprendizados. Gosto de deixar as informações organizadas para que cada visitante possa entender não só o que foi feito, mas também por que foi feito.'],
      },
      G3: {
        lines: ['Essa é uma pergunta difícil! Cada trabalho representa um desafio diferente e um momento do meu aprendizado. Alguns me ensinaram mais sobre lógica; outros exigiram organização, pesquisa ou criatividade. Prefiro não escolher um favorito sem saber o que você procura. Dê uma olhada nas folhas e talvez encontre algum que desperte sua curiosidade.'],
        topics: [
          { id: 'g3.mural_encerrar', label: 'Vou olhar o mural.', next: 'MURAL_ENCERRAR' },
          { id: 'g3.retornar_menu', label: 'Quero perguntar outra coisa.', next: 'RETORNAR_MENU' },
        ],
      },
      H1: {
        lines: ['Ah, meu caro, se aprendi algo durante minhas viagens, é que sempre existe uma nova fronteira a explorar. Estou satisfeito com o que construí aqui, mas não pretendo deixar minhas ferramentas enferrujarem. Ainda há muitas artes que desejo aprender, criaturas que gostaria de conhecer e desafios que quero enfrentar.'],
        repeat: 'Os planos continuam os mesmos: aprender, construir coisas interessantes e não deixar a curiosidade enferrujar. Mas isso não significa que não possam surgir novas ideias pelo caminho!',
        topics: [
          { id: 'h1.h2', label: 'Você pretende continuar aprendendo novas tecnologias?', next: 'H2' },
          { id: 'h1.h3', label: 'Ainda pensa em voltar a viajar?', next: 'H3' },
          { id: 'h1.h4', label: 'E quanto ao seu futuro profissional?', next: 'H4' },
          { id: 'h1.h5', label: 'Que tipo de desafio procura?', next: 'H5' },
          { id: 'h1.encerrar', label: 'Foi bom conversar com você.', next: 'ENCERRAR' },
        ],
      },
      H2: {
        lines: ['Sem dúvida! O mundo não fica parado, e seria uma pena ficar também. Sempre aparece uma ferramenta, uma ideia ou uma maneira diferente de resolver um problema. Não preciso dominar tudo de uma vez, mas gosto de manter a curiosidade viva e avançar um pouco a cada jornada.'],
        topics: [
          { id: 'h2.h5', label: 'Tem alguma área que desperta sua curiosidade?', next: 'H5' },
          { id: 'h2.h2a', label: 'Posso compartilhar alguma descoberta quando voltar?', next: 'H2A' },
          { id: 'h2.encerrar', label: 'Boa sorte nos estudos.', next: 'ENCERRAR' },
        ],
      },
      H2A: {
        lines: ['Por favor! Se encontrar algum conhecimento interessante pelo caminho, não deixe de passar por aqui. Gosto de uma boa descoberta, especialmente quando posso aprender algo que ainda não conhecia. Nunca se sabe de onde virá a próxima grande ideia.'],
      },
      H3: {
        lines: ['Sempre que aparece uma boa oportunidade, a ideia me anima. Gosto da taverna e de tudo o que construí aqui, mas ainda tenho aquele velho impulso de descobrir o que existe além do horizonte. A diferença é que agora tenho um lugar para onde voltar — e histórias para contar quando chegar.'],
      },
      H4: {
        lines: ['Quero continuar crescendo na área de tecnologia, ganhar experiência e participar de projetos cada vez mais desafiadores. Tenho interesse em desenvolvimento e em aprender a construir soluções bem pensadas. A experiência prática me ensinou a importância de entender o problema antes de escolher a ferramenta. Quero levar esse cuidado para tudo o que fizer daqui em diante.'],
        topics: [
          { id: 'h4.g1', label: 'Onde posso conhecer seus projetos?', next: 'G1' },
          { id: 'h4.h5', label: 'Quais habilidades quer desenvolver?', next: 'H5' },
          { id: 'h4.encerrar', label: 'Espero que encontre boas oportunidades.', next: 'ENCERRAR' },
        ],
      },
      H5: {
        lines: ['Gosto de desafios que me obriguem a pensar, aprender e sair um pouco do caminho conhecido. Pode ser desenvolver algo do zero, investigar um problema complicado ou descobrir uma maneira melhor de fazer algo que já existe. O importante é que eu termine a jornada sabendo mais do que sabia quando comecei.'],
        topics: [
          { id: 'h5.c3', label: 'Parece que você nunca perde a curiosidade.', next: 'C3' },
          { id: 'h5.g1', label: 'Vou ver seus projetos no mural.', next: 'G1' },
          { id: 'h5.encerrar', label: 'Espero encontrar você novamente.', next: 'ENCERRAR' },
        ],
      },
      ENCERRAR: {
        lines: ['Foi um prazer conversar com você. Fique à vontade para explorar a taverna. Se precisar de alguma coisa, estarei por aqui.'],
        farewell: true,
      },
      MURAL_ENCERRAR: {
        lines: ['Vá em frente e examine as folhas com calma. Se algum trabalho despertar sua curiosidade, volte depois e podemos conversar mais sobre ele.'],
        farewell: true,
      },
    },
  },
} satisfies NpcDialogueScript
