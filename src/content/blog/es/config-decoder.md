---
tags: ['Anglefeint', 'config']
title: 'Referencia de configuración: Decoder'
subtitle: 'Herramientas locales, textos y lecturas'
description: 'Tipos, valores, ejemplos y límites de Decoder, sus textos y tarjetas de lectura.'
pubDate: '2026-11-13'
updatedDate: '2026-12-18'
heroImage: '../../../assets/blog/default-covers/hacker-01.webp'
---

Consulta el archivo en [instalación e identidad](/es/blog/starter-guide-1-configure-your-site/), y controles en [páginas y funciones](/es/blog/starter-guide-3-comments-about-and-theme-toggles/). Es referencia de campos; otros módulos están en el [índice](/es/blog/config-reference/).

Las «tarjetas de lectura» son los enlaces al final de Decoder, no tarjetas Blog List. No se generan automáticamente de entradas. Valores del paquete actual, no del demo.

<a id="page-enabled"></a>

## theme.enableDecoderPage: página independiente

- **Tipo / predeterminado:** boolean / true.
- **Función y estado:** activo. Genera `/<locale>/decoder/` en idiomas activos y controla enlaces completos de cabecera y diálogo About.
- **Límites:** apagar página no desactiva decoder de texto embebido. theme.enableAboutPage controla About. No borra contenido ni garantiza limpieza del alojamiento. Recompila/despliega.
- **Ejemplo:** `theme: { enableDecoderPage: false }`.

| Función                                    | Decoder independiente      | Decoder embebido About                           |
| ------------------------------------------ | -------------------------- | ------------------------------------------------ |
| Decodificar texto                          | Sí                         | Sí                                               |
| Llamadas de tokens / comprobar direcciones | Sí                         | No                                               |
| Historial por pasos / exportar JSON        | Sí                         | No                                               |
| Lecturas / homenaje                        | Sí                         | No                                               |
| Textos internos compartidos                | messages.decoder           | messages.decoder                                 |
| Título y entrada                           | messages.decoderPage, etc. | About sidebar.decryptor / modals.decryptor.title |

<a id="text-messages"></a>

## messages.decoder: textos compartidos de herramientas

Prefijo `i18n.locales.<locale>.messages.decoder.`. Todos **string** opcionales con textos integrados/respaldo. Abajo chino tradicional / inglés y ejemplos individuales. Condicionales a herramienta/acción/estado; omitir conserva. Vacío sustituye sin apagar; algunas búsquedas de error recurren además a otros textos.

