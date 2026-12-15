import type { DuaType, VerificationStatus } from "@/lib/types";

export interface EditorialOverride {
  text?: string;
  type?: DuaType;
  source?: string | null;
  sourceReference?: string | null;
  repeatCount?: number;
  published: boolean;
  featured?: boolean;
  verificationStatus: VerificationStatus;
  hadithGrade: string | null;
  gradingAuthority: string | null;
  editorialNotes: string | null;
  categorySlugs: string[];
  occasionSlugs: string[];
}

interface DecisionInput extends Partial<EditorialOverride> {
  categorySlugs: string[];
}

function decision(input: DecisionInput): EditorialOverride {
  return {
    ...input,
    published: input.published ?? true,
    verificationStatus: input.verificationStatus ?? "verified",
    hadithGrade: input.hadithGrade ?? null,
    gradingAuthority: input.gradingAuthority ?? null,
    editorialNotes: input.editorialNotes ?? null,
    categorySlugs: input.categorySlugs,
    occasionSlugs: input.occasionSlugs ?? [],
  };
}

function prophetic(
  input: DecisionInput & {
    source: string;
    sourceReference: string;
    hadithGrade: string;
    gradingAuthority: string;
  },
) {
  return decision({
    ...input,
    type: "sunnah",
    categorySlugs: ["prophetic", ...input.categorySlugs],
  });
}

function hiddenProphetic(status: VerificationStatus, editorialNotes: string, extra: Partial<EditorialOverride> = {}) {
  return decision({
    ...extra,
    type: "sunnah",
    published: false,
    verificationStatus: status,
    editorialNotes,
    categorySlugs: extra.categorySlugs ?? ["prophetic"],
  });
}

function hiddenRuqyah(status: VerificationStatus, editorialNotes: string, extra: Partial<EditorialOverride> = {}) {
  return decision({
    ...extra,
    type: "sunnah",
    published: false,
    verificationStatus: status,
    editorialNotes,
    categorySlugs: extra.categorySlugs ?? ["ruqyah", "protection"],
  });
}

function hiddenQuran(editorialNotes: string) {
  return decision({
    type: "quran",
    published: false,
    verificationStatus: "not_dua",
    editorialNotes,
    categorySlugs: ["quranic"],
  });
}

const notIndependentDua = "النص آية خبرية أو توجيهية أو جزء من سياق سردي وليس صيغة دعاء مستقلة، لذلك استُبعد من العرض العام حتى لا تُقدَّم المكتبة بوصفها أدعية غير دقيقة.";


function hiddenInAzkar(type: DuaType, targetId: string, extra: Partial<EditorialOverride> = {}) {
  const relocationNote = `هذا النص ممثل في مكتبة الأذكار المستقلة عند ${targetId}؛ لذلك أُخفي من مكتبة الأدعية العامة حتى لا يتكرر المحتوى نفسه في مكانين.`;
  const priorNote = extra.editorialNotes?.trim();
  const categorySlugs = extra.categorySlugs ?? [];
  const categoriesWithDefault = type === "sunnah" && !categorySlugs.includes("prophetic") ? ["prophetic", ...categorySlugs] : categorySlugs;

  return decision({
    ...extra,
    type,
    published: false,
    featured: false,
    verificationStatus: "duplicate",
    editorialNotes: priorNote ? `${priorNote} ${relocationNote}` : relocationNote,
    categorySlugs: categoriesWithDefault.length ? categoriesWithDefault : type === "sunnah" ? ["prophetic"] : ["quranic"],
    occasionSlugs: [],
  });
}

export const azkarRelocationTargets: Record<string, string> = {
  "ad3yah#2.1": "athkar#1.7",
  "ad3yah#2.2": "athkar#28.3",
  "ad3yah#2.4": "athkar#23.6",
  "ad3yah#2.5": "athkar#35.2",
  "ad3yah#2.6": "athkar#28.6",
  "ad3yah#2.8": "athkar#4.9",
  "ad3yah#2.16": "athkar#20.4",
  "ad3yah#2.17": "athkar#23.7",
  "ad3yah#2.19": "athkar#16.1",
  "ad3yah#2.21": "athkar#28.8",
  "ad3yah#2.22": "athkar#1.12",
  "ad3yah#2.23": "athkar#1.13",
  "ad3yah#2.25": "athkar#42.1",
  "ad3yah#2.26": "athkar#1.10",
  "ad3yah#2.29": "athkar#27.1",
  "ad3yah#2.32": "athkar#28.7",
  "ad3yah#3.2": "athkar#1.1",
  "ad3yah#3.3": "athkar#1.2",
  "ad3yah#3.4": "athkar#1.3",
  "ad3yah#3.5": "athkar#1.4",
  "ad3yah#3.6": "athkar#2.21",
  "ad3yah#3.9": "athkar#130.1",
  "ad3yah#3.10": "athkar#31.1",
  "ad3yah#3.11": "athkar#1.14",
  "ad3yah#1.4": "athkar#4.3",
  "ad3yah#1.8": "athkar#5.4",
  "curated#sleep-trust-01": "athkar#4.13",
  "curated#arafah-01": "athkar#121.1",
};

