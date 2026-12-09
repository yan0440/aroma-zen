(function () {
  'use strict';


  const D = {
    // 介面
    'Search': '搜尋', 'Meridians': '經脈', 'Area': '部位',
    'All areas': '全部部位', 'Head': '頭部', 'Face': '臉部', 'Neck': '頸部', 'Ear': '耳部',
    'Below the neck': '頸部以下', 'Body': '身體', 'Hand': '手部', 'Foot': '足部','Back': '手背','Palm': '手掌','Top': '腳背','Sole': '腳掌','Inner': '足內側','Outer': '足外側',
    'Female': '女性', 'Male': '男性',
    'Both sides': '雙側', 'Meridian lines': '經脈線', 'Codes on map': '地圖顯示代碼',
    'Hide needle-only': '隱藏僅針刺穴位',
    'Points in this view': '此視圖的穴位', 'Matches in this view': '此視圖符合的穴位',
    'In other views': '其他視圖', 'Tip': '提示',
    'Meridian': '經脈', 'Standard': '標準', 'Notes': '備註',
    'How to find it': '如何找到', 'Anatomical location': '解剖定位',
    'Research evidence': '研究證據', 'Traditional uses': '傳統主治',
    'TCM actions': '中醫作用', 'Shown in': '顯示於',' shown': '筆',
    'both sides': '雙側', 'midline / single': '中線／單一','Scroll or pinch to zoom · drag to move': '滾動或雙指開合縮放 · 拖曳移動',
    'Zoom in': '放大', 'Zoom out': '縮小','Source:': '來源：','both sides': '雙側',


    // 主治症狀（起始清單，可自行增補）
    'Cough': '咳嗽', 'Persistent Cough': '久咳', 'Excess Type Cough': '實證咳嗽','Heat Excess Arising From The Middle Warmer': '中焦實熱',
    'Wheezing': '喘鳴', 'Asthma': '氣喘', 'Chest Fullness': '胸悶', 'Chest Pain': '胸痛',
    'Shoulder Pain': '肩痛', 'Back Pain': '背痛', 'Low Back Pain': '下背痛', 'Lumbar Pain': '腰痛',
    'Phlegm': '痰多', 'Vomiting': '嘔吐', 'Nausea': '噁心', 'Difficult Ingestion': '吞嚥困難',
    'Epistaxis': '流鼻血', 'Nasal Obstruction': '鼻塞', 'Rhinorrhea': '流鼻水','Enteritis': '小腸炎',
    'Headache': '頭痛', 'Migraine': '偏頭痛', 'Neck Pain': '頸痛', 'Neck Stiffness': '頸部僵硬',
    'Toothache': '牙痛', 'Sore Throat': '喉嚨痛', 'Deafness': '耳聾', 'Tinnitus': '耳鳴',
    'Eye Pain': '眼痛', 'Eye Redness': '眼紅', 'Eye Swelling': '眼腫', 'Blurred Vision': '視力模糊',
    'Face Swelling': '臉部腫脹', 'Face Paralysis': '顏面神經麻痺','Cerebral Circulation Insufficiency': '腦循環不全',
    'Fever': '發燒', 'Pain': '疼痛', 'Chronic Pain': '慢性疼痛', 'Insomnia': '失眠',
    'Anxiety': '焦慮', 'Depression': '憂鬱', 'Hypertension': '高血壓', 'Dizziness': '頭暈',
    'Palpitation': '心悸', 'Fatigue': '疲勞', 'Memory Loss': '健忘', 'Poor Memory': '記憶力差',
    'Constipation': '便秘', 'Diarrhea': '腹瀉', 'Abdominal Pain': '腹痛','pain after surgery': '手術後疼痛',
    'Abdominal Distension': '腹脹', 'Indigestion': '消化不良', 'Hiccup': '打嗝',
    'Dysmenorrhea': '痛經', 'Irregular Menstruation': '月經不調', 'Edema': '水腫',
    'Mastitis': '乳腺炎', 'Stroke': '中風', 'Hemoptysis': '咳血','infant colic / colic pain': '嬰兒腸絞痛',
    'Arm Pain': '手臂痛', 'Wrist Pain': '手腕痛', 'Elbow Spasmodic Pain': '手肘痙攣痛',
    'Arm Spasmodic Pain': '手臂痙攣痛', 'Sciatica': '坐骨神經痛', 'Submandibular Region Swelling': '顎下區腫脹',
    'Dry Mouth': '口乾', 'Consciousness Loss': '昏厥', 'Mania': '躁狂','lung cancer (symptom support)': '肺癌（症狀支持治療）',
    'Muscle Spasticity': '肌肉痙攣', 'Infantile Convulsion': '小兒驚風','stable angina': '穩定型心絞痛',
    'Rhinitis, Allergic': '過敏性鼻炎', 'Nausea and Vomiting': '噁心嘔吐','year-round allergic rhinitis': '常年性過敏性鼻炎',
    'Thumb Spasmodic Pain': '拇指痙攣性疼痛','Voice Loss': '失音','Feverish Sensation On Palm': '手掌發熱',
    'Febrile Diseases With Anhidrosis': '熱病無汗','Finger Redness': '手指發紅','Dorsum Of Hand Redness': '手背發紅',
    'Dorsum Of Hand Swelling': '手背發腫脹','hay fever / allergic rhinitis': '花粉症／過敏性鼻炎',
    'Lacrimation': '流淚','Lip Swelling': '嘴唇腫脹','Cheek Swelling': '臉頰腫脹',

    // 主治症狀：任脈 CV
    'Vaginitis': '陰道炎', 'Urine Retention': '尿滯留', 'Hemorrhoids': '痔瘡',
    'Nocturnal Emission': '夜間遺精', 'Enuresis': '遺尿', 'Mental Disorder': '精神障礙',
    'Urine Dribbling': '尿滴瀝', 'Impotence': '陽痿', 'Leukorrhea': '白帶', 'Hernia': '疝氣',
    'Uterine Bleeding': '子宮出血', 'Frequent Urination': '尿頻', 'Lower Abdominal Pain': '下腹痛',
    'Uterus Prolapse': '子宮脫垂', 'Rectal Prolapse': '脫肛', 'Postpartum Hemorrhage': '產後出血',
    'Flaccid Type Apoplexy': '脫證中風', 'Anuria': '無尿', 'Amenorrhea': '閉經', 'Dysentery': '痢疾',
    'External Genitalia Pruritus': '外陰搔癢', 'Umbilical Pain': '臍痛', 'Borborygmus': '腸鳴',
    'Unchecked Diarrhea': '久瀉不止', 'Fluid Transformation Inadequate': '水液代謝不良',
    'Epigastric Pain': '胃脘痛', 'Gastric Pain': '胃痛', 'Anorexia': '食慾不振',
    'Acid Regurgitation': '泛酸', 'Jaundice': '黃疸', 'Gastroparesis': '胃輕癱', 'Epilepsy': '癲癇',
    'Swallow Difficulty': '吞嚥困難', 'Angina, Stable': '穩定型心絞痛', 'Cardiac Pain': '心痛',
    'Abdomen Skin Itching': '腹部皮膚搔癢', 'Intercostal Region Fullness': '肋間脹滿',
    'Intercostal Region Distension': '肋間脹', 'Chest Distension': '胸脹',
    'Insufficient Lactation': '乳汁不足', 'Intercostal Region Pain': '肋間痛', 'Dry Throat': '咽乾',
    'Hoarse Voice': '聲音嘶啞', 'Goiter': '甲狀腺腫', 'Subglossal Region Pain': '舌下痛',
    'Subglossal Region Swelling': '舌下腫脹', 'Salivation': '流涎', 'Glossoplegia': '舌癱',
    'Aphasia': '失語', 'Tongue Stiffness': '舌強', 'Apoplexy': '中風', 'Face Puffiness': '面部浮腫',
    'Gum Swelling': '牙齦腫脹', 'Mouth Deviation': '口歪', 'Eye Deviation': '眼歪', 'Obesity': '肥胖',
    'Fatigue Syndrome, Chronic': '慢性疲勞症候群','Febrile Disease': '熱病','Decreased Saliva': '津液不足',

    // 主治症狀：頭頸奇穴 EX-HN
    'Vertigo': '眩暈', 'Eyelid Ptosis': '眼瞼下垂', 'Eyelid Twitching': '眼瞼跳動',
    'Supraorbital Region Pain': '眉稜骨痛', 'Temporal Region Pain': '顳部痛',
    'Vision Failing': '視力減退', 'Glaucoma': '青光眼', 'Night Blindness': '夜盲',
    'Frequent Sneezing': '頻繁打噴嚏', 'Heat Stroke': '中暑', 'Thirst': '口渴',
    'Tongue Swelling': '舌腫', 'Mute': '失語', 'Scrofula': '瘰癧', 'Night Sweat': '盜汗',
    'Dream-Disturbed Sleep': '多夢', 'Parkinson Disease': '帕金森氏症',
    'Rhinitis, Allergic, Perennial': '常年性過敏性鼻炎', 'Dizziness': '頭暈',

    // 主治症狀：耳穴 EAR
    'Urticaria': '蕁麻疹', 'Skin itching': '皮膚搔癢', 'Bedwetting': '尿床', 'Dysuria': '排尿困難',
    'Genital Pain': '生殖器疼痛', 'Anal fissure': '肛裂', 'Finger Pain': '手指痛',
    'Finger Numbness': '手指麻木', 'Finger Swelling': '手指腫脹', 'Wrist Weakness': '手腕無力',
    'Elbow Motor Impairment': '肘關節活動障礙', 'Shoulder Stiffness': '肩僵硬',
    'Frozen shoulder': '五十肩', 'Scapular Region Pain': '肩胛痛', 'Heel Pain': '足跟痛',
    'Toe Pain': '腳趾痛', 'Toe Swelling': '腳趾腫脹', 'Ankle Pain': '腳踝痛',
    'Ankle Joint Pain': '踝關節痛', 'Knee Pain': '膝痛', 'Knee Joint Pain': '膝關節痛',
    'Knee Swelling': '膝腫', 'Hip Joint Motor Impairment': '髖關節活動障礙', 'Leg Pain': '腿痛',
    'Gluteal Pain': '臀痛', 'Irritability': '煩躁', 'Substance withdrawal': '戒斷症狀',
    'Strained Neck': '落枕', 'Cervical spondylosis': '頸椎病', 'Breast Distending Pain': '乳房脹痛',
    'Pelvic inflammation': '盆腔炎', 'Hepatitis support': '肝炎輔助', 'Ear Pain': '耳痛',
    'Otitis': '中耳炎', 'Rosacea': '酒糟鼻', 'Inflammation': '發炎', 'Hypotension': '低血壓',
    'Fainting': '暈厥', 'Allergy': '過敏', 'Menopausal symptoms': '更年期症狀',
    'Skin disorders': '皮膚疾病', 'Frontal Region Headache': '前額頭痛',
    'Occipital Headache': '後枕頭痛', 'Motion sickness': '暈動症', 'Mumps': '腮腺炎',
    'Testis Swelling': '睪丸腫脹', 'Stomatitis': '口腔炎', 'Dysphagia': '吞嚥困難',
    'Duodenal ulcer': '十二指腸潰瘍', 'Appendicitis support': '闌尾炎輔助', 'Acne': '痤瘡',
    'Urinary stones support': '泌尿道結石輔助', 'Hypochondrium Pain': '脅痛',
    'Premenstrual Syndrome': '經前症候群', 'Gallbladder disorders': '膽囊疾病',
    'Common Cold': '感冒', 'Eczema': '濕疹', 'Tongue Pain': '舌痛', 'Glossitis': '舌炎',
    'Gum Pain': '牙齦痛', 'Temporomandibular Joint Motor Impairment': '顳顎關節活動障礙',
    'Jaw pain': '下頜痛', 'Neurasthenia': '神經衰弱', 'Myopia': '近視', 'Conjunctivitis': '結膜炎',
    'Face Pain': '面痛', 'Trigeminal neuralgia': '三叉神經痛', 'Tonsillitis': '扁桃腺炎',


    // 中醫作用（起始清單）
    'regulates Lung Qi': '調理肺氣', 'stops Cough': '止咳', 'stops Pain': '止痛','Medial Aspect Of Upper Arm Pain': '上臂內側痛',
    'stimulates Lung Qi Descending': '促進肺氣肅降', 'disperses Chest Fullness': '寬胸理氣','Afternoon Fever': '午後發熱',
    'clears Heat': '清熱', 'clears Lung Heat': '清肺熱', 'brightens Eyes': '明目','benefits Bladder': '癃閉',
    'benefits Throat': '利咽', 'calms Mind': '安神', 'expels Wind': '祛風','Emaciation Due To General Deficiency': '虛勞',
    'scatters Cold': '散寒', 'opens Orifices': '開竅', 'regulates Qi': '調氣','tonifies Lung Yin': '滋陰潤肺',
    'regulates Blood': '調血', 'relieves Pain': '緩解疼痛', 'tonifies Qi': '補氣','diffuses Lungs': '宣散肺氣',
    'tonifies Lung Qi': '補肺氣', 'resolves Phlegm': '化痰', 'expels Lung Phlegm': '祛肺痰',
    'relaxes Sinews': '舒筋', 'releases Exterior': '解表', 'resolves Exterior': '解表','clears Liver Heat':'清肝火',
    'dispels Exterior Wind': '疏散表風', 'removes Channel Obstructions': '疏通經絡',
    'promotes Blood Circulation': '活血', 'gathers Qi': '聚氣', 'stops Bleeding': '止血','consolidates Exterior': '固表',
    'downbears Qi': '降氣', 'courses Wind': '疏風', 'improves Brain Circulation': '改善腦部循環',
    'stimulates Memory': '增強記憶', 'subsides Cough': '平咳','stimulates Lung Qi Dispersing': '宣發肺氣',
    'influences Pulse': '影響脈象','dissipates Pathogenic Heat': '疏散風熱','stimulates Lung Dispersing Function': '宣發肺氣',
    'harmonizes Ascending And Descending Functions': '調理氣機升降','stops Lacrimation': '止淚',
    'relieves Swelling': '消腫',

    // 中醫作用：任脈 CV
    'nourishes Yin': '滋陰', 'benefits Essence': '益精', 'promotes Resuscitation': '開竅醒神',
    'resolves Damp Heat': '清利濕熱', 'warms Yang': '溫陽', 'supplements Kidney': '補腎',
    'regulates Menses': '調經', 'stops Vaginal Discharge': '止帶',
    'promotes Qi Transformation Bladder Function': '助膀胱氣化',
    'nourishes Blood': '養血', 'strengthens Yang': '壯陽', 'regulates Uterus': '調理胞宮',
    'benefits Original Qi': '益元氣', 'tonifies Kidneys': '補腎', 'roots Ethereal Soul': '安魂',
    'strengthens Original Qi': '固元氣', 'promotes Fluid Transformation': '促進水液氣化',
    'promotes Fluids Excretion': '促進水液排泄', 'opens Water Passages': '通利水道',
    'tonifies Yang': '補陽', 'tonifies Original Qi': '補元氣', 'resolves Damp': '化濕',
    'regulates Penetrating Vessels': '調衝脈', 'rescues Yang': '回陽救逆',
    'strengthens Spleen': '健脾', 'warms Original Yang': '溫元陽', 'frees Original Yang': '通元陽',
    'opens Portals': '開竅', 'restores Consciousness': '醒神',
    'moves Gastrointestinal Qi': '行腸胃之氣',
    'transforms Cold Damp Accumulating Stagnations': '化寒濕積滯',
    'moves Spleen': '運脾', 'disinhibits Water Damp': '利水濕',
    'promotes Stomach Qi Descending': '促進胃氣下降', 'stimulates Stomach Qi Descending': '促進胃氣下降',
    'relieves Food Stagnation': '消食導滯', 'tonifies Spleen': '補脾', 'tonifies Stomach': '補胃',
    'promotes Stomach Rotting': '促進胃腐熟', 'promotes Stomach Ripening': '促進胃熟化',
    'regulates Stomach Qi': '調胃氣', 'subdues Rebellious Stomach Qi': '降胃氣上逆',
    'clears Heart': '清心', 'loosens Chest': '寬胸', 'rectifies Qi': '理氣',
    'downbears Counterflow': '降逆', 'harmonizes Center': '和中',
    'dispels Chest Fullness': '寬胸理氣', 'clears Lungs': '清肺', 'benefits Diaphragm': '利膈',
    'disinhibits Diaphragm': '利膈', 'benefits Breasts': '利乳', 'suppresses Cough': '止咳',
    'dispels Phlegm': '祛痰', 'disinhibits Throat': '利咽', 'soothes Asthma': '平喘',
    'dispels Interior Wind': '息內風', 'promotes Speech': '開音利語', 'clears Fire': '清火',
    'subdues Rebellious Qi': '降逆氣', 'expels Exterior Wind': '疏散表風'
  };


  const SUB = [
    [/Select a point on the map or in the list to see its name and notes\.?/g, '點選地圖或清單中的穴位，即可查看名稱與說明。'],
    [/Tap a meridian chip to highlight one channel\.?/g, '點選經脈標籤可單獨標示該經脈。'],
    [/Search works with tone marks or without:?/g, '搜尋時有無聲調符號皆可：'],
    [/Positions are schematic, for orientation only\.?/g, '位置為示意，僅供方位參考。'],
    [/They are not a substitute for written location instructions or advice from a qualified practitioner\.?/g, '不能取代文字定位說明或合格專業人員的建議。'],
    [/Body figures traced from the female and male templates\.?/g, '人體圖依女性與男性模板描繪。'],
    [/No points match\.?/g, '沒有符合的穴位。'],
    [/Try a code like ST36, pinyin like zusanli, or/g, '請試試代碼（如 ST36）、拼音（如 zusanli）或'],
    [/Needle-only point\.?/g, '僅針刺穴位。'],
    [/Not suitable for acupressure\.?/g, '不適合按壓。'],
    [/Traditionally avoided during pregnancy\.?/g, '傳統上孕期避免使用。'],
    [/WHO 2008 standard point/g, 'WHO 2008 標準穴位'],
    [/Not in WHO 2008/g, '不在 WHO 2008 標準內'],
    [/Used in clinical studies for/g, '曾用於臨床研究的病症'],
    [/Scroll or pinch to zoom[,;·]?\s*drag to move/g, '滾輪或雙指縮放，拖曳移動'],
  ];


  const MN = {
    LU: '手太陰肺經', LI: '手陽明大腸經', ST: '足陽明胃經', SP: '足太陰脾經',
    HT: '手少陰心經', SI: '手太陽小腸經', BL: '足太陽膀胱經', KI: '足少陰腎經',
    PC: '手厥陰心包經', TE: '手少陽三焦經', GB: '足少陽膽經', LR: '足厥陰肝經',
    GV: '督脈', CV: '任脈', 'EX-HN': '頭頸部奇穴', EAR: '耳穴'
  };
  const VN = {
    front: '正面', back: '背面', side: '側面', face: '臉部', headside: '頭側面',
    headback: '頭後面', handback: '手背', handpalm: '手掌', foottop: '足背',
    footsole: '足底', footin: '足內側', footout: '足外側', ear: '耳'
  };


  const DL = {};
  Object.keys(D).forEach(k => { DL[k.toLowerCase()] = D[k]; });
  const CJK = /[\u4e00-\u9fff]/;
  const SKIP = '.py,code,.tip,.cite,.pm,.row small,script,style,svg';
  const missing = (window.__missing = window.__missing || new Set());


    const cache = new Map();
  function translate(raw, el) {
    const key = (el && el.classList && el.classList.contains('acts') ? 'A:' : '') + raw;
    let v = cache.get(key);
    if (v === undefined) { v = translate0(raw, el); cache.set(key, v); }
    return v;
  }
  function translate0(raw, el) {
    const s = raw.trim();
    if (!s) return raw;
    let out = DL[s.toLowerCase()];
    if (out === undefined && el && el.classList && el.classList.contains('acts')) {
      let hit = false;
      const parts = s.split(/,\s*/).map(x => {
        const t = DL[x.toLowerCase()];
        if (t) hit = true; else if (!CJK.test(x)) missing.add(x);
        return t || x;
      });
      if (hit) out = parts.join('、');
    }
    if (out === undefined) {
      let t = s;
      SUB.forEach(([re, rep]) => { t = t.replace(re, rep); });
      if (t !== s) out = t;
    }
    if (out === undefined) {
      if (!CJK.test(s) && /[a-z]{3,}/.test(s) && !(el && el.closest(SKIP))) missing.add(s);
      return raw;
    }
    return raw.replace(s, out);
  }

  function localizeActions() {
    const seen = new WeakSet();
    const visit = o => {
      if (!o || typeof o !== 'object' || o.nodeType || seen.has(o)) return;
      seen.add(o);
      if (Array.isArray(o)) { o.forEach(visit); return; }
      if (Array.isArray(o.a)) {
        o.a.forEach((x, i) => {
          if (typeof x !== 'string') return;
          const t = DL[x.toLowerCase()];
          if (t) o.a[i] = t; else if (!CJK.test(x)) missing.add(x);
        });
      }
      Object.keys(o).forEach(k => visit(o[k]));
    };
    visit(DATA.points);
    visit(PTS);
  }

  function fix(n) {
    const el = n.parentElement;
    if (!el || el.closest('script,style')) return;
    const v = translate(n.nodeValue, el);
    if (v !== n.nodeValue) n.nodeValue = v;
  }
  function walk(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const arr = []; let n;
    while ((n = w.nextNode())) arr.push(n);
    arr.forEach(fix);
  }


  try {
    document.documentElement.lang = 'zh-Hant';
    const f = document.createElement('link');
    f.rel = 'stylesheet';
    f.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@500;700&display=swap';
    document.head.appendChild(f);
    const st = document.createElement('style');
    st.textContent = ':root{--f-zh:"Noto Serif TC","PMingLiU","Microsoft JhengHei",serif}' +
      '.card .trad{display:none}.ind li small{display:none}';
    document.head.appendChild(st);

    localizeActions();

    PTS.forEach(p => { const s = p.zs, t = p.zt || p.zs; p.zs = t; p.zt = s; });
    DATA.meridians.forEach(m => { m.en = MN[m.code] || m.en; m.zs = ''; });
    VIEWS.forEach(v => { v.en = VN[v.id] || v.en; v.zh = ''; });
    document.querySelectorAll('#chips button').forEach((b, i) => {
      const m = DATA.meridians[i]; if (m) b.title = m.en;
    });


    const ear = DATA.points.filter(p => p[1] === 'EAR').length || 69;
    document.getElementById('sub').textContent =
      PTS.length + ' 個穴位 · 十四經脈、頭頸奇穴與 ' + ear + ' 個耳穴 · 點選穴位可看名稱';
    document.getElementById('q').placeholder = '代碼、拼音、穴名或症狀，例如 LI4、hegu、足三里、頭痛';
    document.title = '穴位地圖';


    walk(document.body);
    const mo = new MutationObserver(ms => {
      mo.disconnect();
      ms.forEach(m => m.addedNodes.forEach(a => {
        if (a.nodeType === 3) fix(a); else if (a.nodeType === 1) walk(a);
      }));
      mo.observe(document.body, { childList: true, subtree: true });
    });
    mo.observe(document.body, { childList: true, subtree: true });


    render();
    renderCard();
    window.exportMissing = () => copy(JSON.stringify([...missing], null, 1));
  } catch (e) {
    console.warn('atlas-zh 套用失敗：', e);
  }
})();