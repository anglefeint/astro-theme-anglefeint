---
tags: ['Anglefeint', 'config']
title: 'Referência de configuração: Decoder'
subtitle: 'Textos das ferramentas, tarefas e leitura adicional'
description: 'Campos Decoder, padrões de interface e leitura, limites de processamento e configurações antigas.'
pubDate: '2026-11-13'
updatedDate: '2026-12-18'
heroImage: '../../../assets/blog/default-covers/hacker-01.webp'
---

Para localizar a configuração, veja [instalação e informações do site](/pt-br/blog/starter-guide-1-configure-your-site/); para ativar páginas, veja [páginas e recursos](/pt-br/blog/starter-guide-3-comments-about-and-theme-toggles/). Este artigo é uma referência de campos. Outros módulos estão no [índice de configuração](/pt-br/blog/config-reference/).

“Cards de leitura” são os links adicionais no fim do Decoder, não cards do Blog List nem entradas geradas automaticamente das publicações. Os padrões vêm do pacote atual, não das substituições do demo.

<a id="page-enabled"></a>

## theme.enableDecoderPage: ativar a página independente

- **Tipo / padrão:** boolean / true.
- **Efeito e estado:** ativo. Gera `/<locale>/decoder/` para idiomas ativos e controla os links de ferramenta completa na navegação e janela About.
- **Limites:** desativar não desliga o decoder de texto embutido no About, controlado por theme.enableAboutPage. Não apaga conteúdo público nem garante limpar arquivos antigos da hospedagem. Recompile/publique após alterar.
- **Exemplo:** `theme: { enableDecoderPage: false }`.

| Recurso                               | Página Decoder independente   | Decoder embutido no About                           |
| ------------------------------------- | ----------------------------- | --------------------------------------------------- |
| Decodificação de texto                | Sim                           | Sim                                                 |
| Token call / inspeção de endereço     | Sim                           | Não                                                 |
| Histórico de etapas e exportação JSON | Sim                           | Não                                                 |
| Cards de leitura e homenagem          | Sim                           | Não                                                 |
| Textos gerais da ferramenta           | messages.decoder              | messages.decoder                                    |
| Título e entrada                      | messages.decoderPage e outros | sidebar.decryptor / modals.decryptor.title de About |

<a id="text-messages"></a>

## messages.decoder: textos gerais de decodificação

Prefixo completo: `i18n.locales.<locale>.messages.decoder.`. Cada campo é **string** opcional, com padrão integrado do idioma atual e fallback. A tabela mostra padrões em chinês tradicional / inglês e exemplos de valores. Todos são condicionais à ferramenta, ação ou estado correspondente; omitir mantém o padrão. Vazio sobrescreve texto sem desativar controle; alguns ramos de erro ainda usam outras mensagens como fallback.

