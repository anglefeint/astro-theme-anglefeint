import en from './locales/en.json' with { type: 'json' };
import ja from './locales/ja.json' with { type: 'json' };
import ko from './locales/ko.json' with { type: 'json' };
import es from './locales/es.json' with { type: 'json' };
import ptBr from './locales/pt-br.json' with { type: 'json' };
import de from './locales/de.json' with { type: 'json' };
import ru from './locales/ru.json' with { type: 'json' };
import zhHant from './locales/zh-hant.json' with { type: 'json' };

// Translation resources never register public routes.
export const catalog = { en, ja, ko, es, 'pt-br': ptBr, de, ru, 'zh-hant': zhHant };
