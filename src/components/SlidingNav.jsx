import React, { useLayoutEffect, useRef, useState } from 'react';

export default function SlidingNav({
  items,
  activeKey,
  onSelect,
  className = '',
  chipClassName = '',
  indicatorClassName = '',
  ariaLabel = '分類',
}) {
  const navRef = useRef(null);
  const chipRefs = useRef({});
  const [box, setBox] = useState({ left: 0, width: 0, ready: false });
  const itemKey = items
    .map((item) => `${item.key}:${item.count ?? ''}`)
    .join('|');

  useLayoutEffect(() => {
    const measure = () => {
      const chip = chipRefs.current[String(activeKey)];
      const nav = navRef.current;

      if (!chip || !nav) return;

      setBox({
        left: chip.offsetLeft,
        width: chip.offsetWidth,
        ready: true,
      });

      nav.scrollTo({
        left: chip.offsetLeft - (nav.clientWidth - chip.offsetWidth) / 2,
        behavior: 'smooth',
      });
    };

    measure();
    window.addEventListener('resize', measure);

    return () => window.removeEventListener('resize', measure);
  }, [activeKey, itemKey]);

  return (
    <nav className={className} aria-label={ariaLabel} ref={navRef}>
      <span
        aria-hidden="true"
        className={`${indicatorClassName}${box.ready ? ' is-ready' : ''}`}
        style={{
          width: box.width,
          transform: `translateX(${box.left}px)`,
        }}
      />

      {items.map((item) => (
        <button
          key={item.key || 'all'}
          type="button"
          ref={(node) => {
            chipRefs.current[String(item.key)] = node;
          }}
          aria-pressed={activeKey === item.key}
          className={`${chipClassName}${activeKey === item.key ? ' is-active' : ''}`}
          onClick={() => onSelect(item.key)}
        >
          {item.label}
          
        </button>
      ))}
    </nav>
  );
}