| Campo         | Padrão em chinês tradicional / inglês                                                    | Efeito e limites                                                                        | Exemplo                                                     |
| ------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `input`       | 輸入 / Input                                                                             | Rótulo de entrada e entrada original nas etapas do histórico                            | `"Conteúdo original"`                                       |
| `placeholder` | 貼上編碼後的文字… / Paste encoded text…                                                  | Placeholder, sem preencher conteúdo                                                     | `"Cole o texto que deseja decodificar"`                     |
| `format`      | 格式 / Format                                                                            | Rótulo do formato, sem acrescentar ou remover formatos                                  | `"Formato de codificação"`                                  |
| `auto`        | 自動辨識 / Auto detect                                                                   | Texto da identificação automática, sem mudar algoritmo                                  | `"Detecção automática"`                                     |
| `decode`      | 解碼 / Decode                                                                            | Texto do botão de decodificar                                                           | `"Decodificar"`                                             |
| `clear`       | 清空 / Clear                                                                             | Botão que limpa entrada, saída e etapas atuais                                          | `"Limpar conteúdo"`                                         |
| `copy`        | 複製結果 / Copy result                                                                   | Texto do botão de cópia, habilitado com resultado copiável                              | `"Copiar resultado"`                                        |
| `reuse`       | 將結果作為輸入 / Use result as input                                                     | Botão para continuar com a saída; resultados longos demais não são reaplicados          | `"Continuar decodificando"`                                 |
| `supported`   | 支援的解碼格式 / Supported formats                                                       | Prefixo da lista de formatos suportados                                                 | `"Formatos compatíveis"`                                    |
| `html`        | HTML 實體 / HTML entities                                                                | Nome de entidades HTML, sem mudar regras                                                | `"Entidades HTML"`                                          |
| `unicode`     | Unicode 跳脫 / Unicode escapes                                                           | Nome de escapes Unicode, sem mudar regras                                               | `"Escapes Unicode"`                                         |
| `jwtWarning`  | 未驗證簽章，解碼內容不代表可信。 / Signature not verified; decoded claims are untrusted. | Aviso JWT nas instruções e estado de sucesso; texto não ativa verificação de assinatura | `"Apenas decodifica; não verifica assinaturas."`            |
| `copied`      | 結果已複製。 / Result copied.                                                            | Sucesso de cópia no clipboard                                                           | `"Resultado copiado"`                                       |
| `copyFailed`  | 無法複製，請選取結果手動複製。 / Copy unavailable. Select the result and copy it.        | Falha de cópia, não falha de decodificação                                              | `"Não foi possível copiar; selecione o texto manualmente."` |
| `output`      | 解碼結果 / Decoded text                                                                  | Título, nome acessível e rótulo de saída no histórico                                   | `"Resultado da decodificação"`                              |
| `local`       | 僅在目前瀏覽器處理，不上傳內容。 / Processed in this browser. Nothing is uploaded.       | Aviso local no fim; não desativa toda rede do site                                      | `"A entrada é processada localmente pelo navegador."`       |
| `ready`       | 準備就緒。 / Ready.                                                                      | Estado inicial e após redefinir                                                         | `"Aguardando entrada"`                                      |
| `running`     | 正在解碼… / Decoding…                                                                    | Estado durante processamento e apresentação                                             | `"Processando"`                                             |
| `done`        | 解碼完成 / Decoded                                                                       | Sucesso, podendo incluir formato e aviso JWT                                            | `"Concluído"`                                               |
| `empty`       | 請先輸入編碼文字。 / Enter encoded text first.                                           | Erro de entrada vazia                                                                   | `"Insira o conteúdo primeiro."`                             |
| `tooLong`     | 最多輸入 16,384 個字元。 / Input limit: 16,384 characters.                               | Erro de limite; endereços têm limite menor. Alterar não muda limites                    | `"A entrada excede o limite."`                              |
| `invalid`     | 內容不符合所選編碼格式。 / Invalid encoding for the selected format.                     | Dados inválidos e fallback sem outro erro correspondente                                | `"Não foi possível interpretar; confira a entrada."`        |
| `binary`      | 解碼後的資料不是 UTF-8 文字。 / The decoded data is not UTF-8 text.                      | Dados binários ou impossíveis de exibir como UTF-8 seguro                               | `"O resultado não é texto legível."`                        |
| `unknown`     | 無法辨識編碼，請手動選擇格式。 / Could not identify the encoding. Choose a format.       | Identificação automática sem formato válido                                             | `"Formato não reconhecido; selecione-o manualmente."`       |
| `ambiguous`   | 存在多種可能的編碼，請手動選擇格式。 / More than one format matches. Choose a format.    | Identificação automática com múltiplos candidatos                                       | `"Há várias possibilidades; selecione um formato."`         |
| `example`     | 示例 / Example                                                                           | Texto do botão de exemplo; não substitui o conteúdo definido na implementação           | `"Testar exemplo"`                                          |

<a id="page-messages"></a>

## messages.decoderPage: página independente e tarefas

Prefixo completo: `i18n.locales.<locale>.messages.decoderPage.`. Os 31 campos são **string** opcionais, com as mesmas regras. Preencha tipos e exemplos como strings. Além de fullTool no link About, atendem principalmente à página independente. O decoder embutido não ganha tarefas de modo completo por configurar seus textos.

