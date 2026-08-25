import { AppProviders, useUI } from '@/store/providers';
import { AppRouter } from '@/router';
import { Toaster } from '@/components/ui';

function GlobalToaster() {
  const { toasts, removeToast } = useUI();
  return <Toaster toasts={toasts} onRemove={removeToast} />;
}

export default function App() {
  return (
    <AppProviders>
      <AppRouter />
      <GlobalToaster />
    </AppProviders>
  );
}
