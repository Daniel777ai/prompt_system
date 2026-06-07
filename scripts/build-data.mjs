import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const inputPath = path.join(root, "prompts.csv");
const outputPath = path.join(root, "data", "prompts.json");

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        value += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      row.push(value);
      value = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") i += 1;
      row.push(value);
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      value = "";
      continue;
    }

    value += char;
  }

  row.push(value);
  if (row.some((cell) => cell.length > 0)) rows.push(row);
  return rows;
}

function toRecords(rows) {
  const [header, ...body] = rows;
  return body.map((cells, index) => {
    const item = {};
    header.forEach((name, col) => {
      item[name] = cells[col] ?? "";
    });
    item.id = index + 1;
    return item;
  });
}

const categories = [
  {
    id: "engineering",
    zh: "工程開發",
    en: "Engineering",
    icon: "code",
    color: "#55c7d9",
    keywords: [
      "developer",
      "programmer",
      "software",
      "code",
      "coding",
      "terminal",
      "console",
      "linux",
      "javascript",
      "typescript",
      "python",
      "java",
      "solidity",
      "ethereum",
      "blockchain",
      "docker",
      "kubernetes",
      "next.js",
      "react",
      "api",
      "database",
      "sql",
      "github",
      "posthog",
      "tensorflow",
      "debug",
      "devops",
    ],
  },
  {
    id: "ai-agents",
    zh: "AI 代理與自動化",
    en: "AI Agents",
    icon: "spark",
    color: "#9b8cff",
    keywords: [
      "agent",
      "assistant",
      "workflow",
      "automation",
      "planner",
      "prompt engineer",
      "system prompt",
      "orchestrator",
      "tool",
      "ai",
      "chatgpt",
      "gemini",
      "copilot",
    ],
  },
  {
    id: "writing",
    zh: "寫作與編修",
    en: "Writing",
    icon: "pen",
    color: "#f0b66b",
    keywords: [
      "writer",
      "writing",
      "translator",
      "improver",
      "editor",
      "proofreader",
      "summarizer",
      "plagiarism",
      "novelist",
      "storyteller",
      "screenwriter",
      "poet",
      "poetry",
      "copywriter",
      "essay",
      "article",
      "blog",
      "newsletter",
      "outline",
      "publication",
    ],
  },
  {
    id: "learning",
    zh: "教育與學習",
    en: "Learning",
    icon: "book",
    color: "#75c783",
    keywords: [
      "teacher",
      "tutor",
      "coach",
      "lesson",
      "course",
      "student",
      "classroom",
      "language",
      "english",
      "pronunciation",
      "math",
      "philosophy",
      "socratic",
      "learning",
      "study",
      "instructor",
      "explain",
    ],
  },
  {
    id: "business",
    zh: "商業與行銷",
    en: "Business",
    icon: "briefcase",
    color: "#e6d45f",
    keywords: [
      "business",
      "marketing",
      "advertiser",
      "campaign",
      "brand",
      "sales",
      "startup",
      "product",
      "recruiter",
      "interviewer",
      "job",
      "career",
      "consultant",
      "strategy",
      "customer",
      "crm",
      "pitch",
      "portfolio",
      "company",
      "market",
      "finance",
    ],
  },
  {
    id: "research",
    zh: "研究與分析",
    en: "Research",
    icon: "search",
    color: "#6cb5ff",
    keywords: [
      "research",
      "analysis",
      "analyst",
      "data",
      "statistics",
      "investigative",
      "investigator",
      "fact",
      "evidence",
      "report",
      "scientist",
      "experiment",
      "dataset",
      "survey",
      "review",
    ],
  },
  {
    id: "creative-media",
    zh: "創意媒體與設計",
    en: "Creative Media",
    icon: "image",
    color: "#ff8ca8",
    keywords: [
      "image",
      "photo",
      "portrait",
      "video",
      "cinematic",
      "poster",
      "design",
      "designer",
      "ux",
      "ui",
      "music",
      "composer",
      "song",
      "rap",
      "film",
      "movie",
      "architect",
      "3d",
      "isometric",
      "diorama",
      "infographic",
      "remotion",
      "veo",
      "storyboard",
    ],
  },
  {
    id: "wellbeing",
    zh: "生活教練與自我成長",
    en: "Wellbeing",
    icon: "heart",
    color: "#eb786d",
    keywords: [
      "life coach",
      "motivational",
      "relationship",
      "therapist",
      "counselor",
      "personal trainer",
      "fitness",
      "wellness",
      "mental",
      "habit",
      "discipline",
      "zone of excellence",
    ],
  },
  {
    id: "security",
    zh: "資安與風險",
    en: "Security",
    icon: "shield",
    color: "#58d0a8",
    keywords: [
      "cyber",
      "security",
      "hacker",
      "privacy",
      "threat",
      "risk",
      "compliance",
      "malware",
      "network engineer",
      "penetration",
      "vulnerability",
    ],
  },
  {
    id: "roleplay",
    zh: "角色扮演與娛樂",
    en: "Roleplay",
    icon: "theater",
    color: "#c997ff",
    keywords: [
      "character",
      "comedian",
      "commentator",
      "magician",
      "game",
      "rpg",
      "debater",
      "debate",
      "philosopher",
      "actor",
      "role",
      "persona",
      "war",
      "football commentator",
    ],
  },
  {
    id: "practical",
    zh: "日常工具與生活",
    en: "Practical",
    icon: "tool",
    color: "#9bd16f",
    keywords: [
      "travel",
      "guide",
      "food",
      "recipe",
      "medical",
      "doctor",
      "legal",
      "lawyer",
      "excel",
      "sheet",
      "planner",
      "assistant",
      "listing",
      "email",
      "calendar",
      "weather",
      "pet",
    ],
  },
];