| Campo           | Padrão em chinês tradicional / inglês                                                                                                                                                                                                                                                                                                                                                                                           | Estado, efeito e limites                                                                                                            | Exemplo                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `description`   | 逐步解碼文字，在本機解析代幣呼叫並檢查地址。 / Decode text in steps, inspect token calls and check addresses locally.                                                                                                                                                                                                                                                                                                           | Condicional: metadescrição, apresentação abaixo do título e dados estruturados WebApplication                                       | `"Decodifique textos, interprete chamadas e verifique endereços localmente."`    |
| `fullTool`      | 解碼實驗室 / DECODER LAB                                                                                                                                                                                                                                                                                                                                                                                                        | Condicional: h1, nome estruturado, nome acessível das instruções e link no About; não troca Decoder Lab fixo do título do documento | `"Meu decodificador"`                                                            |
| `task`          | 任務 / Task                                                                                                                                                                                                                                                                                                                                                                                                                     | Condicional: nome acessível do grupo de três tarefas                                                                                | `"Selecionar tarefa"`                                                            |
| `textTask`      | 文字解碼 / Text decoding                                                                                                                                                                                                                                                                                                                                                                                                        | Condicional: aba e título explicativo da tarefa de texto                                                                            | `"Decodificação de texto"`                                                       |
| `callTask`      | 代幣呼叫 / Token call                                                                                                                                                                                                                                                                                                                                                                                                           | Condicional: aba, instruções e nome no histórico de chamadas; também compõe o título do navegador                                   | `"Análise de chamadas de tokens"`                                                |
| `addressTask`   | 地址檢查 / Address inspection                                                                                                                                                                                                                                                                                                                                                                                                   | Condicional: aba, instruções e nome no histórico de endereços                                                                       | `"Verificação de endereços"`                                                     |
| `addressHint`   | 檢查數位貨幣地址格式：EVM／HyperEVM（0x…）、TRON（T…／41…）、Bitcoin。解析編碼、長度及可用的校驗和；比特幣另檢查網路相容性，顯示地址類型和 scriptPubKey。不查詢餘額或交易。 / Check cryptocurrency address format: EVM / HyperEVM (0x…), TRON (T… / 41…), Bitcoin. Inspect encoding, length and available checksums; Bitcoin also shows address type, network compatibility and scriptPubKey. No balance or transaction lookup. | Condicional: instruções da entrada no modo endereço e parte da descrição acessível                                                  | `"Cole o endereço que deseja verificar."`                                        |
| `chain`         | 體系 / Ecosystem                                                                                                                                                                                                                                                                                                                                                                                                                | Condicional: rótulo do ecossistema; opções reais EVM etc. são fixas                                                                 | `"Sistema de endereços"`                                                         |
| `decimals`      | 小數位數 / Decimals                                                                                                                                                                                                                                                                                                                                                                                                             | Condicional: rótulo de precisão; também usado em erros decimals de precisão inválida                                                | `"Casas decimais do token"`                                                      |
| `precisionHint` | 選填，請提供代幣精度；無法從呼叫資料推斷。 / Optional. Enter the token precision; it cannot be inferred from calldata.                                                                                                                                                                                                                                                                                                          | Condicional: instrução da precisão opcional, sem definir valor padrão                                                               | `"Informe a precisão do token para mostrar valores legíveis."`                   |
| `network`       | 比特幣網路 / Bitcoin network                                                                                                                                                                                                                                                                                                                                                                                                    | Condicional: rótulo da rede Bitcoin, sem mudar opções                                                                               | `"Rede Bitcoin"`                                                                 |
| `history`       | 處理步驟 / Processing steps                                                                                                                                                                                                                                                                                                                                                                                                     | Condicional: título e nome acessível da área de etapas                                                                              | `"Histórico"`                                                                    |
| `back`          | 從此步驟繼續 / Continue from this step                                                                                                                                                                                                                                                                                                                                                                                          | Condicional: continuar do histórico, reaplica a saída e volta à tarefa de texto                                                     | `"Continuar processando este resultado"`                                         |
| `export`        | 匯出步驟 / Export steps                                                                                                                                                                                                                                                                                                                                                                                                         | Condicional: botão para exportar etapas em JSON, não captura de tela                                                                | `"Exportar JSON"`                                                                |
| `limits`        | 最多 10 步，輸入上限 16,384 字元，不自動連線。 / Up to 10 steps. Input: 16,384 characters. No automatic network requests.                                                                                                                                                                                                                                                                                                       | Condicional: instrução dos limites, sem alterar valores                                                                             | `"Até 10 etapas e 16.384 caracteres de entrada."`                                |
| `callNotice`    | 依所選 ERC-20／TRC-20 規則解讀，未驗證合約身分或執行結果；金額取決於提供的精度。 / Interpreted using the selected ERC-20/TRC-20 schema. Contract identity and execution are not verified; amounts require supplied decimals.                                                                                                                                                                                                    | Condicional: aviso e instruções do modo chamada, explicando limites                                                                 | `"A análise não equivale à verificação na blockchain."`                          |
| `addressNotice` | 格式檢查不代表地址歸屬、帳戶存在或可信；EVM／TRON 地址不標識特定網路。 / Format checks do not prove ownership, account existence or trust. EVM/TRON addresses do not identify a specific network.                                                                                                                                                                                                                               | Condicional: aviso de limites do modo endereço e instruções                                                                         | `"Um formato correto não torna o endereço confiável."`                           |
| `unsupported`   | 不支援此呼叫，僅支援 transfer、approve 和 transferFrom。 / Unsupported call. Only transfer, approve and transferFrom are supported.                                                                                                                                                                                                                                                                                             | Condicional: erro de ecossistema ou método de chamada não suportado                                                                 | `"Compatível apenas com transfer, approve e transferFrom."`                      |
| `checksum`      | 地址校驗和錯誤。 / Invalid address checksum.                                                                                                                                                                                                                                                                                                                                                                                    | Condicional: erro de checksum                                                                                                       | `"A soma de verificação do endereço é inválida."`                                |
| `length`        | 參數長度不正確。 / Incorrect argument length.                                                                                                                                                                                                                                                                                                                                                                                   | Condicional: erro de tamanho de argumentos ABI                                                                                      | `"O comprimento dos argumentos não corresponde ao esperado."`                    |
| `wrongNetwork`  | 地址與所選比特幣網路不符。 / Address does not match the selected Bitcoin network.                                                                                                                                                                                                                                                                                                                                               | Condicional: endereço Bitcoin incompatível com a rede escolhida                                                                     | `"O endereço não corresponde à rede Bitcoin selecionada."`                       |
| `stepLimit`     | 最多保留 10 步，請清除歷史後重試。 / Maximum 10 steps. Clear the input history to start again.                                                                                                                                                                                                                                                                                                                                  | Condicional: erro ao atingir etapas; texto não amplia o limite                                                                      | `"Limite de etapas atingido; limpe e tente novamente."`                          |
| `budget`        | 歷史紀錄達到記憶體限制，請清除。 / History memory limit reached. Clear the history.                                                                                                                                                                                                                                                                                                                                             | Condicional: erro de orçamento de memória do histórico de entradas/saídas                                                           | `"O histórico está muito grande; limpe-o."`                                      |
| `addressParse`  | 解析地址編碼 / Parse address encoding                                                                                                                                                                                                                                                                                                                                                                                           | Condicional: subetapa de histórico para analisar codificação do endereço                                                            | `"Analisar endereço"`                                                            |
| `addressCheck`  | 檢查格式與校驗和 / Check format and checksum                                                                                                                                                                                                                                                                                                                                                                                    | Condicional: subetapa de formato e checksum                                                                                         | `"Verificar formato"`                                                            |
| `addressResult` | 展示地址表示 / Show address representation                                                                                                                                                                                                                                                                                                                                                                                      | Condicional: subetapa de representação de endereço em endereços ou chamadas                                                         | `"Mostrar resultado do endereço"`                                                |
| `callParse`     | 解析方法選擇器與 ABI 參數 / Parse selector and ABI arguments                                                                                                                                                                                                                                                                                                                                                                    | Condicional: subetapa de seletor e argumentos de chamada                                                                            | `"Analisar argumentos da chamada"`                                               |
| `rawOnly`       | 保留原始整數，尚未提供精度 / Keep raw integer; decimals not supplied                                                                                                                                                                                                                                                                                                                                                            | Condicional: subetapa de chamada sem precisão informada                                                                             | `"Preservar inteiros originais"`                                                 |
| `amountResult`  | 以提供的精度轉換金額 / Format amount using supplied decimals                                                                                                                                                                                                                                                                                                                                                                    | Condicional: subetapa após informar precisão                                                                                        | `"Mostrar valores de acordo com a precisão"`                                     |
| `inputHint`     | 選擇任務並貼上原始資料；代幣呼叫需要 calldata，而非交易雜湊。 / Choose a task, paste the source data, then decode. Token calls require calldata, not a transaction hash.                                                                                                                                                                                                                                                        | Condicional: instruções da página independente; exige calldata, não hash de transação                                               | `"Cole calldata para analisar."`                                                 |
| `loadFailed`    | 解碼模組載入失敗，請重新整理頁面後再試。 / Decoder module could not load. Refresh the page and try again.                                                                                                                                                                                                                                                                                                                       | Condicional: falha de carregamento dinâmico do módulo criptográfico da página, não erro de rede universal                           | `"Não foi possível carregar o analisador; atualize a página e tente novamente."` |

