import React, { useEffect, useRef, useState } from 'react';
import { AppUpdateSettings } from './AppUpdates';


const GROUPS = [
  {
    key: 'theme',
    title: '外觀模式',
    options: [
      { value: 'light', label: '白天' },
      { value: 'dark', label: '夜晚' },
      { value: 'system', label: '跟隨系統' },
    ],
  },
  {
    key: 'view',
    title: '顯示方式',
    options: [
      { value: 'grid', label: '圖卡' },
      { value: 'list', label: '列表' },
    ],
  },
];

const UI_MODE_KEY = 'herbal-encyclopedia-ui-mode';

const UI_MODE_OPTIONS = [
  { value: 'glass', label: '玻璃' },
  { value: '2d', label: '2D' },
];

function detectLowPower() {
  if (typeof window === 'undefined') return false;

  const query = (text) =>
    typeof window.matchMedia === 'function' &&
    window.matchMedia(text).matches;

  const cores = window.navigator.hardwareConcurrency;
  const memory = window.navigator.deviceMemory;

  return Boolean(
    query('(prefers-reduced-motion: reduce)') ||
      query('(prefers-reduced-transparency: reduce)') ||
      (cores && cores <= 4) ||
      (memory && memory <= 4)
  );
}

function readUiMode() {
  try {
    const saved = window.localStorage.getItem(UI_MODE_KEY);

    if (saved === '2d' || saved === 'glass') {
      return saved;
    }
  } catch {
    // 讀不到時改用自動判斷
  }

  return detectLowPower() ? '2d' : 'glass';
}

const SETTINGS_STYLES = `
  dialog.settings-dialog {
    --set-surface: #faf8f5;
    --set-soft: #ebe6e0;
    --set-text: #3f4642;
    --set-muted: #7d827c;
    --set-border: #ddd7cf;
    --set-accent: #66786c;
    --set-on-accent: #faf8f5;
    --set-accent-wash: color-mix(in srgb, var(--set-accent) 9%, transparent);
    --set-shadow: 0 32px 80px -36px rgb(70 62 55 / 55%);
    --set-serif: "Noto Serif TC", "Source Han Serif TC", "Songti TC", "PMingLiU", serif;
    --set-ease: cubic-bezier(0.2, 0.7, 0.2, 1);

    position: fixed;
    inset: 0;
    width: min(520px, calc(100vw - 32px));
    max-width: none;
    max-height: min(86dvh, 760px);
    margin: auto;
    overflow-y: auto;
    border: 1px solid var(--set-border);
    border-radius: 32px;
    padding: 40px 36px 32px;
    background:
      linear-gradient(
        160deg,
        var(--set-accent-wash) 0%,
        transparent 55%
      ),
      var(--set-surface);
    box-shadow: var(--set-shadow);
    color: var(--set-text);
    color-scheme: light;
    scrollbar-width: thin;
    scrollbar-color: var(--set-border) transparent;
  }

  :root[data-app-theme='dark'] dialog.settings-dialog {
    --set-surface: #2e3233;
    --set-soft: #373c3c;
    --set-text: #e6e2db;
    --set-muted: #a3a8a1;
    --set-border: #454a49;
    --set-accent: #9db0a2;
    --set-on-accent: #26292a;
    --set-shadow: 0 32px 80px -30px rgb(0 0 0 / 80%);

    color-scheme: dark;
  }

  dialog.settings-dialog,
  dialog.settings-dialog *,
  dialog.settings-dialog *::before,
  dialog.settings-dialog *::after {
    box-sizing: border-box;
  }

  dialog.settings-dialog:not([open]) {
    display: none;
  }

  dialog.settings-dialog[open] {
    animation: settings-rise 320ms var(--set-ease) both;
  }

  dialog.settings-dialog::backdrop {
    background: rgb(40 44 42 / 38%);
    -webkit-backdrop-filter: blur(6px);
    backdrop-filter: blur(6px);
  }

  @keyframes settings-rise {
    from {
      opacity: 0;
      transform: translateY(14px) scale(0.98);
    }

    to {
      opacity: 1;
      transform: none;
    }
  }

  .settings-dialog .settings-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
  }

  .settings-dialog .settings-eyebrow {
    margin: 0 0 10px;
    color: var(--set-accent);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.34em;
  }

  .settings-dialog .settings-title {
    margin: 0;
    color: var(--set-text);
    font-family: var(--set-serif);
    font-size: 32px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: 0.12em;
  }

  .settings-dialog .settings-description {
    margin: 12px 0 0;
    color: var(--set-muted);
    font-size: 15px;
    line-height: 1.9;
    letter-spacing: 0.03em;
  }

  .settings-dialog .settings-close {
    display: inline-flex;
    min-height: 40px;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--set-border);
    border-radius: 999px;
    padding: 6px 18px;
    background: var(--set-surface);
    color: var(--set-text);
    font: inherit;
    font-size: 14px;
    letter-spacing: 0.08em;
    cursor: pointer;
    transition:
      background-color 180ms ease,
      border-color 180ms ease,
      transform 180ms var(--set-ease);
  }

  .settings-dialog .settings-close:hover {
    border-color: var(--set-accent);
    background: var(--set-soft);
  }

  .settings-dialog .settings-close:active {
    transform: scale(0.97);
  }

  .settings-dialog .settings-close:focus-visible {
    outline: 2px solid var(--set-accent);
    outline-offset: 3px;
  }

  .settings-dialog .settings-groups {
    display: grid;
    gap: 28px;
    margin-top: 32px;
  }

  .settings-dialog .settings-group {
    min-width: 0;
    margin: 0;
    border: 0;
    padding: 0;
  }

  .settings-dialog .settings-legend {
    margin-bottom: 12px;
    padding: 0;
    color: var(--set-muted);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.18em;
  }

  .settings-dialog .settings-options {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .settings-dialog .settings-choice {
    position: relative;
    display: inline-flex;
    cursor: pointer;
  }

  .settings-dialog .settings-choice input {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    opacity: 0;
    clip: rect(0 0 0 0);
  }

  .settings-dialog .settings-choice span {
    display: inline-flex;
    min-height: 42px;
    align-items: center;
    border-radius: 999px;
    padding: 8px 22px;
    background: var(--set-soft);
    color: var(--set-muted);
    font-size: 16px;
    letter-spacing: 0.08em;
    line-height: 1.5;
    transition:
      background-color 160ms ease,
      color 160ms ease;
  }

  .settings-dialog .settings-choice:hover span {
    color: var(--set-text);
  }

  .settings-dialog .settings-choice input:checked + span {
    background: var(--set-accent);
    color: var(--set-on-accent);
    font-weight: 600;
  }

  .settings-dialog .settings-choice input:focus-visible + span {
    outline: 2px solid var(--set-accent);
    outline-offset: 3px;
  }

  .settings-dialog .settings-extra {
    margin-top: 28px;
  }

  @media (max-width: 480px) {
    dialog.settings-dialog {
      border-radius: 26px;
      padding: 30px 22px 24px;
    }

    .settings-dialog .settings-title {
      font-size: 28px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    dialog.settings-dialog[open] {
      animation: none;
    }

    .settings-dialog .settings-close,
    .settings-dialog .settings-choice span {
      transition: none;
    }
  }
`;

