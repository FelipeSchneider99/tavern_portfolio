# Medieval Tavern Portfolio

[English version](README.en.md)

Um portfólio 3D interativo em primeira pessoa, ambientado em uma taverna medieval. Abra a porta, explore o salão e siga o som da ocarina de Ryu.

![Salão da taverna em estilo pixelado, com Ryu ao lado da lareira, mesas à luz de velas e o quadro de missões ao fundo](docs/images/tavern-interior.webp)

O projeto está em desenvolvimento. A experiência começa diante da fachada, à altura dos olhos. A câmera segue o caminho de pedra, espera a porta da taverna abrir e então passa ao controle de primeira pessoa no salão.

[Na taverna](#na-taverna) · [Rodar localmente](#rodar-localmente) · [Controles](#controles) · [Testar em outro computador](#testar-em-outro-computador) · [Atualizar o cenário](#atualizar-o-cenário)

## Na taverna

- Converse com Felipe, o proprietário, sobre a taverna, suas aventuras, experiências profissionais, estudos e planos. Os diálogos de Felipe, Varis e Ryu registram separadamente os assuntos explorados neste navegador. As opções cinza continuam selecionáveis.
- Mire em Tofu, Gatao ou Shoyu e pressione **E**. Tofu dá um miado agudo e curto, Gatao dá um miado mais grave e longo, e Shoyu ronrona. Os três exibem balões de pensamento pixelados. Os sons têm timbre de 8 bits e seguem o volume geral.
- Abra um dos quatro pergaminhos do quadro de missões. A página se desdobra com um som de papel e aparece em branco, pronta para receber o conteúdo dos projetos.
- Suba pela trilha até a taverna, com o vilarejo no vale e uma aurora no céu. Explore o salão com as mesas texturizadas, as velas e a lareira com chamas 3D, brasas, faíscas e luz pulsante.

## Rodar localmente

Você precisa do **Node.js 24** (26 também é compatível), do npm e de um navegador de desktop com **WebGL 2**. O Blender é necessário apenas para editar ou exportar o cenário.

Na pasta do repositório, execute no PowerShell:

```powershell
npm.cmd ci
npm.cmd run dev
```

Abra o endereço mostrado no terminal. Em geral, é `http://localhost:5173/`. No macOS, no Linux ou no Prompt de Comando do Windows, use `npm` no lugar de `npm.cmd`.

O modelo GLB e as duas faixas de áudio já fazem parte do projeto. Aguarde **Entrar na taverna** ficar disponível para iniciar a cena.

## Controles

| Controle | Ação |
| --- | --- |
| **W A S D** | Caminhar |
| **Shift esquerdo** + movimento | Correr a 2× enquanto segura a tecla |
| **Mouse** ou **← →** | Olhar ao redor. O mouse controla a câmera sem arrastar. |
| **E** | Interagir com o NPC, gato ou pergaminho na mira ou fechar a porta aberta. A porta só pode ser fechada uma vez por visita. |
| **W** ou **S**, depois **E** ou **Enter** | Selecionar e confirmar uma opção durante o diálogo |
| **Duas setas no balão** | Alternar a velocidade do texto entre 1× e 2× |
| **Esc** | Pausar ou retomar a exploração, voltar de um submenu, voltar ao início do diálogo, fechar a conversa ou fechar um pergaminho. |

A trilha original **Luz de Brasa** começa após a entrada. O acompanhamento toca ao fundo e a ocarina fica mais presente conforme você se aproxima de Ryu.
Em **Esc → Áudio**, ajuste o volume geral e o da música. As preferências ficam salvas neste navegador. Ryu abaixa a ocarina ao iniciar uma conversa, gesticula enquanto a fala é exibida, aguarda a resposta e volta a tocar ao encerrar o diálogo.

## Testar em outro computador

Para avaliar o desempenho, gere a versão de produção e sirva essa build na rede local:

```powershell
npm.cmd run build
npm.cmd run preview -- --host 0.0.0.0 --port 4173
```

No outro computador, conectado à mesma rede, abra o endereço **Network** indicado pelo Vite. Use a mesma resolução de janela e, se possível, o mesmo navegador ao comparar. Separe o tempo de carregamento da fluidez ao andar pelo salão e iniciar uma conversa com Ryu.

Para testar sem depender do primeiro computador, baixe ou clone o repositório na máquina de teste, rode `npm.cmd ci` e execute os comandos acima. O site pode ser publicado em uma hospedagem estática usando o conteúdo de `dist/` gerado pelo build.

## Atualizar o cenário

1. No Blender, mantenha a escala em metros e preserve o alinhamento da entrada. Use materiais compatíveis com glTF, como Principled BSDF com texturas de imagem. Converta em textura os materiais procedurais que precisam ser preservados.
2. Em **File → Export → glTF 2.0**, escolha **glTF Binary (.glb)** e mantenha **+Y Up**. Use **Materials → Export** para incluir os materiais e **Selected Objects** se estiver exportando apenas as peças selecionadas.
3. Substitua `public/models/interior/projeto taverna.glb` pela exportação nova e recarregue a página. O nome do arquivo precisa ser mantido.
4. Teste a porta, as escadas, o encaixe dos vidros e os alvos interativos. Se a entrada ou as janelas mudarem, atualize [a configuração do modelo](src/data/tavernModel.ts).

<details>
<summary>Convenções para exportar o cenário e os objetos interativos</summary>

- A cena gira o GLB em 180° e alinha o vão ao centro do piso. No Three.js, o exterior fica em `+Z` e o interior em `−Z`. Mantenha a folha da porta separada da fachada. A animação usa a peça exportada e calcula a dobradiça a partir dos limites da malha.
- As colisões estáticas usam as malhas do GLB. O jogador sobe degraus de até 23 cm. Os vidros têm colisores próprios e o colisor da porta acompanha o giro da folha. O plano de referência `Plane` é omitido porque o cenário já contém o piso.
- Preserve os nomes `Ryu`, `Varis` e `Felipe` ao mover os personagens no Blender. As cápsulas de colisão acompanham as malhas exportadas.
- O rig do Ryu contém cinco clipes de animação: `Ryu_Play_Ocarina`, `Ryu_Stop_Playing`, `Ryu_Dialogue_Idle`, `Ryu_Dialogue_Talk` e `Ryu_Resume_Playing`. Exporte as animações esqueléticas e as shape keys com o GLB para manter as interações.
- Para exportar um personagem em pose estática, deixe a pose no frame desejado e desative **Use Rest Position Armature** nas opções de armature do exportador glTF.
- Preserve os nomes `Tofu`, `Gatao` e `Shoyu`. Mantenha cada pergaminho como um objeto separado e com o material `Cartazes`, usado para reconhecer as folhas interativas.
- Para adicionar velas, agrupe os corpos de cera em `candles` e habilite **Full Collection Hierarchy** na exportação. O site posiciona uma chama e uma luz no topo de cada malha. Na exportação sem hierarquia, o site reconhece os cubos esguios de aproximadamente 4 × 16 × 4 cm.
- Para carregar novos ativos, use caminhos prefixados por `import.meta.env.BASE_URL` para preservar o funcionamento em subdiretórios.

</details>

## Desenvolvimento

**React + TypeScript + Vite** compõem a aplicação. **Three.js, React Three Fiber e Drei** renderizam a cena, **Rapier** trata as colisões, e **GSAP** anima a porta e a câmera.

| Comando | Finalidade |
| --- | --- |
| `npm.cmd run dev` | Inicia o servidor de desenvolvimento |
| `npm.cmd run lint` | Verifica o código com ESLint |
| `npm.cmd run typecheck` | Verifica os tipos com TypeScript |
| `npm.cmd run build` | Verifica os tipos e gera `dist/` |
| `npm.cmd run preview` | Serve a build localmente |

```text
public/         Modelos GLB, texturas e áudio servidos pelo site
src/app/        Composição da cena e da interface
src/scenes/     Fachada e interior no mesmo mundo
src/components/ Câmera, ambiente, objetos e interface
src/systems/    Estados, animações, interação e áudio
src/data/       Configuração do modelo, quadro e diálogos
src/hooks/      Controle do mouse e preferência de movimento reduzido
src/types/      Tipos da experiência
src/styles/     Estilos da interface
docs/adr/       Decisões de arquitetura
```

`LANDING → APPROACHING → DOOR_OPENING → ENTERING → EXPLORING ↔ INTERACTING`

A mesma câmera atravessa o vão na sequência animada e passa ao controle de primeira pessoa no interior. A preferência de movimento reduzido também é respeitada. Veja a [decisão de arquitetura](docs/adr/0001-experiencia-e-camera.md).

<details>
<summary>Renderização e compressão do modelo</summary>

- O [renderizador pixelado](src/components/environment/PixelatedRenderer.tsx) desenha a cena a 30% da resolução da janela e amplia a imagem com filtro Nearest. A máscara alfa dilatada forma o contorno das silhuetas. A interface mantém a resolução normal.
- Os mapas de sombra são atualizados no carregamento, durante o movimento da porta e nas mudanças de postura do Ryu. A mira usa os volumes de NPCs e gatos, testa a malha de cada pergaminho e verifica se há obstáculos à frente do alvo.
- O servidor de desenvolvimento gera e reutiliza a versão otimizada até o GLB ser atualizado. A otimização simplifica cabelo e pelagem, comprime a geometria com Meshopt e usa WebP nas texturas maiores do cenário. As texturas do quadro, das mesas e dos pergaminhos ficam com até 1536 px na maior dimensão. O export do Blender fica em `public/` e a versão otimizada em `dist/`.
- O modelo atual passa de **1,71 milhão** para **218,1 mil triângulos** na build. A build reaproveita malhas idênticas, preserva os clipes do Ryu, e o GLB otimizado ocupa **9,29 MB** ou **8,28 MB** com Brotli.
- Em **Esc → Vídeo**, escolha o limite de FPS em movimento. Os pares para movimento e repouso ou diálogo são **30/15 (padrão)**, **60/30**, **120/60** e **144/60**. A escolha fica salva no navegador. O FPS real depende do hardware e da taxa de atualização da tela.
- A tela inicial e a pausa redesenham a cena quando necessário. A renderização e o áudio são suspensos em abas ocultas.
- O preview entrega a variante Brotli quando o navegador aceita. A build funciona em hospedagem estática com o GLB otimizado. Para usar também a cópia `.glb.br`, configure a URL original para negociar a variante com `Content-Encoding: br` e `Vary: Accept-Encoding`.

</details>

## Arquivos do repositório

O export GLB, as texturas de reserva usadas na build, os áudios e o `package-lock.json` entram no Git para que outra máquina consiga reproduzir o teste. O [`.gitignore`](.gitignore) exclui dependências, builds, logs, arquivos de ambiente, fontes e backups do Blender e os roteiros locais `Dialogos_NPCs.md` e `felipe_dialogos_taverna.md`.

Guarde as fontes `.blend`, as exportações de trabalho e os arquivos privados fora de `public/`. O Vite copia essa pasta para a build.
