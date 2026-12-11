import { AuthProvider } from '../lib/auth-context.tsx';
import { Portal } from './Portal.tsx';

interface PortalWithAuthProps {
  onNavigate: (page: string) => void;
}

export function PortalWithAuth({ onNavigate }: PortalWithAuthProps) {
  return (
    <AuthProvider>
      <Portal onNavigate={onNavigate} />
    </AuthProvider>
  );
}

export default PortalWithAuth;
