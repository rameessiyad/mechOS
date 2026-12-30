import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { dismissToast, toastStore } from '@/lib/toast';
import { cn } from '@/lib/utils';

export function Toaster() {
  const toasts = useSyncExternalStore(toastStore.subscribe, toastStore.getSnapshot);

  return (
    <div aria-live="polite" className="pointer-events-none fixed right-4 bottom-4 left-4 z-[60] flex flex-col items-end gap-2 print:hidden">
      {toasts.map((item) => {
        const Icon = item.tone === 'error' ? AlertTriangle : CheckCircle2;
        return (
          <div key={item.id} className="pointer-events-auto flex w-full max-w-sm animate-in items-start gap-3 rounded-xl border border-input bg-popover p-4 text-sm font-medium shadow-overlay fade-in-0 slide-in-from-bottom-2">
            <Icon className={cn('mt-0.5 size-4 shrink-0', item.tone === 'error' ? 'text-destructive' : 'text-success')} />
            <p className="flex-1">{item.message}</p>
            <button type="button" aria-label="Dismiss" onClick={() => dismissToast(item.id)} className="text-muted-foreground hover:text-foreground">
              <X className="size-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
