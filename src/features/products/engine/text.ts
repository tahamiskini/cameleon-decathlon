// Case and accent insensitive form of French copy, for keyword matches.
// Shared by the browser and the serverless function (no imports).
export const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-’']/g, ' ')
    .toLowerCase();
