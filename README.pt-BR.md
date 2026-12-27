[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [繁體中文](README.zh-Hant.md)

<p align="center">
  <a href="https://demo.anglefeint.com/pt-br/">
    <img src="public/images/theme-previews/anglefeint-brand.webp" alt="Anglefeint" width="1600" />
  </a>
</p>

<p align="center"><strong>Anglefeint — Um tema leve para blogs em Astro. Seis mundos imersivos.</strong></p>

<p align="center">Matrix · Cyberpunk · Hacker · AI · Cypherpunk · StarCraft</p>

<p align="center">O suporte nativo a llms.txt, GEO, ARD e WebMCP facilita a descoberta e a leitura integral dos artigos por rastreadores de IA e ajuda buscadores com IA a citar seu trabalho.</p>

<p align="center">
  <a href="https://demo.anglefeint.com/">Demo online</a>
  ·
  <a href="https://github.com/anglefeint/astro-theme-anglefeint">Repositório</a>
</p>

<p align="center">
  <a href="#installation">Instalação</a> · <a href="#ai-assistant">Assistente de IA</a> · <a href="#setup">Configuração</a> · <a href="#writing">Escrever</a> · <a href="#upgrade">Atualização</a> · <a href="#deployment">Compilação e implantação</a>
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7.4.12-BC52EE?logo=astro&logoColor=white" />
  <img alt="Node" src="https://img.shields.io/badge/Node.js-22.23.4%2B-339933?logo=node.js&logoColor=white" />
  <img alt="Locales" src="https://img.shields.io/badge/i18n-9%20languages-0A7EA4" />
  <img alt="Deployment" src="https://img.shields.io/badge/Deploy-Static%20Hosting-0A7EA4" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-2EA043" />
</p>

[índice de tutoriais](https://demo.anglefeint.com/pt-br/blog/start-here/) · [referência de configuração](https://demo.anglefeint.com/pt-br/blog/config-reference/)

<a id="installation"></a>

## 1. Instale e inicie

Com **Node.js 22.23.4 ou superior**, execute na pasta que vai conter o projeto:

```bash
npm create astro@latest -- my-blog --template anglefeint/astro-theme-anglefeint#starter --no-ai
cd my-blog
npm run dev
```

Escolha **Yes** para instalar as dependências e abra o endereço exibido no terminal. Se pulou a instalação, execute `npm install` antes de iniciar o servidor. O modelo já inclui instruções para a IA, por isso usamos `--no-ai` para pular as instruções genéricas.

<a id="ai-assistant"></a>
Antes de editar o blog, peça ao assistente de IA que leia o [AGENTS.md](https://github.com/anglefeint/astro-theme-anglefeint/blob/starter/AGENTS.md) do novo projeto.

<a id="setup"></a>

## 2. Primeira configuração: suas informações

Edite o objeto `site` em `src/settings/site.ts`.

```ts
export const site = {
  title: 'Meu blog',
  author: 'Seu nome',
  description: 'Projetos, leituras e vida cotidiana.',
  url: 'https://your-domain.example',
  webMcp: { enabled: true },
  ard: { enabled: true },
};
```

`site.url` é o endereço público de produção, não a URL dev local. `PUBLIC_SITE_URL` da hospedagem tem prioridade; confira essa variável se o domínio antigo continuar após alterar a configuração.

Os nove idiomas vêm ativados, com inglês como padrão. Escolha os idiomas em `src/settings/locales/` e configure os recursos em `src/settings/theme.ts`.

### Editar a apresentação da página inicial

Cada idioma usa `site.hero` para o texto abaixo do título da página inicial, independentemente de `site.description`. Em `src/settings/locales/pt-br.ts`, adicione `site` ao objeto do idioma como no exemplo e mantenha as outras configurações.

```ts
export const ptBr = {
  site: { hero: 'Escrevo sobre meus projetos, minhas leituras e meu dia a dia.' },
} satisfies LocaleConfigInput;
```

### Alterar o idioma padrão

Para usar o português do Brasil como padrão, substitua a linha inteira do comentário de exemplo dentro de `i18n` em `src/settings/locales/index.ts` pela linha abaixo.

`defaultLocale: 'pt-br',`

Os outros idiomas continuam ativos. Para desativar o inglês, substitua o objeto vazio `{}` de `en` em `src/settings/locales/en.ts` por `{ meta: { enabled: false } }`. Repita o procedimento no arquivo de cada idioma que não quiser usar. O idioma padrão fica sempre ativo.

### Remover os artigos de exemplo

Em cada pasta de idioma de `src/content/blog/`, mova os arquivos de exemplo `starter-guide-*.md` e `config-*.md` para fora do projeto. Mantenha `welcome-to-anglefeint.md` para deixar apenas o artigo de boas-vindas ou mova esse arquivo também para começar com um blog vazio. Preserve seus próprios artigos. Se mantiver o artigo de boas-vindas, troque os links locais por um link para os [guias online](https://demo.anglefeint.com/pt-br/blog/start-here/).

[Instalação e configuração inicial](https://demo.anglefeint.com/pt-br/blog/starter-guide-1-configure-your-site/) · [Idiomas e endereço inicial](https://demo.anglefeint.com/pt-br/blog/starter-guide-languages/) · [Site e interface pública](https://demo.anglefeint.com/pt-br/blog/config-site-chrome/) · [Página inicial](https://demo.anglefeint.com/pt-br/blog/config-home/)

<a id="writing"></a>

## 3. Escreva sua primeira publicação

Escolha um comando. O primeiro cria um arquivo por idioma ativo (nove na instalação inicial, um se apenas o português estiver ativo). O segundo seleciona explicitamente o português do Brasil.

```bash
npm run new-post -- my-first-post
```

**Ou apenas português do Brasil**

```bash
npm run new-post -- my-first-post --locales pt-br
```

Edite `src/content/blog/pt-br/my-first-post.md` e abra `/pt-br/blog/my-first-post/`. Para português e inglês, use `--locales pt-br,en`.

Nenhum dos comandos traduz o conteúdo. Se você definir `ANGLEFEINT_LOCALES`, ambos usarão essa lista quando você omitir `--locales`.

`new-post` define `pubDate` com a data local do computador que executa o comando. Mantenha essa data, edite `title` e `description` como no exemplo e escreva o texto abaixo do segundo `---`.

```yaml
title: 'Meu primeiro artigo'
description: 'Reflexões sobre começar este blog.'
```

**Não há ocultação automática de rascunhos ou datas futuras.** Os esqueletos de todos os idiomas também são públicos na compilação. Termine o conteúdo desejado antes de publicar e retire arquivos ainda privados da coleção. `draft: true` e `search: false` não tornam uma publicação privada.

[Primeira publicação](https://demo.anglefeint.com/pt-br/blog/starter-guide-2-languages-and-routing/) · [Imagens](https://demo.anglefeint.com/pt-br/blog/starter-guide-images/) · [Detalhes e frontmatter](https://demo.anglefeint.com/pt-br/blog/config-article/)

## 4. Publique um fragment

Fragments vem desativado. Defina `fragments.enabled` como `true` em `src/settings/theme.ts` e crie uma publicação.

**Todos os idiomas ativos (9 arquivos por padrão)**

```bash
npm run new-fragment
```

**Ou apenas português do Brasil**

```bash
npm run new-fragment -- --locales pt-br
```

Edite o arquivo em `src/content/fragments/pt-br/` e mantenha o ID de oito caracteres. Cada execução cria uma nova publicação.

[Publique um fragment](https://demo.anglefeint.com/pt-br/blog/starter-guide-5-fragments/) · [Fragments](https://demo.anglefeint.com/pt-br/blog/config-fragments/)

## 5. Crie páginas personalizadas

```bash
npm run new-page -- projects
```

Gera `src/pages/[lang]/projects.astro` com tema `base`. Edite o conteúdo e abra `/<locale>/projects/`, como `/en/projects/`. Um arquivo gera páginas para todos os idiomas ativos, sem traduzir conteúdo nem acrescentar navegação automaticamente.

Para escolher estilo, use `--theme`: `base`, `matrix`, `cyber`, `hacker` ou `ai`. Por exemplo, `npm run new-page -- portfolio --theme cyber` cria outra página Cyberpunk.

[Personalização de páginas](https://demo.anglefeint.com/pt-br/blog/starter-guide-3-comments-about-and-theme-toggles/)

## 6. Imagens e prévia de compartilhamento

Use imagens Markdown comuns no corpo. Coloque `photo.jpg` ao lado da publicação e escreva `![Descrição da imagem](./photo.jpg)`. Configure a capa com `heroImage: ./cover.jpg` no frontmatter, preparando o arquivo. URLs de public não incluem o prefixo public.

Salve as imagens originais no Git. O servidor de desenvolvimento e a compilação geram vários tamanhos para capas e imagens locais compatíveis de Fragments.

O tema cria um JPEG de 1200×630 separado para arquivos locais de `ogImage` e `site.ogImage`. Preserva o original e os links HTTPS.

[tutorial de imagens](https://demo.anglefeint.com/pt-br/blog/starter-guide-images/)

<a id="reference"></a>

## Configure recursos quando precisar

| Objetivo                                              | Dicionário                                                                                                                                                                                            |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Página inicial, identidade, navegação, redes e rodapé | [Página inicial](https://demo.anglefeint.com/pt-br/blog/config-home/), [Site e interface pública](https://demo.anglefeint.com/pt-br/blog/config-site-chrome/)                                         |
| Quantidade, tags e paginação                          | [Blog List e tags](https://demo.anglefeint.com/pt-br/blog/config-blog-list/)                                                                                                                          |
| Sumário, matemática, OUTPUT ou inclusão na busca      | [Publicações](https://demo.anglefeint.com/pt-br/blog/config-article/), [Busca e descoberta](https://demo.anglefeint.com/pt-br/blog/config-search/)                                                    |
| About, terminal ou Decoder                            | [About](https://demo.anglefeint.com/pt-br/blog/config-about/), [Terminal](https://demo.anglefeint.com/pt-br/blog/config-terminal/), [Decoder](https://demo.anglefeint.com/pt-br/blog/config-decoder/) |
| Ativar música ou comentários                          | [Música](https://demo.anglefeint.com/pt-br/blog/config-music/), [Giscus e discussões compartilhadas](https://demo.anglefeint.com/pt-br/blog/config-comments/)                                         |
| Idiomas, estatísticas ou complemento público          | [Idiomas e fallback](https://demo.anglefeint.com/pt-br/blog/config-languages/), [GA4 e complementos IA](https://demo.anglefeint.com/pt-br/blog/config-analytics-ai/)                                  |

### DL Data

Em `src/settings/dl-data.ts`, importe os tópicos oficiais de `@anglefeint/astro-theme/data/*.json` para receber atualizações junto com o tema. Guarde seus tópicos em `src/settings/dl-data/`. A ordem em `topics` define a ordem do menu.

<a id="upgrade"></a>

## 7. Atualize um blog existente

Salve as alterações e pare os servidores locais. Verifique a compatibilidade antes de atualizar.

```bash
npx @anglefeint/astro-theme@latest upgrade --check
npx @anglefeint/astro-theme@latest upgrade
```

Faça um backup do site. `.anglefeint/backups/` guarda os arquivos de dependências e os originais das capas padrão que serão atualizadas. As capas editadas são preservadas e as excluídas não são restauradas. Se a atualização parar, confira a recuperação com

`npx @anglefeint/astro-theme@latest upgrade --recover`

[Guia de atualização](https://github.com/anglefeint/astro-theme-anglefeint/blob/main/UPGRADING.md) · [Versões](https://github.com/anglefeint/astro-theme-anglefeint/releases)

<a id="deployment"></a>

## 8. Valide, visualize e publique pela primeira vez

Execute `npm run doctor` para verificar e compilar o site. Confira a busca, o ARD e o WebMCP na prévia local se estiverem ativados.

```bash
npm run doctor
npm run preview
```

1. Defina `site.url` ou `PUBLIC_SITE_URL` para a URL oficial. Versione conteúdo-fonte, imagens originais e derivados.
2. Configure `npm run build` como comando e `dist` como pasta publicada. Em envio manual, publique **todo o conteúdo de dist** de uma compilação bem-sucedida.

3. Use a raiz do domínio e roteamento por index de diretórios. Subcaminhos arbitrários ainda exigem adaptação; definir base do Astro não garante suporte integral.
4. Vincule domínio e HTTPS na hospedagem e confira página inicial, publicações, idiomas, imagens e busca.

[Publique o blog em seu domínio](https://demo.anglefeint.com/pt-br/blog/starter-guide-deployment/)

## Licença

Este tema usa a [MIT License](LICENSE).

## Estilos do tema

| Página        | Estilo               |
| ------------- | -------------------- |
| Início        | Matrix               |
| Lista do blog | Cyberpunk            |
| Artigo        | AI                   |
| About         | Hacker               |
| Help          | Night Express        |
| Decoder Lab   | Cypherpunk           |
| Fragments     | StarCraft: Brood War |

## Prévias

**[Arquivo do blog](https://demo.anglefeint.com/pt-br/blog/) · [Tags](https://demo.anglefeint.com/pt-br/tags/)**

![Anglefeint — Matrix Home](public/images/theme-previews/promo-overview.jpg)

![Anglefeint — Harbor archive and tag directory](public/images/theme-previews/promo-cyberpunk.jpg)

![Anglefeint — Decoder Lab and cypherpunk resources](public/images/theme-previews/promo-hacker.jpg)

![Anglefeint — Articles and related posts](public/images/theme-previews/promo-ai.jpg)

![Anglefeint — Fragments, a Brood War atmosphere](public/images/theme-previews/promo-fragments.jpg)

### Prévia de compartilhamento

![Imagem social padrão Anglefeint](https://raw.githubusercontent.com/anglefeint/astro-theme-anglefeint/main/packages/theme/src/assets/theme/social/anglefeint-og.jpg)

<details>
<summary>Capturas de páginas</summary>

| Página inicial                                                 | Lista do blog                                                          |
| -------------------------------------------------------------- | ---------------------------------------------------------------------- |
| ![Home preview](public/images/theme-previews/preview-home.jpg) | ![Arquivo do blog](public/images/theme-previews/preview-blog-list.jpg) |

| Tags                                                   |
| ------------------------------------------------------ |
| ![Tags](public/images/theme-previews/preview-tags.jpg) |

| Publicação                                                               |
| ------------------------------------------------------------------------ |
| ![Blog post preview](public/images/theme-previews/preview-blog-post.jpg) |

| About                                                            |
| ---------------------------------------------------------------- |
| ![About preview](public/images/theme-previews/preview-about.jpg) |

| Paginação do blog                                                                   | Publicações relacionadas                                                                |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| ![Paginação do blog](public/images/theme-previews/preview-blog-list-pagination.jpg) | ![Publicações relacionadas](public/images/theme-previews/preview-blog-post-related.jpg) |

| Decoder Lab                                                      |
| ---------------------------------------------------------------- |
| ![Decoder Lab](public/images/theme-previews/preview-decoder.jpg) |

| Decoder Lab · Recursos cypherpunk                                                    |
| ------------------------------------------------------------------------------------ |
| ![Decoder Lab resources](public/images/theme-previews/preview-decoder-resources.jpg) |

| Fragments · StarCraft: Brood War                                         |
| ------------------------------------------------------------------------ |
| ![Fragments preview](public/images/theme-previews/preview-fragments.jpg) |

</details>
