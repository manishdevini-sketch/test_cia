exports.decodeToken = async (token) => {
  if (token === undefined || token === null) {
    return null;
  }
  const accessToken = token.split('Bearer ')[1];
  const [header, payload] = accessToken.split('.');
  const decodedHeader = JSON.parse(Buffer.from(header, 'base64').toString('utf-8'));
  const decodedPayload = JSON.parse(Buffer.from(payload, 'base64').toString('utf-8'));
  return {
    decodedHeader,
    decodedPayload,
    accessToken
  };
};
