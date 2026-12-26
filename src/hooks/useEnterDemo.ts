import { useNavigate } from 'react-router-dom';
import { createDemoUser } from '@/data/demo';
import { useApp } from '@/store/AppStore';

/** Opens the app. Existing data is kept; otherwise the sample data is loaded. */
export function useEnterDemo(): () => void {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  return () => {
    const hasData = state.user !== null && state.subscriptions.length > 0;
    dispatch({ type: 'user/signedIn', user: state.user ?? createDemoUser(), data: hasData ? 'keep' : 'demo' });
    navigate('/app/dashboard');
  };
}
