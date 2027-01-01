---
tags: ['Anglefeint', 'config']
title: 'Справочник настроек: Decoder'
subtitle: 'Текстовые задачи, вызовы, адреса и карточки дополнительного чтения.'
description: 'Полные настройки Decoder, настоящие тексты и карточки по умолчанию, типы, примеры, ограничения и различия со встроенным инструментом About.'
pubDate: '2026-11-13'
updatedDate: '2026-12-18'
heroImage: '../../../assets/blog/default-covers/hacker-01.webp'
---

Файл конфигурации — в [установке и данных сайта](/ru/blog/starter-guide-1-configure-your-site/), включение страниц — в [настройке страниц/функций](/ru/blog/starter-guide-3-comments-about-and-theme-toggles/). Здесь поля, остальные модули — в [общем справочнике](/ru/blog/config-reference/).

«Карточки чтения» — ссылки дополнительного чтения внизу Decoder, не карточки Blog List и не автоматически выбранные статьи. Стандарты из текущего пакета, не переопределения demo.

<a id="page-enabled"></a>

## theme.enableDecoderPage: отдельная страница

- **Тип / стандарт:** boolean / true.
- **Действие и состояние:** действует. Создаёт `/<locale>/decoder/` для включённых языков, включает/убирает вход навигации и ссылку полной версии в About.
- **Ограничения:** не отключает встроенный текстовый декодер About; сам About — theme.enableAboutPage. Не удаляет публичные данные/старые файлы хостинга. Нужны сборка/размещение.
- **Пример:** `theme: { enableDecoderPage: false }`.

| Возможность                       | Отдельная страница Decoder    | Встроенный декодер About                         |
| --------------------------------- | ----------------------------- | ------------------------------------------------ |
| Декодирование текста              | Есть                          | Есть                                             |
| Token call / проверка адреса      | Есть                          | Нет                                              |
| Многошаговая история/экспорт JSON | Есть                          | Нет                                              |
| Карточки чтения/посвящение        | Есть                          | Нет                                              |
| Общие тексты инструмента          | messages.decoder              | messages.decoder                                 |
| Заголовки/входы                   | messages.decoderPage и другие | sidebar.decryptor / modals.decryptor.title About |

<a id="text-messages"></a>

## messages.decoder: общие тексты текстового инструмента

Префикс `i18n.locales.<locale>.messages.decoder.`. Все необязательные **string** со встроенным языком/откатом. Ниже настоящие стандарты традиционного китайского/английского, примеры — значения. Все условны при инструменте/действии/состоянии, без настройки есть стандарт. Пустота переопределяет текст, не выключает контрол; некоторые ветки поиска ошибок возвращаются к другой подсказке.

