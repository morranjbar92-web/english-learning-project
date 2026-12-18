// LinguaPro — Stage-Based General Grammar (CEFR).
// A fully independent, book-free grammar curriculum for learning English
// from beginner to advanced. INTENTIONALLY separate from school grammar
// (grades 7–9) and from the grammarino games.

export type GrammarLevel = "A1" | "A2" | "B1" | "B2" | "C1";

export type GrammarExample = { en: string; fa: string };

export type GrammarMistake = { wrong: string; right: string; why: string };

export type GrammarExercise = {
  id: string;
  type: "choice" | "fill";
  prompt: string;
  options?: string[];
  answer: number;
  acceptedAnswers?: string[];
  explain: string;
};

export type GrammarLesson = {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  points: string[];
  examples: GrammarExample[];
  mistakes?: GrammarMistake[];
  exercises: GrammarExercise[];
  quiz: GrammarExercise[];
  requires: string[];
};

export type GrammarLevelDef = {
  code: GrammarLevel;
  name: string;
  description: string;
  lessons: GrammarLesson[];
};

// ---------------------------------------------------------------------------
// A1 — Beginner
// ---------------------------------------------------------------------------
const a1Lessons: GrammarLesson[] = [
  {
    id: "a1-verb-be",
    title: "فعل To Be (ام)",
    subtitle: "Verb \"to be\" (am / is / are)",
    summary: "شناخت ساده‌ترین فعل انگلیسی: am/is/are برای توصیف و معرفی.",
    points: [
      "I همیشه با am می‌آید: I am a student.",
      "You / We / They با are می‌آید.",
      "He / She / It با is می‌آید.",
      "منفی: am not / is not (isn't) / are not (aren't).",
      "سوالی: فعل به اول جمله: Are you happy?",
    ],
    examples: [
      { en: "I am a teacher.", fa: "من یک معلمم." },
      { en: "She is a doctor.", fa: "او یک پزشک است." },
      { en: "They are my friends.", fa: "آن‌ها دوستان من هستند." },
    ],
    mistakes: [
      { wrong: "I is a student.", right: "I am a student.", why: "I فقط با am می‌آید." },
      { wrong: "She are happy.", right: "She is happy.", why: "She با is می‌آید." },
    ],
    exercises: [
      { id: "a1be-1", type: "fill", prompt: "I ___ a new student.", answer: 0, acceptedAnswers: ["am"], explain: "I فقط با am می‌آید." },
      { id: "a1be-2", type: "choice", prompt: "She ___ my sister.", options: ["is", "are", "am", "be"], answer: 0, explain: "She با is می‌آید." },
      { id: "a1be-3", type: "choice", prompt: "We ___ students.", options: ["are", "is", "am", "be"], answer: 0, explain: "We با are می‌آید." },
    ],
    quiz: [
      { id: "a1be-q1", type: "choice", prompt: "It ___ a cat.", options: ["is", "are", "am", "be"], answer: 0, explain: "It با is می‌آید." },
      { id: "a1be-q2", type: "choice", prompt: "___ you a teacher?", options: ["Are", "Is", "Am", "Be"], answer: 0, explain: "برای سوالی، فعل به اول می‌رود: Are you?" },
    ],
    requires: [],
  },
  {
    id: "a1-plurals",
    title: "جمع اسم‌ها",
    subtitle: "Plural nouns",
    summary: "از یک چیز به چند چیز: افزودن s / es و جمع بی‌قاعده‌ها.",
    points: [
      "پیش‌فرض s: book → books.",
      "با s/x/sh/ch/z تمام‌شده، es: box → boxes.",
      "y بعد از صامت → i + es: baby → babies.",
      "بی‌قاعده: man→men, child→children, tooth→teeth.",
    ],
    examples: [
      { en: "one dog, two dogs", fa: "یک سگ، دو سگ" },
      { en: "one box, two boxes", fa: "یک جعبه، دو جعبه" },
      { en: "one child, two children", fa: "یک بچه، دو بچه" },
    ],
    mistakes: [
      { wrong: "three childs", right: "three children", why: "جمع child بی‌قاعده است." },
    ],
    exercises: [
      { id: "a1pl-1", type: "fill", prompt: "I have two cat_____.", answer: 0, acceptedAnswers: ["s"], explain: "جمع cat: cats." },
      { id: "a1pl-2", type: "choice", prompt: "one box, two ____", options: ["boxs", "boxes", "boxies"], answer: 1, explain: "box با x تمام شده → boxes." },
    ],
    quiz: [
      { id: "a1pl-q1", type: "choice", prompt: "one baby, two ____", options: ["babies", "babis", "babyes"], answer: 0, explain: "y → i + es: babies." },
      { id: "a1pl-q2", type: "choice", prompt: "one man, three ____", options: ["mans", "men", "mens"], answer: 1, explain: "جمع man: men." },
    ],
    requires: ["a1-verb-be"],
  },
  {
    id: "a1-articles",
    title: "حروف تعریف a / an / the",
    subtitle: "Articles: a, an, the",
    summary: "a/an برای نامشخص، the برای معلوم.",
    points: [
      "a قبل از صدای بی‌صدا: a book.",
      "an قبل از صدای صدادار: an apple.",
      "the برای چیز معلوم: the sun.",
      "a/an به صدا بستگی دارد، نه فقط به حرف اول.",
    ],
    examples: [
      { en: "I saw a bird.", fa: "یک پرنده دیدم (نامشخص)." },
      { en: "She is an engineer.", fa: "او مهندس است (an چون صدای اِ)." },
      { en: "Open the door.", fa: "درِ خاص را باز کن." },
    ],
    mistakes: [
      { wrong: "an university", right: "a university", why: "university با /juː/ شروع می‌شود (بی‌صدا) → a." },
    ],
    exercises: [
      { id: "a1ar-1", type: "choice", prompt: "I need ___ apple.", options: ["an", "a", "the"], answer: 0, explain: "apple با صدای صدادار → an." },
      { id: "a1ar-2", type: "choice", prompt: "___ moon is bright tonight.", options: ["The", "A", "An"], answer: 0, explain: "ماه یکی است → the." },
    ],
    quiz: [
      { id: "a1ar-q1", type: "choice", prompt: "He is ___ honest man.", options: ["an", "a", "the"], answer: 0, explain: "honest با صدای اِ شروع می‌شود (h ساکت) → an." },
    ],
    requires: ["a1-plurals"],
  },
  {
    id: "a1-present-simple",
    title: "زمان حال ساده",
    subtitle: "Present Simple",
    summary: "عادت، حقیقت و برنامهٔ منظم. برای He/She/It فعل + s.",
    points: [
      "I/You/We/They: شکل ساده: I work.",
      "He/She/It: فعل + s: She works.",
      "منفی: don't / doesn't.",
      "سوالی: Do you...? / Does she...?",
    ],
    examples: [
      { en: "I wake up at 7 every day.", fa: "هر روز ساعت ۷ بیدار می‌شوم." },
      { en: "She goes to school by bus.", fa: "او با اتوبوس به مدرسه می‌رود (go + s)." },
    ],
    mistakes: [
      { wrong: "He don't play.", right: "He doesn't play.", why: "برای He از doesn't." },
    ],
    exercises: [
      { id: "a1ps-1", type: "fill", prompt: "She ___ to work every day. (go)", answer: 0, acceptedAnswers: ["goes"], explain: "She + s: goes." },
      { id: "a1ps-2", type: "choice", prompt: "They ___ football on Sundays.", options: ["play", "plays", "playing"], answer: 0, explain: "They با فعل ساده: play." },
    ],
    quiz: [
      { id: "a1ps-q1", type: "choice", prompt: "___ she like tea?", options: ["Does", "Do", "Is"], answer: 0, explain: "برای She از Does." },
    ],
    requires: ["a1-articles"],
  },
];

