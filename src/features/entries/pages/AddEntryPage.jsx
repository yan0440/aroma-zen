/**
 * 百科資料編輯頁
 *
 * 作用：
 * - 新增百科資料
 * - 編輯既有百科資料
 * - 檢視百科資料
 * - 依分類顯示不同欄位
 * - 呼叫 AI 圖片匯入功能
 */

import React, {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
} from 'react';

import BookStructureEditor from '../components/BookStructureEditor';
import KnowledgeStructureEditor from '../components/KnowledgeStructureEditor';
import AiImageImporter from '../components/AiImageImporter';
import TagListEditor from '../components/TagListEditor';
import { getDefaultFormData } from '../utils/addEntryDefaults';

import {
  convertObjectsToArrays,
  getEntryKey,
  normalizeArray,
  normalizeChapters,
  normalizeText,
  removeFirestoreFields,
} from '../utils/addEntryUtils';

import { saveEntry, loadBookChapters } from '../services/addEntryFirestore';
import './AddEntryPage.css';

const CATEGORY_OPTIONS = [
  { value: '書籍', label: '書籍' },
  { value: '精油', label: '精油' },
  { value: '穴道', label: '穴道' },
  { value: '中藥', label: '中藥' },
  { value: '方劑', label: '方劑' },
  { value: '其他', label: '名詞材料' },
];

const splitTagText = (value) =>
  String(value || '')
    .split(/[、,，/／;；]+/)
    .map((tag) => tag.trim())
    .filter(Boolean);

const buildTagList = (tags, tag) => {
  const list = Array.isArray(tags)
    ? tags.map((entry) => String(entry || '').trim()).filter(Boolean)
    : [];

  return list.length > 0 ? list : splitTagText(tag);
};

const getFormTags = (data) => {
  const list = Array.isArray(data?.tags) ? data.tags : [];

  if (list.some((tag) => String(tag || '').trim())) {
    return list;
  }

  const fromText = splitTagText(data?.tag);

  if (fromText.length > 0) {
    return fromText;
  }

  return list.length > 0 ? list : [''];
};

const getFriendlyTransactionError = (error) => {
  const code = String(error?.code || '').toLowerCase();
  const message = String(error?.message || '').toLowerCase();
  if (code.includes('aborted') || message.includes('too much contention')) return '目前資料正在被其他人更新，請稍後再試。';
  if (code.includes('permission-denied') || code.includes('permissiondenied')) return '你沒有儲存這筆資料的權限。';
  if (code.includes('failed-precondition') || code.includes('failedprecondition')) return '資料狀態不符合儲存條件，請重新整理後再試。';
  if (code.includes('resource-exhausted') || code.includes('resourceexhausted')) return '目前系統資源不足，請稍後再試。';
  if (code.includes('unauthenticated')) return '請先登入後再儲存。';
  return '儲存失敗，請稍後再試一次。';
};

