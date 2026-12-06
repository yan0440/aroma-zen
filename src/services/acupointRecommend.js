const MODEL = 'gemini-3.5-flash-lite';

const buildPrompt = (symptom, acupoints) => {
  const list = acupoints
    .map((item) => {
      const code =
        item?.acuTable?.code || item?.code || '';
      const name = item?.name || '';
      const indications =
        item?.acuDetails?.indications ||
        item?.indications ||
        item?.['主治'] ||
        item?.effect ||
        '';

      return `${code} ${name}：${indications}`;
    })
    .filter((line) => line.trim().length > 3)
    .join('\n');

  return `你是一位熟悉中醫針灸的助理。請只從下面這份穴位清單中挑選，不要發明清單以外的穴位。

使用者描述：${symptom}

可用穴位：
${list}

請回傳 JSON，格式如下：
{
  "codes": ["ST36", "LI4"],
  "reason": "一句話說明為什麼選這些穴位，40 字以內"
}

規則：
- codes 最多 5 個，必須是清單中出現過的國際代碼。
- 如果症狀與穴位無關，codes 回傳空陣列，reason 說明無法對應。
- 不要提供劑量、針刺深度或醫療建議。`;
};

const parseJson = (text) => {
  const cleaned = String(text || '')
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim();

  return JSON.parse(cleaned);
};

export async function recommendAcupoints({
  symptom,
  acupoints,
}) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error(
      '尚未設定 VITE_GEMINI_API_KEY，請在 .env.local 加入金鑰後重新啟動。'
    );
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: buildPrompt(symptom, acupoints),
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    }
  );

  if (!response.ok) {
    const detail = await response.text();

    throw new Error(
      `AI 回應失敗（${response.status}）：${detail.slice(0, 120)}`
    );
  }

  const data = await response.json();

  const text =
    data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new Error('AI 沒有回傳內容，請再試一次。');
  }

  const parsed = parseJson(text);

  return {
    codes: Array.isArray(parsed?.codes)
      ? parsed.codes
          .map((code) =>
            String(code || '')
              .trim()
              .toUpperCase()
              .replace(/\s+/g, '')
          )
          .filter(Boolean)
      : [],
    reason: String(parsed?.reason || '').trim(),
  };
}