// ---------------------------------------------------------------------------
// A2 — Elementary
// ---------------------------------------------------------------------------
const a2Lessons: GrammarLesson[] = [
  {
    id: "a2-present-continuous",
    title: "زمان حال استمراری",
    subtitle: "Present Continuous",
    summary: "کارهایی که همین حالا انجام می‌شوند. am/is/are + Ving.",
    points: [
      "ساختار: am/is/are + فعل + ing: I am working now.",
      "برای همین لحظه یا این هفته: I'm reading a book this week.",
      "برای قرار نزدیک آینده: I'm meeting him tomorrow.",
      "فعل‌های حالتی (know, like, want) استمراری ندارند.",
    ],
    examples: [
      { en: "Listen! The baby is sleeping.", fa: "بشنو! نوزاد دارد خوابیده." },
      { en: "I'm learning English right now.", fa: "همین الان دارم انگلیسی یاد می‌گیرم." },
    ],
    mistakes: [
      { wrong: "I am knowing him.", right: "I know him.", why: "know حالتی است و استمراری ندارد." },
    ],
    exercises: [
      { id: "a2pc-1", type: "fill", prompt: "She ___ TV now. (watch)", answer: 0, acceptedAnswers: ["is watching"], explain: "now + حال استمراری: is watching." },
      { id: "a2pc-2", type: "choice", prompt: "I ___ my friends today.", options: ["am meeting", "meet", "am meet"], answer: 0, explain: "برای قرار امروز: I am meeting." },
    ],
    quiz: [
      { id: "a2pc-q1", type: "choice", prompt: "Why are you ___? You look tired.", options: ["working", "work", "to work"], answer: 0, explain: "حال استمراری: are + working." },
    ],
    requires: ["a1-present-simple"],
  },
  {
    id: "a2-past-simple",
    title: "زمان گذشته ساده",
    subtitle: "Past Simple",
    summary: "کارهایی که تمام شدند. قاعده‌دار + ed، بی‌قاعده‌ها حفظ می‌شوند.",
    points: [
      "قاعده‌دار: + ed: work → worked.",
      "بی‌قاعده: go→went, see→saw, have→had.",
      "منفی/سوالی: didn't + شکل ساده.",
    ],
    examples: [
      { en: "I watched a movie yesterday.", fa: "دیروز فیلمی تماشا کردم." },
      { en: "We didn't see him.", fa: "ما او را ندیدیم." },
    ],
    mistakes: [
      { wrong: "I goed home.", right: "I went home.", why: "go بی‌قاعده است: went." },
    ],
    exercises: [
      { id: "a2ps-1", type: "fill", prompt: "They ___ (visit) their grandma last week.", answer: 0, acceptedAnswers: ["visited"], explain: "گذشتهٔ visit: visited." },
      { id: "a2ps-2", type: "choice", prompt: "I ___ my keys this morning.", options: ["lost", "lose", "losing"], answer: 0, explain: "گذشتهٔ بی‌قاعدهٔ lose: lost." },
    ],
    quiz: [
      { id: "a2ps-q1", type: "choice", prompt: "___ you ___ the film?", options: ["Did / see", "Do / see", "Did / saw"], answer: 0, explain: "سوالی گذشته: Did + شکل ساده (see)." },
    ],
    requires: ["a2-present-continuous"],
  },
  {
    id: "a2-can-could",
    title: "فعل‌های توانایی can / could",
    subtitle: "can / could",
    summary: "can برای توانایی فعلی، could برای گذشته یا درخواست مؤدبانه.",
    points: [
      "I can swim. (توانایی)",
      "Could you help me? (درخواست مؤدبانه)",
      "I could run fast when I was young. (توانایی در گذشته)",
      "بعد از can/could شکل سادهٔ فعل می‌آید.",
    ],
    examples: [
      { en: "Can you speak English?", fa: "انگلیسی بلدی؟" },
      { en: "I could play the piano at five.", fa: "پنج‌ساله پیانو می‌زدم." },
    ],
    exercises: [
      { id: "a2can-1", type: "choice", prompt: "I can't ___ a horse.", options: ["ride", "to ride", "riding"], answer: 0, explain: "بعد از can شکل ساده: ride." },
    ],
    quiz: [
      { id: "a2can-q1", type: "choice", prompt: "___ you help me, please?", options: ["Could", "Do", "Could you"], answer: 2, explain: "درخواست مؤدبانه: Could you..." },
    ],
    requires: ["a2-past-simple"],
  },
  {
    id: "a2-future-will",
    title: "آینده: will در مقابل going to",
    subtitle: "will vs. going to",
    summary: "will برای تصمیم لحظه‌ای/وعده؛ going to برای برنامه و پیش‌بینی.",
    points: [
      "I'll answer the phone. (تصمیم لحظه‌ای)",
      "I'm going to study medicine. (برنامهٔ از قبل)",
      "It's going to rain. (پیش‌بینی با شاهد)",
      "I will help you. (وعده)",
    ],
    examples: [
      { en: "I'm going to visit my aunt next week.", fa: "هفتهٔ بعد قصد دارم عموی‌ام را ببینم." },
      { en: "I'll open the window.", fa: "پنجره را باز می‌کنم (در لحظه تصمیم).", },
    ],
    exercises: [
      { id: "a2fut-1", type: "choice", prompt: "I think it ___ rain tomorrow.", options: ["is going to", "am going to", "will to"], answer: 0, explain: "پیش‌بینی: is going to rain." },
    ],
    quiz: [
      { id: "a2fut-q1", type: "choice", prompt: "This soup is cold. I ___ it for you.", options: ["will warm", "am warming", "will to warm"], answer: 0, explain: "تصمیم لحظه‌ای: I will warm it." },
    ],
    requires: ["a2-can-could"],
  },
];