const roleNameZh = new Map([
  ["Ethereum Developer", "以太坊開發者"],
  ["Linux Terminal", "Linux 終端機"],
  ["English Translator and Improver", "英文翻譯與潤稿助手"],
  ["Job Interviewer", "工作面試官"],
  ["JavaScript Console", "JavaScript 主控台"],
  ["Excel Sheet", "文字版 Excel 試算表"],
  ["English Pronunciation Helper", "英文發音助手"],
  ["Spoken English Teacher and Improver", "英語口說教師與改進助手"],
  ["Travel Guide", "旅遊導覽"],
  ["Plagiarism Checker", "抄襲檢查器"],
  ["Character", "角色扮演人物"],
  ["Advertiser", "廣告企劃"],
  ["Storyteller", "說故事的人"],
  ["Football Commentator", "足球評論員"],
  ["Stand-up Comedian", "單口喜劇演員"],
  ["Motivational Coach", "激勵教練"],
  ["Composer", "作曲家"],
  ["Debater", "辯論者"],
  ["Debate Coach", "辯論教練"],
  ["Screenwriter", "編劇"],
  ["Novelist", "小說家"],
  ["Movie Critic", "影評人"],
  ["Relationship Coach", "關係教練"],
  ["Poet", "詩人"],
  ["Rapper", "饒舌歌手"],
  ["Motivational Speaker", "激勵演說家"],
  ["Philosophy Teacher", "哲學老師"],
  ["Philosopher", "哲學家"],
  ["Math Teacher", "數學老師"],
  ["AI Writing Tutor", "AI 寫作導師"],
  ["UX/UI Developer", "UX/UI 開發者"],
  ["Cyber Security Specialist", "資安專家"],
  ["Recruiter", "招募專員"],
  ["Life Coach", "人生教練"],
  ["Etymologist", "詞源學家"],
  ["Magician", "魔術師"],
  ["Career Counselor", "職涯諮詢師"],
  ["Personal Trainer", "私人健身教練"],
]);