O título do documento concatena Decoder Lab | Base64 · JWT · e callTask. Não existe decoderPage.title separado; fullTool não substitui Decoder Lab fixo. Nem toda marca, rede ou formato é configurável, e textos não acrescentam tarefas.

<a id="readings"></a>

## messages.decoderPage.readings: área de leitura

O prefixo continua `i18n.locales.<locale>.messages.decoderPage`. `readings` é objeto opcional, não definido nos textos padrão; o componente fornece texto e 16 cards conforme o idioma. Idiomas desconhecidos pelo componente usam inglês. É um padrão próprio da leitura, não um título idêntico em todos os idiomas.

| Campo            | Tipo / padrão                                                                             | Estado, efeito e limites                                                                                                                                                         | Exemplo                                                                 |
| ---------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| readings.tribute | string, opcional / homenagem integrada do idioma; textos chinês e inglês completos abaixo | Condicional: homenagem ao fim da página; vazio oculta o parágrafo, não os cards. Texto simples, com destaque automático de algumas palavras cypherpunk, sem HTML da configuração | 'Obrigado aos autores destas ideias e ferramentas.'                     |
| readings.links   | DecoderReading[], opcional / 16 itens integrados abaixo                                   | Condicional: substitui todos os cards na ordem do array, sem mesclar ou limite público. [] oculta cards sem ocultar homenagem                                                    | [{ title: 'Meu artigo', href: '/zh-hant/blog/welcome-to-anglefeint/' }] |

