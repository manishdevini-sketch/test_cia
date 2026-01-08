type KeyValuePair = {
  key: string;
  value: string;
};

export const replaceLinkKeyWithValue = (link: string, keyValuePairs: KeyValuePair[]) => {
  let modifiedLink = link;
  keyValuePairs.forEach(({ key, value }) => {
    modifiedLink = modifiedLink.replace(`{${key}}`, value);
  });
  return modifiedLink;
};
