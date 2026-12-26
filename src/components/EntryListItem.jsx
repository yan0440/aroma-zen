import React, { useEffect } from 'react';
import { getCategoryLabel } from '../config/categories';
import { getCardContent } from '../utils/cardContent';

const STYLE_ID = 'entry-list-item-styles';

const ENTRY_STYLES = `
  .entry-row {
    --er-surface: var(--home-surface, #faf8f5);
    --er-soft: var(--home-soft, #ebe6e0);
    --er-text: var(--home-text, #3f4642);
    --er-muted: var(--home-muted, #7d827c);
    --er-border: var(--home-border, #ddd7cf);
    --er-accent: var(--home-accent, #66786c);
    --er-on-accent: var(--home-on-accent, #faf8f5);
    --er-shadow: var(--home-shadow, 0 24px 56px -40px rgb(70 62 55 / 35%));
    --er-serif: "Noto Serif TC", "Source Han Serif TC", "Songti TC", "PMingLiU", serif;
    --er-ease: cubic-bezier(0.2, 0.7, 0.2, 1);

    display: flex;
    width: 100%;
    align-items: center;
    gap: 20px;
    border: 1px solid var(--er-border);
    border-radius: 26px;
    padding: 22px 26px 22px 30px;
    background: var(--er-surface);
    box-shadow: var(--er-shadow);
    color: var(--er-text);
    font: inherit;
    text-align: left;
    cursor: pointer;
    transition:
      border-color 180ms ease,
      transform 180ms var(--er-ease);
  }

  .entry-row,
  .entry-row *,
  .entry-row *::before,
  .entry-row *::after {
    box-sizing: border-box;
  }

  .entry-row:hover {
    border-color: var(--er-accent);
  }

  .entry-row:active {
    transform: scale(0.995);
  }

  .entry-row:focus-visible {
    outline: 2px solid var(--er-accent);
    outline-offset: 3px;
  }

  .entry-row .entry-main {
    min-width: 0;
    flex: 1;
  }

  .entry-row .entry-tags {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
  }

  .entry-row .entry-tag,
  .entry-row .entry-code {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    border: 0;
    border-radius: 999px;
    padding: 3px 13px 3px 10px;
    background: var(--er-soft);
    color: var(--er-muted);
    font-size: 13px;
    letter-spacing: 0.06em;
    line-height: 1.7;
  }

  .entry-row .entry-tag::before {
    width: 6px;
    height: 6px;
    flex-shrink: 0;
    border-radius: 50%;
    background: var(--er-muted);
    opacity: 0.5;
    content: "";
  }

  .entry-row .entry-code {
    padding: 3px 13px;
    background: color-mix(in srgb, var(--er-accent) 12%, transparent);
    color: var(--er-accent);
    font-weight: 700;
    letter-spacing: 0.1em;
  }

  .entry-row .entry-headline {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 14px;
  }

  .entry-row .entry-name {
    margin: 0;
    color: var(--er-text);
    font-family: var(--er-serif);
    font-size: 23px;
    font-weight: 700;
    line-height: 1.6;
    letter-spacing: 0.06em;
    overflow-wrap: anywhere;
  }

  .entry-row .entry-english {
    color: var(--er-muted);
    font-family: Georgia, "Times New Roman", serif;
    font-size: 17px;
    font-style: italic;
    line-height: 1.7;
    overflow-wrap: anywhere;
  }

  .entry-row .entry-line {
    margin: 4px 0 0;
    color: var(--er-muted);
    font-size: 16px;
    line-height: 1.9;
    letter-spacing: 0.02em;
    overflow-wrap: anywhere;
  }

  .entry-row .entry-line--clamp {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }

  .entry-row .entry-label {
    margin-right: 8px;
    color: var(--er-text);
    font-weight: 600;
  }

  .entry-row .entry-arrow {
    display: grid;
    width: 42px;
    height: 42px;
    flex-shrink: 0;
    place-items: center;
    border-radius: 50%;
    background: var(--er-soft);
    color: var(--er-muted);
    transition:
      background-color 180ms ease,
      color 180ms ease,
      transform 180ms var(--er-ease);
  }

  .entry-row:hover .entry-arrow {
    background: var(--er-accent);
    color: var(--er-on-accent);
    transform: translateX(2px);
  }

  .entry-row .entry-sr {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }

  @media (max-width: 640px) {
    .entry-row {
      gap: 12px;
      border-radius: 22px;
      padding: 18px 18px 18px 20px;
    }

    .entry-row .entry-name {
      font-size: 21px;
    }

    .entry-row .entry-arrow {
      width: 36px;
      height: 36px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .entry-row,
    .entry-row .entry-arrow {
      transition: none;
    }
  }
`;

function useEntryStyles() {
  useEffect(() => {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement('style');

    style.id = STYLE_ID;
    style.textContent = ENTRY_STYLES;

    document.head.appendChild(style);
  }, []);
}

export default function EntryListItem({
  item,
  onSelectItem,
}) {
  useEntryStyles();

  const content = getCardContent(item);

  const englishLine = content.lines.find(
    (line) => line.type === 'english'
  );

  const detailLines = content.lines.filter(
    (line) => line.type !== 'english'
  );

  const hasTags = content.tags.length > 0;

  return (
    <button
      type="button"
      onClick={() => onSelectItem(item)}
      aria-label={`查看${content.name}的詳細內容`}
      className="entry-row"
    >
      <div className="entry-main">
        <div className="entry-tags">
          {hasTags ? (
            content.tags.map((tag) =>
              tag.variant === 'code' ? (
                <span
                  key={`code-${tag.text}`}
                  className="entry-code"
                >
                  <span className="entry-sr">國際代碼：</span>

                  {tag.text}
                </span>
              ) : (
                <span
                  key={`tag-${tag.text}`}
                  className="entry-tag"
                >
                  {tag.text}
                </span>
              )
            )
          ) : (
            <span className="entry-tag">
              {getCategoryLabel(item.category)}
            </span>
          )}
        </div>

        <div className="entry-headline">
          <h3 className="entry-name">{content.name}</h3>

          {englishLine && (
            <span className="entry-english">
              {englishLine.text}
            </span>
          )}
        </div>

        {detailLines.map((line, index) => {
          const key = `${line.type}-${index}`;

          if (line.type === 'plain') {
            return (
              <p key={key} className="entry-line">
                {line.text}
              </p>
            );
          }

          return (
            <p
              key={key}
              className="entry-line entry-line--clamp"
            >
              {line.label && (
                <span className="entry-label">{line.label}</span>
              )}

              {line.text}
            </p>
          );
        })}
      </div>

      <span aria-hidden="true" className="entry-arrow">
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </button>
  );
}