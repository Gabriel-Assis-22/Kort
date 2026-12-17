import { AuthProvider } from './contexts/AuthContext';
import { TemaProvider } from './contexts/TemaContext';
import { AppRoutes } from './routes/AppRoutes';

export function App() {
  return (
    <TemaProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </TemaProvider>
  );
}
