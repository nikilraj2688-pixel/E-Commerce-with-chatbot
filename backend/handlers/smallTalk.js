import { pickTemplate } from '../config/responseTemplates.js';

export function handleSmallTalk({ intent }) {
  const reply = pickTemplate(intent);
  const quickReplies =
    intent === 'greeting'
      ? ['Show cotton kurtis', 'Phones under 15000', 'Show black shirts', 'Show my cart']
      : intent === 'unknown'
        ? ['Show cotton kurtis', 'Phones under 15000', 'Help']
        : [];

  return {
    reply,
    payload: { type: 'none', data: null },
    quickReplies
  };
}
