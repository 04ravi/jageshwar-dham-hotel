type OmLoaderProps = {
  label?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  fullScreen?: boolean;
  className?: string;
};

const glyphSizes: Record<NonNullable<OmLoaderProps['size']>, string> = {
  xs: 'h-6 w-6 text-sm',
  sm: 'h-10 w-10 text-xl',
  md: 'h-16 w-16 text-3xl',
  lg: 'h-24 w-24 text-5xl',
};

const labelSizes: Record<NonNullable<OmLoaderProps['size']>, string> = {
  xs: 'text-[10px]',
  sm: 'text-[11px]',
  md: 'text-sm',
  lg: 'text-base',
};

export default function OmLoader({
  label,
  size = 'md',
  fullScreen = false,
  className = '',
}: OmLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-4 text-center ${
        fullScreen ? 'min-h-[70vh] w-full' : ''
      } ${className}`}
    >
      <span className={`om-loader ${glyphSizes[size]}`}>
        <span className="om-loader-glyph font-serif" aria-hidden="true">
          ॐ
        </span>
      </span>
      {label ? (
        <p className={`font-semibold tracking-wide text-stone-500 ${labelSizes[size]}`}>
          {label}
        </p>
      ) : (
        <span className="sr-only">Loading</span>
      )}
    </div>
  );
}
