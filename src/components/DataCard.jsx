import React, { memo, useCallback, useEffect, useMemo } from 'react';
import { getCardContent } from '../utils/cardContent';

const STYLE_ID = 'data-card-styles';

const DATA_CARD_STYLES = `
  .app-data-card {
    --dc-surface: var(--home-surface, var(--admin-surface, #faf8f5));
    --dc-soft: var(--home-soft, var(--admin-soft, #ebe6e0));
    --dc-text: var(--home-text, var(--admin-text, #3f4642));
    --dc-muted: var(--home-muted, var(--admin-muted, #7d827c));
    --dc-border: var(--home-border, var(--admin-border, #ddd7cf));
    --dc-accent: var(--home-accent, var(--admin-accent, #66786c));
    --dc-on-accent: var(--home-on-accent, var(--admin-on-accent, #faf8f5));
    --dc-shadow: var(--home-shadow, var(--admin-shadow, 0 24px 56px -40px rgb(70 62 55 / 35%)));
    --dc-serif: "Noto Serif TC", "Source Han Serif TC", "Songti TC", "PMingLiU", serif;
    --dc-ease: cubic-bezier(0.2, 0.7, 0.2, 1);

    position: relative;
    isolation: isolate;
    display: flex;
    height: 100%;
    min-width: 0;
    flex-direction: column;
    overflow: hidden;
    border: 1px solid var(--dc-border);
    border-radius: 28px;
    background: var(--dc-surface);
    box-shadow: var(--dc-shadow);
    color: var(--dc-text);
    cursor: pointer;
    transition:
      border-color 180ms ease,
      transform 220ms var(--dc-ease);
  }

  .app-data-card,
  .app-data-card *,
  .app-data-card *::before,
  .app-data-card *::after {
    box-sizing: border-box;
  }

  .app-data-card:hover {
    border-color: var(--dc-accent);
    transform: translateY(-2px);
  }

  .app-data-card:focus-visible {
    outline: 2px solid var(--dc-accent);
    outline-offset: 4px;
  }

  .app-data-card .card-decoration {
    position: absolute;
    top: -90px;
    right: -70px;
    z-index: 0;
    width: 240px;
    height: 240px;
    border-radius: 50%;
    background: color-mix(in srgb, var(--dc-accent) 9%, transparent);
    pointer-events: none;
  }

  .app-data-card .card-content {
    position: relative;
    z-index: 1;
    display: flex;
    flex: 1;
    flex-direction: column;
    padding: 28px 30px 24px;
  }

  .app-data-card .card-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 14px;
    margin-bottom: 14px;
  }

  .app-data-card .card-tags {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .app-data-card .card-tag {
    display: inline-flex;
    max-width: 100%;
    align-items: center;
    gap: 7px;
    border: 0;
    border-radius: 999px;
    padding: 3px 13px 3px 10px;
    background: var(--dc-soft);
    color: var(--dc-muted);
    font-size: 13px;
    letter-spacing: 0.06em;
    line-height: 1.7;
    overflow-wrap: anywhere;
  }

  

  .app-data-card .card-code {
    padding: 3px 13px;
    background: color-mix(in srgb, var(--dc-accent) 14%, transparent);
    color: var(--dc-accent);
    font-weight: 700;
    letter-spacing: 0.1em;
  }

  

  .app-data-card .card-category {
    flex-shrink: 0;
    padding-top: 4px;
    color: var(--dc-accent);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.24em;
    text-transform: uppercase;
  }

  .app-data-card .card-title {
    margin: 0;
    overflow-wrap: anywhere;
    color: var(--dc-text);
    font-family: var(--dc-serif);
    font-size: 27px;
    font-weight: 700;
    line-height: 1.5;
    letter-spacing: 0.08em;
  }

  .app-data-card .card-english {
    margin-top: 6px;
    overflow-wrap: anywhere;
    color: var(--dc-muted);
    font-family: Georgia, "Times New Roman", serif;
    font-size: 18px;
    font-style: italic;
    line-height: 1.7;
  }

  .app-data-card .card-alias {
    margin-top: 6px;
    overflow-wrap: anywhere;
    color: var(--dc-muted);
    font-size: 16px;
    line-height: 1.8;
  }

  .app-data-card .card-meta {
    margin-top: 10px;
    overflow-wrap: anywhere;
    color: var(--dc-muted);
    font-size: 15px;
    line-height: 1.9;
    letter-spacing: 0.02em;
  }

  .app-data-card .card-meta.is-clamp {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
  }

  .app-data-card .card-meta-label {
    margin-right: 8px;
    color: var(--dc-text);
    font-weight: 600;
  }

  .app-data-card .card-footer {
    margin-top: auto;
    padding-top: 24px;
  }

  .app-data-card .card-footer-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
  }

  .app-data-card .card-footer-actions {
    padding-top: 2px;
  }

  .app-data-card .card-action {
    color: var(--dc-muted);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.2em;
    transition: color 180ms ease;
  }

  .app-data-card:hover .card-action {
    color: var(--dc-text);
  }

  .app-data-card .card-arrow {
    display: grid;
    width: 40px;
    height: 40px;
    flex-shrink: 0;
    place-items: center;
    border-radius: 50%;
    background: var(--dc-soft);
    color: var(--dc-muted);
    transition:
      background-color 180ms ease,
      color 180ms ease;
  }

  .app-data-card:hover .card-arrow {
    background: var(--dc-accent);
    color: var(--dc-on-accent);
  }

  .app-data-card .card-arrow svg {
    width: 18px;
    height: 18px;
    transition: transform 180ms var(--dc-ease);
  }

  .app-data-card:hover .card-arrow svg {
    transform: translateX(2px);
  }

  .app-data-card .card-sr {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }

  @media (max-width: 640px) {
    .app-data-card {
      border-radius: 24px;
    }

    .app-data-card .card-content {
      padding: 22px 22px 20px;
    }

    .app-data-card .card-title {
      font-size: 24px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .app-data-card,
    .app-data-card .card-arrow,
    .app-data-card .card-arrow svg,
    .app-data-card .card-action {
      transition: none;
    }

        .app-data-card:hover {
      transform: none;
    }
  }

  /* ===== 玻璃質感 ===== */
  .app-data-card.app-data-card {
    border: 1px solid rgb(255 255 255 / 0.55);
    background: color-mix(in srgb, var(--dc-surface) 70%, transparent);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.7),
      var(--dc-shadow);
    animation: dc-rise 480ms var(--dc-ease) backwards;
    transition:
      border-color 180ms ease,
      box-shadow 220ms ease,
      transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .app-data-card.app-data-card:hover {
    border-color: color-mix(in srgb, var(--dc-accent) 55%, white);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.8),
      0 28px 56px -34px rgb(70 62 55 / 0.45);
    transform: translateY(-3px);
  }

  .app-data-card.app-data-card:active {
    transform: scale(0.985);
  }

  .app-data-card .card-decoration {
    display: none;
  }

  .app-data-card .card-tag {
    background: color-mix(in srgb, var(--dc-soft) 60%, transparent);
    border: 1px solid rgb(255 255 255 / 0.4);
  }

  .app-data-card .card-code {
    background: color-mix(in srgb, var(--dc-accent) 14%, transparent);
  }

  .app-data-card .card-arrow {
    background: color-mix(in srgb, var(--dc-soft) 60%, transparent);
    border: 1px solid rgb(255 255 255 / 0.4);
  }

  :root[data-app-theme='dark'] .app-data-card.app-data-card {
    border-color: rgb(255 255 255 / 0.1);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.12),
      var(--dc-shadow);
  }

  :root[data-app-theme='dark'] .app-data-card.app-data-card:hover {
    border-color: color-mix(in srgb, var(--dc-accent) 60%, transparent);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.16),
      0 28px 56px -30px rgb(0 0 0 / 0.8);
  }

  :root[data-app-theme='dark'] .app-data-card .card-tag,
  :root[data-app-theme='dark'] .app-data-card .card-arrow {
    border-color: rgb(255 255 255 / 0.08);
  }

  @keyframes dc-rise {
    from {
      opacity: 0;
      transform: translateY(14px);
    }

    to {
      opacity: 1;
      transform: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .app-data-card.app-data-card {
      animation: none;
    }

    .app-data-card.app-data-card:hover,
    .app-data-card.app-data-card:active {
      transform: none;
    }
  }
      .app-data-card .card-top-right {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 10px;
  }

  .app-data-card .card-category {
    padding-top: 0;
  }

  .app-data-card .card-close {
    display: inline-flex;
    width: 32px;
    height: 32px;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    border: 1px solid rgb(255 255 255 / 0.55);
    border-radius: 50%;
    background: rgb(255 255 255 / 0.4);
    color: var(--dc-muted);
    font-size: 13px;
    cursor: pointer;
    transition:
      background-color 180ms ease,
      color 180ms ease,
      transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .app-data-card .card-close:hover {
    background: rgb(255 255 255 / 0.7);
    color: var(--dc-text);
    transform: rotate(90deg);
  }

  .app-data-card .card-close:active {
    transform: scale(0.9);
  }

  .app-data-card .card-close:focus-visible {
    outline: 2px solid var(--dc-accent);
    outline-offset: 3px;
  }

  :root[data-app-theme='dark'] .app-data-card .card-close {
    border-color: rgb(255 255 255 / 0.12);
    background: rgb(255 255 255 / 0.08);
  }

  :root[data-app-theme='dark'] .app-data-card .card-close:hover {
    background: rgb(255 255 255 / 0.16);
  }

  @media (prefers-reduced-motion: reduce) {
    .app-data-card .card-close:hover,
    .app-data-card .card-close:active {
      transform: none;
    }
  }
`;