| Campo         | Predeterminado chino tradicional / inglés                                                | Función y límites                                         | Ejemplo                                                 |
| ------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------- |
| `input`       | 輸入 / Input                                                                             | Etiqueta de entrada y original en historial               | `"Contenido original"`                                  |
| `placeholder` | 貼上編碼後的文字… / Paste encoded text…                                                  | Placeholder, no rellena contenido                         | `"Pega el texto que quieras decodificar"`               |
| `format`      | 格式 / Format                                                                            | Etiqueta de selector, no añade/quita formatos             | `"Formato de codificación"`                             |
| `auto`        | 自動辨識 / Auto detect                                                                   | Texto de opción automática, no algoritmo                  | `"Detección automática"`                                |
| `decode`      | 解碼 / Decode                                                                            | Texto de envío                                            | `"Decodificar"`                                         |
| `clear`       | 清空 / Clear                                                                             | Botón que limpia entrada, salida y pasos                  | `"Vaciar contenido"`                                    |
| `copy`        | 複製結果 / Copy result                                                                   | Copia de resultado; activo si hay algo copiable           | `"Copiar resultado"`                                    |
| `reuse`       | 將結果作為輸入 / Use result as input                                                     | Reutiliza como entrada, no resultados demasiado largos    | `"Seguir decodificando"`                                |
| `supported`   | 支援的解碼格式 / Supported formats                                                       | Prefijo de formatos compatibles                           | `"Formatos compatibles"`                                |
| `html`        | HTML 實體 / HTML entities                                                                | Nombre HTML entities, no decodificación                   | `"Entidades HTML"`                                      |
| `unicode`     | Unicode 跳脫 / Unicode escapes                                                           | Nombre Unicode escapes, no decodificación                 | `"Escapes Unicode"`                                     |
| `jwtWarning`  | 未驗證簽章，解碼內容不代表可信。 / Signature not verified; decoded claims are untrusted. | Advertencia JWT en explicación/éxito; no activa firma     | `"Solo decodifica; no verifica firmas."`                |
| `copied`      | 結果已複製。 / Result copied.                                                            | Copia correcta                                            | `"Resultado copiado"`                                   |
| `copyFailed`  | 無法複製，請選取結果手動複製。 / Copy unavailable. Select the result and copy it.        | Fallo de portapapeles, no decodificación                  | `"No se pudo copiar; selecciona el texto manualmente."` |
| `output`      | 解碼結果 / Decoded text                                                                  | Título/nombre accesible y etiqueta de historial           | `"Resultado de decodificación"`                         |
| `local`       | 僅在目前瀏覽器處理，不上傳內容。 / Processed in this browser. Nothing is uploaded.       | Nota local, no desactiva toda red del sitio               | `"El navegador procesa la entrada localmente."`         |
| `ready`       | 準備就緒。 / Ready.                                                                      | Estado inicial/reinicio                                   | `"Esperando entrada"`                                   |
| `running`     | 正在解碼… / Decoding…                                                                    | Estado procesando/mostrando                               | `"Procesando"`                                          |
| `done`        | 解碼完成 / Decoded                                                                       | Éxito, puede añadir formato/advertencia JWT               | `"Completado"`                                          |
| `empty`       | 請先輸入編碼文字。 / Enter encoded text first.                                           | Error vacío                                               | `"Introduce contenido primero."`                        |
| `tooLong`     | 最多輸入 16,384 個字元。 / Input limit: 16,384 characters.                               | Error límite, direcciones tienen menor; no cambia límites | `"La entrada supera el límite."`                        |
| `invalid`     | 內容不符合所選編碼格式。 / Invalid encoding for the selected format.                     | Datos inválidos y error de respaldo sin coincidencia      | `"No se pudo analizar; revisa la entrada."`             |
| `binary`      | 解碼後的資料不是 UTF-8 文字。 / The decoded data is not UTF-8 text.                      | Aviso de binario/UTF-8 no mostrable de forma segura       | `"El resultado no es texto legible."`                   |
| `unknown`     | 無法辨識編碼，請手動選擇格式。 / Could not identify the encoding. Choose a format.       | Sin formato autodetectado utilizable                      | `"No se reconoce; elige el formato manualmente."`       |
| `ambiguous`   | 存在多種可能的編碼，請手動選擇格式。 / More than one format matches. Choose a format.    | Varios candidatos automáticos                             | `"Hay varias posibilidades; elige un formato."`         |
| `example`     | 示例 / Example                                                                           | Texto del botón ejemplo; implementación da datos          | `"Probar ejemplo"`                                      |

<a id="page-messages"></a>

## messages.decoderPage: página y tareas independientes

Prefijo `i18n.locales.<locale>.messages.decoderPage.`. Treinta y una **string** opcionales con la misma regla. Tipos/ejemplos strings. Salvo fullTool, que nombra enlace completo About, sirven principalmente a página independiente. Añadir textos no añade tareas completas al embebido.