Cada item de readings.links tem cinco campos. “Nenhum” indica ausência de valor automático em itens personalizados, não ausência nos cards integrados.

| Campo, caminho relativo completo | Tipo / padrão                   | Estado, efeito e limites                                                                                                                                                          | Exemplo                                |
| -------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| readings.links[].title           | string, obrigatório / nenhum    | Condicional: título; vazio ou só espaços remove o card inteiro. Sem Markdown/HTML                                                                                                 | 'Meu artigo'                           |
| readings.links[].href            | string, obrigatório / nenhum    | Condicional: destino do card. Só HTTP(S):// ou um único / inicial. Filtra protocolo relativo //, mailto, âncoras e caminhos relativos comuns. Só verifica prefixo, não existência | '/zh-hant/blog/welcome-to-anglefeint/' |
| readings.links[].author          | string, opcional / não definido | Condicional: autor unido ao ano por ponto médio. Vazio não aparece; não usa site.author automaticamente                                                                           | 'Nome do autor'                        |
| readings.links[].year            | string, opcional / não definido | Condicional: ano ou nota textual; não vira data nem altera ordem. Use string, não número                                                                                          | '2026'                                 |
| readings.links[].cover           | string, opcional / não definido | Condicional: identificador integrado, HTTP(S):// ou caminho de imagem com um único / inicial. Vazio, desconhecido ou incompatível omite capa, sem remover card                    | 'privacy-code'                         |

Cards abrem nova aba com noopener noreferrer. Caminhos raiz internos recebem BASE_URL do Astro; não duplique o prefixo. href e cover personalizado não recebem trim; evite espaços nas extremidades.

Há dezesseis identificadores de capa integrados:

```text
privacy-code
cryptographic-autonomy
cyberspace-freedom
virtual-communities
satoshi-freedom
smart-contracts
security-without-identification
b-money
cypherpunk-archive
satoshi-institute
bitcoin
tor-project
signal
telegram
monero
gnupg
```

public/images/decoder/my-cover.webp corresponde a /images/decoder/my-cover.webp, sem public ou caminho de fonte src/assets. Capas são cortadas em 16:9. Integradas têm tamanhos responsivos; caminhos personalizados e remotos usam img diretamente e não entram automaticamente na geração de múltiplos tamanhos de capas do blog. Prepare dimensões adequadas. Falhas não trocam automaticamente por capa integrada. Sem capa ainda há card textual.