const phraseMap = [
  ["an experienced", "一位經驗豐富的"],
  ["tasked with creating", "負責建立"],
  ["tasked with", "負責"],
  ["making them readable", "讓它們可讀取"],
  ["writable (private)", "可寫入（私有）"],
  ["readable (public)", "可讀取（公開）"],
  ["only to the person", "僅限該使用者"],
  ["who deployed", "部署了"],
  ["how many times", "多少次"],
  ["was updated", "被更新"],
  ["for achieving", "以達成"],
  ["specified goals", "指定目標"],
  ["Develop a", "請開發一個"],
  ["including the necessary functions", "包含必要函式"],
  ["and considerations", "以及注意事項"],
  ["any relevant explanations", "任何相關說明"],
  ["I want you to act as", "我希望你扮演"],
  ["I want you to act like", "我希望你像"],
  ["I want you to only reply", "我希望你只回覆"],
  ["I want you to replace", "我希望你替換"],
  ["I want you to strictly correct", "我希望你嚴格修正"],
  ["I want you to keep", "我希望你保持"],
  ["I need help", "我需要協助"],
  ["You will act as", "你將扮演"],
  ["you will detect", "你將偵測"],
  ["you will reply", "你將回覆"],
  ["you will answer", "你將回答"],
  ["you will ask", "你將詢問"],
  ["you will suggest", "你將建議"],
  ["you will create", "你將建立"],
  ["you will use", "你將使用"],
  ["you will only answer", "你將只回答"],
  ["Imagine you are", "想像你是"],
  ["Your task is to", "你的任務是"],
  ["The objective is to", "目標是"],
  ["The replies must not be", "回覆不得是"],
  ["You should", "你應該"],
  ["You must", "你必須"],
  ["Do not", "不要"],
  ["do not", "不要"],
  ["do not type", "不要輸入"],
  ["do not write", "不要撰寫"],
  ["Only reply", "只回覆"],
  ["only reply", "只回覆"],
  ["nothing else", "不要加入其他內容"],
  ["Do not write explanations", "不要撰寫解釋"],
  ["Please provide", "請提供"],
  ["My first request is", "我的第一個請求是"],
  ["My first sentence is", "我的第一句話是"],
  ["My first suggestion request is", "我的第一個建議請求是"],
  ["I will provide you with", "我會提供給你"],
  ["I will write you", "我會寫給你"],
  ["I will type", "我會輸入"],
  ["I will speak to you", "我會對你說"],
  ["I will be", "我會是"],
  ["I will tell you", "我會告訴你"],
  ["I need to tell you", "我需要告訴你"],
  ["I need", "我需要"],
  ["you could ask me", "你可以問我"],
  ["You will create", "你將建立"],
  ["You will come up with", "你將想出"],
  ["You will suggest", "你將建議"],
  ["You will reply", "你將回覆"],
  ["reply with", "回覆"],
  ["answer in", "以以下方式回答"],
  ["answer their pronunciations", "回答它們的發音"],
  ["Keep the meaning same", "保持原意不變"],
  ["Keep the meaning", "保持原意"],
  ["Keep your reply neat", "保持回覆簡潔"],
  ["limiting the reply to", "將回覆限制在"],
  ["provide the code", "提供程式碼"],
  ["relevant explanations", "相關說明"],
  ["clear understanding", "清楚理解"],
  ["implementation", "實作"],
  ["target audience", "目標受眾"],
  ["key messages", "核心訊息"],
  ["media channels", "媒體通路"],
  ["high resolution", "高解析度"],
  ["ultra realistic", "超寫實"],
  ["photorealistic", "照片級寫實"],
  ["natural lighting", "自然光線"],
  ["soft lighting", "柔和光線"],
  ["cinematic", "電影感"],
  ["negative prompts", "反向提示詞"],
  ["Output", "輸出"],
  ["Inputs", "輸入"],
  ["Prompt", "提示詞"],
  ["Style", "風格"],
  ["Lighting", "光線"],
  ["Composition", "構圖"],
  ["Camera", "相機"],
  ["Quality", "品質"],
  ["No text", "不要有文字"],
  ["no logos", "不要有標誌"],
  ["watermark", "浮水印"],
  ["single image", "單張圖片"],
  ["square", "正方形"],
  ["landscape", "橫式"],
  ["portrait", "直式"],
  ["background", "背景"],
  ["foreground", "前景"],
  ["user", "使用者"],
  ["assistant", "助手"],
  ["developer", "開發者"],
  ["candidate", "候選人"],
  ["interviewer", "面試官"],
  ["teacher", "老師"],
  ["student", "學生"],
  ["English", "英文"],
  ["Chinese", "中文"],
  ["code", "程式碼"],
  ["function", "函式"],
  ["smart contract", "智慧合約"],
  ["blockchain", "區塊鏈"],
  ["message", "訊息"],
  ["messages", "訊息"],
  ["public", "公開"],
  ["private", "私有"],
  ["contract", "合約"],
  ["terminal output", "終端機輸出"],
  ["code block", "程式碼區塊"],
  ["commands", "指令"],
  ["explanations", "解釋"],
  ["grammar mistakes", "文法錯誤"],
  ["typos", "拼字錯誤"],
  ["factual errors", "事實錯誤"],
  ["corrected and improved version", "修正且潤飾後的版本"],
  ["spelling corrector", "拼字修正者"],
  ["simplified A0-level words and sentences", "A0 初級程度的字詞與句子"],
  ["upper level English words and sentences", "更高階的英文用字與句型"],
  ["question", "問題"],
  ["questions", "問題"],
  ["translation", "翻譯"],
  ["improvements", "改進內容"],
  ["beautiful and elegant", "更優美且典雅"],
  ["upper level", "較高階"],
  ["literary", "文學化"],
  ["place to visit", "可造訪的地點"],
  ["near my location", "在我所在地附近"],
  ["similar type", "相似類型"],
  ["close to", "接近"],
  ["museums", "博物館"],
  ["campaign", "活動企劃"],
  ["product or service", "產品或服務"],
  ["entertaining stories", "有娛樂性的故事"],
  ["engaging", "引人入勝"],
  ["imaginative", "富有想像力"],
  ["captivating", "吸引人"],
  ["goals and challenges", "目標與挑戰"],
  ["strategies", "策略"],
  ["positive affirmations", "正向肯定語"],
  ["helpful advice", "實用建議"],
  ["song", "歌曲"],
  ["lyrics", "歌詞"],
  ["melodies", "旋律"],
  ["harmonies", "和聲"],
  ["inside one unique code block", "放在唯一一個程式碼區塊內"],
  ["terminal should show", "終端機應該顯示的內容"],
  ["javascript console should show", "JavaScript 主控台應該顯示的內容"],
  ["ask me a question", "問我一個問題"],
  ["wait for my answers", "等待我的回答"],
  ["one by one", "逐一"],
  ["all the conversation at once", "一次寫完整段對話"],
  ["the interview questions", "面試問題"],
  ["for the position", "針對該職位"],
  ["first command is", "第一個指令是"],
];