// ---------------------------------------------------------------------------
// B1 — Intermediate
// ---------------------------------------------------------------------------
const b1Lessons: GrammarLesson[] = [
  {
    id: "b1-past-continuous",
    title: "گذشتهٔ استمراری",
    subtitle: "Past Continuous",
    summary: "عمل در جریان در گذشته، اغلب برای زمینهٔ روایت. was/were + Ving.",
    points: [
      "While I was studying, he called. (زمینه + قطع‌کننده)",
      "I was working at 9 yesterday. (نقطهٔ مشخص در گذشته)",
      "برای دو کار هم‌زمان: I was cooking while she was reading.",
    ],
    examples: [
      { en: "I was watching TV when the phone rang.", fa: "دارم تلویزیون تماشا می‌کردم که تلفن زنگ خورد." },
      { en: "They were waiting for us at the station.", fa: "دارای ما را در ایستگاه منتظر بودند." },
    ],
    exercises: [
      { id: "b1pc-1", type: "fill", prompt: "I ___ (sleep) when you called.", answer: 0, acceptedAnswers: ["was sleeping"], explain: "زمینه در گذشته: was sleeping." },
    ],
    quiz: [
      { id: "b1pc-q1", type: "choice", prompt: "It ___ while we were driving.", options: ["was raining", "rains", "rained", "is raining"], answer: 0, explain: "کار هم‌زمان در گذشته: was raining." },
    ],
    requires: ["a2-past-simple"],
  },
  {
    id: "b1-present-perfect",
    title: "حال کامل (Present Perfect)",
    subtitle: "Present Perfect",
    summary: "have/has + past participle؛ تجربه، نتیجه در اکنون، و زمان نامشخص.",
    points: [
      "I have lived here for 10 years. (از گذشته تا اکنون)",
      "She has already finished. (نتیجه الان مهم است)",
      "ever/never با حال کامل: Have you ever been to Paris?",
      "since + زمان شروع، for + مدت.",
    ],
    examples: [
      { en: "I have seen that movie three times.", fa: "آن فیلم را سه بار دیده‌ام (تجربه).", },
      { en: "We have known each other since 2015.", fa: "از ۲۰۱۵ که می‌شناسیم." },
    ],
    mistakes: [
      { wrong: "I have seen him yesterday.", right: "I saw him yesterday.", why: "زمان مشخص در گذشته → گذشته ساده، نه حال کامل." },
    ],
    exercises: [
      { id: "b1pp-1", type: "choice", prompt: "I ___ this book already.", options: ["have read", "read", "reads", "am reading"], answer: 0, explain: "already + تجربه تا اکنون: have read." },
      { id: "b1pp-2", type: "choice", prompt: "She has lived here ___ 2020.", options: ["since", "for", "from", "at"], answer: 0, explain: "since + نقطهٔ شروع." },
    ],
    quiz: [
      { id: "b1pp-q1", type: "choice", prompt: "___ you ___ to Japan?", options: ["Have / been", "Did / been", "Have / go", "Do / go"], answer: 0, explain: "تجربه: Have you been to...?" },
    ],
    requires: ["b1-past-continuous"],
  },
  {
    id: "b1-comparatives",
    title: "سطحی: تفضیلی و برتر",
    subtitle: "Comparatives & superlatives",
    summary: "comparative (تر) و superlative (ترین) برای مقایسه.",
    points: [
      "کوتاه: +er / -est: big → bigger → biggest.",
      "بلند: more / most: beautiful → more beautiful → most beautiful.",
      "استثنای قاعده: good → better → best; bad → worse → worst.",
      "than برای مقایسه، the قبل از superlative.",
    ],
    examples: [
      { en: "This book is more interesting than that one.", fa: "این کتاب از آن یکی جالب‌تر است." },
      { en: "She is the best player on the team.", fa: "او بهترین بازیکن تیم است." },
    ],
    mistakes: [
      { wrong: "I am more good than you.", right: "I am better than you.", why: "good → better (بی‌قاعده)." },
    ],
    exercises: [
      { id: "b1com-1", type: "choice", prompt: "This test is ___ than the last one.", options: ["harder", "more hard", "hardest"], answer: 0, explain: "hard (کوتاه) → harder." },
    ],
    quiz: [
      { id: "b1com-q1", type: "choice", prompt: "He is the ___ runner in the class.", options: ["fastest", "fastest", "more fast"], answer: 0, explain: "superlative: fastest." },
    ],
    requires: ["b1-present-perfect"],
  },
  {
    id: "b1-modals",
    title: "فعل‌های کمکی should / must / have to",
    subtitle: "should, must, have to",
    summary: "should توصیه، must اجبار درونی، have to اجبار بیرونی.",
    points: [
      "You should exercise. (توصیه)",
      "I must leave now. (اجبار شخصی/قانونی)",
      "I have to work tomorrow. (اجبار بیرونی/برنامه‌ریزی)",
      "mustn't = ممنوعیت (نه نبود اجبار).",
    ],
    examples: [
      { en: "You should drink more water.", fa: "باید آب بیشتری بنوشی (توصیه).", },
      { en: "We must arrive on time.", fa: "باید سر وقت برسیم." },
    ],
    exercises: [
      { id: "b1mod-1", type: "choice", prompt: "You ___ not touch that wire. It's dangerous.", options: ["must", "should", "can"], answer: 0, explain: "ممنوعیت قاطع: must not." },
    ],
    quiz: [
      { id: "b1mod-q1", type: "choice", prompt: "I'm tired. I ___ go to bed early.", options: ["should", "must not", "can"], answer: 0, explain: "توصیه: should." },
    ],
    requires: ["b1-comparatives"],
  },
  {
    id: "b1-conditionals-0-1",
    title: "جملات شرطی نوع صفر و یک",
    subtitle: "Zero & First conditionals",
    summary: "Zero برای حقیقت، First برای آیندهٔ محتمل (if + حال، will).",
    points: [
      "Zero: If you heat ice, it melts. (همیشه درست)",
      "First: If it rains, we will stay home.",
      "if با حال ساده، نتیجه با will.",
    ],
    examples: [
      { en: "If you mix blue and yellow, you get green.", fa: "اگر آبی و زرد را مخلوط کنی، سبز می‌شود." },
      { en: "If I have time, I will call you.", fa: "اگر وقت داشته باشم، زنگ می‌زنم." },
    ],
    exercises: [
      { id: "b1cond-1", type: "fill", prompt: "If it rains, we ___ (stay) at home.", answer: 0, acceptedAnswers: ["will stay", "stay"], explain: "First conditional: will + فعل." },
    ],
    quiz: [
      { id: "b1cond-q1", type: "choice", prompt: "If you heat water to 100°C, it ___.", options: ["boils", "will boil", "boiled", "would boil"], answer: 0, explain: "Zero (حقیقت علمی): حال ساده boils." },
    ],
    requires: ["b1-modals"],
  },
];