export const editorialCuration: Record<string, EditorialOverride> = {
  "ad3yah#1.1": decision({ categorySlugs: ["quranic", "protection", "knowledge"] }),
  "ad3yah#1.2": decision({ categorySlugs: ["quranic"], occasionSlugs: ["ramadan", "eid-al-fitr"] }),
  "ad3yah#1.3": decision({ categorySlugs: ["quranic", "forgiveness"] }),
  "ad3yah#1.4": hiddenInAzkar("quran", "athkar#4.3", { categorySlugs: ["quranic", "forgiveness", "relief"] }),
  "ad3yah#1.5": decision({ categorySlugs: ["quranic", "guidance"] }),
  "ad3yah#1.6": decision({ categorySlugs: ["quranic", "forgiveness", "paradise"] }),
  "ad3yah#1.7": decision({ categorySlugs: ["quranic", "forgiveness", "relief"] }),
  "ad3yah#1.8": hiddenInAzkar("quran", "athkar#5.4", { categorySlugs: ["quranic", "forgiveness", "paradise"] }),
  "ad3yah#1.9": decision({ categorySlugs: ["quranic", "forgiveness"] }),
  "ad3yah#1.10": decision({ categorySlugs: ["quranic", "protection"] }),
  "ad3yah#1.11": decision({ categorySlugs: ["quranic", "forgiveness", "knowledge"] }),
  "ad3yah#1.12": decision({ categorySlugs: ["quranic", "parents", "guidance"] }),
  "ad3yah#1.13": decision({ categorySlugs: ["quranic", "parents", "forgiveness"] }),
  "ad3yah#1.14": decision({ categorySlugs: ["quranic", "knowledge"] }),
  "ad3yah#1.15": decision({ categorySlugs: ["quranic", "protection", "ruqyah"] }),
  "ad3yah#1.16": decision({ categorySlugs: ["quranic", "forgiveness"] }),
  "ad3yah#1.17": decision({ categorySlugs: ["quranic", "parents", "guidance"] }),
  "ad3yah#1.18": decision({ categorySlugs: ["quranic", "knowledge", "paradise"] }),
  "ad3yah#1.19": decision({ categorySlugs: ["quranic", "paradise", "relief"] }),
  "ad3yah#1.20": decision({ categorySlugs: ["quranic", "forgiveness"] }),
  "ad3yah#1.21": decision({ categorySlugs: ["quranic", "rizq"] }),
  "ad3yah#1.22": decision({ categorySlugs: ["quranic", "forgiveness", "paradise"] }),
  "ad3yah#1.23": decision({ categorySlugs: ["quranic", "parents", "guidance", "forgiveness"] }),
  "ad3yah#1.24": decision({ categorySlugs: ["quranic", "forgiveness"] }),
  "ad3yah#1.25": decision({ categorySlugs: ["quranic", "forgiveness", "paradise"] }),
  "ad3yah#1.26": hiddenQuran(notIndependentDua),
  "ad3yah#1.27": hiddenQuran(notIndependentDua),
  "ad3yah#1.28": hiddenQuran(notIndependentDua),
  "ad3yah#1.29": decision({ categorySlugs: ["quranic", "guidance", "relief"] }),
  "ad3yah#1.30": hiddenQuran(notIndependentDua),
  "ad3yah#1.31": hiddenQuran(notIndependentDua),
  "ad3yah#1.32": hiddenQuran(notIndependentDua),
  "ad3yah#1.33": hiddenQuran(notIndependentDua),
  "ad3yah#1.34": hiddenQuran(notIndependentDua),
  "ad3yah#1.35": hiddenQuran(notIndependentDua),

  "ad3yah#2.1": hiddenInAzkar("sunnah", "athkar#1.7", {
    source: "صحيح البخاري",
    sourceReference: "٦٣٠٦",
    hadithGrade: "صحيح",
    gradingAuthority: "صحيح البخاري",
    editorialNotes: "سيد الاستغفار، وهو من أذكار الصباح والمساء.",
    categorySlugs: ["forgiveness"],
  }),
  "ad3yah#2.2": hiddenInAzkar("sunnah", "athkar#28.3", {
    source: "صحيح البخاري وصحيح مسلم",
    sourceReference: "البخاري ٨٣٤، مسلم ٢٧٠٥",
    hadithGrade: "صحيح",
    gradingAuthority: "متفق عليه",
    categorySlugs: ["forgiveness"],
  }),
  "ad3yah#2.3": prophetic({
    source: "صحيح البخاري",
    sourceReference: "٦٣٩٨",
    hadithGrade: "صحيح",
    gradingAuthority: "صحيح البخاري",
    categorySlugs: ["forgiveness"],
  }),
  "ad3yah#2.4": hiddenInAzkar("sunnah", "athkar#23.6", {
    source: "صحيح مسلم",
    sourceReference: "٤٨٣",
    hadithGrade: "صحيح",
    gradingAuthority: "صحيح مسلم",
    editorialNotes: "ورد بصفته من دعاء النبي ﷺ في سجوده.",
    categorySlugs: ["forgiveness"],
  }),
  "ad3yah#2.5": hiddenInAzkar("sunnah", "athkar#35.2", {
    source: "صحيح البخاري",
    sourceReference: "٦٣٦٩",
    hadithGrade: "صحيح",
    gradingAuthority: "صحيح البخاري",
    categorySlugs: ["relief", "rizq", "protection"],
  }),
  "ad3yah#2.6": hiddenInAzkar("sunnah", "athkar#28.6", {
    source: "صحيح البخاري",
    sourceReference: "٦٣٦٥",
    hadithGrade: "صحيح",
    gradingAuthority: "صحيح البخاري",
    categorySlugs: ["protection"],
  }),
  "ad3yah#2.7": prophetic({
    source: "صحيح البخاري",
    sourceReference: "٦٣٦٨",
    hadithGrade: "صحيح",
    gradingAuthority: "صحيح البخاري",
    categorySlugs: ["forgiveness", "protection", "relief"],
  }),
  "ad3yah#2.8": hiddenInAzkar("sunnah", "athkar#4.9", {
    source: "صحيح مسلم",
    sourceReference: "٢٧١٣",
    hadithGrade: "صحيح",
    gradingAuthority: "صحيح مسلم",
    editorialNotes: "احتُفظ بهذا اللفظ الجامع بدل تكرار اللفظ الناقص الموجود في ملف الرقية.",
    categorySlugs: ["protection", "ruqyah", "rizq", "relief"],
  }),
  "ad3yah#2.9": prophetic({
    source: "صحيح مسلم",
    sourceReference: "٢٧١٦",
    hadithGrade: "صحيح",
    gradingAuthority: "صحيح مسلم",
    categorySlugs: ["protection"],
  }),
  "ad3yah#2.10": prophetic({
    source: "صحيح مسلم",
    sourceReference: "٢٧٢٠",
    hadithGrade: "صحيح",
    gradingAuthority: "صحيح مسلم",
    categorySlugs: ["guidance"],
  }),
  "ad3yah#2.11": prophetic({
    source: "صحيح مسلم",
    sourceReference: "٢٧٢١",
    hadithGrade: "صحيح",
    gradingAuthority: "صحيح مسلم",
    categorySlugs: ["guidance", "rizq"],
  }),
  "ad3yah#2.12": prophetic({
    source: "صحيح مسلم",
    sourceReference: "٢٧٢٢",
    hadithGrade: "صحيح",
    gradingAuthority: "صحيح مسلم",
    categorySlugs: ["protection", "knowledge", "guidance"],
  }),
  "ad3yah#2.13": prophetic({
    source: "صحيح مسلم",
    sourceReference: "٢٧١٧",
    hadithGrade: "صحيح",
    gradingAuthority: "صحيح مسلم",
    categorySlugs: ["guidance", "protection"],
  }),
  "ad3yah#2.14": prophetic({
    source: "صحيح مسلم",
    sourceReference: "٢٧٣٩",
    hadithGrade: "صحيح",
    gradingAuthority: "صحيح مسلم",
    categorySlugs: ["protection", "healing"],
  }),
  "ad3yah#2.15": prophetic({
    source: "صحيح مسلم",
    sourceReference: "٢٦٥٥",
    hadithGrade: "صحيح",
    gradingAuthority: "صحيح مسلم",
    categorySlugs: ["guidance"],
  }),
  "ad3yah#2.16": hiddenInAzkar("sunnah", "athkar#20.4", {
    source: "صحيح مسلم",
    sourceReference: "٧٧٠",
    hadithGrade: "صحيح",
    gradingAuthority: "صحيح مسلم",
    editorialNotes: "من دعاء الاستفتاح.",
    categorySlugs: ["guidance"],
  }),
  "ad3yah#2.17": hiddenInAzkar("sunnah", "athkar#23.7", {
    source: "صحيح مسلم",
    sourceReference: "٤٨٦",
    hadithGrade: "صحيح",
    gradingAuthority: "صحيح مسلم",
    categorySlugs: ["protection"],
  }),
  "ad3yah#2.18": prophetic({
    source: "صحيح البخاري وصحيح مسلم",
    sourceReference: "البخاري ٦٣٤٧، مسلم ٢٧٠٧",
    hadithGrade: "صحيح",
    gradingAuthority: "متفق عليه",
    categorySlugs: ["relief", "protection"],
  }),
  "ad3yah#2.19": hiddenInAzkar("sunnah", "athkar#16.1", {
    source: "صحيح البخاري وصحيح مسلم",
    sourceReference: "البخاري ٦٣١٦، مسلم ٧٦٣",
    hadithGrade: "صحيح",
    gradingAuthority: "متفق عليه",
    editorialNotes: "ترد هذه الخصال في أدعية الذهاب إلى المسجد ببعض التفاوت في الألفاظ.",
    categorySlugs: ["guidance"],
  }),
  "ad3yah#2.20": prophetic({
    source: "سنن ابن ماجه",
    sourceReference: "٣٨٤٦",
    hadithGrade: "صحيح",
    gradingAuthority: "الألباني وشعيب الأرناؤوط",
    categorySlugs: ["paradise", "protection"],
  }),
  "ad3yah#2.21": hiddenInAzkar("sunnah", "athkar#28.8", {
    source: "سنن النسائي",
    sourceReference: "١٣٠٥",
    hadithGrade: "صحيح",
    gradingAuthority: "الألباني",
    categorySlugs: ["guidance", "paradise"],
  }),
  "ad3yah#2.22": hiddenInAzkar("sunnah", "athkar#1.12", {
    text: "اللَّهُمَّ إني أسألُكَ العفوَ والعافيةَ في الدنيا والآخرةِ، اللَّهُمَّ إني أسألُكَ العفوَ والعافيةَ في ديني ودنيايَ وأهلي ومالي، اللَّهُمَّ استرْ عوراتي وآمنْ روعاتي، واحفظني من بين يديَّ ومن خلفي وعن يميني وعن شمالي ومن فوقي، وأعوذُ بعظمتِكَ أن أُغتالَ من تحتي.",
    source: "سنن ابن ماجه",
    sourceReference: "٣٨٧١",
    hadithGrade: "صحيح",
    gradingAuthority: "الألباني وشعيب الأرناؤوط",
    editorialNotes: "من أذكار الصباح والمساء.",
    categorySlugs: ["forgiveness", "healing", "protection"],
  }),
  "ad3yah#2.23": hiddenInAzkar("sunnah", "athkar#1.13", {
    source: "جامع الترمذي",
    sourceReference: "٣٣٩٢",
    hadithGrade: "صحيح",
    gradingAuthority: "الألباني وشعيب الأرناؤوط",
    categorySlugs: ["protection"],
  }),
  "ad3yah#2.24": prophetic({
    text: "اللَّهُمَّ إني أسألُكَ الثباتَ في الأمرِ، وأسألُكَ عزيمةَ الرشدِ، وأسألُكَ شكرَ نعمتِكَ وحسنَ عبادتِكَ، وأسألُكَ لسانًا صادقًا وقلبًا سليمًا، وأعوذُ بكَ من شرِّ ما تعلمُ، وأسألُكَ من خيرِ ما تعلمُ، وأستغفرُكَ مما تعلمُ، إنكَ أنتَ علَّامُ الغيوبِ.",
    source: "جامع الترمذي وسنن النسائي ومسند أحمد",
    sourceReference: "الترمذي ٣٤٠٧، النسائي ١٣٠٤، أحمد ١٧١٥٥",
    hadithGrade: "صحيح",
    gradingAuthority: "الألباني",
    editorialNotes: "اعتُمد اللفظ الثابت في طرق شداد بن أوس بدل الصيغة المركبة في المصدر المستورد التي جمعت زيادات من روايات مختلفة.",
    categorySlugs: ["guidance", "forgiveness", "knowledge"],
  }),
  "ad3yah#2.25": hiddenInAzkar("sunnah", "athkar#42.1", {
    source: "جامع الترمذي",
    sourceReference: "٣٥٦٣",
    hadithGrade: "حسن",
    gradingAuthority: "الترمذي",
    categorySlugs: ["rizq"],
  }),
  "ad3yah#2.26": hiddenInAzkar("sunnah", "athkar#1.10", {
    source: "سنن أبي داود",
    sourceReference: "٥٠٩٠",
    hadithGrade: "حسن",
    gradingAuthority: "شعيب الأرناؤوط",
    repeatCount: 3,
    editorialNotes: "ورد في الحديث أنه يقال ثلاث مرات صباحًا ومساءً.",
    categorySlugs: ["healing", "protection"],
  }),
  "ad3yah#2.27": prophetic({
    source: "جامع الترمذي",
    sourceReference: "٣٥٥١",
    hadithGrade: "حسن صحيح",
    gradingAuthority: "الترمذي",
    categorySlugs: ["guidance", "forgiveness"],
  }),
  "ad3yah#2.28": hiddenProphetic(
    "unestablished",
    "اشتُهر هذا اللفظ الطويل في قصة أحد، لكن تخريجه محل نظر قوي؛ فقد خشي الذهبي كونه موضوعًا رغم ظاهر السند. استُبعد احتياطًا بدل تقديمه كدعاء نبوي.",
    { hadithGrade: "غير ثابت" },
  ),
  "ad3yah#2.29": hiddenInAzkar("sunnah", "athkar#27.1", {
    source: "صحيح البخاري وصحيح مسلم",
    sourceReference: "البخاري ٦٣٥٧، مسلم ٤٠٦",
    hadithGrade: "صحيح",
    gradingAuthority: "متفق عليه",
    categorySlugs: [],
    occasionSlugs: ["friday"],
  }),
  "ad3yah#2.30": prophetic({
    source: "صحيح البخاري",
    sourceReference: "٧٤٢٣",
    hadithGrade: "صحيح",
    gradingAuthority: "صحيح البخاري",
    verificationStatus: "derived",
    editorialNotes: "الصيغة تطبيق مباشر للتوجيه النبوي: «إذا سألتم الله فاسألوه الفردوس»، وليست لفظًا نبويًا حرفيًا مستقلًا.",
    categorySlugs: ["paradise"],
  }),
  "ad3yah#2.31": prophetic({
    text: "اللَّهُمَّ أجِرني من النارِ.",
    source: "جامع الترمذي",
    sourceReference: "٢٥٧٢",
    hadithGrade: "صحيح",
    gradingAuthority: "الألباني",
    verificationStatus: "derived",
    repeatCount: 3,
    editorialNotes: "الحديث يذكر الاستجارة من النار ثلاث مرات دون تقييدها بصلاة معينة؛ لذلك أعيدت الصياغة إلى لفظ مفرد قابل للتكرار، وهي تطبيق للحديث لا حرفية متن مستقل.",
    categorySlugs: ["paradise", "protection"],
  }),
  "ad3yah#2.32": hiddenInAzkar("sunnah", "athkar#28.7", {
    text: "اللَّهُمَّ إني أسألُكَ الجنةَ.",
    source: "جامع الترمذي",
    sourceReference: "٢٥٧٢",
    hadithGrade: "صحيح",
    gradingAuthority: "الألباني",
    verificationStatus: "derived",
    repeatCount: 3,
    editorialNotes: "الحديث يذكر سؤال الجنة ثلاث مرات دون تقييده بصلاة معينة؛ لذلك أعيدت الصياغة إلى لفظ مفرد قابل للتكرار، وهو تطبيق للحديث لا حرفية متن مستقل.",
    categorySlugs: ["paradise"],
  }),
  "ad3yah#2.33": prophetic({
    source: "سنن ابن ماجه",
    sourceReference: "٣٨٥١",
    hadithGrade: "صحيح لغيره",
    gradingAuthority: "الألباني",
    editorialNotes: "صححه الألباني لغيره، وقوّى شعيب الأرناؤوط ثبوته بالشواهد؛ وفي اتصال بعض طرقه كلام معروف عند المحققين.",
    categorySlugs: ["healing", "protection"],
  }),
  "ad3yah#2.34": hiddenProphetic(
    "unestablished",
    "ثبت معنى فضل اليقين والمعافاة في نصوص أخرى، لكن لم يثبت هذا اللفظ المختصر بوصفه دعاء نبويًا مستقلًا؛ لذلك استُبعد بدل نسبته إلى السنة.",
    { hadithGrade: "غير ثابت" },
  ),
  "ad3yah#2.35": prophetic({
    source: "جامع الترمذي",
    sourceReference: "٣٥٠٢",
    hadithGrade: "حسن",
    gradingAuthority: "الترمذي",
    editorialNotes: "قال الترمذي: حسن غريب، وصححه الألباني بمجموع الطرق.",
    categorySlugs: ["guidance", "healing", "relief"],
  }),
  "ad3yah#2.36": hiddenProphetic(
    "unestablished",
    "أصل قصة الحساب اليسير ثابت، لكن هذا اللفظ المختصر بوصفه دعاء قاله النبي ﷺ تفردت به طريق محل خلاف؛ لذلك لم يُعرض كدعاء موثق.",
    { hadithGrade: "مختلف فيه" },
  ),
  "ad3yah#2.37": hiddenProphetic(
    "weak",
    "ضعفه الألباني في ضعيف الترمذي وإرواء الغليل رغم شهرته، فلا يصح تقديمه في المكتبة بوصفه دعاء نبويًا ثابتًا.",
    { hadithGrade: "ضعيف" },
  ),
  "ad3yah#2.38": prophetic({
    text: "اللَّهُمَّ أحسنتَ خَلقي فأحسِنْ خُلُقي.",
    source: "مسند أحمد",
    sourceReference: "٢٤٣٩٢",
    hadithGrade: "صحيح",
    gradingAuthority: "الألباني",
    editorialNotes: "صحح الألباني هذا اللفظ المطلق في صحيح الجامع ١٣٠٧، مع وجود كلام في بعض طرقه عند محققي المسند؛ أما تقييده بالنظر في المرآة فضعيف. عُدّل اللفظ من الصيغة المشهورة إلى الصيغة المحققة.",
    categorySlugs: ["guidance"],
  }),
  "ad3yah#2.39": decision({
    type: "general",
    source: "صحيح الجامع",
    sourceReference: "١٥٩٠",
    verificationStatus: "derived",
    hadithGrade: "صحيح",
    gradingAuthority: "الألباني",
    editorialNotes: "صيغة دعاء مستنبطة من التوجيه النبوي بسؤال الله تجديد الإيمان في القلوب، وليست لفظًا نبويًا حرفيًا؛ لذلك صُنفت عامة لا سنة.",
    categorySlugs: ["guidance"],
  }),
  "ad3yah#2.40": hiddenProphetic(
    "duplicate",
    "النص الأصلي كان مركبًا من دعاءين مستقلين ثابتين. استُبعد المركب وأُضيف كل دعاء بلفظه ومصدره المستقل حتى لا تختلط الروايتان.",
    { hadithGrade: "مركب من روايتين" },
  ),
  "ad3yah#2.41": prophetic({
    source: "صحيح الجامع",
    sourceReference: "١٢٧٨",
    hadithGrade: "صحيح عند الألباني",
    gradingAuthority: "الألباني",
    editorialNotes: "صححه الألباني في صحيح الجامع ١٢٧٨، بينما تحفظ بعض الباحثين بسبب اختلاف التوثيق في طريق ابن مسعود وتقوية المراسيل؛ ذُكر هذا الخلاف بدل تقديمه بلا تنبيه.",
    categorySlugs: ["rizq"],
  }),
  "ad3yah#2.42": hiddenProphetic(
    "unestablished",
    "اللفظ ورد داخل قصة سياقية عن رجل أدرك الصلاة، ولم يثبت بصفته صيغة دعاء عامة علمها النبي ﷺ؛ لذلك استُبعد من العرض العام.",
    { hadithGrade: "سياقي غير مستقل" },
  ),
  "ad3yah#2.43": prophetic({
    source: "جامع الترمذي",
    sourceReference: "٢١٤٠",
    hadithGrade: "صحيح",
    gradingAuthority: "الألباني",
    categorySlugs: ["guidance"],
  }),
  "ad3yah#2.44": hiddenProphetic(
    "unestablished",
    "لم يثبت هذا اللفظ دعاءً مستقلًا عن النبي ﷺ؛ ومعناه يحتاج إلى ضبط حتى لا يُفهم اعتماد المسيء على حسنات غيره، فاستُبعد.",
    { hadithGrade: "غير ثابت" },
  ),
  "ad3yah#2.45": decision({
    text: "اللَّهُمَّ إني أسألُكَ إيمانًا لا يرتدُّ، ونعيمًا لا ينفدُ، ومرافقةَ محمدٍ صلى اللهُ عليه وسلم في أعلى جنةِ الخلدِ.",
    type: "general",
    source: "صحيح ابن حبان",
    sourceReference: "١٩٧٠",
    verificationStatus: "verified",
    hadithGrade: "إسناده حسن",
    gradingAuthority: "شعيب الأرناؤوط",
    editorialNotes: "هذا دعاء عبد الله بن مسعود رضي الله عنه لا لفظٌ دعا به النبي ﷺ بنفسه، لكن النبي ﷺ أقره حين قال له: «سل تعطه». صُنف عامًا بدل إدخاله في أدعية الرسول المباشرة.",
    categorySlugs: ["paradise", "guidance"],
  }),
  "ad3yah#2.46": hiddenProphetic(
    "unestablished",
    "الثابت حديثٌ في وصف بعض الناس بأنهم مفاتيح للخير، أما تحويله إلى هذه الصيغة الدعائية فلم يثبت؛ لذلك لا يُنشر كدعاء نبوي.",
    { hadithGrade: "غير ثابت" },
  ),
  "ad3yah#2.47": prophetic({
    source: "المعجم الكبير للطبراني",
    sourceReference: "٤/٨١ (٣٧١٠؛ وفي ترقيم آخر ٣٧١٢)",
    hadithGrade: "حسن",
    gradingAuthority: "الألباني",
    editorialNotes: "حسنه الألباني في صحيح الجامع ١٢٦٢ بمجموع الطرق، مع وجود من لم يُعرف في طريق الطبراني كما نبه الهيثمي؛ وبعض معانيه وارد ضمن دعاء العفو والعافية الجامع.",
    categorySlugs: ["protection", "rizq"],
  }),
  "ad3yah#2.48": prophetic({
    text: "اللَّهُمَّ إني أسألُكَ فعلَ الخيراتِ، وتركَ المنكراتِ، وحبَّ المساكينِ، وأن تغفرَ لي وترحمني، وإذا أردتَ فتنةً في قومٍ فتوفَّني غيرَ مفتونٍ، وأسألُكَ حبَّكَ، وحبَّ من يحبُّكَ، وحبَّ عملٍ يقرِّبُ إلى حبِّكَ.",
    source: "جامع الترمذي",
    sourceReference: "٣٢٣٥",
    hadithGrade: "حسن صحيح",
    gradingAuthority: "الترمذي",
    editorialNotes: "صُححت ألفاظ المصدر المستورد التي غيّرت مواضع من الحديث؛ اعتُمد لفظ الترمذي المشهور في القصة.",
    categorySlugs: ["guidance", "forgiveness"],
  }),
  "ad3yah#2.49": prophetic({
    source: "مسند أحمد وصحيح ابن حبان",
    sourceReference: "أحمد ١٩٩٩٢، ابن حبان ٨٩٩",
    hadithGrade: "صحيح",
    gradingAuthority: "محققو المسند وابن حبان",
    categorySlugs: ["guidance", "protection"],
  }),
  "ad3yah#2.50": prophetic({
    text: "اللَّهُمَّ أحسِنْ عاقبتَنا في الأمورِ كلِّها، وأجِرنا من خِزيِ الدنيا وعذابِ الآخرةِ.",
    source: "صحيح ابن حبان ومسند أحمد",
    sourceReference: "ابن حبان ٩٤٩، أحمد ١٧٦٢٨",
    hadithGrade: "حسن عند بعض المحققين",
    gradingAuthority: "ابن حبان والهيثمي وابن كثير",
    editorialNotes: "حسنه ابن كثير وقوّى الهيثمي رجال أحمد وأحد أسانيد الطبراني، بينما ضعفه الألباني؛ وبُيّن هذا الخلاف بدل تقديمه بصحيح مطلق. كما أُكمل اللفظ الناقص في المصدر المستورد بلفظ «وعذاب الآخرة».",
    categorySlugs: ["guidance", "relief"],
  }),
  "ad3yah#2.51": hiddenProphetic(
    "weak",
    "إسناد هذا اللفظ ضعيف عند التحقيق الحديث، وإن صح معناه من نصوص أخرى في العلم النافع. استُبعد حتى لا يُنسب إلى النبي ﷺ بصيغة غير ثابتة.",
    { hadithGrade: "ضعيف", source: "جامع الترمذي", sourceReference: "٣٥٩٩" },
  ),
  "ad3yah#2.52": hiddenProphetic(
    "weak",
    "ضعفه جماعة من أهل العلم، منهم الذهبي والألباني. معناه صحيح ويمكن الدعاء بمثله اجتهادًا، لكن لا يُعرض هنا بوصفه دعاء نبويًا ثابتًا.",
    { hadithGrade: "ضعيف", source: "المستدرك للحاكم", sourceReference: "٢٠١٢" },
  ),
  "ad3yah#2.53": hiddenProphetic(
    "unestablished",
    "الأصل رواية سياقية بصيغة خبرية لا صيغة الدعاء الجمعي الموجودة هنا؛ لذلك عُدّ اللفظ المعروض صياغة معدلة غير موثقة.",
    { hadithGrade: "صيغة معدلة" },
  ),
  "ad3yah#2.54": hiddenProphetic(
    "unestablished",
    "لم يُعثر للفظ على مصدر حديثي معتمد. هو دعاء عام شائع حسن المعنى، لكنه لا يصلح للنشر في مكتبة نبوية موثقة بلا مصدر.",
    { hadithGrade: "لا مصدر" },
  ),
  "ad3yah#2.55": prophetic({
    text: "يا وليَّ الإسلَامِ وأهلِهِ، مسكِنّي الإسلامَ حتى ألقاكَ عليهِ.",
    source: "السلسلة الصحيحة",
    sourceReference: "١٤٧٦",
    hadithGrade: "حسن",
    gradingAuthority: "الألباني",
    editorialNotes: "اعتُمدت الطريق التي حسنها الألباني، وتوجد طرق أخرى ضعيفة ولفظ شائع مختلف قليلًا؛ لذلك عُدلت الصيغة وبُيّن الخلاف.",
    categorySlugs: ["guidance"],
  }),

  "ad3yah#3.1": decision({ categorySlugs: ["ruqyah", "quranic", "protection", "guidance"] }),
  "ad3yah#3.2": hiddenInAzkar("quran", "athkar#1.1", { categorySlugs: ["ruqyah", "quranic", "protection"] }),
  "ad3yah#3.3": hiddenInAzkar("quran", "athkar#1.2", { categorySlugs: ["ruqyah", "quranic", "protection"], repeatCount: 3 }),
  "ad3yah#3.4": hiddenInAzkar("quran", "athkar#1.3", { categorySlugs: ["ruqyah", "quranic", "protection"], repeatCount: 3 }),
  "ad3yah#3.5": hiddenInAzkar("quran", "athkar#1.4", { categorySlugs: ["ruqyah", "quranic", "protection"], repeatCount: 3 }),
  "ad3yah#3.6": hiddenInAzkar("sunnah", "athkar#2.21", {
    source: "صحيح مسلم",
    sourceReference: "٢٧٠٨",
    hadithGrade: "صحيح",
    gradingAuthority: "صحيح مسلم",
    editorialNotes: "ورد لمن نزل منزلًا في سفر أو غيره، وهو من أقوى أذكار الحفظ.",
    categorySlugs: ["ruqyah", "protection"],
  }),
  "ad3yah#3.7": prophetic({
    source: "صحيح البخاري",
    sourceReference: "٣٣٧١",
    hadithGrade: "صحيح",
    gradingAuthority: "صحيح البخاري",
    verificationStatus: "derived",
    editorialNotes: "اللفظ النبوي الثابت كان تعويذًا للحسن والحسين بصيغة «أعيذكما»؛ صيغة المتكلم هنا تطبيق مستنبط شائع وليست حرفية الرواية.",
    categorySlugs: ["ruqyah", "protection"],
  }),
  "ad3yah#3.8": hiddenRuqyah(
    "weak",
    "رواه أبو داود ٥٠٥٢، وتعارض فيه التصحيح والتضعيف؛ ضعفه الألباني والأرناؤوط وزبير علي زاي بينما حسنه بعض المتقدمين. استُبعد احتياطًا من الرقية لعدم استقرار ثبوته.",
    { hadithGrade: "مختلف فيه", source: "سنن أبي داود", sourceReference: "٥٠٥٢" },
  ),
  "ad3yah#3.9": hiddenInAzkar("sunnah", "athkar#130.1", {
    source: "مسند أحمد",
    sourceReference: "١٥٤٩٩",
    hadithGrade: "صحيح",
    gradingAuthority: "الألباني وابن باز",
    editorialNotes: "ورد لرد كيد مردة الشياطين، وصحح إسناده الألباني وابن باز.",
    categorySlugs: ["ruqyah", "protection"],
  }),
  "ad3yah#3.10": hiddenInAzkar("sunnah", "athkar#31.1", {
    source: "جامع الترمذي وسنن أبي داود",
    sourceReference: "الترمذي ٣٥٢٨، أبو داود ٣٨٩٣",
    hadithGrade: "حسن",
    gradingAuthority: "الترمذي مع شواهد",
    editorialNotes: "في سنده كلام، لكن تقوى بالشواهد؛ لذلك لم يُحكم له بالصحيح المطلق.",
    categorySlugs: ["ruqyah", "protection"],
  }),
  "ad3yah#3.11": hiddenInAzkar("sunnah", "athkar#1.14", {
    text: "بسمِ اللهِ الذي لا يَضُرُّ مع اسمِهِ شيءٌ في الأرضِ ولا في السماءِ وهو السميعُ العليمُ.",
    source: "سنن أبي داود وجامع الترمذي وسنن ابن ماجه",
    sourceReference: "أبو داود ٥٠٨٨، الترمذي ٣٣٨٨، ابن ماجه ٣٨٦٩",
    hadithGrade: "صحيح",
    gradingAuthority: "الألباني",
    repeatCount: 3,
    editorialNotes: "أُكمل النص الناقص بإضافة «وهو السميع العليم»، ويُقال ثلاث مرات صباحًا ومساءً.",
    categorySlugs: ["ruqyah", "protection"],
  }),
  "ad3yah#3.12": hiddenRuqyah(
    "duplicate",
    "هذا لظاهر من لظاهر دعاء «رب السماوات» المحفوظ في ad3yah#2.8، لكنه ناقص من جهة الخاتمة. دُمج في النسخة الجامعة بدل تكرار الدعاء نفسه في موضعين.",
    { hadithGrade: "مكرر" },
  ),
};