| Поле          | Стандарт традиционного китайского / английского                                          | Действие и ограничения                                            | Пример                                              |
| ------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------- |
| `input`       | 輸入 / Input                                                                             | Метка ввода и исходного ввода истории                             | `"Исходный контент"`                                |
| `placeholder` | 貼上編碼後的文字… / Paste encoded text…                                                  | Placeholder, не заполнение поля                                   | `"Вставьте текст для декодирования"`                |
| `format`      | 格式 / Format                                                                            | Метка выбора формата, не изменение поддержки                      | `"Формат кодирования"`                              |
| `auto`        | 自動辨識 / Auto detect                                                                   | Текст автоопределения, не алгоритм                                | `"Автоопределение"`                                 |
| `decode`      | 解碼 / Decode                                                                            | Надпись запуска                                                   | `"Декодировать"`                                    |
| `clear`       | 清空 / Clear                                                                             | Очистка текущего ввода, вывода и шагов                            | `"Очистить"`                                        |
| `copy`        | 複製結果 / Copy result                                                                   | Кнопка копирования, активна при результате                        | `"Копировать результат"`                            |
| `reuse`       | 將結果作為輸入 / Use result as input                                                     | Результат как следующий ввод; слишком длинный не подставляется    | `"Продолжить декодирование"`                        |
| `supported`   | 支援的解碼格式 / Supported formats                                                       | Префикс перечня форматов                                          | `"Поддерживаемые форматы"`                          |
| `html`        | HTML 實體 / HTML entities                                                                | Название HTML entities, не правила                                | `"HTML-сущности"`                                   |
| `unicode`     | Unicode 跳脫 / Unicode escapes                                                           | Название Unicode escapes, не правила                              | `"Escape-последовательности Unicode"`               |
| `jwtWarning`  | 未驗證簽章，解碼內容不代表可信。 / Signature not verified; decoded claims are untrusted. | JWT-предупреждение страницы/успеха, не включение проверки подписи | `"Только декодирование, без проверки подписи."`     |
| `copied`      | 結果已複製。 / Result copied.                                                            | Успех буфера обмена                                               | `"Результат скопирован"`                            |
| `copyFailed`  | 無法複製，請選取結果手動複製。 / Copy unavailable. Select the result and copy it.        | Ошибка копирования, не декодирования                              | `"Не удалось скопировать; выделите текст вручную."` |
| `output`      | 解碼結果 / Decoded text                                                                  | Заголовок/доступность результата и выход истории                  | `"Результат декодирования"`                         |
| `local`       | 僅在目前瀏覽器處理，不上傳內容。 / Processed in this browser. Nothing is uploaded.       | Пояснение локальной обработки, не отключение сети всего сайта     | `"Ввод обрабатывается локально в браузере."`        |
| `ready`       | 準備就緒。 / Ready.                                                                      | Начальное/сброшенное состояние                                    | `"Ожидание ввода"`                                  |
| `running`     | 正在解碼… / Decoding…                                                                    | Состояние обработки/показа                                        | `"Обработка"`                                       |
| `done`        | 解碼完成 / Decoded                                                                       | Успех с возможным форматом/JWT-предупреждением                    | `"Готово"`                                          |
| `empty`       | 請先輸入編碼文字。 / Enter encoded text first.                                           | Пустой ввод                                                       | `"Сначала введите данные."`                         |
| `tooLong`     | 最多輸入 16,384 個字元。 / Input limit: 16,384 characters.                               | Превышение ввода; у адресов меньший лимит, текст его не меняет    | `"Превышен лимит ввода."`                           |
| `invalid`     | 內容不符合所選編碼格式。 / Invalid encoding for the selected format.                     | Неверные данные и запасная ошибка без другого сообщения           | `"Не удалось разобрать данные; проверьте ввод."`    |
| `binary`      | 解碼後的資料不是 UTF-8 文字。 / The decoded data is not UTF-8 text.                      | Бинарный/небезопасный UTF-8-текст                                 | `"Результат не является читаемым текстом."`         |
| `unknown`     | 無法辨識編碼，請手動選擇格式。 / Could not identify the encoding. Choose a format.       | Автоопределение не нашло формат                                   | `"Формат не распознан; выберите его вручную."`      |
| `ambiguous`   | 存在多種可能的編碼，請手動選擇格式。 / More than one format matches. Choose a format.    | Несколько кандидатов требуют ручного выбора                       | `"Есть несколько вариантов; выберите формат."`      |
| `example`     | 示例 / Example                                                                           | Кнопка примера, содержимое задано реализацией                     | `"Попробовать пример"`                              |

<a id="page-messages"></a>

## messages.decoderPage: отдельная страница и задачи

Префикс `i18n.locales.<locale>.messages.decoderPage.`. 31 необязательное **string**, с теми же стандартами и строковыми примерами. Кроме fullTool в ссылке About, поля главным образом отдельной страницы. У встроенного инструмента нет этих задач: одни тексты полный режим не добавят.

