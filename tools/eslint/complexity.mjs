// Review prompts only. Keep cohesive functions together when splitting obscures the flow.
const skipLayout = { skipBlankLines: true, skipComments: true };

export const complexityRules = {
  complexity: ['warn', 15],
  'max-depth': ['warn', 3],
  'max-nested-callbacks': ['warn', 3],
  'max-params': ['warn', 4],
  'max-lines-per-function': ['warn', { max: 80, ...skipLayout }],
  'max-lines': ['warn', { max: 400, ...skipLayout }],
};
