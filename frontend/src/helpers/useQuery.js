import { useLocation } from 'react-router-dom';
import { isValidUTC } from './string';

export function useQuery() {
  return new URLSearchParams(useLocation().search);
}

export const generateQuery = (obj: any) => {
  if (obj !== undefined) {
    let a: string = Object.keys(obj)
      .map((key, index) => {
        let url = '';
        if (
          obj[key] !== undefined &&
          obj[key] !== null &&
          obj[key] !== '' &&
          obj[key].length !== 0
        ) {
          let value = obj[key];
          if (obj[key] instanceof Array) {
            value = obj[key].join(',');
          }

          url = `${key}=${encodeURIComponent(value)}&`;
        }
        return url;
      })
      .join('');
    if (a.endsWith('&')) {
      a = a.substring(0, a.length - 1);
    }
    return a;
  }
  return '';
};

export function getQueryFormURLSearchParams(params: URLSearchParams) {
  const paramObj: any = {};
  for (const value of Object(params.keys())) {
    paramObj[value] = params.get(value);
  }
  return paramObj;
}

export function getQueryFormParams(params: {
  [key: string]: string | (string | null)[] | null;
}) {
  let paramObj = {};
  for (const key of Object.keys(params)) {
    const value = params[key];
    if (Array.isArray(value)) {
      return paramObj;
    }
    if (value != null && value.includes(',')) {
      paramObj = { ...paramObj, [key]: value.split(',') };
    } else if (value != null && isValidUTC(value)) {
      paramObj = { ...paramObj, [key]: new Date(value) };
    } else {
      paramObj = { ...paramObj, [key]: value };
    }
  }
  return paramObj;
}
