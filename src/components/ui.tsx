import type { ReactNode } from 'react';

export function Card({
  children,
  className = '',
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      className={`card ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => (e.key === 'Enter' || e.key === ' ') && onClick() : undefined}
    >
      {children}
    </div>
  );
}

export function SectionTitle({ emoji, title, extra }: { emoji: string; title: string; extra?: ReactNode }) {
  return (
    <div className="section-title">
      <h2>
        <span aria-hidden>{emoji}</span> {title}
      </h2>
      {extra}
    </div>
  );
}

export function BigButton({
  emoji,
  label,
  sub,
  onClick,
  tone = 'pink',
  disabled,
}: {
  emoji: string;
  label: string;
  sub?: string;
  onClick: () => void;
  tone?: 'pink' | 'mint' | 'lilac' | 'sun' | 'sky' | 'plain';
  disabled?: boolean;
}) {
  return (
    <button className={`big-btn tone-${tone}`} onClick={onClick} disabled={disabled} type="button">
      <span className="big-btn-emoji" aria-hidden>
        {emoji}
      </span>
      <span className="big-btn-text">
        <strong>{label}</strong>
        {sub && <small>{sub}</small>}
      </span>
    </button>
  );
}

export function Progress({ value, tone = 'pink' }: { value: number; tone?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="progress" aria-hidden>
      <div className={`progress-fill tone-${tone}`} style={{ width: `${v}%` }} />
    </div>
  );
}

export function Stars({ n, max = 5 }: { n: number; max?: number }) {
  return (
    <span className="stars" aria-label={`${n} من ${max}`}>
      {Array.from({ length: max }).map((_, i) => (
        <span key={i} className={i < n ? 'star on' : 'star'}>
          ★
        </span>
      ))}
    </span>
  );
}

export function Pill({ children, tone = 'pink' }: { children: ReactNode; tone?: string }) {
  return <span className={`pill tone-${tone}`}>{children}</span>;
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="إغلاق" type="button">
            ✕
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export function Empty({ emoji, text }: { emoji: string; text: string }) {
  return (
    <div className="empty">
      <div className="empty-emoji" aria-hidden>
        {emoji}
      </div>
      <p>{text}</p>
    </div>
  );
}