| Поле            | Стандарт традиционного китайского / английского                                                                                                                                                                                                                                                                                                                                                                                 | Состояние, действие и ограничения                                                                                       | Пример                                                                 |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `description`   | 逐步解碼文字，在本機解析代幣呼叫並檢查地址。 / Decode text in steps, inspect token calls and check addresses locally.                                                                                                                                                                                                                                                                                                           | Условно: метаописание/вступление и WebApplication structured data                                                       | `"Локально декодируйте текст, разбирайте вызовы и проверяйте адреса."` |
| `fullTool`      | 解碼實驗室 / DECODER LAB                                                                                                                                                                                                                                                                                                                                                                                                        | Условно: h1, имя structured data, доступное имя пояснений и ссылка About; фиксированный Decoder Lab документа не меняет | `"Мой декодер"`                                                        |
| `task`          | 任務 / Task                                                                                                                                                                                                                                                                                                                                                                                                                     | Условно: доступное имя трёх вкладок                                                                                     | `"Выбрать задачу"`                                                     |
| `textTask`      | 文字解碼 / Text decoding                                                                                                                                                                                                                                                                                                                                                                                                        | Условно: вкладка/пояснение текста                                                                                       | `"Декодирование текста"`                                               |
| `callTask`      | 代幣呼叫 / Token call                                                                                                                                                                                                                                                                                                                                                                                                           | Условно: вкладка, пояснение, формат истории и часть title браузера                                                      | `"Разбор вызовов токенов"`                                             |
| `addressTask`   | 地址檢查 / Address inspection                                                                                                                                                                                                                                                                                                                                                                                                   | Условно: вкладка, пояснение и формат истории адресов                                                                    | `"Проверка формата адреса"`                                            |
| `addressHint`   | 檢查數位貨幣地址格式：EVM／HyperEVM（0x…）、TRON（T…／41…）、Bitcoin。解析編碼、長度及可用的校驗和；比特幣另檢查網路相容性，顯示地址類型和 scriptPubKey。不查詢餘額或交易。 / Check cryptocurrency address format: EVM / HyperEVM (0x…), TRON (T… / 41…), Bitcoin. Inspect encoding, length and available checksums; Bitcoin also shows address type, network compatibility and scriptPubKey. No balance or transaction lookup. | Условно: подсказка ввода адреса и часть доступного описания                                                             | `"Вставьте адрес для проверки."`                                       |
| `chain`         | 體系 / Ecosystem                                                                                                                                                                                                                                                                                                                                                                                                                | Условно: метка экосистемы, реальные варианты EVM и прочие фиксированы                                                   | `"Система адресов"`                                                    |
| `decimals`      | 小數位數 / Decimals                                                                                                                                                                                                                                                                                                                                                                                                             | Условно: метка decimals, также ошибка неверной точности                                                                 | `"Число десятичных знаков токена"`                                     |
| `precisionHint` | 選填，請提供代幣精度；無法從呼叫資料推斷。 / Optional. Enter the token precision; it cannot be inferred from calldata.                                                                                                                                                                                                                                                                                                          | Условно: пояснение опциональной точности, не её стандарт                                                                | `"Укажите точность токена для отображения читаемой суммы."`            |
| `network`       | 比特幣網路 / Bitcoin network                                                                                                                                                                                                                                                                                                                                                                                                    | Условно: метка сети Bitcoin, не список сетей                                                                            | `"Сеть Bitcoin"`                                                       |
| `history`       | 處理步驟 / Processing steps                                                                                                                                                                                                                                                                                                                                                                                                     | Условно: заголовок/доступное имя шагов                                                                                  | `"История обработки"`                                                  |
| `back`          | 從此步驟繼續 / Continue from this step                                                                                                                                                                                                                                                                                                                                                                                          | Условно: продолжение истории с выводом шага и возвратом к текстовой задаче                                              | `"Продолжить обработку результата"`                                    |
| `export`        | 匯出步驟 / Export steps                                                                                                                                                                                                                                                                                                                                                                                                         | Условно: экспорт JSON, не скриншот                                                                                      | `"Экспортировать JSON"`                                                |
| `limits`        | 最多 10 步，輸入上限 16,384 字元，不自動連線。 / Up to 10 steps. Input: 16,384 characters. No automatic network requests.                                                                                                                                                                                                                                                                                                       | Условно: текст ограничений без изменения лимитов                                                                        | `"Не более 10 шагов и 16 384 символов ввода."`                         |
| `callNotice`    | 依所選 ERC-20／TRC-20 規則解讀，未驗證合約身分或執行結果；金額取決於提供的精度。 / Interpreted using the selected ERC-20/TRC-20 schema. Contract identity and execution are not verified; amounts require supplied decimals.                                                                                                                                                                                                    | Условно: предупреждение вызова и объяснение границ                                                                      | `"Разбор не означает проверку в блокчейне."`                           |
| `addressNotice` | 格式檢查不代表地址歸屬、帳戶存在或可信；EVM／TRON 地址不標識特定網路。 / Format checks do not prove ownership, account existence or trust. EVM/TRON addresses do not identify a specific network.                                                                                                                                                                                                                               | Условно: предупреждение режима адреса/пояснения                                                                         | `"Правильный формат не гарантирует надёжность адреса."`                |
| `unsupported`   | 不支援此呼叫，僅支援 transfer、approve 和 transferFrom。 / Unsupported call. Only transfer, approve and transferFrom are supported.                                                                                                                                                                                                                                                                                             | Условно: ошибка неподдерживаемой системы/метода                                                                         | `"Поддерживаются только transfer, approve и transferFrom."`            |
| `checksum`      | 地址校驗和錯誤。 / Invalid address checksum.                                                                                                                                                                                                                                                                                                                                                                                    | Условно: ошибка checksum                                                                                                | `"Неверная контрольная сумма адреса."`                                 |
| `length`        | 參數長度不正確。 / Incorrect argument length.                                                                                                                                                                                                                                                                                                                                                                                   | Условно: неверная длина ABI                                                                                             | `"Длина аргументов вызова не соответствует ожидаемой."`                |
| `wrongNetwork`  | 地址與所選比特幣網路不符。 / Address does not match the selected Bitcoin network.                                                                                                                                                                                                                                                                                                                                               | Условно: несоответствие адреса сети Bitcoin                                                                             | `"Адрес не соответствует выбранной сети Bitcoin."`                     |
| `stepLimit`     | 最多保留 10 步，請清除歷史後重試。 / Maximum 10 steps. Clear the input history to start again.                                                                                                                                                                                                                                                                                                                                  | Условно: предел шагов, текст не увеличивает                                                                             | `"Достигнут лимит шагов; очистите историю и повторите."`               |
| `budget`        | 歷史紀錄達到記憶體限制，請清除。 / History memory limit reached. Clear the history.                                                                                                                                                                                                                                                                                                                                             | Условно: предел памяти истории ввода/вывода                                                                             | `"История слишком большая; очистите её."`                              |
| `addressParse`  | 解析地址編碼 / Parse address encoding                                                                                                                                                                                                                                                                                                                                                                                           | Условно: подшаг разбора кодирования адреса                                                                              | `"Разобрать адрес"`                                                    |
| `addressCheck`  | 檢查格式與校驗和 / Check format and checksum                                                                                                                                                                                                                                                                                                                                                                                    | Условно: подшаг формата/checksum                                                                                        | `"Проверить формат"`                                                   |
| `addressResult` | 展示地址表示 / Show address representation                                                                                                                                                                                                                                                                                                                                                                                      | Условно: подшаг представления адреса/вызова                                                                             | `"Показать результат проверки адреса"`                                 |
| `callParse`     | 解析方法選擇器與 ABI 參數 / Parse selector and ABI arguments                                                                                                                                                                                                                                                                                                                                                                    | Условно: разбор селектора/аргументов вызова                                                                             | `"Разобрать аргументы вызова"`                                         |
| `rawOnly`       | 保留原始整數，尚未提供精度 / Keep raw integer; decimals not supplied                                                                                                                                                                                                                                                                                                                                                            | Условно: подшаг исходного целого без decimals                                                                           | `"Сохранить исходные целые числа"`                                     |
| `amountResult`  | 以提供的精度轉換金額 / Format amount using supplied decimals                                                                                                                                                                                                                                                                                                                                                                    | Условно: подшаг суммы с decimals                                                                                        | `"Показать сумму с учётом точности"`                                   |
| `inputHint`     | 選擇任務並貼上原始資料；代幣呼叫需要 calldata，而非交易雜湊。 / Choose a task, paste the source data, then decode. Token calls require calldata, not a transaction hash.                                                                                                                                                                                                                                                        | Условно: пояснение вызова, нужен calldata, не transaction hash                                                          | `"Вставьте calldata для разбора."`                                     |
| `loadFailed`    | 解碼模組載入失敗，請重新整理頁面後再試。 / Decoder module could not load. Refresh the page and try again.                                                                                                                                                                                                                                                                                                                       | Условно: сбой динамического модуля криптопарсинга отдельной страницы, не общая сетевая ошибка                           | `"Не удалось загрузить модуль; обновите страницу и повторите."`        |