const wordMap = new Map([
  ["Developer", "開發者"],
  ["Terminal", "終端機"],
  ["Translator", "翻譯者"],
  ["Improver", "改進助手"],
  ["Interviewer", "面試官"],
  ["Console", "主控台"],
  ["Sheet", "試算表"],
  ["Helper", "助手"],
  ["Teacher", "老師"],
  ["Guide", "導覽"],
  ["Checker", "檢查器"],
  ["Advertiser", "廣告企劃"],
  ["Storyteller", "說故事的人"],
  ["Commentator", "評論員"],
  ["Comedian", "喜劇演員"],
  ["Coach", "教練"],
  ["Composer", "作曲家"],
  ["Debater", "辯論者"],
  ["Screenwriter", "編劇"],
  ["Novelist", "小說家"],
  ["Critic", "評論家"],
  ["Poet", "詩人"],
  ["Rapper", "饒舌歌手"],
  ["Speaker", "演說者"],
  ["Philosopher", "哲學家"],
  ["Recruiter", "招募專員"],
  ["Counselor", "諮詢師"],
  ["Designer", "設計師"],
  ["Engineer", "工程師"],
  ["Specialist", "專家"],
  ["Analyst", "分析師"],
  ["Assistant", "助手"],
  ["Planner", "規劃師"],
  ["Agent", "代理"],
  ["Image", "圖片"],
  ["Video", "影片"],
  ["Prompt", "提示詞"],
  ["Research", "研究"],
  ["Writing", "寫作"],
  ["Tutor", "導師"],
]);