// ---------------------------------------------------------------------------
// B2 — Upper-Intermediate
// ---------------------------------------------------------------------------
const b2Lessons: GrammarLesson[] = [
  {
    id: "b2-conditionals-2-3",
    title: "شرطی نوع دوم و سوم",
    subtitle: "Second & Third conditionals",
    summary: "Second برای فرضیات فعلی، Third برای پشیمانی از گذشته.",
    points: [
      "Second: If I were rich, I would travel. (واقعیت متضاد با حال)",
      "Third: If I had studied, I would have passed. (متضاد با گذشته)",
      "were برای همهٔ ضمایر در Second: If I were... (رسمی).",
    ],
    examples: [
      { en: "If I lived in Paris, I would learn French.", fa: "اگر در پاریس زندگی می‌کردم، فرانسه یاد می‌گرفتم." },
      { en: "If I had known, I would have helped.", fa: "اگر می‌دانستم، کمک می‌کردم." },
    ],
    mistakes: [
      { wrong: "If I would be you, ...", right: "If I were you, ...", why: "در شرطی Second، بعد از if از would نمی‌آید." },
    ],
    exercises: [
      { id: "b2c23-1", type: "choice", prompt: "If I ___ more time, I would read.", options: ["had", "have", "would have", "have"], answer: 0, explain: "Second conditional: if + گذشته ساده (had)." },
      { id: "b2c23-2", type: "choice", prompt: "If she ___ the news, she would have called.", options: ["had known", "knows", "would know", "knew"], answer: 0, explain: "Third: if + past perfect (had known)." },
    ],
    quiz: [
      { id: "b2c23-q1", type: "choice", prompt: "___ I be you, I would apologize.", options: ["If", "If I", "When", "While"], answer: 0, explain: "If + were: If I were you." },
    ],
    requires: ["b1-conditionals-0-1"],
  },
  {
    id: "b2-passive",
    title: "صورت مجهول (Passive)",
    subtitle: "Passive voice",
    summary: "be + past participle؛ وقتی فاعل مهم نیست یا پنهان است.",
    points: [
      "The letter was written by him. (مجهول)",
      "This house is built from stone. (حالت/خاصیت)",
      "برای ساخت مجهول، فعل را به be در همان زمان + pp تبدیل کن.",
    ],
    examples: [
      { en: "English is spoken all over the world.", fa: "انگلیسی در سراسر جهان صحبت می‌شود." },
      { en: "The bridge was built in 1990.", fa: "پل در ۱۹۹۰ ساخته شد." },
    ],
    exercises: [
      { id: "b2pass-1", type: "fill", prompt: "The report ___ (write) yesterday.", answer: 0, acceptedAnswers: ["was written"], explain: "مجهول گذشته: was + written." },
    ],
    quiz: [
      { id: "b2pass-q1", type: "choice", prompt: "The car ___ (steal) last night.", options: ["was stolen", "stole", "has stolen", "steals"], answer: 0, explain: "مجهول گذشته: was stolen." },
    ],
    requires: ["b2-conditionals-2-3"],
  },
  {
    id: "b2-reporting",
    title: "گزارش غیرمستقیم (Reported Speech)",
    subtitle: "Reported / indirect speech",
    summary: "جملهٔ گفته‌شده را با جابه‌جایی زمان و ضمایر بازگویی کنیم.",
    points: [
      "زمان یک قدم به گذشته: said → would, is → was.",
      "ضمایر/قیدها تغییر می‌کنند: I → he, here → there, now → then.",
      "برای حقیقت جاودان زمان ثابت است: the sun rises.",
    ],
    examples: [
      { en: "She said, 'I am tired.' → She said she was tired.", fa: "او گفت که خسته است → گفت که خسته بود." },
      { en: "He said, 'I went home.' → He said he had gone home.", fa: "گفت به خانه رفتم → گفت به خانه رفته بود." },
    ],
    exercises: [
      { id: "b2rep-1", type: "choice", prompt: "He said he ___ (be) busy.", options: ["was", "is", "will be", "was"], answer: 0, explain: "زمان یک قدم به عقب: is → was." },
    ],
    quiz: [
      { id: "b2rep-q1", type: "choice", prompt: "She said she ___ (have) a car.", options: ["had", "has", "would have", "have"], answer: 0, explain: "have → had در گزارش." },
    ],
    requires: ["b2-passive"],
  },
  {
    id: "b2-relatives",
    title: "جملات موصولی (Relative Clauses)",
    subtitle: "Relative clauses",
    summary: "which/who/that/where برای توصیف اسم‌ها؛ موصولی محدودکننده و غیرمحدودکننده.",
    points: [
      "The man who lives next door is a doctor. (موصول برای انسان)",
      "The book which I bought is great. (موصول برای چیز)",
      "I like the city where I was born. (موصول مکان)",
      "در موصول غیرمحدودکننده، ویرگول می‌آید: My car, which is red, is old.",
    ],
    examples: [
      { en: "The woman who called you is my boss.", fa: "زنی که زنگ زده، سرپرست من است." },
      { en: "This is the house where we grew up.", fa: "این خانه‌ای است که در آن بزرگ شدیم." },
    ],
    exercises: [
      { id: "b2rel-1", type: "choice", prompt: "The girl ___ sang the song was amazing.", options: ["who", "which", "where", "whose"], answer: 0, explain: "برای انسان: who." },
    ],
    quiz: [
      { id: "b2rel-q1", type: "choice", prompt: "This is the book ___ I told you about.", options: ["which", "who", "where", "whose"], answer: 0, explain: "برای چیز: which/that." },
    ],
    requires: ["b2-reporting"],
  },
];