Текущий title документа: Decoder Lab | Base64 · JWT · плюс callTask. Отдельного decoderPage.title нет, fullTool фиксированное Decoder Lab не заменяет. Не все бренды/сети/форматы настраиваются, новые задачи сменой надписей не появляются.

<a id="readings"></a>

## messages.decoderPage.readings: чтение

Префикс `i18n.locales.<locale>.messages.decoderPage`. Сам readings — необязательный объект, в языковых сообщениях стандартно отсутствует. Компонент предоставляет тексты/16 карточек по текущему языку. Неизвестному языку — английские материалы. Это стандарт компонента, не одинаковые заголовки всех языков.

| Поле             | Тип / стандарт                                                              | Состояние, действие и ограничения                                                                                                                            | Пример                                                                  |
| ---------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| readings.tribute | string, необязателен / посвящение текущего языка, китайское/английское ниже | Условно: посвящение внизу страницы; пустота скрывает абзац, не карточки. Обычный текст с автоматическим выделением части слов о шифропанках, не HTML конфига | 'Спасибо авторам этих идей и инструментов.'                             |
| readings.links   | DecoderReading[], необязателен / 16 встроенных ниже                         | Условно: полная замена карточек по порядку без объединения и публичного максимума. [] скрывает карточки, не посвящение                                       | [{ title: 'Моя статья', href: '/zh-hant/blog/welcome-to-anglefeint/' }] |

