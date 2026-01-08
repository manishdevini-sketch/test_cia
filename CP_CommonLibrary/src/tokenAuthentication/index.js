const jwt = require('jsonwebtoken');
const jwksClient = require('jwks-rsa');
const config = require('../../config');

exports.tokenAuthentication = async (accessToken, kid) => {
  
  const client = jwksClient({
    jwksUri: config.TOKEN_URL
  });

  return new Promise((resolve, reject) => {
    client.getSigningKey(kid, (err, key) => {
      if (err) {
        reject(err);
      } else {
        const signingKey = key.publicKey || key.rsaPublicKey;
        jwt.verify(accessToken, signingKey, {
          algorithms: ['RS256'],
          audience: config.AUDIENCE_URL,
          issuer: config.ISSUER_URL
        }, (err, decoded) => {
          if (err) {
            reject(err);
          } else {
            resolve(decoded);
          }
        });
      }
    });
  });
};