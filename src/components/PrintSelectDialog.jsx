import React, { useEffect, useMemo, useRef, useState } from 'react';

const DIALOG_STYLES = `
  .psd-backdrop {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: rgb(7 16 11 / 60%);
  }

  .psd-box {
    display: flex;
    width: min(560px, 100%);
    max-height: min(86dvh, 720px);
    flex-direction: column;
    overflow: hidden;
    border: 1px solid var(--app-border, #dce2d7);
    border-radius: 20px;
    background: var(--app-surface, #fffdf8);
    color: var(--app-text, #283c32);
    box-shadow: 0 24px 80px rgb(0 0 0 / 25%);
  }

  .psd-head {
    border-bottom: 1px solid var(--app-border, #dce2d7);
    padding: 18px 22px;
  }

  .psd-title {
    margin: 0;
    font-size: 17px;
    font-weight: 600;
  }

  .psd-hint {
    margin: 6px 0 0;
    color: var(--app-muted, #657565);
    font-size: 13px;
    line-height: 1.7;
  }

  .psd-tools {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    border-bottom: 1px solid var(--app-border, #dce2d7);
    padding: 10px 22px;
  }

  .psd-list {
    min-height: 0;
    flex: 1;
    overflow-y: auto;
    padding: 10px 14px;
  }

  .psd-row-wrap {
    display: flex;
    align-items: center;
    gap: 2px;
  }

  .psd-toggle {
    display: grid;
    width: 28px;
    height: 28px;
    flex-shrink: 0;
    place-items: center;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--app-muted, #657565);
    font-size: 13px;
    cursor: pointer;
  }

  .psd-toggle:hover {
    background: var(--app-surface-soft, #f0f3eb);
    color: var(--app-text, #283c32);
  }

  .psd-toggle-spacer {
    width: 28px;
    flex-shrink: 0;
  }

  .psd-row {
    display: flex;
    min-width: 0;
    flex: 1;
    align-items: center;
    gap: 8px;
    border-radius: 10px;
    padding: 7px 8px;
    cursor: pointer;
    font-size: 14px;
    line-height: 1.6;
  }

  .psd-row:hover {
    background: var(--app-surface-soft, #f0f3eb);
  }

  .psd-row input {
    flex-shrink: 0;
    accent-color: #527565;
  }

  .psd-badge {
    flex-shrink: 0;
    border-radius: 6px;
    padding: 1px 7px;
    background: var(--app-selected, #e3ebdf);
    color: var(--app-selected-text, #2f4c3b);
    font-size: 11px;
    font-weight: 600;
  }

  .psd-label {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .psd-foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    border-top: 1px solid var(--app-border, #dce2d7);
    padding: 14px 22px;
  }

  .psd-count {
    margin-right: auto;
    color: var(--app-muted, #657565);
    font-size: 12px;
  }

  .psd-btn {
    min-height: 38px;
    border: 1px solid var(--app-border, #dce2d7);
    border-radius: 10px;
    padding: 7px 14px;
    background: var(--app-surface, #fffdf8);
    color: var(--app-text, #283c32);
    font-size: 13px;
    cursor: pointer;
  }

  .psd-btn:hover {
    border-color: var(--app-accent, #405e4c);
    background: var(--app-surface-soft, #f0f3eb);
  }

  .psd-btn:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  .psd-btn-primary {
    border-color: var(--app-accent, #405e4c);
    background: var(--app-accent, #405e4c);
    color: var(--app-bg, #fdfbf7);
  }

  .psd-btn-primary:hover {
    background: var(--app-accent, #405e4c);
    opacity: 0.9;
  }
`;

function collectIds(node, out = []) {
  out.push(node.id);

  (node.children || []).forEach((child) =>
    collectIds(child, out)
  );

  return out;
}

function collectParentIds(node, out = []) {
  if (node.children && node.children.length > 0) {
    out.push(node.id);

    node.children.forEach((child) =>
      collectParentIds(child, out)
    );
  }

  return out;
}

