import DOMPurify from 'dompurify';
import { delimeter } from 'src/utils/utils';

export const isValidUTF8 = (str) => {
  try {
    // Decode the string to check if it's valid UTF-8
    new TextDecoder('utf-8').decode(new TextEncoder().encode(str));
    return true;
  } catch (e) {
    return false;
  }
};

export const isPure = (str: string) => {
  try {
    // Decode the string to check if it's valid UTF-8
    return str === DOMPurify.sanitize(str);
  } catch (e) {
    return false;
  }
};

export const isMaliciousPattern = (value) => {
  const valuesArray = [
    // XSS
    '<script>',
    '</script>',
    '<svg',
    '<img',
    '<iframe',
    '<object>',
    '<body>',
    '<marquee>',
    '<audio>',
    'javascript:',
    'onerror=',
    'onload=',
    'onclick=',
    'prompt(',
    'alert(',
    'eval(',
    'confirm(',
    '</TITLE>',
    '<link>',
    '<pre>',
    '{{$',

    // SQL Injection
    "' or ",
    ' or 1=1',
    "'or<",
    '?s="',
    "' and ",
    ' and 1=1',
    '--',
    '; --',
    "';",
    'union select',
    'drop table',
    'select * from',
    'insert into',
    'delete from',
    'update ',
    'sleep(',
    'if(',
    '1=1',
    '0=1',

    // Command Injection
    'exec ',
    'cmd',
    '/bin/bash',
    'ping ',
    'cat ',
    'ls -la',
    '&&',
    '|',
    '||',
    ';',
    '#exec',

    // HTML Encoded Entities and mixed patterns
    '&lt;',
    '&#x3c;',
    '&#60;',
    '&#x27;',
    '&#39;',
    '%22%3E%3CIMG%2',
    '"><',
    '"<',
    '></',
    '\\"-',
    '"-',
    '"><s',
    '<sc',
    '-->',
    '.svg',
    '.html',
    // eslint-disable-next-line no-script-url
    'javascript:alert(',
    // eslint-disable-next-line no-script-url
    'javascript:prompt(',
    '(document.cookie)',
    'https://brutelogic.com.br/poc.svg',
    'http://xss.rocks/scriptlet.html',
  ];
  // Check if the htmlEntityPattern, urlEncodingPattern, value matches any of the patterns or includes any values in the array
  if (
    // eslint-disable-next-line prefer-regex-literals
    RegExp(/&[a-zA-Z]+;|&#\d+;|&#x[\da-fA-F]+;/).test(value) ||
    // eslint-disable-next-line prefer-regex-literals
    RegExp(/%[0-9a-fA-F]{2}/).test(value) ||
    valuesArray.some((v) => value?.includes(v))
  ) {
    return true;
  }
  return false;
};

// Check if the string is valid for input value and contains atleast one alphanumeric characters.
// eslint-disable-next-line consistent-return
export const isTextValidForInputValueTable = (value) => {
  // eslint-disable-next-line prefer-regex-literals
  if (RegExp(/^(?!^[^a-zA-Z0-9]+$).*/).test(value)) return true;
};

// Check if the string is valid for input value and contains atleast one alphanumeric characters.
// eslint-disable-next-line consistent-return
export const isTextContailOnlyAlphanumeric = (value) => {
  // eslint-disable-next-line prefer-regex-literals
  if (RegExp(/^[A-Za-z0-9 _]*[A-Za-z0-9][A-Za-z0-9 _]*$/).test(value)) return true;
};

// Check if the owner and approver is exceeding 20 names
export const isOwnerApproverExceedingLimit = (value: string) => {
  const values = value.split('|');
  return values.length <= 20;
};

export const isOwnerApproverExceedingCharLimitErrorMessage = (value: string) => {
  const values = value.split('|');
  return values.every((v) => v.length <= 240);
};

export interface ErrorsInterface {
  [key: string]: string;
}

export const isAccentureEmail = (email: string) => {
  const regex = /^[a-zA-Z0-9._%+-]+@(accenture\.com)$/;
  return regex.test(email);
};

export const isEmptyObject = (obj: object): boolean =>
  Object.keys(obj).length === 0 && obj.constructor === Object;

export const containsNonNumeric = (value: string) => !/^\d*\.?\d+$/.test(value);

export const isValidWithoutPipeSymbol = (value: string) => !value.includes('|');

export const isValidSinglePipeSymbol = (value: string) => !/\|\|/.test(value);

export const isTextValidForInputValueWithoutPipe = (value) => {
  // eslint-disable-next-line prefer-regex-literals
  if (value.indexOf(delimeter) >= 0) {
    return false;
  }
  return true;
};

export const isTextValidForInputValueSinglePipe = (value) => {
  // eslint-disable-next-line prefer-regex-literals
  if (value.indexOf(delimeter) >= 0) {
    return false;
  }
  return true;
};

// eslint-disable-next-line arrow-body-style
export const isTextValidForInputValueDoublePipe = (value: string) => {
  return !/^\|.*|.*\|$|\|\|+/.test(value);
};
// eslint-disable-next-line arrow-body-style
export const isTextValidForInputPipes = (value: string) => {
  return !value.startsWith('|') && !value.endsWith('|') && !/\|{2,}/.test(value);
};
