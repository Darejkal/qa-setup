import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, LIST_WORDS_FORBIDDEN } from './constant';

export const passwordLengthValid = (password = '') => password.length >= PASSWORD_MIN_LENGTH && password.length <= PASSWORD_MAX_LENGTH;
export const hasLetter = (password = '') => /[a-zA-Z]/.test(password);
export const hasNumber = (password = '') => /\d/.test(password);
export const hasSpecialCharacter = (password = '') => /[^a-zA-Z0-9]/.test(password);
export const hasValidCharacter = (password = '') => hasLetter(password) && hasNumber(password) && hasSpecialCharacter(password);
export const hasTripleCharacter = (password = '') => /(.).*\1.*\1/.test(password);
export const checkIsSame = (id = '', password = '') => id.trim() === password.trim() || id.trim() === password.trim().split('').reverse().join('');
export const isForbiddenWord = (password = '') => LIST_WORDS_FORBIDDEN.some(word => password.includes(word));
export const hasTripleCharacterIsSame = (id = '', password = '') => {
  for (let i = 0; i < id.length - 2; i++) {
    const subStr = id.substring(i, i + 3);
    if (password.includes(subStr)) {
      return true;
    }
  }
  return false;
};
export const hasTripleRepetitive = (password) => {
  for (let i = 0; i < password.length - 2; i++) {
    if (password[i] === password[i + 1] && password[i + 1] === password[i + 2] && password[i + 2] === password[i + 3]) {
      return false;
    }
  }
  return true;
};
export const hasTripleConsecutiveChars = (password) => {
  for (let i = 0; i < password.length - 3; i++) {
    if (password[i] === password[i + 1] - 1 && password[i + 1] === password[i + 2] - 1 && password[i + 2] === password[i + 3] - 1) {
      return false;
    }
  }
  return true;
};
export const MsgError = (errorMsg = '') => ({
  isValid: !errorMsg,
  errorMessage: errorMsg,
});

class Validate {
  isValidParameterKey = (value) => {
    const pattern = /^[a-z]([a-z0-9_-]+)*$/i;
    return pattern.test(value);
  };

  isRegex = (str) => {
    if (str === '') {
      return false;
    }
    try {
      RegExp(str);
      return true;
    } catch (e) {
      return false;
    }
  };

  // ADDRESS IP
  isValidIPAddress = (ipAddress) => {
    const ipAddressRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    return ipAddressRegex.test(ipAddress);
  };

  //  domain
  isValidDomain = (domain) => {
    const domainRegex = /^[a-zA-Z0-9]+([-.][a-zA-Z0-9]+)*\.[a-zA-Z]{2,}(\/\S*)?$/;
    return domainRegex.test(domain);
  };

  //  only number
  containsOnlyDigits = (str) => {
    const digitsRegex = /^\d+$/;
    return digitsRegex.test(str);
  };

  validPassword = (userId, password) => {
    if (!passwordLengthValid(password)) return MsgError('Password must be from 9 to 36 characters long.');
    if (!hasValidCharacter(password)) return MsgError('Password must include number, letter and special character.');
    if (checkIsSame(userId, password)) return MsgError('Password cannot be the same as the Username or the reversed User Name.');
    if (isForbiddenWord(password)) return MsgError('Password cannot contain well-known words (admin, administrator, test, user)');
    if (hasTripleCharacterIsSame(userId, password)) return MsgError('Password cannot repeat any sequence of 3 characters from the User Name.');
    if (!hasTripleRepetitive(password)) return MsgError('Password cannot contains more than 3 digits of repetitive letters of numbers.');
    if (!hasTripleConsecutiveChars(password)) return MsgError('Password cannot contains more than 3 digits of consecutive letters of numbers.');
    return MsgError('');
  };
}

const validate = new Validate();

export default validate;