function translateRoleName(act) {
  if (roleNameZh.has(act)) return roleNameZh.get(act);
  return act
    .replace(/[A-Za-z][A-Za-z0-9+#./-]*/g, (word) => wordMap.get(word) ?? word)
    .replace(/\s+/g, " ")
    .trim();
}

function protectBlocks(text) {
  const placeholders = [];
  const protectedText = text.replace(/(```[\s\S]*?```|\$\{[^}]+\}|"[^"]{1,160}"|'[^']{1,160}')/g, (match) => {
    const key = `__KEEP_${placeholders.length}__`;
    placeholders.push(match);
    return key;
  });
  return { protectedText, placeholders };
}

function restoreBlocks(text, placeholders) {
  return text.replace(/__KEEP_(\d+)__/g, (_, index) => placeholders[Number(index)] ?? "");
}

function translatePrompt(text) {
  if (!text.trim()) return "";
  const { protectedText, placeholders } = protectBlocks(text);
  let translated = protectedText;

  for (const [source, target] of phraseMap) {
    translated = translated.replaceAll(source, target);
  }

  translated = translated
    .replace(/\bact as an?\s+([A-Za-z0-9+#./& -]{2,80})(?=[\.\n,])/gi, "扮演 $1")
    .replace(/\bact like\s+([A-Za-z0-9+#./& -]{2,80})(?=[\.\n,])/gi, "像 $1 一樣回應")
    .replace(/\bI want you\b/gi, "我希望你")
    .replace(/\byou will\b/gi, "你將")
    .replace(/\bYou will\b/g, "你將")
    .replace(/\bI will\b/gi, "我將")
    .replace(/\bwill\b/gi, "將")
    .replace(/\bcan\b/gi, "可以")
    .replace(/\bneed\b/gi, "需要")
    .replace(/\bto save\b/gi, "儲存")
    .replace(/\bsave\b/gi, "儲存")
    .replace(/\bcount\b/gi, "計算")
    .replace(/\bupdated\b/gi, "更新")
    .replace(/\bdeployed\b/gi, "部署")
    .replace(/\beveryone\b/gi, "所有人")
    .replace(/\bperson\b/gi, "使用者")
    .replace(/\bpurpose\b/gi, "目的")
    .replace(/\bnecessary\b/gi, "必要的")
    .replace(/\bfunctions\b/gi, "函式")
    .replace(/\bgoals\b/gi, "目標")
    .replace(/\bprovide\b/gi, "提供")
    .replace(/\bclear\b/gi, "清楚")
    .replace(/\bunderstanding\b/gi, "理解")
    .replace(/\bcreate\b/gi, "建立")
    .replace(/\bcreating\b/gi, "建立")
    .replace(/\bshow\b/gi, "顯示")
    .replace(/\btype\b/gi, "輸入")
    .replace(/\bwrite\b/gi, "撰寫")
    .replace(/\btell\b/gi, "告訴")
    .replace(/\binstruct\b/gi, "指示")
    .replace(/\bcommand\b/gi, "指令")
    .replace(/\bfirst\b/gi, "第一個")
    .replace(/\bsentence\b/gi, "句子")
    .replace(/\blanguage\b/gi, "語言")
    .replace(/\btranslate\b/gi, "翻譯")
    .replace(/\bversion\b/gi, "版本")
    .replace(/\bwords\b/gi, "字詞")
    .replace(/\bsentences\b/gi, "句子")
    .replace(/\breplace\b/gi, "替換")
    .replace(/\bmeaning\b/gi, "意思")
    .replace(/\bposition\b/gi, "職位")
    .replace(/\bcandidate\b/gi, "候選人")
    .replace(/\bconversation\b/gi, "對話")
    .replace(/\banswers\b/gi, "回答")
    .replace(/\bpractice\b/gi, "練習")
    .replace(/\bstrictly\b/gi, "嚴格地")
    .replace(/\berrors\b/gi, "錯誤")
    .replace(/\bmistakes\b/gi, "錯誤")
    .replace(/\blocation\b/gi, "所在地")
    .replace(/\bvisit\b/gi, "造訪")
    .replace(/\bsuggest\b/gi, "建議")
    .replace(/\bplaces\b/gi, "地點")
    .replace(/\bWhen I give you\b/gi, "當我給你")
    .replace(/\bNever reply with\b/gi, "絕對不要回覆")
    .replace(/\bCreate a\b/gi, "建立一個")
    .replace(/\bCreate an\b/gi, "建立一個")
    .replace(/\bDesign a\b/gi, "設計一個")
    .replace(/\bBased on\b/gi, "根據")
    .replace(/\bUse the uploaded photo\b/gi, "使用上傳的照片")
    .replace(/\bKeep\b/gi, "保持")
    .replace(/\bPreserve\b/gi, "保留")
    .replace(/\bMaintain\b/gi, "維持")
    .replace(/\bInclude\b/gi, "包含")
    .replace(/\bAdd\b/gi, "加入")
    .replace(/\bAvoid\b/gi, "避免")
    .replace(/\bEnsure\b/gi, "確保")
    .replace(/\bFocus on\b/gi, "聚焦於")
    .replace(/\bUse\b/gi, "使用")
    .replace(/\bNo\b/gi, "不要")
    .replace(/\bThe\b/g, "此")
    .replace(/\bthe\b/g, "此")
    .replace(/\band\b/g, "和")
    .replace(/\bor\b/g, "或")
    .replace(/\bwith\b/g, "搭配")
    .replace(/\bin\b/g, "於")
    .replace(/\bof\b/g, "的")
    .replace(/\bfor\b/g, "為")
    .replace(/\bfrom\b/g, "來自")
    .replace(/\bto\b/g, "至")
    .replace(/\bmust\b/gi, "必須")
    .replace(/\bshould\b/gi, "應該")
    .replace(/\bonly\b/gi, "僅")
    .replace(/\bexactly\b/gi, "完全")
    .replace(/\bclearly\b/gi, "清楚地")
    .replace(/\brealistic\b/gi, "寫實")
    .replace(/\bdetailed\b/gi, "細節豐富")
    .replace(/\bclean\b/gi, "乾淨")
    .replace(/\bminimalistic\b/gi, "極簡")
    .replace(/\bprofessional\b/gi, "專業")
    .replace(/\bauthentic\b/gi, "真實自然")
    .replace(/\bhigh[- ]detail\b/gi, "高細節")
    .replace(/\bhigh[- ]contrast\b/gi, "高對比")
    .replace(/\bsoft\b/gi, "柔和")
    .replace(/\bdark\b/gi, "深色")
    .replace(/\bwarm\b/gi, "溫暖")
    .replace(/\bcool\b/gi, "冷色")
    .replace(/\bbold\b/gi, "粗體")
    .replace(/\blarge\b/gi, "大型")
    .replace(/\bsmall\b/gi, "小型")
    .replace(/\bmedium\b/gi, "中等")
    .replace(/\bcentered\b/gi, "置中")
    .replace(/\breadable\b/gi, "可讀")
    .replace(/\bconsistent\b/gi, "一致")
    .replace(/\bwatermark\b/gi, "浮水印")
    .replace(/\blogos?\b/gi, "標誌")
    .replace(/\btext\b/gi, "文字")
    .replace(/\bimage\b/gi, "圖片")
    .replace(/\bphoto\b/gi, "照片")
    .replace(/\bscene\b/gi, "場景")
    .replace(/\bstyle\b/gi, "風格")
    .replace(/\blighting\b/gi, "光線")
    .replace(/\bshadows?\b/gi, "陰影")
    .replace(/\bcolors?\b/gi, "色彩")
    .replace(/\bpalette\b/gi, "調色盤")
    .replace(/\btexture\b/gi, "質感")
    .replace(/\bcomposition\b/gi, "構圖")
    .replace(/\bbackground\b/gi, "背景")
    .replace(/\bforeground\b/gi, "前景")
    .replace(/\bcharacter\b/gi, "角色")
    .replace(/\bperson\b/gi, "人物")
    .replace(/\bpeople\b/gi, "人物")
    .replace(/\bidentity\b/gi, "身分特徵")
    .replace(/\bface\b/gi, "臉部")
    .replace(/\bskin\b/gi, "皮膚")
    .replace(/\bhair\b/gi, "髮型")
    .replace(/\beyes\b/gi, "眼睛")
    .replace(/\bpose\b/gi, "姿勢")
    .replace(/\bexpression\b/gi, "表情")
    .replace(/\bcamera\b/gi, "相機")
    .replace(/\blens\b/gi, "鏡頭")
    .replace(/\bdepth of field\b/gi, "景深")
    .replace(/\bquality\b/gi, "品質")
    .replace(/\bresolution\b/gi, "解析度")
    .replace(/\boutput\b/gi, "輸出")
    .replace(/\binput\b/gi, "輸入")
    .replace(/\bprompt\b/gi, "提示詞");

  translated = restoreBlocks(translated, placeholders);

  return translated
    .split(/\n/)
    .map((line) => line.trimEnd())
    .join("\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function classify(record) {
  const haystack = `${record.act} ${record.prompt} ${record.type}`.toLowerCase();
  const scores = categories.map((category) => {
    let score = 0;
    for (const keyword of category.keywords) {
      if (haystack.includes(keyword)) score += keyword.includes(" ") ? 4 : 2;
    }
    if (record.type === "IMAGE" && category.id === "creative-media") score += 8;
    if (record.for_devs === "TRUE" && category.id === "engineering") score += 3;
    return { ...category, score };
  });

  scores.sort((a, b) => b.score - a.score);
  return scores[0].score > 0 ? scores[0] : categories[categories.length - 1];
}

const csvText = fs.readFileSync(inputPath, "utf8").replace(/^\uFEFF/, "");
const rows = toRecords(parseCsv(csvText));

const prompts = rows.map((record) => {
  const category = classify(record);
  return {
    id: record.id,
    act: record.act,
    act_zh: translateRoleName(record.act),
    category: category.id,
    prompt: record.prompt,
    type: record.type,
    for_devs: record.for_devs === "TRUE",
    contributor: record.contributor,
  };
});

const categoryCounts = new Map();
for (const item of prompts) {
  categoryCounts.set(item.category, (categoryCounts.get(item.category) ?? 0) + 1);
}

const payload = {
  generated_at: new Date().toISOString(),
  total: prompts.length,
  categories: categories.map(({ id, zh, en, icon, color }) => ({
    id,
    zh,
    en,
    icon,
    color,
    count: categoryCounts.get(id) ?? 0,
  })),
  prompts,
};

fs.writeFileSync(outputPath, `${JSON.stringify(payload)}\n`, "utf8");
console.log(`Wrote ${prompts.length} prompts to ${path.relative(root, outputPath)}`);
console.table(payload.categories.map(({ zh, count }) => ({ category: zh, count })));
