import React, { useMemo, useRef, useState } from 'react';

export default function AcupointAtlasPage({ initialCode = '', onClose }) {
  const iframeRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  const src = useMemo(
    () => `${import.meta.env.BASE_URL}atlas/index.html`,
    []
  );

  const applyCode = () => {
    const code = String(initialCode || '').trim();
    if (!code) return;

    try {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;

      const input = win.document.getElementById('q');

      if (input) {
        const setter = Object.getOwnPropertyDescriptor(
          win.HTMLInputElement.prototype,
          'value'
        ).set;

        setter.call(input, code);
        input.dispatchEvent(new win.Event('input', { bubbles: true }));
      }

      if (typeof win.select === 'function') {
        win.select(code);
      }
    } catch (error) {
      console.warn('無法操作地圖頁面：', error);
    }
  };

  const handleLoad = () => {
    setLoaded(true);
    window.setTimeout(applyCode, 300);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      style={{ backgroundColor: 'var(--app-bg)', color: 'var(--app-text)' }}
    >
      <div
        className="flex h-14 shrink-0 items-center gap-3 border-b px-4"
        style={{ borderColor: 'var(--app-border)' }}
      >
        <button
          type="button"
          onClick={onClose}
          className="appearance-button px-4 py-2 text-[15px]"
        >
          返回
        </button>

        <span className="text-[14px] opacity-70">
          穴道地圖{initialCode ? `：${initialCode}` : ''}
        </span>
      </div>

      <div className="relative flex-1">
        {!loaded && (
          <p className="absolute inset-0 grid place-items-center text-[14px] opacity-60">
            載入中...
          </p>
        )}

        <iframe
          ref={iframeRef}
          title="穴道地圖"
          src={src}
          onLoad={handleLoad}
          className="h-full w-full border-0"
        />
      </div>
    </div>
  );
}