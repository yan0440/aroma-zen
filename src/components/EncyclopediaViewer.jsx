import React, { memo, Suspense, lazy } from 'react';

const BookModal = lazy(() => import('./BookModal'));
const OilModal = lazy(() => import('./OilModal'));
const AcuModal = lazy(() => import('./AcuModal'));
const HerbModal = lazy(() => import('./HerbModal'));
const FormulaModal = lazy(() => import('./FormulaModal'));
const OtherDetailPage = lazy(() => import('./OtherDetailPage'));

const MODALS = {
  書籍: BookModal,
  精油: OilModal,
  穴道: AcuModal,
  中藥: HerbModal,
  方劑: FormulaModal,
};

function PreviewLoading() {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--app-bg, #f1eeea)',
        color: 'var(--app-muted, #7d827c)',
      }}
    >
      載入中...
    </div>
  );
}

function EncyclopediaViewer({
  item,
  onClose,
  onBack,
  onPrint,
  backLabel = '返回後台列表',
}) {
  if (!item) return null;

  const handleBack = typeof onClose === 'function' ? onClose : onBack;

  const Modal = MODALS[item.category] || OtherDetailPage;

  return (
    <Suspense fallback={<PreviewLoading />}>
      <Modal
        item={item}
        onClose={handleBack}
        onBack={handleBack}
        onPrint={onPrint}
        backLabel={backLabel}
      />
    </Suspense>
  );
}

export default memo(EncyclopediaViewer);