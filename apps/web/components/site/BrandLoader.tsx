import { BrandMark } from '@/components/site/BrandMark';

type BrandLoaderProps = {
  theme?: 'dark' | 'light';
  compact?: boolean;
  className?: string;
};

export function BrandLoader({
  theme = 'dark',
  compact = false,
  className = '',
}: BrandLoaderProps) {
  const isLight = theme === 'light';

  return (
    <div
      className={[
        'brand-loader',
        isLight ? 'brand-loader-light' : 'brand-loader-dark',
        compact ? 'brand-loader-compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label="ABCD Academy"
      role="status"
    >
      <div className="brand-loader-mark" aria-hidden="true">
        <BrandMark
          size={compact ? 'loader-compact' : 'loader'}
          orbit
          className="brand-loader-mark-shell"
        />
      </div>

      <div className="brand-loader-wordmark" aria-hidden="true">
        <div className="brand-loader-title">ABCD</div>
        <div className="brand-loader-subtitle">Academy</div>
        {!compact && (
          <div className="brand-loader-signature">by Anastasiia Bank</div>
        )}
      </div>
    </div>
  );
}