У каждого readings.links пять полей ниже. «Нет» — у custom-элемента нет автозначения, не отсутствие данных встроенных карточек.

| Полный относительный путь | Тип / стандарт                     | Состояние, действие и ограничения                                                                                                                            | Пример                                 |
| ------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------- |
| readings.links[].title    | string, обязателен / нет           | Условно: заголовок, пустота/пробелы отфильтровывают карточку; без Markdown/HTML                                                                              | 'Моя статья'                           |
| readings.links[].href     | string, обязателен / нет           | Условно: вся карточка ведёт по HTTP(S):// или одному /. //, mailto, якорь и относительный путь отфильтровываются. Только проверка префикса, не существования | '/zh-hant/blog/welcome-to-anglefeint/' |
| readings.links[].author   | string, необязателен / отсутствует | Условно: автор с годом через среднюю точку; пустота скрыта, site.author не подставляется                                                                     | 'Имя автора'                           |
| readings.links[].year     | string, необязателен / отсутствует | Условно: год/текст без разбора даты/сортировки. Строка, не число                                                                                             | '2026'                                 |
| readings.links[].cover    | string, необязателен / отсутствует | Условно: встроенный ID, HTTP(S):// или путь от /. Пустота/неизвестное/неподдержанное скрывают картинку, не карточку                                          | 'privacy-code'                         |

Ссылки в новой вкладке с noopener noreferrer. Внутренний корень получает Astro BASE_URL: не дублируйте префикс. href/custom-cover не trim: не добавляйте крайние пробелы.