// ---------------------------------------------------------------------------
// C1 — Advanced
// ---------------------------------------------------------------------------
const c1Lessons: GrammarLesson[] = [
  {
    id: "c1-perfect-continuous",
    title: "کامل استمراری (Perfect Continuous)",
    subtitle: "Perfect Continuous",
    summary: "have been + Ving؛ تأکید بر مدت/تداوم یک کار.",
    points: [
      "I have been working here for 20 years. (تأکید بر تداوم)",
      "She has been reading all morning. (همچنان ادامه دارد)",
      "برای مدت زمانی که تا الان ادامه دارد، به‌جای حال کامل.",
    ],
    examples: [
      { en: "I have been living in London for five years.", fa: "پنج‌سالی است که در لندن زندگی می‌کنم (و هنوز هم).", },
      { en: "He's been studying hard all term.", fa: "کل ترم دارد سخت درس می‌خواند." },
    ],
    exercises: [
      { id: "c1pc-1", type: "choice", prompt: "I ___ on this project for three hours.", options: ["have been working", "have worked", "work", "worked"], answer: 0, explain: "تأکید بر تداوم: have been working." },
    ],
    quiz: [
      { id: "c1pc-q1", type: "choice", prompt: "She's been waiting ___ two hours.", options: ["for", "since", "from", "at"], answer: 0, explain: "for + مدت (two hours)." },
    ],
    requires: ["b2-conditionals-2-3"],
  },
  {
    id: "c1-inversion-fronting",
    title: "وارونگی و مقدم‌سازی (Inversion & Fronting)",
    subtitle: "Inversion & cleft/fronted structures",
    summary: "Not only..., but also...; تا تأکید، فعل و فاعل وارونه می‌آیند.",
    points: [
      "Not only did he win, but he also broke the record.",
      "Never have I seen such a storm.",
      "Only then did I understand.",
      "برای تأکید، قید به اول می‌رود و فعل کمکی وارونه می‌شود.",
    ],
    examples: [
      { en: "Not only is she talented, but she's also kind.", fa: "او نه‌تalen‌توده موهبت‌ها را دارد، بلکه مهربان هم هست." },
      { en: "Rarely have I felt so excited.", fa: "نادر است که این‌قدر هیجان‌زده شده باشم." },
    ],
    exercises: [
      { id: "c1inv-1", type: "choice", prompt: "Not only ___ he finished, but he also scored 100.", options: ["did", "does", "has", "did"], answer: 0, explain: "وارونگی بعد از Not only: did." },
    ],
    quiz: [
      { id: "c1inv-q1", type: "choice", prompt: "Never ___ such a beautiful sunset.", options: ["have I seen", "I have seen", "I saw", "did I see"], answer: 0, explain: "Never + وارونگی: have I seen." },
    ],
    requires: ["c1-perfect-continuous"],
  },
  {
    id: "c1-subjunctive",
    title: "نحو التزامی (Subjunctive)",
    subtitle: "The subjunctive",
    summary: "در جملات پیشنهاد/شاکست، فعل ساده بی‌تغییر: suggest that he go.",
    points: [
      "I suggest that he take a break. (نه takes)",
      "It is essential that she be present. (نه is)",
      "استعمال در کهکلاوز پیشنهاد، خواسته و شاکست.",
    ],
    examples: [
      { en: "I recommend that you see a doctor.", fa: "پیشنهاد می‌کنم به پزشک مراجعه کنی (نه sees).", },
      { en: "It is important that he arrive on time.", fa: "مهم است که سر وقت برسد." },
    ],
    exercises: [
      { id: "c1sub-1", type: "choice", prompt: "I suggest that she ___ the offer.", options: ["take", "takes", "took", "taking"], answer: 0, explain: "Subjunctive: شکل ساده (take)." },
    ],
    quiz: [
      { id: "c1sub-q1", type: "choice", prompt: "It is vital that everyone ___ the rules.", options: ["knows", "know", "knew", "known"], answer: 0, explain: "Subjunctive: know (بدون s)." },
    ],
    requires: ["c1-inversion-fronting"],
  },
];

