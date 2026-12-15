import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from 'react';

export type SheenButtonVariant = 'primary' | 'dark' | 'outline';
export type SheenButtonSize = 'sm' | 'md' | 'lg';

interface BaseSheenButtonProps {
  children: ReactNode;
  variant?: SheenButtonVariant;
  size?: SheenButtonSize;
  className?: string;
}

type ButtonVariantProps = BaseSheenButtonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseSheenButtonProps> & {
    href?: undefined;
  };

type AnchorVariantProps = BaseSheenButtonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseSheenButtonProps> & {
    href: string;
  };

export type SheenButtonProps = ButtonVariantProps | AnchorVariantProps;

const VARIANT_CLASSES: Record<SheenButtonVariant, string> = {
  primary:
    'btn-glossy-burgundy text-[var(--bg-card)] border border-transparent',
  dark:
    'bg-[var(--ink)] text-[var(--bg-card)] border border-transparent hover:bg-[#2F141B] shadow-[0_10px_24px_rgba(26,11,15,0.2)]',
  outline:
    'bg-transparent text-[var(--accent)] border border-[var(--accent)]/30 hover:border-[var(--accent)] hover:bg-[var(--accent)]/[0.05]',
};

const SIZE_CLASSES: Record<SheenButtonSize, string> = {
  sm: 'min-h-[40px] px-5 py-2 text-xs font-semibold tracking-[0.08em] uppercase',
  md: 'min-h-[46px] px-7 py-3 text-xs sm:text-sm font-semibold tracking-[0.07em] uppercase',
  lg: 'min-h-[58px] px-10 py-4 text-[15px] sm:text-base font-bold tracking-[0.1em] uppercase',
};

const BASE_CLASSES =
  'sk-sheen inline-flex items-center justify-center gap-2.5 rounded-full font-body font-medium transition-colors duration-300 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:opacity-50 disabled:cursor-not-allowed';

/**
 * Журнальная кнопка-капсула с диагональным бликом `.sk-sheen`.
 * Поддерживает рендер как <button> или <a> (при передаче href).
 */
export function SheenButton(props: SheenButtonProps) {
  const {
    children,
    variant = 'primary',
    size = 'md',
    className = '',
    ...rest
  } = props;

  const classes =
    `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim();

  if ('href' in rest && typeof rest.href === 'string') {
    const { href, ...anchorProps } = rest as Omit<
      AnchorVariantProps,
      keyof BaseSheenButtonProps
    >;
    return (
      <a href={href} className={classes} {...anchorProps}>
        <span className="relative z-10 inline-flex items-center gap-2.5">
          {children}
        </span>
      </a>
    );
  }

  const { type = 'button', ...buttonProps } = rest as Omit<
    ButtonVariantProps,
    keyof BaseSheenButtonProps
  >;

  return (
    <button type={type} className={classes} {...buttonProps}>
      <span className="relative z-10 inline-flex items-center gap-2.5">
        {children}
      </span>
    </button>
  );
}
