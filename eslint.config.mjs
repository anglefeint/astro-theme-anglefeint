import { base } from './tools/eslint/base.mjs';
import { requiredRules } from './tools/eslint/readability.mjs';

export default [...base, { rules: requiredRules }];