export interface EditorialAddition {
  externalId: string;
  slug: string;
  text: string;
  type: DuaType;
  source: string | null;
  sourceReference: string | null;
  repeatCount: number;
  published: boolean;
  featured: boolean;
  verificationStatus: VerificationStatus;
  hadithGrade: string | null;
  gradingAuthority: string | null;
  editorialNotes: string | null;
  categorySlugs: string[];
  occasionSlugs: string[];
  sourceFile: "editorial";
}

export const editorialAdditions: EditorialAddition[] = [
  {
    externalId: "curated#senses-health-01",
    slug: "sunnah-dua-senses-health",
    text: "اللَّهُمَّ متِّعني بسمعي وبصري، واجعَلهُما الوارثَ مني، وانصُرني على من يظلِمُني، وخُذ منه بثأري.",
    type: "sunnah",
    source: "جامع الترمذي",
    sourceReference: "٣٦٠٤",
    repeatCount: 1,
    published: true,
    featured: false,
    verificationStatus: "verified",
    hadithGrade: "حسن",
    gradingAuthority: "الترمذي والألباني",
    editorialNotes: "فُصل عن دعاء النوم بعد أن كان مدمجًا معه في المصدر المستورد.",
    categorySlugs: ["prophetic", "healing", "relief"],
    occasionSlugs: [],
    sourceFile: "editorial",
  },
  {
    externalId: "curated#sleep-trust-01",
    slug: "sunnah-dua-sleep-trust",
    text: "اللَّهُمَّ إني أسلمتُ نفسي إليكَ، ووجهتُ وجهي إليكَ، وألجأتُ ظهري إليكَ، وفوَّضتُ أمري إليكَ، رغبةً ورهبةً إليكَ، لا ملجأَ ولا منجى منكَ إلا إليكَ، آمنتُ بكتابكَ الذي أنزلتَ، وبنبيِّكَ الذي أرسلتَ.",
    type: "sunnah",
    source: "صحيح البخاري وصحيح مسلم",
    sourceReference: "البخاري ٢٤٧، مسلم ٢٧١٠",
    repeatCount: 1,
    published: false,
    featured: false,
    verificationStatus: "duplicate",
    hadithGrade: "صحيح",
    gradingAuthority: "متفق عليه",
    editorialNotes: "فُصل عن الدعاء السابق بعد أن كانا مدموجين في نص واحد؛ وهو من أذكار النوم. هذا النص ممثل في مكتبة الأذكار المستقلة عند athkar#4.13؛ لذلك أُخفي من مكتبة الأدعية العامة حتى لا يتكرر المحتوى نفسه في مكانين.",
    categorySlugs: ["prophetic", "guidance", "protection"],
    occasionSlugs: [],
    sourceFile: "editorial",
  },
  {
    externalId: "curated#laylat-al-qadr-01",
    slug: "sunnah-dua-laylat-al-qadr",
    text: "اللَّهُمَّ إنكَ عفوٌّ كريمٌ تحبُّ العفوَ فاعفُ عنِّي.",
    type: "sunnah",
    source: "جامع الترمذي وسنن ابن ماجه",
    sourceReference: "الترمذي ٣٥١٣، ابن ماجه ٣٨٥٠",
    repeatCount: 1,
    published: true,
    featured: false,
    verificationStatus: "verified",
    hadithGrade: "صحيح",
    gradingAuthority: "الترمذي والألباني",
    editorialNotes: "أضيف لأنه الدعاء النبوي المخصوص لليلة القدر، وكان محور المناسبات فارغًا دونه.",
    categorySlugs: ["prophetic", "forgiveness"],
    occasionSlugs: ["laylat-al-qadr", "last-ten-nights", "ramadan"],
    sourceFile: "editorial",
  },
  {
    externalId: "curated#arafah-01",
    slug: "sunnah-dua-arafah",
    text: "لا إلهَ إلا اللهُ وحدَهُ لا شريكَ لهُ، لهُ الملكُ ولهُ الحمدُ، وهو على كلِّ شيءٍ قديرٌ.",
    type: "sunnah",
    source: "جامع الترمذي",
    sourceReference: "٣٥٨٥",
    repeatCount: 1,
    published: false,
    featured: false,
    verificationStatus: "duplicate",
    hadithGrade: "حسن",
    gradingAuthority: "الألباني",
    editorialNotes: "أضيف لأنه خير ما قيل في يوم عرفة في الحديث الحسن، وهو أصل إنشاء محور مناسبات ذي الحجة. هذا النص ممثل في مكتبة الأذكار المستقلة عند athkar#121.1؛ لذلك أُخفي من مكتبة الأدعية العامة حتى لا يتكرر المحتوى نفسه في مكانين.",
    categorySlugs: ["prophetic", "guidance"],
    occasionSlugs: [],
    sourceFile: "editorial",
  },
];
