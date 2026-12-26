import React, { useEffect, useMemo } from 'react';

const OTHER_CATEGORY = '其他';
const STYLE_ID = 'other-category-view-styles';

const OTHER_VIEW_STYLES = `
  .other-view {
    --view-surface: var(--home-surface, #faf8f5);
    --view-soft: var(--home-soft, #ebe6e0);
    --view-text: var(--home-text, #3f4642);
    --view-muted: var(--home-muted, #7d827c);
    --view-border: var(--home-border, #ddd7cf);
    --view-accent: var(--home-accent, #66786c);
    --view-on-accent: var(--home-on-accent, #faf8f5);
    --view-shadow: var(--home-shadow, 0 24px 56px -40px rgb(70 62 55 / 35%));
    --view-serif: "Noto Serif TC", "Source Han Serif TC", "Songti TC", "PMingLiU", serif;
    --view-ease: cubic-bezier(0.2, 0.7, 0.2, 1);

    color: var(--view-text);
  }

  .other-view,
  .other-view *,
  .other-view *::before,
  .other-view *::after {
    box-sizing: border-box;
  }

  .other-view .view-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 22px;
  }

  @media (min-width: 768px) {
    .other-view .view-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 24px;
    }
  }

  .other-view .entry-card {
    position: relative;
    isolation: isolate;
    display: flex;
    height: 100%;
    min-width: 0;
    flex-direction: column;
    overflow: hidden;
    border: 1px solid var(--view-border);
    border-radius: 28px;
    background: var(--view-surface);
    box-shadow: var(--view-shadow);
    padding: 0;
    color: var(--view-text);
    font: inherit;
    text-align: left;
    cursor: pointer;
    transition:
      border-color 180ms ease,
      transform 220ms var(--view-ease);
  }

  .other-view .entry-card:hover {
    border-color: var(--view-accent);
    transform: translateY(-2px);
  }

  .other-view .entry-card:focus-visible {
    outline: 2px solid var(--view-accent);
    outline-offset: 4px;
  }

  .other-view .entry-decoration {
    position: absolute;
    top: -90px;
    right: -70px;
    z-index: 0;
    width: 240px;
    height: 240px;
    border-radius: 50%;
    background: color-mix(in srgb, var(--view-accent) 9%, transparent);
    pointer-events: none;
  }

  .other-view .entry-content {
    position: relative;
    z-index: 1;
    display: flex;
    flex: 1;
    flex-direction: column;
    padding: 28px 30px 24px;
  }

  .other-view .entry-tags {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-bottom: 14px;
  }

  .other-view .entry-tag {
    display: inline-flex;
    max-width: 100%;
    align-items: center;
    gap: 7px;
    border: 0;
    border-radius: 999px;
    padding: 3px 13px 3px 10px;
    background: var(--view-soft);
    color: var(--view-muted);
    font-size: 13px;
    letter-spacing: 0.06em;
    line-height: 1.7;
    overflow-wrap: anywhere;
  }

  .other-view .entry-tag::before {
    width: 6px;
    height: 6px;
    flex-shrink: 0;
    border-radius: 50%;
    background: var(--view-muted);
    opacity: 0.5;
    content: "";
  }

  .other-view .entry-title {
    margin: 0;
    overflow-wrap: anywhere;
    color: var(--view-text);
    font-family: var(--view-serif);
    font-size: 27px;
    font-weight: 700;
    line-height: 1.5;
    letter-spacing: 0.08em;
  }

  .other-view .entry-type {
    margin: 8px 0 0;
    overflow-wrap: anywhere;
    color: var(--view-accent);
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.08em;
    line-height: 1.8;
  }

  .other-view .entry-description {
    display: -webkit-box;
    margin: 10px 0 0;
    overflow: hidden;
    color: var(--view-muted);
    font-size: 15px;
    line-height: 1.9;
    letter-spacing: 0.02em;
    overflow-wrap: anywhere;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
  }

  .other-view .entry-footer {
    margin-top: auto;
    padding-top: 24px;
  }

  .other-view .entry-footer-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
  }

  .other-view .entry-action {
    color: var(--view-muted);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.2em;
    transition: color 180ms ease;
  }

  .other-view .entry-card:hover .entry-action {
    color: var(--view-text);
  }

  .other-view .entry-arrow {
    display: grid;
    width: 40px;
    height: 40px;
    flex-shrink: 0;
    place-items: center;
    border-radius: 50%;
    background: var(--view-soft);
    color: var(--view-muted);
    transition:
      background-color 180ms ease,
      color 180ms ease;
  }

  .other-view .entry-card:hover .entry-arrow {
    background: var(--view-accent);
    color: var(--view-on-accent);
  }

  .other-view .entry-arrow svg {
    width: 18px;
    height: 18px;
    transition: transform 180ms var(--view-ease);
  }

  .other-view .entry-card:hover .entry-arrow svg {
    transform: translateX(2px);
  }

  .other-view .view-empty {
    border-radius: 28px;
    background: var(--view-soft);
    color: var(--view-muted);
    padding: 64px 24px;
    text-align: center;
    font-size: 17px;
    line-height: 1.9;
  }

  @media (max-width: 640px) {
    .other-view .entry-card {
      border-radius: 24px;
    }

    .other-view .entry-content {
      padding: 22px 22px 20px;
    }

    .other-view .entry-title {
      font-size: 24px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .other-view .entry-card,
    .other-view .entry-arrow,
    .other-view .entry-arrow svg,
    .other-view .entry-action {
      transition: none;
    }

    .other-view .entry-card:hover {
      transform: none;
    }
  }
`;

