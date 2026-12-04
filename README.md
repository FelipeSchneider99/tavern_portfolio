# Medieval Tavern Portfolio

[English version](README.en.md)

Um portfólio 3D interativo em primeira pessoa, ambientado em uma taverna medieval. Abra a porta, explore o salão e siga o som da ocarina de Ryu.

![Interior da taverna com mesas à luz de velas, balcão e lareira em estilo pixelado](docs/images/tavern-interior.webp)

O projeto está em desenvolvimento. Explore o salão e as escadas, consulte o quadro e descubra as histórias de Varis e Ryu. Os dois lembram dos assuntos já conversados neste navegador. Felipe está disponível como personagem de teste.

[Rodar localmente](#rodar-localmente) · [Controles](#controles) · [Testar em outro computador](#testar-em-outro-computador) · [Atualizar o cenário](#atualizar-o-cenário)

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
| **E** | Conversar com o personagem na mira quando aparecer o aviso de interação. Sem um NPC na mira, abre o quadro. |
| **↑ ↓** e **Enter** ou **E** | Selecionar e confirmar uma opção durante o diálogo |
| **Duas setas no balão** | Alternar a velocidade do texto entre 1× e 2× |
| **Esc** | Durante o diálogo, voltar ao menu inicial ou fechar a conversa se já estiver nele. Durante a exploração, abrir a pausa. |

A trilha original **Luz de Brasa** começa após a entrada. O acompanhamento toca ao fundo e a ocarina fica mais presente conforme você se aproxima de Ryu.
Em **Esc → Áudio**, ajuste o volume geral e o da música. As preferências ficam salvas neste navegador. Ryu interrompe a ocarina enquanto conversa.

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
2. Em **File → Export → glTF 2.0**, escolha **glTF Binary (.glb)** e mantenha **+Y Up**. Use **Selected Objects** se estiver exportando apenas as peças selecionadas.
3. Substitua `public/models/interior/projeto taverna.glb` pela exportação nova e recarregue a página. O nome do arquivo precisa ser mantido.
4. Teste a entrada, as escadas e a interação com os personagens. Se o vão mudar, ajuste [as medidas da entrada](src/data/tavernModel.ts).

<details>
<summary>Convenções do modelo para porta, escadas, personagens e velas</summary>

- A cena gira o GLB em 180° e alinha o vão ao centro do piso. No Three.js, o exterior fica em `+Z` e o interior em `−Z`. Para exportar uma porta própria, mantenha-a separada da fachada e posicione a origem da malha na dobradiça.
- As colisões estáticas usam as malhas do GLB, inclusive os degraus. O jogador sobe degraus de até 23 cm. O plano de referência `Plane` é omitido porque `Tavern` já contém o piso.
- Preserve os nomes `Ryu`, `Varis` e `Felipe` ao mover os personagens no Blender. As cápsulas de colisão acompanham as malhas exportadas.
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

`LANDING → DOOR_OPENING → ENTERING → EXPLORING ↔ INTERACTING`

A mesma câmera atravessa o vão na sequência animada e passa ao controle de primeira pessoa no interior. A preferência de movimento reduzido também é respeitada. Veja a [decisão de arquitetura](docs/adr/0001-experiencia-e-camera.md).

<details>
<summary>Renderização e compressão do modelo</summary>

- O [renderizador pixelado](src/components/environment/PixelatedRenderer.tsx) desenha a cena a 30% da resolução da janela e amplia a imagem com filtro Nearest. A máscara alfa dilatada forma o contorno das silhuetas. A interface mantém a resolução normal.
- Os mapas de sombra são atualizados no carregamento e durante a abertura da porta. A mira usa volumes de interação calculados ao carregar o GLB e verifica se o cenário bloqueia o personagem.
- O servidor de desenvolvimento gera e reutiliza a versão otimizada até o GLB ser atualizado. O arquivo em `public/` continua sendo o original do Blender. A otimização simplifica cabelo e pelagem, comprime a geometria com Meshopt e codifica as texturas em WebP sem perda. A build grava a versão otimizada em `dist/`.
- Em **Esc → Vídeo**, escolha o limite de FPS em movimento. Os pares para movimento e repouso ou diálogo são **30/15 (padrão)**, **60/30**, **120/60** e **144/60**. A escolha fica salva no navegador. O FPS real depende do hardware e da taxa de atualização da tela.
- A tela inicial e a pausa redesenham a cena quando necessário. A renderização e o áudio são suspensos em abas ocultas.
- O preview entrega a variante Brotli quando o navegador aceita. A build funciona em hospedagem estática com o GLB otimizado. Para usar também a cópia `.glb.br`, configure a URL original para negociar a variante com `Content-Encoding: br` e `Vary: Accept-Encoding`.

</details>

## Arquivos do repositório

O GLB usado pelo site, os áudios e o `package-lock.json` entram no Git para que outra máquina consiga reproduzir o teste. O [`.gitignore`](.gitignore) exclui dependências, builds, logs, arquivos de ambiente e fontes ou backups locais do Blender.

Guarde as fontes `.blend`, as exportações de trabalho e os arquivos privados fora de `public/`. O Vite copia essa pasta para a build.
