import { useState, useEffect } from 'react';

const useCanGoBack = () => {
  const [canGoBack, setCanGoBack] = useState(false);

  useEffect(() => {
    // Check if there is history in the stack
    // window.history.state.idx > 0 indicates that we are not at the initial entry
    if (window.history?.state?.idx > 0) {
      setCanGoBack(true);
    }
  }, []);

  return canGoBack;
};

export default useCanGoBack;
