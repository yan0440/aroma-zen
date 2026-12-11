import React, { memo, Suspense, lazy } from 'react';

const BookModal = lazy(() => import('./BookModal'));
const OilModal = lazy(() => import('./OilModal'));
const AcuModal = lazy(() => import('./AcuModal'));
const HerbModal = lazy(() => import('./HerbModal'));
const FormulaModal = lazy(() => import('./FormulaModal'));

function EncyclopediaViewer({
  item,
  onClose,
  onBack,
  onPrint,
  backLabel = '返回後台列表',
}) {
  if (!item) return null;

  const handleBack = typeof onClose === 'function' ? onClose : onBack;

  const renderModal = () => {
    const commonProps = {
      item,
      onClose: handleBack,
      onBack: handleBack,
      onPrint,
      backLabel,
    };

    switch (item.category) {
      case '書籍':
        return <BookModal {...commonProps} />;
      case '精油':
        return <OilModal {...commonProps} />;
      case '穴道':
        return <AcuModal {...commonProps} />;
      case '中藥':
        return <HerbModal {...commonProps} />;
      case '方劑':
        return <FormulaModal {...commonProps} />;
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#FCFBFA]">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E5E0D8] bg-white px-8 py-4 shadow-sm">
        <div className="flex items-center gap-4">
          {typeof onPrint === 'function' && (
            <button
              type="button"
              onClick={onPrint}
              className="text-sm font-bold text-[#A39284] transition-colors hover:text-[#3A4F3F]"
            >
              列印
            </button>
          )}

          <button
            type="button"
            onClick={handleBack}
            className="text-sm font-bold text-[#A39284] transition-colors hover:text-[#3A4F3F]"
          >
            {backLabel}
          </button>
        </div>

        <div className="text-xs font-bold uppercase tracking-widest text-[#6B9080]">
          開發者專區 - {item.category} 檢視預覽
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-6 py-8">
        <Suspense
          fallback={
            <div className="flex items-center justify-center py-20 text-[#6B7A6E]">
              載入中...
            </div>
          }
        >
          {renderModal()}
        </Suspense>
      </div>
    </div>
  );
}

export default memo(EncyclopediaViewer);