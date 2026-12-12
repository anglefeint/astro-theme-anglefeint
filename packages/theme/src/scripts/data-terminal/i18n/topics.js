/**
 * @template {{category: string, title?: string, subtitle?: string, sections?: Array<{id: string, title: string, description?: string}>, views?: Array<{id: string, title?: string, stages?: Array<{title: string}>}>, translations?: Record<string, {title?: string, subtitle?: string, stageTitles?: Record<string, string>, sectionTitles?: Record<string, string>, sectionDescriptions?: Record<string, string>, viewTitles?: Record<string, string>}>}} T
 * @param {T[]} topics
 * @param {string} locale
 * @returns {T[]}
 */
export function localizeTopics(topics, locale) {
  return topics.map((topic) => {
    const translation = topic.translations?.[locale];
    return {
      ...topic,
      title: translation?.title || topic.title,
      subtitle: translation?.subtitle || topic.subtitle,
      views: topic.views?.map((view) => ({
        ...view,
        title: translation?.viewTitles?.[view.id] || view.title,
        stages: view.stages?.map((stage) => ({
          ...stage,
          title: translation?.stageTitles?.[stage.title] || stage.title,
        })),
      })),
      sections: topic.sections?.map((section) => ({
        ...section,
        title: translation?.sectionTitles?.[section.id] || section.title,
        description: translation?.sectionDescriptions?.[section.id] ?? section.description,
      })),
    };
  });
}