export default function AddEntryPage({
  onClose,
  onSaved,
  editingItem,
  isViewOnly = false,
  closeLabel = '',
}) {
  const contentRef = useRef(null);
  const originalDocumentIdRef = useRef('');
  const originalEntryKeyRef = useRef('');
  const [lastNodeId, setLastNodeId] = useState(null);
  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingChapters, setIsLoadingChapters] = useState(false);
  const [formData, setFormDataState] = useState(getDefaultFormData());
  const [isDirty, setIsDirty] = useState(false);
  const silentUpdateRef = useRef(false);

  const setFormData = useCallback((updater) => {
    if (silentUpdateRef.current) silentUpdateRef.current = false;
    else setIsDirty(true);
    setFormDataState(updater);
  }, []);

  const resolvedCloseLabel = closeLabel || (isViewOnly ? '關閉' : '取消');

  const segmentRef = useRef(null);
  const [segmentPill, setSegmentPill] = useState({ left: 0, width: 0, ready: false });
  const [segmentAnimate, setSegmentAnimate] = useState(false);

  const updateSegmentPill = useCallback(() => {
    const root = segmentRef.current;
    if (!root) return;
    const active = root.querySelector('.ee-segment-item.is-active');
    if (!active) return;
    setSegmentPill({ left: active.offsetLeft, width: active.offsetWidth, ready: true });
  }, []);

  useLayoutEffect(() => {
    updateSegmentPill();
  }, [formData.category, updateSegmentPill]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setSegmentAnimate(true));
    window.addEventListener('resize', updateSegmentPill);
    if (document.fonts?.ready) document.fonts.ready.then(updateSegmentPill);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', updateSegmentPill);
    };
  }, [updateSegmentPill]);

  useEffect(() => {
    if (!editingItem) {
      originalDocumentIdRef.current = '';
      originalEntryKeyRef.current = '';
      silentUpdateRef.current = true;
      setIsDirty(false);
      setFormData(getDefaultFormData());
      setLastNodeId(null);
      setSaveError('');
      return;
    }

    const originalDocumentId = editingItem?.documentId || editingItem?.firestoreId || editingItem?.id || '';
    const originalEntryKey = editingItem?.entryKey || getEntryKey(editingItem?.category || '', editingItem?.name || '');
    originalDocumentIdRef.current = originalDocumentId;
    originalEntryKeyRef.current = originalEntryKey;

    const editingData = removeFirestoreFields(editingItem);
    const normalized = convertObjectsToArrays(editingData) || {};
    const defaultData = getDefaultFormData();
    const normalizedBookDetails = normalized.bookDetails && typeof normalized.bookDetails === 'object' ? normalized.bookDetails : {};
    const normalizedKnowledgeDetails = normalized.knowledgeDetails && typeof normalized.knowledgeDetails === 'object' ? normalized.knowledgeDetails : {};
    const normalizedChapters = normalizeChapters(normalizedBookDetails.chapters);
    const normalizedSections = normalizeArray(normalizedKnowledgeDetails.sections);

    silentUpdateRef.current = true;
    setIsDirty(false);
    setFormData({
      ...defaultData,
      ...normalized,
      category: normalized.category || '精油',
      tags: buildTagList(normalized.tags, normalized.tag),
      name: normalized.name || '',
      bookDetails: {
        ...defaultData.bookDetails,
        ...normalizedBookDetails,
        author: normalizedBookDetails.author || '',
        chapters: normalizedChapters,
      },
      knowledgeDetails: {
        ...defaultData.knowledgeDetails,
        ...normalizedKnowledgeDetails,
        introduction: normalizedKnowledgeDetails.introduction || '',
        sections: normalizedSections,
      },
      acuTable: { ...defaultData.acuTable, ...(normalized.acuTable || {}) },
      acuDetails: { ...defaultData.acuDetails, ...(normalized.acuDetails || {}) },
      oilDetails: { ...defaultData.oilDetails, ...(normalized.oilDetails || {}) },
      entryKey: originalEntryKey || normalized.entryKey || getEntryKey(normalized.category || '', normalized.name || ''),
      documentId: originalDocumentId,
      firestoreId: originalDocumentId,
      sortName: normalized.sortName || normalizeText(normalized.name || ''),
      searchKey: normalized.searchKey || '',
      sourceText: normalized.sourceText || '',
      createdAt: normalized.createdAt || '',
      updatedAt: normalized.updatedAt || '',
    });
    setSaveError('');
  }, [editingItem, setFormData]);

  useEffect(() => {
    if (!editingItem || editingItem.category !== '書籍') {
      setIsLoadingChapters(false);
      return undefined;
    }

    const documentId =
      editingItem.documentId ||
      editingItem.firestoreId ||
      editingItem.id ||
      '';

    if (!documentId) return undefined;

    let cancelled = false;
    setIsLoadingChapters(true);

    loadBookChapters(documentId, editingItem?.bookDetails?.chapters)
      .then((chapters) => {
        if (cancelled) return;

        silentUpdateRef.current = true;
        setFormData((previous) => ({
          ...previous,
          bookDetails: {
            ...previous.bookDetails,
            chapters: normalizeChapters(chapters),
          },
        }));

        setIsLoadingChapters(false);
      })
      .catch((error) => {
        console.error('讀取章節失敗：', error);
        if (!cancelled) {
          setSaveError('讀取章節失敗，請不要儲存，重新整理後再試。');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [editingItem, setFormData]);

  const addNode = useCallback((path = []) => {
    const newNodeId = `sub_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
    const newNode = { id: newNodeId, title: '', type: 'content', text: '', children: [] };

    setFormData((currentData) => {
      const chapters = normalizeChapters(currentData?.bookDetails?.chapters);
      const newChapters = JSON.parse(JSON.stringify(chapters));

      if (!Array.isArray(path) || path.length === 0) {
        newChapters.push(newNode);
        return { ...currentData, bookDetails: { ...(currentData.bookDetails || {}), chapters: newChapters } };
      }

      let targetList = newChapters;
      let targetNode = null;

      for (let index = 0; index < path.length; index += 1) {
        const pathIndex = path[index];
        if (!Array.isArray(targetList) || !targetList[pathIndex]) {
          targetNode = null;
          break;
        }
        targetNode = targetList[pathIndex];
        if (index < path.length - 1) {
          targetNode.children = normalizeArray(targetNode.children);
          targetList = targetNode.children;
        }
      }

      if (!targetNode) {
        newChapters.push(newNode);
        return { ...currentData, bookDetails: { ...(currentData.bookDetails || {}), chapters: newChapters } };
      }

      if (targetNode.type === 'folder') {
        targetNode.children = normalizeArray(targetNode.children);
        targetNode.children.push(newNode);
      } else {
        targetNode.type = 'folder';
        targetNode.children = [newNode];
      }

      return { ...currentData, bookDetails: { ...(currentData.bookDetails || {}), chapters: newChapters } };
    });

    setLastNodeId(newNodeId);
    window.requestAnimationFrame(() => {
      if (contentRef.current) contentRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }, [setFormData]);

  const inputClass = `w-full rounded-xl border border-[#E5E0D8] bg-white px-4 py-3 outline-none ${isViewOnly ? 'cursor-not-allowed opacity-70' : 'focus:border-[#3A4F3F] focus:ring-2 focus:ring-[#3A4F3F]/10'}`;
  const labelClass = 'mb-2 block text-[13px] font-bold uppercase tracking-widest text-[#A39284]';
  const textareaClass = `${inputClass} min-h-24 resize-y`;
  const formTags = getFormTags(formData);

  const isBookMode = formData.category === '書籍';

  const [modeAnim, setModeAnim] = useState('');
  const prevBookModeRef = useRef(isBookMode);

  useEffect(() => {
    if (prevBookModeRef.current === isBookMode) return;
    prevBookModeRef.current = isBookMode;
    setModeAnim(isBookMode ? 'is-expanding' : 'is-shrinking');
  }, [isBookMode]);

  const hasName = String(formData.name || '').trim().length > 0;
  const hasUnsavedChanges = !isViewOnly && isDirty && hasName;

  const handleClose = useCallback(() => {
    if (hasUnsavedChanges && !window.confirm('有尚未儲存的變更，確定要離開嗎？')) return;
    onClose();
  }, [hasUnsavedChanges, onClose]);

  useEffect(() => {
    if (!hasUnsavedChanges) return undefined;

    const warn = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [hasUnsavedChanges]);

  const handleTagsChange = (nextTags) => {
    setFormData((previous) => ({
      ...previous,
      tags: nextTags,
      tag: nextTags
        .map((tag) => String(tag || '').trim())
        .filter(Boolean)
        .join('、'),
    }));
  };

  const getValueByPath = useCallback((object, path) => path.split('.').reduce((current, key) => current?.[key], object) ?? '', []);

  const updateValueByPath = useCallback((path, value) => {
    const keys = path.split('.');
    setFormData((previous) => {
      const next = { ...previous };
      let current = next;
      for (let index = 0; index < keys.length - 1; index += 1) {
        current[keys[index]] = { ...(current[keys[index]] || {}) };
        current = current[keys[index]];
      }
      current[keys[keys.length - 1]] = value;
      return next;
    });
  }, [setFormData]);

  const renderField = useCallback((label, path, placeholder = '', isTextarea = false) => {
    const value = getValueByPath(formData, path);
    if (isViewOnly) {
      const text = String(value || '').trim();
      if (!text) return null;
      return <div><label className={labelClass}>{label}</label><div className="whitespace-pre-wrap break-words rounded-xl border border-[#E5E0D8] bg-[#FBF9F6] px-4 py-3 leading-7 text-[#4B5563]">{text}</div></div>;
    }
    return <div><label className={labelClass}>{label}</label>{isTextarea ? <textarea disabled={isSaving} className={textareaClass} value={value} placeholder={placeholder} onChange={(event) => updateValueByPath(path, event.target.value)} /> : <input disabled={isSaving} className={inputClass} value={value} placeholder={placeholder} onChange={(event) => updateValueByPath(path, event.target.value)} />}</div>;
  }, [formData, getValueByPath, updateValueByPath, isViewOnly, isSaving, inputClass, labelClass, textareaClass]);

  const handleSave = useCallback(async () => {
    if (isSaving || isViewOnly) return;

    if (isLoadingChapters) {
      setSaveError('章節載入中或載入失敗，暫時不能儲存。');
      return;
    }
    setSaveError('');
    const category = String(formData.category || '').trim();
    const name = String(formData.name || '').trim();
    if (!name) { setSaveError('請至少填寫名稱！'); return; }
    if (!category) { setSaveError('請至少填寫分類與名稱！'); return; }
    setIsSaving(true);
    try {
      const cleanTags = (Array.isArray(formData.tags) ? formData.tags : [])
        .map((tag) => String(tag || '').trim())
        .filter(Boolean);

      const tagFields = ['穴道', '精油'].includes(category)
        ? {}
        : { tags: cleanTags, tag: cleanTags.join('、') };

      const savedEntry = await saveEntry({
        formData: { ...formData, category, name, ...tagFields },
        editingItem,
        originalDocumentId: originalDocumentIdRef.current,
        originalEntryKey: originalEntryKeyRef.current,
      });

      setIsDirty(false);

      if (typeof onSaved === 'function') onSaved(savedEntry); else onClose();
      window.alert(editingItem ? '✅ 資料已成功更新！' : '✅ 資料已成功儲存！');
    } catch (error) {
      console.error('寫入資料失敗：', error);
      if (error?.message === '已有相同分類與名稱的百科資料' || error?.message === '已存在相同分類與名稱的百科資料' || error?.message === '請至少填寫名稱！' || error?.message === '請至少填寫分類與名稱！') setSaveError(error.message);
      else setSaveError(getFriendlyTransactionError(error));
    } finally {
      setIsSaving(false);
    }
  }, [editingItem, formData, isSaving, isViewOnly, isLoadingChapters, onClose, onSaved]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        handleSave();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSave]);

  const handleAiData = useCallback((aiData) => {
    if (!aiData) return;
    setFormData((currentData) => {
      const mergeNonEmptyFields = (oldData, newData) => {
        const result = { ...(oldData || {}) };
        Object.entries(newData || {}).forEach(([key, value]) => {
          if (value === undefined || value === null) return;
          if (typeof value === 'string' && value.trim() === '') return;
          result[key] = value;
        });
        return result;
      };
      const aiBookDetails = { ...(aiData.bookDetails || {}) };
      const aiKnowledgeDetails = { ...(aiData.knowledgeDetails || {}) };
      const currentBookDetails = { ...(currentData.bookDetails || {}) };
      const currentKnowledgeDetails = { ...(currentData.knowledgeDetails || {}) };
      const aiChapters = Array.isArray(aiBookDetails.chapters) ? normalizeChapters(aiBookDetails.chapters) : normalizeChapters(currentBookDetails.chapters);
      const aiSections = Array.isArray(aiKnowledgeDetails.sections) ? normalizeArray(aiKnowledgeDetails.sections) : normalizeArray(currentKnowledgeDetails.sections);
      return {
        ...currentData,
        ...mergeNonEmptyFields(currentData, aiData),
        category: currentData.category,
        oilDetails: mergeNonEmptyFields(currentData.oilDetails, aiData.oilDetails),
        acuTable: mergeNonEmptyFields(currentData.acuTable, aiData.acuTable),
        acuDetails: mergeNonEmptyFields(currentData.acuDetails, aiData.acuDetails),
        bookDetails: { ...currentBookDetails, ...aiBookDetails, author: aiBookDetails.author || currentBookDetails.author || '', chapters: aiChapters },
        knowledgeDetails: { ...currentKnowledgeDetails, ...aiKnowledgeDetails, introduction: aiKnowledgeDetails.introduction || currentKnowledgeDetails.introduction || '', sections: aiSections },
      };
    });
  }, [setFormData]);

  return (
    <div className={`entry-editor-page flex h-dvh min-h-0 w-full min-w-0 flex-col overflow-hidden bg-[#FBF9F6]${isBookMode ? ' is-book-mode' : ''}${modeAnim ? ` ${modeAnim}` : ''}`}>
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[#E5E0D8] bg-[#FBF9F6] px-6 py-5 md:px-10">
        <h2 className="text-xl font-black text-[#3A4F3F] md:text-3xl">
          {isViewOnly ? `檢視：${formData.name || '百科資料'}` : editingItem ? '編輯百科資料' : '新增百科資料'}
          {hasUnsavedChanges && <span className="ee-dirty">未儲存</span>}
        </h2>
        <div className="flex shrink-0 gap-4">
          {!isViewOnly && <AiImageImporter category={formData.category} disabled={isSaving} isSaving={isSaving} onData={handleAiData} />}
          <button type="button" onClick={handleClose} className="px-6 py-2 font-bold text-[#A39284] hover:text-[#3A4F3F]">{resolvedCloseLabel}</button>
          {!isViewOnly && <button type="button" onClick={handleSave} disabled={isSaving || !hasName} title={hasName ? '' : '請先輸入名稱'} className="rounded-full bg-[#3A4F3F] px-8 py-2 font-bold text-white hover:bg-[#2C3C30] disabled:cursor-not-allowed disabled:opacity-60">{isSaving ? '儲存中...' : '儲存資料'}</button>}
        </div>
      </header>

      <main className="min-h-0 min-w-0 flex-1 overflow-hidden">
        <div ref={contentRef} className="scrollbar-hidden h-full min-h-0 min-w-0 w-full overflow-y-auto overscroll-contain px-6 py-6 md:px-10">
          <div className="w-full space-y-2">
            <div className="w-full bg-transparent p-0">
              <div className="ee-meta-grid mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className={labelClass}>分類</label>
                  <div className="ee-segment" role="tablist" ref={segmentRef}>
                    <span
                      className={`ee-segment-pill${segmentAnimate ? ' is-animated' : ''}`}
                      aria-hidden="true"
                      style={{
                        width: segmentPill.width,
                        transform: `translateX(${segmentPill.left}px)`,
                        opacity: segmentPill.ready ? 1 : 0,
                      }}
                    />
                    {CATEGORY_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        role="tab"
                        aria-selected={formData.category === option.value}
                        disabled={isViewOnly || isSaving}
                        className={`ee-segment-item${formData.category === option.value ? ' is-active' : ''}`}
                        onClick={() => setFormData((previous) => ({ ...previous, category: option.value }))}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="md:col-span-2"><label className={labelClass}>名稱</label><input disabled={isViewOnly || isSaving} placeholder="輸入名稱" value={formData.name} className={inputClass} onChange={(event) => setFormData((previous) => ({ ...previous, name: event.target.value }))} /></div>
                {formData.category === '書籍' && <div className="md:col-span-2"><label className={labelClass}>作者 / 編著</label><input disabled={isViewOnly || isSaving} placeholder="輸入作者 / 編著" value={formData.bookDetails.author} className={inputClass} onChange={(event) => setFormData((previous) => ({ ...previous, bookDetails: { ...previous.bookDetails, author: event.target.value } }))} /></div>}
              </div>
              <div className="ee-desc mb-6 w-full"><label className={labelClass}>簡介描述</label><textarea disabled={isViewOnly || isSaving} placeholder="簡介描述" value={formData.description || ''} className={textareaClass} onChange={(event) => setFormData((previous) => ({ ...previous, description: event.target.value }))} /></div>
              {!['穴道', '精油'].includes(formData.category) && (
                <div className="ee-tags mb-6">
                  <label className={labelClass}>
                    {formData.category === '方劑' ? '作用標籤' : '核心標籤'}
                  </label>

                  <TagListEditor
                    tags={formTags}
                    onChange={handleTagsChange}
                    disabled={isViewOnly || isSaving}
                    readOnly={isViewOnly}
                    inputClass={inputClass}
                    placeholder={formData.category === '方劑' ? '例如：扶正解表' : '例如：解表'}
                  />
                </div>
              )}

              {formData.category === '書籍' && <div className="ee-book-stage"><BookStructureEditor formData={formData} setFormData={setFormData} labelClass={labelClass} inputClass={inputClass} addNode={addNode} lastNodeId={lastNodeId} scrollContainerRef={contentRef} disabled={isViewOnly || isSaving} isViewOnly={isViewOnly || isSaving} /></div>}

              {formData.category === '其他' && <div className="space-y-6"><div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {renderField('🗂️ 類型', 'type')}
                {renderField('🏷️ 別名', 'alias')}
                {renderField('🌐 英文名稱', 'englishName')}
                </div>
                {renderField('📖 詳細介紹', 'knowledgeDetails.introduction', '輸入這個名詞或材料的完整介紹', true)}
                <div className="rounded-2xl border border-[#E5E0D8]/60 bg-[#FBF9F6] p-5"><h3 className="mb-4 text-base font-bold text-[#3A4F3F]">📚 內容</h3><KnowledgeStructureEditor formData={formData} setFormData={setFormData} labelClass={labelClass} inputClass={inputClass} disabled={isViewOnly || isSaving} isViewOnly={isViewOnly || isSaving} /></div></div>}

              {formData.category === '精油' && <div className="grid grid-cols-1 gap-8"><div className="col-span-1 grid grid-cols-1 gap-4 rounded-2xl border border-[#E5E0D8]/50 bg-white p-5 md:col-span-2 md:grid-cols-2"><span className="col-span-1 mb-1 border-b border-[#E5E0D8] pb-1.5 text-sm font-bold text-[#3A4F3F] md:col-span-2">📊 基本屬性資料</span><div className="col-span-1 md:col-span-2"><label className={labelClass}>適用體質與化學屬性標籤</label><div className="flex gap-2"><input disabled={isViewOnly || isSaving} placeholder="體質標籤" value={formData.constitutionTag} className={inputClass} onChange={(event) => setFormData((previous) => ({ ...previous, constitutionTag: event.target.value }))} /><input disabled={isViewOnly || isSaving} placeholder="化學屬性標籤" value={formData.chemicalTag} className={inputClass} onChange={(event) => setFormData((previous) => ({ ...previous, chemicalTag: event.target.value }))} /></div></div><div className="col-span-1 grid grid-cols-1 gap-4 md:col-span-2 md:grid-cols-2">
              {renderField('🏷️ 別名', 'alias')}
              {renderField('🌿 植物種類／萃取部位', 'typePart')}
              {renderField('🧪 萃取方法', 'method')}
              {renderField('🌐 英文名稱', 'englishName')}
              {renderField('🧬 拉丁學名', 'latin')}
              {renderField('🌳 科名', 'family')}
              {renderField('👅 性味', 'nature')}
              {renderField('☯️ 五行／陰陽屬性', 'property')}
              {renderField('🎯 歸經', 'meridian')}
              {renderField('🧘‍♀️ 脈輪', 'chakra')}
              {renderField('🩹 主治', 'indications')}
              {renderField('🎵 類比音符', 'noteAnalogy')}
              {renderField('🪐 主宰星球', 'planet')}
              {renderField('🌍 重要產地', 'origin')}
              </div></div><div className="col-span-1 grid grid-cols-1 gap-4 md:col-span-2 md:grid-cols-2">
              {renderField('🔍 氣味', 'oilDetails.scent', '', true)}
              {renderField('✨ 外觀描述', 'oilDetails.appearance', '', true)}
              {renderField('📜 應用歷史與相關神話', 'oilDetails.historyMyth', '', true)}
              {renderField('🔬 化學結構', 'oilDetails.chemistry', '', true)}
              {renderField('⚖️ 屬性補充', 'oilDetails.attribute', '', true)}
              {renderField('⚠️ 注意事項', 'oilDetails.caution', '', true)}
              {renderField('🧠 心靈療效', 'oilDetails.mindEffect', '', true)}
              {renderField('🧍 身體療效', 'oilDetails.bodyEffect', '', true)}
              {renderField('💪 皮膚療效', 'oilDetails.skinEffect', '', true)}
              {renderField('🧬 體質適用', 'oilDetails.constitution', '', true)}
              {renderField('西醫角度', 'WesternMedicine', '', true)}
              {renderField('中醫角度', 'ChineseMedicine', '', true)}
              {renderField('🔗 適合調和的精油', 'oilDetails.blendingOils', '', true)}
              {renderField('🧪 精油配方', 'oilDetails.formulas', '', true)}
              {renderField('🧴 按摩基底油', 'oilDetails.carrierOils', '', true)}
              {renderField('🚀 使用方法', 'oilDetails.usage', '', true)}</div></div>}

              {formData.category === '穴道' && <div className="space-y-4"><div className="grid grid-cols-1 gap-4 md:grid-cols-3">{renderField('🌐 英文名稱', 'englishName')}{renderField('🆔 國際代碼', 'acuTable.code')}{renderField('🎯 經絡', 'acuTable.meridian')}</div>{renderField('🏷️ 別名', 'acuTable.alias')}{renderField('主治', 'acuDetails.indications', '', true)}{renderField('🗂️ 類別', 'acuDetails.type', '', true)}{renderField('釋名', 'acuDetails.nameExpl', '', true)}{renderField('📍 位置', 'acuDetails.location', '', true)}{renderField('解剖', 'acuDetails.anatomy', '', true)}{renderField('操作', 'acuDetails.operation', '', true)}{renderField('古代功效', 'acuDetails.effectAncient', '', true)}{renderField('現代功效', 'acuDetails.effectModern', '', true)}{renderField('配穴', 'acuDetails.matchingPoints', '', true)}</div>}

              {formData.category === '中藥' && <div className="mb-4 space-y-3"><div className="grid grid-cols-1 gap-3 md:grid-cols-2">{renderField('🗂️ 別名', 'alias')}{renderField('🌐 英文名稱', 'englishName')}{renderField('🌿 科屬', 'family')}{renderField('👅 性味', 'nature')}{renderField('🎯 歸經', 'meridian')}</div>{renderField('🌱 品種來源', 'source', '', true)}{renderField('🔍 性狀', 'traits', '', true)}{renderField('✨ 功效', 'effect', '', true)}{renderField('🎯 主治', 'indications', '', true)}{renderField('⚖️ 用法用量', 'dosage', '', true)}{renderField('🧬 現代藥理', 'pharmacology', '', true)}{renderField('🏥 現代應用', 'contemporary', '', true)}{renderField('📜 選方', 'medicine', '', true)}{renderField('📚 文獻別錄', 'literature', '', true)}{renderField('⚠️ 注意禁忌', 'contraindication', '', true)}{renderField('🔥 炮製儲藏', 'preparation', '', true)}{renderField('💡 附藥說明', 'directions', '', true)}{renderField('📝 註', 'note', '', true)}</div>}

              {formData.category === '方劑' && <div className="mb-4 space-y-3"><div className="grid grid-cols-1 gap-3 md:grid-cols-3">{renderField('🗂️ 別名', 'alias')}{renderField('🌱 來源', 'source')}{renderField('✨ 功效', 'effect')}</div>{renderField('🏺 製法用量', 'preparation', '', true)}{renderField('🎯 主治', 'indications', '', true)}{renderField('📚 文獻別錄', 'literature', '', true)}{renderField('🧮 方義', 'analysis', '', true)}{renderField('🗣️ 方論', 'discussion', '', true)}{renderField('👁️ 辨證要點', 'syndrome', '', true)}{renderField('➕ 加減', 'modifications', '', true)}{renderField('⚠️ 注意禁忌', 'contraindication', '', true)}{renderField('🏥 現代應用', 'modernApp', '', true)}{renderField('🧬 現代藥理', 'modernPharmacology', '', true)}{renderField('📎 附方', 'prescription', '', true)}</div>}
            </div>

            {saveError && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{saveError}</div>}

            <div className="ee-actionbar">
              <span className={`ee-actionbar-status${hasUnsavedChanges ? ' is-dirty' : ''}`}>
                {isViewOnly
                  ? '檢視模式'
                  : !hasName
                    ? '請先輸入名稱才能儲存'
                    : hasUnsavedChanges
                      ? '有尚未儲存的變更（Ctrl + S 可儲存）'
                      : '內容已是最新'}
              </span>
              <div className="ee-actionbar-buttons">
                <button type="button" onClick={handleClose} className="px-6 py-2 text-[#A39284] hover:text-[#3A4F3F]">{resolvedCloseLabel}</button>
                {!isViewOnly && (
                  <button type="button" onClick={handleSave} disabled={isSaving || !hasName} title={hasName ? '' : '請先輸入名稱'} className="bg-[#3A4F3F] px-8 py-2 font-bold text-white disabled:cursor-not-allowed disabled:opacity-60">
                    {isSaving ? '儲存中...' : '儲存資料'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}