| Campo           | Predeterminado chino tradicional / inglés                                                                                                                                                                                                                                                                                                                                                                                       | Estado, función y límites                                                                                                                  | Ejemplo                                                                    |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `description`   | 逐步解碼文字，在本機解析代幣呼叫並檢查地址。 / Decode text in steps, inspect token calls and check addresses locally.                                                                                                                                                                                                                                                                                                           | Condicional: metadescripción, presentación y datos estructurados WebApplication                                                            | `"Decodifica texto, analiza llamadas y comprueba direcciones localmente."` |
| `fullTool`      | 解碼實驗室 / DECODER LAB                                                                                                                                                                                                                                                                                                                                                                                                        | Condicional: h1, nombre estructurado, nombre accesible de explicación y enlace About. No sustituye Decoder Lab fijo en título de documento | `"Mi decodificador"`                                                       |
| `task`          | 任務 / Task                                                                                                                                                                                                                                                                                                                                                                                                                     | Condicional: nombre accesible del grupo de tres tareas                                                                                     | `"Elegir tarea"`                                                           |
| `textTask`      | 文字解碼 / Text decoding                                                                                                                                                                                                                                                                                                                                                                                                        | Condicional: pestaña/explicación de texto                                                                                                  | `"Decodificación de texto"`                                                |
| `callTask`      | 代幣呼叫 / Token call                                                                                                                                                                                                                                                                                                                                                                                                           | Condicional: pestaña, explicación, formato de historial y parte del título de navegador                                                    | `"Análisis de llamadas de tokens"`                                         |
| `addressTask`   | 地址檢查 / Address inspection                                                                                                                                                                                                                                                                                                                                                                                                   | Condicional: pestaña, explicación y formato de historial de direcciones                                                                    | `"Comprobación de direcciones"`                                            |
| `addressHint`   | 檢查數位貨幣地址格式：EVM／HyperEVM（0x…）、TRON（T…／41…）、Bitcoin。解析編碼、長度及可用的校驗和；比特幣另檢查網路相容性，顯示地址類型和 scriptPubKey。不查詢餘額或交易。 / Check cryptocurrency address format: EVM / HyperEVM (0x…), TRON (T… / 41…), Bitcoin. Inspect encoding, length and available checksums; Bitcoin also shows address type, network compatibility and scriptPubKey. No balance or transaction lookup. | Condicional: explicación de entrada de dirección y parte de descripción accesible                                                          | `"Pega la dirección que quieras comprobar."`                               |
| `chain`         | 體系 / Ecosystem                                                                                                                                                                                                                                                                                                                                                                                                                | Condicional: etiqueta de ecosistema; opciones EVM etc. fijas, no extensibles con texto                                                     | `"Sistema de direcciones"`                                                 |
| `decimals`      | 小數位數 / Decimals                                                                                                                                                                                                                                                                                                                                                                                                             | Condicional: etiqueta de decimales y errores                                                                                               | `"Decimales del token"`                                                    |
| `precisionHint` | 選填，請提供代幣精度；無法從呼叫資料推斷。 / Optional. Enter the token precision; it cannot be inferred from calldata.                                                                                                                                                                                                                                                                                                          | Condicional: ayuda opcional de precisión; no fija valor predeterminado                                                                     | `"Indica los decimales del token para mostrar importes legibles."`         |
| `network`       | 比特幣網路 / Bitcoin network                                                                                                                                                                                                                                                                                                                                                                                                    | Condicional: etiqueta de red Bitcoin, no opciones                                                                                          | `"Red Bitcoin"`                                                            |
| `history`       | 處理步驟 / Processing steps                                                                                                                                                                                                                                                                                                                                                                                                     | Condicional: título/nombre accesible del historial                                                                                         | `"Historial"`                                                              |
| `back`          | 從此步驟繼續 / Continue from this step                                                                                                                                                                                                                                                                                                                                                                                          | Condicional: continuar desde paso; reutiliza salida y vuelve a texto                                                                       | `"Seguir procesando este resultado"`                                       |
| `export`        | 匯出步驟 / Export steps                                                                                                                                                                                                                                                                                                                                                                                                         | Condicional: exporta JSON, no captura                                                                                                      | `"Exportar JSON"`                                                          |
| `limits`        | 最多 10 步，輸入上限 16,384 字元，不自動連線。 / Up to 10 steps. Input: 16,384 characters. No automatic network requests.                                                                                                                                                                                                                                                                                                       | Condicional: explica límites, no los cambia                                                                                                | `"Máximo 10 pasos y 16.384 caracteres de entrada."`                        |
| `callNotice`    | 依所選 ERC-20／TRC-20 規則解讀，未驗證合約身分或執行結果；金額取決於提供的精度。 / Interpreted using the selected ERC-20/TRC-20 schema. Contract identity and execution are not verified; amounts require supplied decimals.                                                                                                                                                                                                    | Condicional: aviso y límites de interpretación de llamadas                                                                                 | `"El análisis no equivale a una verificación en cadena."`                  |
| `addressNotice` | 格式檢查不代表地址歸屬、帳戶存在或可信；EVM／TRON 地址不標識特定網路。 / Format checks do not prove ownership, account existence or trust. EVM/TRON addresses do not identify a specific network.                                                                                                                                                                                                                               | Condicional: aviso y límites de direcciones                                                                                                | `"Un formato correcto no implica una dirección fiable."`                   |
| `unsupported`   | 不支援此呼叫，僅支援 transfer、approve 和 transferFrom。 / Unsupported call. Only transfer, approve and transferFrom are supported.                                                                                                                                                                                                                                                                                             | Condicional: error de ecosistema/método no admitido                                                                                        | `"Solo admite transfer, approve y transferFrom."`                          |
| `checksum`      | 地址校驗和錯誤。 / Invalid address checksum.                                                                                                                                                                                                                                                                                                                                                                                    | Condicional: error checksum                                                                                                                | `"La suma de comprobación de la dirección no es válida."`                  |
| `length`        | 參數長度不正確。 / Incorrect argument length.                                                                                                                                                                                                                                                                                                                                                                                   | Condicional: longitud de argumentos ABI                                                                                                    | `"La longitud de los argumentos no coincide."`                             |
| `wrongNetwork`  | 地址與所選比特幣網路不符。 / Address does not match the selected Bitcoin network.                                                                                                                                                                                                                                                                                                                                               | Condicional: dirección Bitcoin no coincide con red elegida                                                                                 | `"La dirección no corresponde a la red Bitcoin actual."`                   |
| `stepLimit`     | 最多保留 10 步，請清除歷史後重試。 / Maximum 10 steps. Clear the input history to start again.                                                                                                                                                                                                                                                                                                                                  | Condicional: máximo de pasos, no amplía límite                                                                                             | `"Se alcanzó el límite de pasos; vacía el historial y reintenta."`         |
| `budget`        | 歷史紀錄達到記憶體限制，請清除。 / History memory limit reached. Clear the history.                                                                                                                                                                                                                                                                                                                                             | Condicional: presupuesto de memoria de entrada/salida                                                                                      | `"El historial es demasiado grande; vacíalo."`                             |
| `addressParse`  | 解析地址編碼 / Parse address encoding                                                                                                                                                                                                                                                                                                                                                                                           | Condicional: subpaso de analizar dirección                                                                                                 | `"Analizar dirección"`                                                     |
| `addressCheck`  | 檢查格式與校驗和 / Check format and checksum                                                                                                                                                                                                                                                                                                                                                                                    | Condicional: subpaso de formato/checksum                                                                                                   | `"Comprobar formato"`                                                      |
| `addressResult` | 展示地址表示 / Show address representation                                                                                                                                                                                                                                                                                                                                                                                      | Condicional: subpaso de representación en direcciones/llamadas                                                                             | `"Mostrar resultado de dirección"`                                         |
| `callParse`     | 解析方法選擇器與 ABI 參數 / Parse selector and ABI arguments                                                                                                                                                                                                                                                                                                                                                                    | Condicional: subpaso de selector/argumentos                                                                                                | `"Analizar argumentos de la llamada"`                                      |
| `rawOnly`       | 保留原始整數，尚未提供精度 / Keep raw integer; decimals not supplied                                                                                                                                                                                                                                                                                                                                                            | Condicional: subpaso sin decimales                                                                                                         | `"Conservar enteros originales"`                                           |
| `amountResult`  | 以提供的精度轉換金額 / Format amount using supplied decimals                                                                                                                                                                                                                                                                                                                                                                    | Condicional: subpaso tras aplicar precisión                                                                                                | `"Mostrar importes según los decimales"`                                   |
| `inputHint`     | 選擇任務並貼上原始資料；代幣呼叫需要 calldata，而非交易雜湊。 / Choose a task, paste the source data, then decode. Token calls require calldata, not a transaction hash.                                                                                                                                                                                                                                                        | Condicional: instrucciones de calldata, no hash de transacción                                                                             | `"Pega calldata para analizarlo."`                                         |
| `loadFailed`    | 解碼模組載入失敗，請重新整理頁面後再試。 / Decoder module could not load. Refresh the page and try again.                                                                                                                                                                                                                                                                                                                       | Condicional: fallo de módulo dinámico independiente, no error universal de red                                                             | `"No se pudo cargar el analizador; recarga y reintenta."`                  |

