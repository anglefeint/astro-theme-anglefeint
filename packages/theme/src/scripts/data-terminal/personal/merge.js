import { decorateRecords } from '../atlas/knowledge.js';
// Keep collection identities stable for the explorer and existing search consumers.
export function mergePersonal({ records, topics, knowledge }, publicData, personalData) {
  const allTopics = [
    ...publicData.topics,
    ...personalData.topics.map((topic) => ({
      ...topic,
      recordIds: personalData.records
        .filter((record) => record.category === topic.category)
        .map((record) => record.recordId),
      entityIds: personalData.entities.map((entity) => entity.id),
    })),
  ];
  knowledge.entities.splice(
    0,
    knowledge.entities.length,
    ...publicData.entities,
    ...personalData.entities.map((entity) => ({ ...entity, personal: true }))
  );
  knowledge.relations.splice(
    0,
    knowledge.relations.length,
    ...publicData.relations,
    ...personalData.relations.map((edge) => ({ ...edge, personal: true }))
  );
  topics.splice(0, topics.length, ...allTopics);
  records.splice(
    0,
    records.length,
    ...decorateRecords([...publicData.records, ...personalData.records], topics, knowledge)
  );
}

export function renderPersonalTree(tree, personalData) {
  if (tree) {
    tree.replaceChildren();
    if (personalData.topics.length) {
      const title = document.createElement('h2');
      title.textContent = '/home/user';
      tree.append(title);
      for (const topic of personalData.topics) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.personalCategory = topic.category;
        button.textContent = `${topic.title} (${personalData.records.filter((record) => record.category === topic.category).length})`;
        tree.append(button);
      }
    }
  }
}
