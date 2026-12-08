interface AlertBannerProps {
  variant: 'error' | 'success' | 'warning';
  message: string;
}

const STYLES: Record<AlertBannerProps['variant'], string> = {
  error: 'border-red-200 bg-red-50 text-red-800',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  warning: 'border-amber-300 bg-amber-50 text-amber-900',
};

export function AlertBanner({ variant, message }: AlertBannerProps) {
  return (
    <div className={`rounded-lg border px-4 py-2.5 text-sm ${STYLES[variant]}`}>
      {message}
    </div>
  );
}