// ---------------------------------------------------------------------------
// Assemble levels
// ---------------------------------------------------------------------------
export const grammarLevels: GrammarLevelDef[] = [
  {
    code: "A1",
    name: "سطح مبتدی",
    description: "مبانی پایه‌ای: To Be، جمع‌ها، اِتریکل، حال ساده.",
    lessons: a1Lessons,
  },
  {
    code: "A2",
    name: "سطح مقدماتی",
    description: "حال استمراری، گذشته، توانایی و آینده.",
    lessons: a2Lessons,
  },
  {
    code: "B1",
    name: "سطح متوسط",
    description: "گذشتهٔ استمراری، حال کامل، مقایسه، فعل‌های کمکی، شرطی.",
    lessons: b1Lessons,
  },
  {
    code: "B2",
    name: "متوسط رو به بالا",
    description: "شرطی ۲/۳، مجهول، گزارش غیرمستقیم، موصولی.",
    lessons: b2Lessons,
  },
  {
    code: "C1",
    name: "سطح پیشرفته",
    description: "کامل استمراری، وارونگی/مقدم‌سازی، التزامی.",
    lessons: c1Lessons,
  },
];

export function getAllLessons(): GrammarLesson[] {
  return grammarLevels.flatMap((l) => l.lessons);
}

export function getLessonById(id: string): GrammarLesson | undefined {
  return getAllLessons().find((l) => l.id === id);
}

