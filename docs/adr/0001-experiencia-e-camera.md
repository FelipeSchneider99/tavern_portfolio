# ADR 0001 — Mundo contínuo e câmera compartilhada

## Contexto

A entrada deve mostrar a porta abrindo e a câmera atravessando fisicamente o vão da fachada. A exploração começa no ponto em que a sequência termina. A base precisa demonstrar essa passagem antes da entrega dos modelos do Blender.

## Decisão

Manter fachada e interior montados no mesmo Canvas do React Three Fiber. O Drei registra a câmera ativa. GSAP controla a abertura e a entrada, e o controlador de primeira pessoa assume a mesma câmera em `EXPLORING`. O controlador usa uma cápsula cinemática do Rapier com gravidade e suporte a degraus. A posição de saída da animação coincide com a posição inicial dos olhos do jogador. Em `INTERACTING`, o controle pausa e a câmera conserva sua pose.

As transições passam por um reducer com uma tabela de eventos permitidos. A animação concluída dispara o próximo evento. **Entrar na taverna** e **Continuar** solicitam a captura do cursor durante o clique. Se o navegador bloquear a captura, a câmera responde aos movimentos do ponteiro dentro da área da página. **Esc** libera a captura e abre o menu de pausa. O cenário e o comando de entrada aguardam o carregamento do Rapier.

React 19.3, React Three Fiber 9, Drei 10 e React Three Rapier 2 formam a base de renderização e física. A faixa de React e React DOM acompanha o limite de compatibilidade do Fiber instalado. O lockfile registra as versões verificadas para instalação com `npm ci`. [Instalação do Fiber](https://r3f.docs.pmnd.rs/getting-started/installation) · [Documentação do React Three Rapier](https://pmndrs.github.io/react-three-rapier/)

## Consequências

Os módulos de fachada e interior usam as mesmas coordenadas. Os modelos futuros precisarão preservar a abertura, o pivô e os pontos de entrada ou atualizar essas referências em conjunto. O colisor no vão, ativado quando termina a entrada, mantém a exploração restrita ao interior de teste. Os degraus usam a geometria exportada. O controlador do Rapier sobe desníveis de até 23 cm e ajusta a cápsula à superfície na descida.
