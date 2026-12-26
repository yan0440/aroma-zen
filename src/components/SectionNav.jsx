import React, { useEffect, useRef, useState } from 'react';

export default function SectionNav({
  items,
  scrollRef,
  onJump,
  classPrefix,
  idPrefix,
  ariaLabel = '內容導覽',
}) {
  const sectionPrefix = idPrefix || `${classPrefix}-sec-`;
  const itemKey = items.map((entry) => entry.id).join('|');
  const [activeId, setActiveId] = useState(items[0]?.id || '');
  const [box, setBox] = useState({ left: 0, width: 0, ready: false });
  const navRef = useRef(null);
  const chipRefs = useRef({});
  const lockRef = useRef(false);
  const lockTimerRef = useRef(0);

  useEffect(() => {
    const root = scrollRef.current;

    if (!root || items.length === 0) return undefined;

    let frame = 0;

    const update = () => {
      frame = 0;

      if (lockRef.current) return;

      const rootTop = root.getBoundingClientRect().top;
      let current = items[0].id;

      for (const entry of items) {
        const element = document.getElementById(`${sectionPrefix}${entry.id}`);

        if (!element) continue;

        if (element.getBoundingClientRect().top - rootTop <= 140) {
          current = entry.id;
        }
      }

      if (root.scrollTop + root.clientHeight >= root.scrollHeight - 4) {
        current = items[items.length - 1].id;
      }

      setActiveId(current);
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    root.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      root.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemKey, scrollRef, sectionPrefix]);

  useEffect(() => {
    const measure = () => {
      const chip = chipRefs.current[activeId];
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
  }, [activeId, itemKey]);

  useEffect(() => () => window.clearTimeout(lockTimerRef.current), []);

  const handleClick = (id) => {
    setActiveId(id);
    lockRef.current = true;
    window.clearTimeout(lockTimerRef.current);
    lockTimerRef.current = window.setTimeout(() => {
      lockRef.current = false;
    }, 800);
    onJump(id);
  };

  return (
    <nav className={`${classPrefix}-nav`} aria-label={ariaLabel} ref={navRef}>
      <span
        aria-hidden="true"
        className={`${classPrefix}-nav-indicator${box.ready ? ' is-ready' : ''}`}
        style={{ width: box.width, transform: `translateX(${box.left}px)` }}
      />

      {items.map((entry) => (
        <button
          key={entry.id}
          type="button"
          ref={(node) => {
            chipRefs.current[entry.id] = node;
          }}
          className={`${classPrefix}-nav-chip${
            activeId === entry.id ? ' is-active' : ''
          }`}
          aria-current={activeId === entry.id ? 'true' : undefined}
          onClick={() => handleClick(entry.id)}
        >
          {entry.label}
        </button>
      ))}
    </nav>
  );
}