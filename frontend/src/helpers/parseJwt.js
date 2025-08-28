const parseJwt = (token: string | null) => {
  if (!token) return null;

  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const jsonPayload = decodeURIComponent(
    atob(base64)
      .split('')
      .map((c) => {
        const tempValue = `00${c.charCodeAt(0).toString(16)}`.slice(-2);
        return `%${tempValue}`;
      })
      .join(''),
  );
  return JSON.parse(jsonPayload);
};

export default parseJwt;