function useOtherViewStyles() {
  useEffect(() => {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement('style');

    style.id = STYLE_ID;
    style.textContent = OTHER_VIEW_STYLES;

    document.head.appendChild(style);
  }, []);
}

const getCreatedTime = (item) => {
  const value = item?.createdAt;

  if (typeof value === 'number') {
    return value;
  }

  if (
    value &&
    typeof value.toMillis === 'function'
  ) {
    return value.toMillis();
  }

  if (value instanceof Date) {
    return value.getTime();
  }

  if (typeof value === 'string') {
    const parsed = Date.parse(value);

    return Number.isNaN(parsed)
      ? 0
      : parsed;
  }

  return 0;
};

function EntryCard({
  item,
  onClick,
}) {
  const tags = [
    item?.tag || item?.type,
    item?.alias,
  ].filter(Boolean);

  return (
    <button
      type="button"
      onClick={onClick}
      className="entry-card"
      aria-label={`查看${item?.name || '未命名資料'}的詳細內容`}
    >
      <div
        aria-hidden="true"
        className="entry-decoration"
      />

      <div className="entry-content">
        <div className="entry-tags">
          {tags.length > 0 ? (
            tags.map((tag, index) => (
              <span
                key={`${tag}-${index}`}
                className="entry-tag"
              >
                {tag}
              </span>
            ))
          ) : (
            <span className="entry-tag">名詞材料</span>
          )}
        </div>

        <h4 className="entry-title">
          {item?.name || '未命名資料'}
        </h4>

        {item?.type && (
          <p className="entry-type">{item.type}</p>
        )}

        {item?.description && (
          <p className="entry-description">
            {item.description}
          </p>
        )}

        <div className="entry-footer">
          <div className="entry-footer-inner">
            <span className="entry-action">查看詳情</span>

            <span
              aria-hidden="true"
              className="entry-arrow"
            >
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
        </div>
      </div>
    </button>
  );
}

export default function OtherCategoryView({
  allData,
  onSelectItem,
}) {
  useOtherViewStyles();

  const otherItems = useMemo(() => {
    return (allData || [])
      .filter(
        (item) =>
          item &&
          item.category === OTHER_CATEGORY &&
          item.name
      )
      .sort((a, b) => {
        const timeA = getCreatedTime(a);
        const timeB = getCreatedTime(b);

        if (timeA !== timeB) {
          return timeB - timeA;
        }

        return String(a.name).localeCompare(
          String(b.name),
          'zh-Hant'
        );
      });
  }, [allData]);

  return (
    <div className="other-view">
      {otherItems.length > 0 ? (
        <div className="view-grid">
          {otherItems.map((item, index) => (
            <EntryCard
              key={
                item.id ||
                item.entryKey ||
                `${item.category}-${item.name}-${index}`
              }
              item={item}
              onClick={() => {
                if (
                  typeof onSelectItem === 'function'
                ) {
                  onSelectItem(item);
                }
              }}
            />
          ))}
        </div>
      ) : (
        <div className="view-empty">
          目前還沒有名詞材料資料。
        </div>
      )}
    </div>
  );
}