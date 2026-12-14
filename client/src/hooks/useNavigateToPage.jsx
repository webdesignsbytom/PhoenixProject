import { useCallback } from 'react';
import { useNavigate } from 'react-router';

// Scrolls to the top and opens the page. The same function between renders,
// so components that depend on it don't re-render for nothing. Returns
// React Router's promise, which settles once the new page is showing.
const useNavigateToPage = () => {
  const navigate = useNavigate();

  return useCallback(
    (page) => {
      window.scrollTo(0, 0);
      return navigate(page);
    },
    [navigate],
  );
};

export default useNavigateToPage;