function useDataCardStyles() {
  useEffect(() => {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement('style');

    style.id = STYLE_ID;
    style.textContent = DATA_CARD_STYLES;

    document.head.appendChild(style);
  }, []);
}

const DataCard = memo(function DataCard({
  item = {},
  onSelectItem,
  actions = null,
  onClose = null,
}) {
  useDataCardStyles();

  const hasActions = Boolean(actions);

    const content = useMemo(() => {
    const base = getCardContent(item);

    if (item?.category !== '精油') {
      return base;
    }

    return {
      ...base,
      tags: base.tags.filter(
        (tag) => tag.text !== '精油'
      ),
    };
  }, [item]);

  const handleClick = useCallback(() => {
    onSelectItem?.(item);
  }, [item, onSelectItem]);

  const handleKeyDown = useCallback(
    (event) => {
      if (
        event.key === 'Enter' ||
        event.key === ' '
      ) {
        event.preventDefault();
        onSelectItem?.(item);
      }
    },
    [item, onSelectItem]
  );

  return (
    <div
      onClick={handleClick}
      role={hasActions ? undefined : 'button'}
      tabIndex={hasActions ? undefined : 0}
      onKeyDown={hasActions ? undefined : handleKeyDown}
      aria-label={
        hasActions
          ? undefined
          : `查看${content.name}的詳細內容`
      }
      className="app-data-card"
    >
      <div
        aria-hidden="true"
        className="card-decoration"
      />

      <div className="card-content">
        <div className="card-top">
          <div className="card-tags">
            {content.tags.map((tag) =>
              tag.variant === 'code' ? (
                <span
                  key={`code-${tag.text}`}
                  className="card-tag card-code"
                >
                  <span className="card-sr">國際代碼：</span>

                  {tag.text}
                </span>
              ) : (
                <span
                  key={`tag-${tag.text}`}
                  className="card-tag"
                >
                  {tag.text}
                </span>
              )
            )}

                        {content.tags.length === 0 &&
              item?.category !== '精油' && (
                <span className="card-tag">本草與芳香</span>
              )}
          </div>

                    <div className="card-top-right">
            {content.categoryLabel && (
              <span className="card-category">
                {content.categoryLabel}
              </span>
            )}

            {onClose && (
              <button
                type="button"
                className="card-close"
                aria-label="關閉圖卡"
                onClick={(event) => {
                  event.stopPropagation();
                  onClose();
                }}
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <div>
          <h3 className="card-title">{content.name}</h3>

          {content.lines.map((line, index) => {
            const key = `${line.type}-${index}`;

            if (line.type === 'english') {
              return (
                <div key={key} className="card-english">
                  {line.text}
                </div>
              );
            }

            if (line.type === 'plain') {
              return (
                <div key={key} className="card-alias">
                  {line.text}
                </div>
              );
            }

            return (
              <div key={key} className="card-meta is-clamp">
                {line.label && (
                  <span className="card-meta-label">
                    {line.label}
                  </span>
                )}

                {line.text}
              </div>
            );
          })}
        </div>

                {(hasActions || !onClose) && (
        <div className="card-footer">
          {hasActions ? (
            <div
              className="card-footer-actions"
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => event.stopPropagation()}
            >
              {actions}
            </div>
          ) : (
            <div className="card-footer-inner">
              <span className="card-action">查看詳情</span>

              <span aria-hidden="true" className="card-arrow">
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 10h12M11 5l5 5-5 5" />
                </svg>
              </span>
                        </div>
          )}
        </div>
        )}
      </div>
    </div>
  );
});

export default DataCard;