import { useLocation } from 'react-router';

export const useGoalsPath = () => {
  const { pathname, search } = useLocation();
  return pathname.startsWith('/goals/') ? '/app' + search : '/app';
};