El título combina Decoder Lab | Base64 · JWT · con callTask. Sin decoderPage.title separado. fullTool no reemplaza Decoder Lab fijo. Marca, redes y formatos no son todos configurables; texto no añade tareas.

<a id="readings"></a>

## messages.decoderPage.readings: lecturas

Prefijo sigue `i18n.locales.<locale>.messages.decoderPage`. `readings` objeto opcional sin definir en mensajes predeterminados. El componente da texto localizado y 16 tarjetas. Idioma desconocido usa inglés propio del componente, no mismos títulos en todos.

| Campo            | Tipo / predeterminado                                                                       | Estado, función y límites                                                                                                                  | Ejemplo                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| readings.tribute | string opcional / homenaje integrado localizado, chino tradicional e inglés completos abajo | Condicional: homenaje inferior. Vacío oculta párrafo, no tarjetas. Texto plano con términos cypherpunk resaltados automáticamente, no HTML | 'Gracias a los autores de estas ideas y herramientas.'                  |
| readings.links   | DecoderReading[] opcional / lista integrada de 16 abajo                                     | Condicional: sustituye todas en orden, sin concatenar ni límite configurable. [] oculta tarjetas, no homenaje                              | [{ title: 'Mi entrada', href: '/zh-hant/blog/welcome-to-anglefeint/' }] |