Шестнадцать встроенных ID:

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

Например, public/images/decoder/my-cover.webp задаётся /images/decoder/my-cover.webp, без public и исходного src/assets. Обложки показываются в области 16:9 с обрезкой. Встроенные адаптивны, custom/remote напрямую img без генерации размеров обложек блога. Подготовьте подходящий размер сами, ошибка загрузки не заменяет встроенной. Без картинки остаётся текстовая карточка.

Скрыть чтение без отключения инструмента:

```ts
i18n: {
  locales: {
    ru: {
      messages: {
        decoderPage: { readings: { tribute: '', links: [] } },
      },
    },
  },
},
```

<a id="reading-defaults"></a>

### Стандартное посвящение и карточки

Настоящее посвящение традиционного китайского: 謹此致敬密碼龐克與數位自由的先行者：他們以思想和程式碼，推動加密通訊、個人隱私與自由，以及數位貨幣的發展。

Настоящее английское посвящение: In tribute to the cypherpunks and pioneers of digital freedom, whose ideas and code advanced private communication, individual liberty and digital money.

Все встроенные карточки в реальном порядке; пустой автор/год означает отсутствие. Внешние адреса содержат параметры источника темы как часть встроенных данных, не добавляемые автоматически к вашему href.

| ID обложки                        | Стандартный заголовок традиционного китайского / английского                                    | Автор                 | Год  | href                                                                                                                                                                                                           |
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

## Пример объединения

[Файлы настроек](/ru/blog/config-reference/#settings-files)

```ts
theme: { enableDecoderPage: true },
i18n: {
  locales: {
    ru: {
      messages: {
        decoder: {
          input: 'Исходный контент',
          decode: 'Декодировать',
        },
        decoderPage: {
          fullTool: 'Мой декодер',
          description: 'Локально декодируйте текст, разбирайте вызовы и проверяйте адреса.',
          readings: {
            tribute: 'Рекомендуемое чтение',
            links: [
              {
                title: 'Добро пожаловать в мой блог',
                href: '/zh-hant/blog/welcome-to-anglefeint/',
                author: 'Имя автора',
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

## Эти возможности и ограничения не настраиваются site.config

- **Текст:** фиксированы Base64/Base64URL, URL, Hex, HTML entities, Unicode escapes, JWT. Автоопределение принимает единственного успешного кандидата, при нескольких нужен ручной выбор. Один запуск — один слой, не цикл декодирования. JWT только разбирается без подписи. Вывод текстовый, HTML/скрипт результата не выполняется.
- **Ввод/история:** до 16 384 кодовых единиц JavaScript UTF-16, адреса до 128. Полная страница — до 10 шагов и 262 144 суммарных единиц ввода/вывода. Продолжение шага/повтор результата создают цепь, обычная новая отправка очищает старую. Экспорт — decoder-results.json текущих шагов. Бюджет памяти не «262 KB изображения». limits/tooLong/stepLimit не меняют лимиты.
- **Вызовы/адреса:** transfer, approve, transferFrom; EVM/HyperEVM/TRON, не Bitcoin token call. Точность вводит читатель, стандартно пусто и исходное целое. Допустимы канонические строки целого 0–255, config-стандарта точности нет. Проверка реализованных форматов/checksum EVM/HyperEVM, TRON, Bitcoin не доказывает владельца, баланс или доверие.
- **Сеть/приватность:** декодирование не вызывает RPC и не отправляет ввод, но модули/стили/картинки/статистика сайта могут использовать сеть. Локальность не означает офлайн всей страницы. Копирование зависит от буфера браузера, экспорт содержит исходный ввод/вывод шагов.
- **Начальный интерфейс:** текстовая задача/автоопределение, EVM и Bitcoin Mainnet. Нет defaultTask, defaultFormat, maxSteps, RPC URL, списка цепей, списка примеров или выключателя фона. Reduced Motion — системное предпочтение.

Тексты — не параметры алгоритмов. [Назад к общему справочнику](/ru/blog/config-reference/).