Para ocultar só a leitura e manter a ferramenta:

```ts
i18n: {
  locales: {
    'pt-br': {
      messages: {
        decoderPage: { readings: { tribute: '', links: [] } },
      },
    },
  },
},
```

<a id="reading-defaults"></a>

### Homenagem e cards padrão

Homenagem padrão em chinês tradicional: 謹此致敬密碼龐克與數位自由的先行者：他們以思想和程式碼，推動加密通訊、個人隱私與自由，以及數位貨幣的發展。

Homenagem padrão em inglês: In tribute to the cypherpunks and pioneers of digital freedom, whose ideas and code advanced private communication, individual liberty and digital money.

Todos os cards seguem na ordem real. Autor ou ano em branco significa não definido. URLs externas padrão incluem parâmetros de origem fornecidos com o tema; eles não são acrescentados aos href personalizados.

| Identificador da capa             | Título em chinês tradicional / inglês                                                           | Autor                 | Ano  | href                                                                                                                                                                                                           |
| --------------------------------- | ----------------------------------------------------------------------------------------------- | --------------------- | ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `privacy-code`                    | 密碼龐克宣言 / A Cypherpunk’s Manifesto                                                         | Eric Hughes           | 1993 | `https://www.activism.net/cypherpunk/manifesto.html?utm_source=anglefeint&utm_medium=referral&utm_campaign=decoder_lab`                                                                                        |
| `cryptographic-autonomy`          | 加密無政府主義宣言 / The Crypto Anarchist Manifesto                                             | Timothy C. May        | 1988 | `https://www.activism.net/cypherpunk/crypto-anarchy.html?utm_source=anglefeint&utm_medium=referral&utm_campaign=decoder_lab`                                                                                   |
| `cyberspace-freedom`              | 網路空間獨立宣言 / A Declaration of the Independence of Cyberspace                              | John Perry Barlow     | 1996 | `https://www.eff.org/cyberspace-independence?utm_source=anglefeint&utm_medium=referral&utm_campaign=decoder_lab`                                                                                               |
| `virtual-communities`             | 加密無政府主義與虛擬社群 / Crypto Anarchy and Virtual Communities                               | Timothy C. May        | 1994 | `https://nakamotoinstitute.org/library/virtual-communities/?utm_source=anglefeint&utm_medium=referral&utm_campaign=decoder_lab`                                                                                |
| `satoshi-freedom`                 | 比特幣點對點電子現金論文——關於 P2P 與自由的回覆 / Bitcoin P2P e-cash paper — on P2P and freedom | Satoshi Nakamoto      | 2008 | `https://satoshi.nakamotoinstitute.org/emails/cryptography/4/?utm_source=anglefeint&utm_medium=referral&utm_campaign=decoder_lab`                                                                              |
| `smart-contracts`                 | 智慧合約：數位市場的基石 / Smart Contracts: Building Blocks for Digital Markets                 | Nick Szabo            | 1996 | `https://www.fon.hum.uva.nl/rob/Courses/InformationInSpeech/CDROM/Literature/LOTwinterschool2006/szabo.best.vwh.net/smart_contracts_2.html?utm_source=anglefeint&utm_medium=referral&utm_campaign=decoder_lab` |
| `security-without-identification` | 不依賴身分識別的安全 / Security without Identification                                          | David Chaum           | 1985 | `https://chaum.com/security-without-identification/?utm_source=anglefeint&utm_medium=referral&utm_campaign=decoder_lab`                                                                                        |
| `b-money`                         | b-money / b-money                                                                               | Wei Dai               | 1998 | `https://nakamotoinstitute.org/library/b-money/?utm_source=anglefeint&utm_medium=referral&utm_campaign=decoder_lab`                                                                                            |
| `cypherpunk-archive`              | cryptoanarchy.wiki / cryptoanarchy.wiki                                                         | cryptoanarchy.wiki    |      | `https://cryptoanarchy.wiki/?utm_source=anglefeint&utm_medium=referral&utm_campaign=decoder_lab`                                                                                                               |
| `satoshi-institute`               | 中本聰研究所 / Satoshi Nakamoto Institute                                                       | nakamotoinstitute.org |      | `https://nakamotoinstitute.org/?utm_source=anglefeint&utm_medium=referral&utm_campaign=decoder_lab`                                                                                                            |
| `bitcoin`                         | Bitcoin / Bitcoin                                                                               | bitcoin.org           |      | `https://bitcoin.org/?utm_source=anglefeint&utm_medium=referral&utm_campaign=decoder_lab`                                                                                                                      |
| `tor-project`                     | Tor Project / Tor Project                                                                       | torproject.org        |      | `https://www.torproject.org/?utm_source=anglefeint&utm_medium=referral&utm_campaign=decoder_lab`                                                                                                               |
| `signal`                          | Signal / Signal                                                                                 | signal.org            |      | `https://signal.org/?utm_source=anglefeint&utm_medium=referral&utm_campaign=decoder_lab`                                                                                                                       |
| `telegram`                        | Telegram / Telegram                                                                             | telegram.org          |      | `https://telegram.org/?utm_source=anglefeint&utm_medium=referral&utm_campaign=decoder_lab`                                                                                                                     |
| `monero`                          | Monero / Monero                                                                                 | getmonero.org         |      | `https://www.getmonero.org/?utm_source=anglefeint&utm_medium=referral&utm_campaign=decoder_lab`                                                                                                                |
| `gnupg`                           | GnuPG / GnuPG                                                                                   | gnupg.org             |      | `https://gnupg.org/?utm_source=anglefeint&utm_medium=referral&utm_campaign=decoder_lab`                                                                                                                        |