Cada readings.links tiene cinco campos. «Ninguno» indica que no se aporta automáticamente a elementos propios, no ausencia en integrados.

| Campo relativo completo | Tipo / predeterminado         | Estado, función y límites                                                                                                      | Ejemplo                                |
| ----------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------- |
| readings.links[].title  | string obligatoria / ninguno  | Condicional: título. Vacío/espacios filtra toda tarjeta. Sin Markdown/HTML                                                     | 'Mi entrada'                           |
| readings.links[].href   | string obligatoria / ninguno  | Condicional: toda tarjeta enlaza; solo HTTP(S):// o / único. Filtra //, mailto, anclas y relativos. No verifica existencia     | '/zh-hant/blog/welcome-to-anglefeint/' |
| readings.links[].author | string opcional / sin definir | Condicional: con año separado por punto medio; vacío oculto sin respaldo site.author                                           | 'Nombre del autor'                     |
| readings.links[].year   | string opcional / sin definir | Condicional: año/anotación, no fecha ni orden. Usa string, no número                                                           | '2026'                                 |
| readings.links[].cover  | string opcional / sin definir | Condicional: identificador integrado, HTTP(S):// o /imagen. Vacío, desconocido o no admitido omite portada sin filtrar tarjeta | 'privacy-code'                         |

Abren pestaña con noopener noreferrer. Rutas raíz reciben BASE_URL: no dupliques prefijo. href/cover propios no se recortan: evita espacios exteriores.

