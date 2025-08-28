const axios = require("axios");

module.exports = (googleDb) => {
  return {
    verifyFacebookToken,
  };
};

async function verifyFacebookToken(token) {
    const response = await axios.get(
      `https://graph.facebook.com/me?fields=email&access_token=${token}`
    );

    return response.data;
}
