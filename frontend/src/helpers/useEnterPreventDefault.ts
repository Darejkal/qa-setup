import * as React from 'react';

export const useEnterPreventDefault = () => {
  const handleKeyDown = React.useRef((event: KeyboardEvent) => {
    if (event.key === 'Enter') {
      event.preventDefault();
    }
  });
  React.useEffect(() => {
    document.addEventListener('keydown', handleKeyDown.current);
    return () => {
      // eslint-disable-next-line react-hooks/exhaustive-deps
      document.removeEventListener('keydown', handleKeyDown.current);
    };
  }, []);
};