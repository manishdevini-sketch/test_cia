export const replacePlaceholder = (template: string, data?: { [key: string]: string | number }) => {
  if (!template) return '';

  return template.replace(/\[(\w+)\]/g, (match, key) => String(data?.[key]) || match);
};