function TreeNode({
  node,
  level,
  selected,
  expanded,
  onToggle,
  onToggleExpand,
}) {
  const checkboxRef = useRef(null);

  const ids = collectIds(node);
  const count = ids.filter((id) => selected.has(id)).length;
  const checked = count === ids.length;
  const partial = count > 0 && !checked;

  const hasChildren = (node.children || []).length > 0;
  const isOpen = hasChildren && expanded.has(node.id);

  useEffect(() => {
    if (checkboxRef.current) {
      checkboxRef.current.indeterminate = partial;
    }
  }, [partial]);

  return (
    <div>
      <div
        className="psd-row-wrap"
        style={{ paddingLeft: Math.min(level, 5) * 18 }}
      >
        {hasChildren ? (
          <button
            type="button"
            className="psd-toggle"
            aria-expanded={isOpen}
            aria-label={isOpen ? '收合章節' : '展開章節'}
            onClick={() => onToggleExpand(node.id)}
          >
            {isOpen ? '▾' : '▸'}
          </button>
        ) : (
          <span className="psd-toggle-spacer" aria-hidden="true" />
        )}

        <label className="psd-row">
          <input
            ref={checkboxRef}
            type="checkbox"
            checked={checked}
            onChange={() => onToggle(ids, checked)}
          />

          {node.badge && (
            <span className="psd-badge">{node.badge}</span>
          )}

          <span className="psd-label">{node.label}</span>
        </label>
      </div>

      {isOpen &&
        node.children.map((child) => (
          <TreeNode
            key={child.id}
            node={child}
            level={level + 1}
            selected={selected}
            expanded={expanded}
            onToggle={onToggle}
            onToggleExpand={onToggleExpand}
          />
        ))}
    </div>
  );
}

export default function PrintSelectDialog({
  title = '選擇列印內容',
  nodes = [],
  onConfirm,
  onCancel,
}) {
  const allIds = useMemo(
    () => nodes.flatMap((node) => collectIds(node)),
    [nodes]
  );

  const parentIds = useMemo(
    () => nodes.flatMap((node) => collectParentIds(node)),
    [nodes]
  );

  const [selected, setSelected] = useState(() => new Set());
  const [expanded, setExpanded] = useState(() => new Set());

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        onCancel?.();
      }
    };

    window.addEventListener('keydown', handleKey);

    return () => window.removeEventListener('keydown', handleKey);
  }, [onCancel]);

  const handleToggle = (ids, checked) => {
    setSelected((previous) => {
      const next = new Set(previous);

      ids.forEach((id) => {
        if (checked) {
          next.delete(id);
        } else {
          next.add(id);
        }
      });

      return next;
    });
  };

  const handleToggleExpand = (id) => {
    setExpanded((previous) => {
      const next = new Set(previous);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  };

  const confirmSelected = () => {
    onConfirm?.(allIds.filter((id) => selected.has(id)));
  };

  const confirmAll = () => {
    onConfirm?.(allIds);
  };

  return (
    <div
      className="psd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onCancel?.();
        }
      }}
    >
      <style>{DIALOG_STYLES}</style>

      <div className="psd-box">
        <div className="psd-head">
          <h2 className="psd-title">{title}</h2>

          <p className="psd-hint">
            可直接全部列印，或勾選要列印的章節。勾選上層會一併選取底下的子章節。
          </p>
        </div>

        <div className="psd-tools">
          <button
            type="button"
            className="psd-btn"
            onClick={() => setSelected(new Set(allIds))}
          >
            全選
          </button>

          <button
            type="button"
            className="psd-btn"
            onClick={() => setSelected(new Set())}
          >
            全不選
          </button>

          {parentIds.length > 0 && (
            <>
              <button
                type="button"
                className="psd-btn"
                onClick={() => setExpanded(new Set(parentIds))}
              >
                全部展開
              </button>

              <button
                type="button"
                className="psd-btn"
                onClick={() => setExpanded(new Set())}
              >
                全部收合
              </button>
            </>
          )}
        </div>

        <div className="psd-list">
          {nodes.length === 0 ? (
            <p className="psd-hint">目前沒有可選的章節。</p>
          ) : (
            nodes.map((node) => (
              <TreeNode
                key={node.id}
                node={node}
                level={0}
                selected={selected}
                expanded={expanded}
                onToggle={handleToggle}
                onToggleExpand={handleToggleExpand}
              />
            ))
          )}
        </div>

        <div className="psd-foot">
          <span className="psd-count">
            已選 {selected.size} / {allIds.length}
          </span>

          <button
            type="button"
            className="psd-btn"
            onClick={onCancel}
          >
            取消
          </button>

          <button
            type="button"
            className="psd-btn"
            onClick={confirmAll}
            disabled={allIds.length === 0}
          >
            全部列印
          </button>

          <button
            type="button"
            className="psd-btn psd-btn-primary"
            onClick={confirmSelected}
            disabled={selected.size === 0}
          >
            列印所選
          </button>
        </div>
      </div>
    </div>
  );
}