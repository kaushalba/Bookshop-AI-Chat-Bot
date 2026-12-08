interface AlertBannerProps {
  variant: 'error' | 'success' | 'warning';
  message: string;
}

const STYLES: Record<AlertBannerProps['variant'], string> = {
  error: 'border-red-200 bg-red-50/90 text-red-800',
  success: 'border-emerald-200 bg-emerald-50/90 text-emerald-800',
  warning: 'border-sky-200 bg-sky-50/90 text-sky-900',
};

export function AlertBanner({ variant, message }: AlertBannerProps) {
  return (
    <div className={`animate-fade-up rounded-xl border px-4 py-3 text-sm shadow-xs ${STYLES[variant]}`}>
      {message}
    </div>
  );
}