Hay dieciséis identificadores integrados:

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

public/images/decoder/my-cover.webp corresponde a /images/decoder/my-cover.webp, sin public ni src/assets. Portadas recortadas 16:9. Integradas usan tamaños adaptativos; propias/remotas salen como img directamente, sin flujo de variantes de blog. Prepara tamaños adecuados. Fallos no vuelven a integradas automáticamente. Sin portada pueden ser texto.

Ocultar solo lecturas, conservando herramienta:

```ts
i18n: {
  locales: {
    es: {
      messages: {
        decoderPage: { readings: { tribute: '', links: [] } },
      },
    },
  },
},
```

<a id="reading-defaults"></a>

### Homenaje y tarjetas predeterminados

Homenaje chino tradicional: 謹此致敬密碼龐克與數位自由的先行者：他們以思想和程式碼，推動加密通訊、個人隱私與自由，以及數位貨幣的發展。

Homenaje inglés: In tribute to the cypherpunks and pioneers of digital freedom, whose ideas and code advanced private communication, individual liberty and digital money.

Todas las tarjetas en orden real. Autor/año vacíos significa sin definir. URLs externas integradas incluyen parámetros de origen del paquete: datos que no se añaden a href personalizados.

| Identificador de portada          | Títulos predeterminados chino tradicional / inglés                                              | Autor                 | Año  | href                                                                                                                                                                                                           |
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

## Ejemplo para combinar

[Dónde editar la configuración](/es/blog/config-reference/#settings-files)

```ts
theme: { enableDecoderPage: true },
i18n: {
  locales: {
    es: {
      messages: {
        decoder: {
          input: 'Contenido original',
          decode: 'Decodificar',
        },
        decoderPage: {
          fullTool: 'Mi decodificador',
          description: 'Decodifica texto, analiza llamadas y comprueba direcciones localmente.',
          readings: {
            tribute: 'Lecturas recomendadas',
            links: [
              {
                title: 'Bienvenido a mi blog',
                href: '/zh-hant/blog/welcome-to-anglefeint/',
                author: 'Nombre del autor',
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

## Capacidades y límites fuera de site.config

- **Texto:** Base64 / Base64URL, URL, Hex, entidades HTML, escapes Unicode y JWT fijos. Auto acepta exactamente un candidato correcto; varios requieren selección. Cada envío decodifica una capa, sin recursión automática. JWT se analiza sin verificar firma. Salida texto, nunca ejecuta HTML/scripts decodificados.
- **Entrada/historial:** máximo 16.384 unidades UTF-16 JavaScript; direcciones 128 adicionalmente. Historial independiente hasta 10 pasos y 262.144 unidades acumuladas. Continuar/reutilizar encadena; envío nuevo normal limpia cadena anterior. Exporta decoder-results.json. Memoria no es «imagen de 262 KB». limits, tooLong y stepLimit no cambian límites.
- **Llamadas/direcciones:** transfer, approve y transferFrom en EVM / HyperEVM / TRON. No llamadas de tokens Bitcoin. Decimals del usuario vacío por defecto conserva enteros; acepta strings enteras canónicas 0–255. Config no predefine precisión. Comprueba formatos/checksums implementados EVM / HyperEVM, TRON y Bitcoin. No prueba propiedad, saldo ni confianza.
- **Red/privacidad:** decodificar no hace RPC ni sube entrada. Módulos, estilos, imágenes y estadísticas sí pueden usar red. «Local» no hace offline toda página. Copia depende de portapapeles; exportaciones contienen originales y salidas actuales.
- **Interfaz:** inicia texto/autodetección, ecosistema EVM y Bitcoin Mainnet. Sin defaultTask, defaultFormat, maxSteps, RPC, lista de cadenas, ejemplos ni control de fondo públicos. Movimiento reducido sigue sistema.

Textos cambian presentación, no algoritmos. Vuelve al [índice](/es/blog/config-reference/).
