import CryptoJS from 'crypto-js';
// import moment from 'moment';

export function generateCodeChallenge(codeVerifier) {
  // Encode the code verifier string to Uint8Array using TextEncoder
  const encoder = new TextEncoder();
  const data = encoder.encode(codeVerifier);
  const wordArray = CryptoJS.lib.WordArray.create(data);

  // Create a SHA-256 hash of the code verifier
  const hash = CryptoJS.SHA256(wordArray);

  // Convert the hash to a URL-safe base64-encoded string
  const base64Digest = hash.toString(CryptoJS.enc.Base64);

  // Replace '+' with '-', '/' with '_', and remove '='
  const codeChallenge = base64Digest
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  return codeChallenge;
}

export function generateCodeVerifier() {
  const array = new Uint8Array(32); // 32 bytes will give us 256 bits.
  window.crypto.getRandomValues(array);
  const codeVerifier = Array.from(array, (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
  return codeVerifier;
}

// export const refetchTokenTime = (token_date: Date, expires_in: number) => {
//   const accessTokenTime = moment(token_date).add(expires_in - 300, 'seconds');
//   return accessTokenTime.diff(Date.now(), 'seconds');
// };