export default function AppearanceSettings({
  open,
  onClose,
  appearance,
  onChange,
}) {
  const dialogRef = useRef(null);
  const [uiMode, setUiMode] = useState(readUiMode);

    useEffect(() => {
    document.documentElement.dataset.appUi = uiMode;
  }, [uiMode]);

  const handleUiModeChange = (value) => {
    setUiMode(value);

    try {
      window.localStorage.setItem(UI_MODE_KEY, value);
    } catch {
      // 忽略無法寫入的情況
    }
  };
  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      id="appearance-settings"
      className="settings-dialog"
      aria-labelledby="appearance-settings-title"
      aria-describedby="appearance-settings-description"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;

        const bounds =
          event.currentTarget.getBoundingClientRect();

        const outside =
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom;

        if (outside) {
          onClose();
        }
      }}
    >
      <style>{SETTINGS_STYLES}</style>

      <div className="settings-head">
        <div>
          <p className="settings-eyebrow">PREFERENCES</p>

          <h2
            id="appearance-settings-title"
            className="settings-title"
          >
            設定
          </h2>

          <p
            id="appearance-settings-description"
            className="settings-description"
          >
            變更會立即套用，並記住於此瀏覽器。
          </p>
        </div>

        <button
          type="button"
          className="settings-close"
          onClick={onClose}
          autoFocus
        >
          關閉
        </button>
      </div>

      <div className="settings-groups">
        {GROUPS.map((group) => (
          <fieldset key={group.key} className="settings-group">
            <legend className="settings-legend">
              {group.title}
            </legend>

            <div className="settings-options">
              {group.options.map((option) => (
                <label
                  key={option.value}
                  className="settings-choice"
                >
                  <input
                    type="radio"
                    name={`appearance-${group.key}`}
                    value={option.value}
                    checked={
                      appearance[group.key] === option.value
                    }
                    onChange={() => {
                      onChange(group.key, option.value);
                    }}
                  />

                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>

        <fieldset className="settings-group">
          <legend className="settings-legend">介面質感</legend>

          <div className="settings-options">
            {UI_MODE_OPTIONS.map((option) => (
              <label key={option.value} className="settings-choice">
                <input
                  type="radio"
                  name="appearance-ui"
                  value={option.value}
                  checked={uiMode === option.value}
                  onChange={() => handleUiModeChange(option.value)}
                />

                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

      <div className="settings-extra">
        <AppUpdateSettings />
      </div>
    </dialog>
  );
}