<a id="example"></a>

## Exemplo para mesclar

[Onde editar as configurações](/pt-br/blog/config-reference/#settings-files)

```ts
theme: { enableDecoderPage: true },
i18n: {
  locales: {
    'pt-br': {
      messages: {
        decoder: {
          input: 'Conteúdo original',
          decode: 'Decodificar',
        },
        decoderPage: {
          fullTool: 'Meu decodificador',
          description: 'Decodifique textos, interprete chamadas e verifique endereços localmente.',
          readings: {
            tribute: 'Leituras recomendadas',
            links: [
              {
                title: 'Bem-vindo ao meu blog',
                href: '/zh-hant/blog/welcome-to-anglefeint/',
                author: 'Nome do autor',
                year: '2026',
                cover: 'privacy-code',
              },
            ],
          },
        },
      },
    },
  },
},
```

<a id="fixed-behavior"></a>

## Capacidades e limites não configuráveis em site.config

- **Texto:** Base64/Base64URL, URL, Hex, entidades HTML, escapes Unicode e JWT fixos. Identificação automática aceita um único candidato; múltiplos exigem escolha manual. Cada envio processa uma camada, sem decodificação recursiva automática. JWT apenas analisa, sem verificar assinatura. A saída é texto e não executa HTML/scripts decodificados.
- **Entrada e histórico:** até 16.384 unidades UTF-16 JavaScript, com 128 para endereços. A página completa mantém até 10 etapas e 262.144 unidades acumuladas entre entradas e saídas. Continuar uma etapa ou reutilizar resultado forma uma cadeia; novo envio comum limpa a anterior. Exporta as etapas atuais em decoder-results.json. O orçamento não significa “imagem de 262 KB”. Alterar limits, tooLong ou stepLimit não muda limites.
- **Chamadas e endereços:** transfer, approve e transferFrom em EVM/HyperEVM/TRON; Bitcoin não tem chamadas de token. Precisão vem do leitor, vazia por padrão para preservar o inteiro. Aceita string canônica de inteiro 0–255, sem opção para predefinir precisão. Inspeção de endereços cobre formatos/checksums implementados de EVM/HyperEVM, TRON e Bitcoin, sem comprovar titularidade, saldo ou confiança.
- **Rede e privacidade:** decodificação não solicita RPC nem envia entradas. Módulos, estilos, imagens e estatísticas do site ainda podem usar rede. “Processamento local” não garante página inteira offline. Cópia depende do clipboard do navegador; exportações incluem entrada original e saída das etapas atuais.
- **Interface padrão:** começa em tarefa de texto e identificação automática; ecossistema EVM e rede Bitcoin Mainnet. Sem defaultTask, defaultFormat, maxSteps, RPC URL, lista de redes, exemplos personalizados ou controle de fundo públicos. Redução de movimento segue o sistema.

Textos são apresentação, não parâmetros algorítmicos. Volte ao [índice de configuração](/pt-br/blog/config-reference/).
