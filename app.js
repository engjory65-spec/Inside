/* ==========================================================================
   Inside My Heart - Combined JavaScript
   ========================================================================== */
'use strict';

/* ---------- 1. i18n Engine (EN / AR / FR) ---------- */
const I18N = {
  lang: 'en',
  locales: {},
  tags: { en: 'en', ar: 'ar', fr: 'fr' },
  dirs: { en: 'ltr', ar: 'rtl', fr: 'ltr' },
  listeners: [],
  skip: '#capsuleList, #emptyState, #letterContent, #toastRegion, #moodChart, #timelineChart, #moodOptions, #tag, #filterMood, #filterTag, #promptText, #insightSummary, #vaultCount, #draftStatus, #bodyCount, #formError, #demoBanner, #confirmTitle, #confirmMessage, #confirmOk, .stat-num',
};

function registerLocale(code, dict) { I18N.locales[code] = dict; }
const localeTag = () => I18N.tags[I18N.lang];

function t(key, vars) {
  const dict = I18N.locales[I18N.lang];
  let text = (dict && dict[key]) || key;
  if (vars) text = text.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? vars[name] : match));
  return text;
}

const fmtNum = (n) => new Intl.NumberFormat(localeTag()).format(n);
const tagLabel = (tag) => t(tag);

const _origText = new WeakMap();
const TRANSLATABLE_ATTRS = ['aria-label', 'placeholder', 'title'];
const normalise = (s) => s.replace(/\s+/g, ' ').trim();

function translateStatic() {
  const dict = I18N.locales[I18N.lang] || {};

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const parent = node.parentElement;
    if (!parent || parent.closest('script, style') || parent.closest(I18N.skip)) continue;
    if (!_origText.has(node)) _origText.set(node, node.nodeValue);
    const original = _origText.get(node);
    const key = normalise(original);
    if (!key) continue;
    const lead = original.match(/^\s*/)[0];
    const trail = original.match(/\s*$/)[0];
    node.nodeValue = dict[key] ? lead + dict[key] + trail : original;
  }

  document.querySelectorAll('[aria-label], [placeholder], [title]').forEach((element) => {
    if (element.closest(I18N.skip)) return;
    for (const attr of TRANSLATABLE_ATTRS) {
      if (!element.hasAttribute(attr)) continue;
      const store = `data-i18n-orig-${attr}`;
      if (!element.hasAttribute(store)) element.setAttribute(store, element.getAttribute(attr));
      const original = element.getAttribute(store);
      element.setAttribute(attr, dict[normalise(original)] || original);
    }
  });
}

function loadFontsFor(code) {
  if (code !== 'ar' || document.getElementById('ar-fonts')) return;
  const link = document.createElement('link');
  link.id = 'ar-fonts';
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700&family=Noto+Naskh+Arabic:wght@400;600&display=swap';
  document.head.append(link);
}

function setLanguage(code) {
  if (!I18N.locales[code]) code = 'en';
  I18N.lang = code;
  const root = document.documentElement;
  root.lang = code;
  root.dir = I18N.dirs[code];
  loadFontsFor(code);
  translateStatic();
  document.title = t('Inside My Heart: letters to your future self');
  I18N.listeners.forEach((fn) => fn(code));
}

function detectLanguage() {
  const saved = storageGet(LANG_KEY);
  if (saved && I18N.locales[saved]) return saved;
  const browser = (navigator.language || 'en').slice(0, 2).toLowerCase();
  return I18N.locales[browser] ? browser : 'en';
}

registerLocale('en', {});

registerLocale('ar', {
  'Skip to your capsules': 'انتقل إلى كبسولاتك',
  'Inside My Heart': 'داخل قلبي',
  'Write what is in your heart today. Open it when the time comes.': 'اكتب ما في قلبك اليوم، وافتحه عندما يحين الوقت.',
  'Stored only on this device': 'محفوظ على هذا الجهاز فقط',
  'Letters never leave this browser. There is no server and no account.': 'لا تغادر الرسائل هذا المتصفح أبدًا. لا يوجد خادم ولا حساب.',
  'Colour theme': 'مظهر الألوان', 'Language': 'اللغة', 'Light': 'فاتح', 'Night': 'ليلي',
  'Inside My Heart: letters to your future self': 'داخل قلبي: رسائل إلى نفسك في المستقبل',
  'Write a letter': 'اكتب رسالة',
  'Take a breath. Say what you would want to hear later.': 'خذ نفسًا عميقًا. قل ما تحب أن تسمعه لاحقًا.',
  'Title': 'العنوان', 'How are you feeling right now?': 'كيف تشعر الآن؟',
  'What is this letter about?': 'عن ماذا هذه الرسالة؟', 'Your letter': 'رسالتك',
  'Suggest a prompt': 'اقترح فكرة', 'Add to letter': 'أضف إلى الرسالة', 'Another one': 'فكرة أخرى',
  'Song or quote of the day': 'أغنية أو اقتباس اليوم', '(optional)': '(اختياري)',
  'Open on': 'تُفتح في', 'Quick unlock dates': 'تواريخ فتح سريعة',
  'In 1 week': 'بعد أسبوع', 'In 1 month': 'بعد شهر', 'In 1 year': 'بعد سنة',
  'Save my draft on this device': 'احفظ مسودتي على هذا الجهاز', 'Seal this letter': 'اختم هذه الرسالة',
  'Hopeful': 'متفائل', 'Grateful': 'ممتن', 'Anxious': 'قلق', 'Ambitious': 'طموح', 'Reflective': 'متأمل', 'Tired': 'متعب',
  'Career': 'المسيرة المهنية', 'Relationships': 'العلاقات', 'Growth': 'النمو', 'Gratitude': 'الامتنان',
  'All moods': 'كل المشاعر', 'All topics': 'كل المواضيع',
  'Mood insights': 'نظرة على المشاعر', 'Letters by mood': 'الرسائل حسب الشعور', 'Mood timeline (when you wrote)': 'الخط الزمني للمشاعر (وقت الكتابة)',
  'Sealed': 'مختومة', 'Ready to open': 'جاهزة للفتح', 'Opened': 'مفتوحة', 'Ready': 'جاهزة',
  'Bar chart of letters per mood:': 'مخطط أعمدة لعدد الرسائل حسب الشعور:',
  'Timeline of {n} letters coloured by the mood they were written in': 'خط زمني لـ {n} رسائل ملونة حسب الشعور وقت كتابتها',
  'written {date}': 'كُتبت في {date}', 'Your letters will appear here as you write them': 'ستظهر رسائلك هنا كلما كتبتها',
  'Letters written: {n}. {sealed} sealed, {ready} ready to open, {opened} opened.': 'الرسائل المكتوبة: {n}. {sealed} مختومة، {ready} جاهزة للفتح، {opened} مفتوحة.',
  'Most often you write when you feel {mood}.': 'تكتب غالبًا عندما تشعر بأنك {mood}.',
  'Once you seal a letter, the mood of each one shows up here.': 'عندما تختم رسالة، سيظهر شعور كل رسالة هنا.',
  'Your capsules': 'كبسولاتك', 'Search': 'بحث', 'Title, mood, or words from opened letters': 'العنوان أو الشعور أو كلمات من الرسائل المفتوحة',
  'Status': 'الحالة', 'All': 'الكل', 'Mood': 'الشعور', 'Topic': 'الموضوع',
  'Memory lane and backup tools': 'الذكريات وأدوات النسخ الاحتياطي',
  'Random opened memory': 'ذكرى مفتوحة عشوائية', 'Export backup': 'تصدير نسخة احتياطية', 'Import backup': 'استيراد نسخة احتياطية',
  'Load sample capsules': 'تحميل كبسولات تجريبية', 'Remove samples': 'حذف النماذج',
  'Showing {shown} of {total}': 'عرض {shown} من {total}',
  'Your heart has room for a first letter': 'في قلبك مكان لرسالتك الأولى', 'Nothing matches yet': 'لا توجد نتائج مطابقة',
  'Write to the person you will be, seal it, and come back when it opens. Or try the sample capsules to see the opening ritual.': 'اكتب إلى الشخص الذي ستكونه، واختم الرسالة، وعد عندما تُفتح. أو جرّب الكبسولات التجريبية لترى طقس الفتح.',
  'Clear the search or choose "All" in the filters to see everything again.': 'امسح البحث أو اختر «الكل» في عوامل التصفية لرؤية كل شيء مجددًا.',
  'Opens': 'تُفتح في', 'Sealed until {date}': 'مختومة حتى {date}', 'Ready since': 'جاهزة منذ', 'You added a reflection.': 'أضفت تأملًا.',
  'Written': 'كُتبت في', 'Break the seal': 'اكسر الختم', 'Read again': 'اقرأ مرة أخرى', 'Delete': 'حذف', 'Delete {title}': 'حذف {title}',
  '{d}d {h}h {m}m': '{d} ي {h} س {m} د', '{h}h {m}m {s}s': '{h} س {m} د {s} ث',
  'Still sealed. It opens {date}.': 'ما زالت مختومة. ستُفتح في {date}.', 'Save reflection': 'احفظ التأمل', 'Saved.': 'تم الحفظ.', 'Could not save.': 'تعذّر الحفظ.',
  'Close': 'إغلاق', 'Feeling {mood}': 'الشعور: {mood}', 'Looking back': 'نظرة إلى الوراء',
  'How does this read now? What turned out differently than you expected?': 'كيف تبدو لك هذه الرسالة الآن؟ ما الذي جاء مختلفًا عمّا توقعت؟',
  'Your reflection': 'تأملك',
  'Delete this capsule?': 'هل تريد حذف هذه الكبسولة؟', '"{title}" will be removed from this device. You can undo for a few seconds afterwards.': 'سيتم حذف «{title}» من هذا الجهاز. يمكنك التراجع خلال ثوانٍ قليلة.',
  'Delete capsule': 'حذف الكبسولة', 'Keep it': 'احتفظ بها', 'Capsule deleted.': 'تم حذف الكبسولة.', 'Undo': 'تراجع',
  'Exported {n} capsules.': 'تم تصدير {n} كبسولات.', 'Imported {n} capsules.': 'تم استيراد {n} كبسولات.',
  'Imported {n} capsules, skipped {skipped} duplicates or invalid entries.': 'تم استيراد {n} كبسولات وتخطي {skipped} مكررة أو غير صالحة.',
  'That file is not an Inside My Heart backup. Choose a .json file exported from this app.': 'هذا الملف ليس نسخة احتياطية من «داخل قلبي». اختر ملف .json تم تصديره من هذا التطبيق.',
  'Sample capsules are already loaded.': 'الكبسولات التجريبية محمّلة بالفعل.', 'Loaded {n} sample capsules. "Before the interview" is ready to open.': 'تم تحميل {n} كبسولات تجريبية. كبسولة «Before the interview» جاهزة للفتح.',
  'There are no sample capsules to remove.': 'لا توجد كبسولات تجريبية لحذفها.', 'Remove sample capsules?': 'هل تريد حذف الكبسولات التجريبية؟',
  '{n} sample capsules will be removed. Your own letters stay untouched.': 'سيتم حذف {n} كبسولات تجريبية. رسائلك الخاصة لن تتأثر.',
  'No opened letters yet. Open a ready capsule first.': 'لا توجد رسائل مفتوحة بعد. افتح كبسولة جاهزة أولًا.',
  'Could not save to this browser. Storage may be full or blocked. Export a backup now.': 'تعذّر الحفظ في هذا المتصفح. قد تكون مساحة التخزين ممتلئة أو محظورة. صدّر نسخة احتياطية الآن.',
  'Draft saved on this device.': 'تم حفظ المسودة على هذا الجهاز.', 'Draft could not be saved.': 'تعذّر حفظ المسودة.', 'Restored your unsent draft.': 'تمت استعادة مسودتك غير المرسلة.',
  'Add a title so you can recognise this letter later.': 'أضف عنوانًا لتتعرف على هذه الرسالة لاحقًا.', 'Choose the mood you are in right now.': 'اختر شعورك في هذه اللحظة.',
  'Write something in the letter body.': 'اكتب شيئًا في نص الرسالة.', 'Choose the date and time this letter should open.': 'اختر تاريخ ووقت فتح هذه الرسالة.',
  'The opening time must be at least one minute from now.': 'يجب أن يكون وقت الفتح بعد دقيقة واحدة على الأقل من الآن.', 'Sealed. It will open {date}.': 'تم الختم. ستُفتح في {date}.',
  'Choose a mood first so the prompt fits how you feel.': 'اختر شعورك أولًا لتناسب الفكرة ما تشعر به.',
  'Judge demo controls: time travel preview': 'أدوات العرض للتحكيم: معاينة السفر عبر الزمن',
  "This panel is for demonstrations only. It moves the app's clock forward inside this tab so sealed capsules can be opened without waiting. It is not saved, and a page reload returns to the real time.": 'هذه اللوحة للعروض التجريبية فقط. تقدّم ساعة التطبيق داخل هذه التبويبة لفتح الكبسولات المختومة دون انتظار. لا يتم حفظ ذلك، وإعادة تحميل الصفحة تعيد الوقت الحقيقي.',
  'Jump +1 day': 'تقديم يوم', 'Jump +1 week': 'تقديم أسبوع', 'Jump +1 month': 'تقديم شهر', 'Jump +1 year': 'تقديم سنة', 'Return to real time': 'العودة إلى الوقت الحقيقي',
  'Judge demo clock is on. The app is behaving as if today were {date}. Use "Return to real time" to switch it off.': 'ساعة العرض التجريبي قيد التشغيل. يعمل التطبيق كما لو أن اليوم هو {date}. استخدم «العودة إلى الوقت الحقيقي» لإيقافها.',
  "Inside My Heart keeps everything in this browser's local storage. Clearing site data erases your letters, so export a backup now and then.": 'يحفظ «داخل قلبي» كل شيء في التخزين المحلي لهذا المتصفح. مسح بيانات الموقع يحذف رسائلك، لذا صدّر نسخة احتياطية من حين لآخر.',
  'What are you hoping will be true by the time you read this?': 'ما الذي تأمل أن يتحقق عندما تقرأ هذه الرسالة؟',
  'Which small thing today gives you a reason to look forward?': 'أي شيء صغير اليوم يمنحك سببًا لتتطلع إلى الغد؟',
  'What would make you proud of yourself when this opens?': 'ما الذي سيجعلك فخورًا بنفسك عندما تُفتح هذه الرسالة؟',
  'Who helped you recently, and what did they never hear you say?': 'من ساعدك مؤخرًا، وما الذي لم تقله له قط؟',
  'What ordinary part of today do you hope you never take for granted?': 'أي جزء عادي من يومك تأمل ألا تعتبره أمرًا مسلّمًا به؟',
  'What is something you have now that you once wished for?': 'ما الشيء الذي تملكه الآن وكنت تتمناه يومًا؟',
  'What are you quietly afraid to admit right now?': 'ما الذي تخشى الاعتراف به في صمت الآن؟',
  'If the worst did not happen, what will you wish you had worried about less?': 'إذا لم يحدث الأسوأ، فما الذي ستتمنى لو قلقت بشأنه أقل؟',
  'What would you tell a friend who felt exactly like this?': 'ماذا ستقول لصديق يشعر بالضبط مثلك؟',
  'What are you building, and what will you have given up for it?': 'ماذا تبني، وما الذي ستكون قد تخليت عنه من أجله؟',
  'What is the next hard step you are tempted to postpone?': 'ما الخطوة الصعبة التالية التي تميل إلى تأجيلها؟',
  'How will you know you made it, and will it feel the way you expect?': 'كيف ستعرف أنك نجحت، وهل سيكون الشعور كما تتوقع؟',
  'What has changed in you over the last year that you did not plan?': 'ما الذي تغيّر فيك خلال العام الماضي دون أن تخطط له؟',
  'What question are you living with that has no answer yet?': 'أي سؤال تعيش معه ولم تجد له جوابًا بعد؟',
  'Which old decision do you see differently now?': 'أي قرار قديم تراه بشكل مختلف الآن؟',
  'What is draining you, and what would rest actually look like?': 'ما الذي يستنزفك، وكيف تبدو الراحة الحقيقية؟',
  'What are you carrying that you could set down?': 'ما الذي تحمله ويمكنك أن تضعه جانبًا؟',
  'Write what you need to hear right now, then ask whether you have heard it by the time this opens.': 'اكتب ما تحتاج إلى سماعه الآن، ثم اسأل نفسك هل سمعته عندما تُفتح هذه الرسالة.',
});

registerLocale('fr', {
  'Skip to your capsules': 'Aller à vos capsules',
  'Inside My Heart': 'Dans mon cœur',
  'Write what is in your heart today. Open it when the time comes.': "Écrivez ce que votre cœur dit aujourd'hui. Ouvrez-le le moment venu.",
  'Stored only on this device': 'Stocké uniquement sur cet appareil',
  'Letters never leave this browser. There is no server and no account.': "Les lettres ne quittent jamais ce navigateur. Pas de serveur, pas de compte.",
  'Colour theme': 'Thème de couleurs', 'Language': 'Langue', 'Light': 'Clair', 'Night': 'Nuit',
  'Inside My Heart: letters to your future self': "Dans mon cœur : des lettres à votre futur vous",
  'Write a letter': 'Écrire une lettre',
  'Take a breath. Say what you would want to hear later.': 'Respirez. Dites ce que vous voudrez entendre plus tard.',
  'Title': 'Titre', 'How are you feeling right now?': 'Comment vous sentez-vous en ce moment ?',
  'What is this letter about?': 'De quoi parle cette lettre ?', 'Your letter': 'Votre lettre',
  'Suggest a prompt': 'Suggérer une idée', 'Add to letter': 'Ajouter à la lettre', 'Another one': 'Une autre',
  'Song or quote of the day': 'Chanson ou citation du jour', '(optional)': '(facultatif)',
  'Open on': 'Ouvrir le', 'Quick unlock dates': "Dates d'ouverture rapides",
  'In 1 week': 'Dans 1 semaine', 'In 1 month': 'Dans 1 mois', 'In 1 year': 'Dans 1 an',
  'Save my draft on this device': 'Enregistrer mon brouillon sur cet appareil', 'Seal this letter': 'Sceller cette lettre',
  'Hopeful': 'Plein d’espoir', 'Grateful': 'Reconnaissant', 'Anxious': 'Anxieux', 'Ambitious': 'Ambitieux', 'Reflective': 'Pensif', 'Tired': 'Fatigué',
  'Career': 'Carrière', 'Relationships': 'Relations', 'Growth': 'Évolution', 'Gratitude': 'Gratitude',
  'All moods': 'Toutes les humeurs', 'All topics': 'Tous les sujets',
  'Mood insights': 'Aperçu des humeurs', 'Letters by mood': 'Lettres par humeur', 'Mood timeline (when you wrote)': "Chronologie des humeurs (date d'écriture)",
  'Sealed': 'Scellées', 'Ready to open': 'Prêtes à ouvrir', 'Opened': 'Ouvertes', 'Ready': 'Prêtes',
  'Bar chart of letters per mood:': "Graphique en barres des lettres par humeur :",
  'Timeline of {n} letters coloured by the mood they were written in': "Chronologie de {n} lettres colorées selon l'humeur d'écriture",
  'written {date}': 'écrite le {date}', 'Your letters will appear here as you write them': "Vos lettres apparaîtront ici au fil de l'écriture",
  'Letters written: {n}. {sealed} sealed, {ready} ready to open, {opened} opened.': 'Lettres écrites : {n}. {sealed} scellées, {ready} prêtes à ouvrir, {opened} ouvertes.',
  'Most often you write when you feel {mood}.': "Vous écrivez le plus souvent quand vous vous sentez : {mood}.",
  'Once you seal a letter, the mood of each one shows up here.': "Dès que vous scellez une lettre, son humeur apparaît ici.",
  'Your capsules': 'Vos capsules', 'Search': 'Rechercher', 'Title, mood, or words from opened letters': 'Titre, humeur ou mots des lettres ouvertes',
  'Status': 'Statut', 'All': 'Toutes', 'Mood': 'Humeur', 'Topic': 'Sujet',
  'Memory lane and backup tools': 'Souvenirs et outils de sauvegarde',
  'Random opened memory': 'Souvenir ouvert au hasard', 'Export backup': 'Exporter la sauvegarde', 'Import backup': 'Importer une sauvegarde',
  'Load sample capsules': "Charger des capsules d'exemple", 'Remove samples': "Supprimer les exemples",
  'Showing {shown} of {total}': '{shown} sur {total} affichées',
  'Your heart has room for a first letter': 'Votre cœur a de la place pour une première lettre', 'Nothing matches yet': 'Aucun résultat pour le moment',
  'Write to the person you will be, seal it, and come back when it opens. Or try the sample capsules to see the opening ritual.': "Écrivez à la personne que vous serez, scellez la lettre et revenez à son ouverture. Ou essayez les capsules d'exemple pour voir le rituel d'ouverture.",
  'Clear the search or choose "All" in the filters to see everything again.': 'Effacez la recherche ou choisissez « Toutes » dans les filtres pour tout revoir.',
  'Opens': "S'ouvre le", 'Sealed until {date}': "Scellée jusqu'au {date}", 'Ready since': 'Prête depuis le', 'You added a reflection.': 'Vous avez ajouté une réflexion.',
  'Written': 'Écrite le', 'Break the seal': 'Briser le sceau', 'Read again': 'Relire', 'Delete': 'Supprimer', 'Delete {title}': 'Supprimer {title}',
  '{d}d {h}h {m}m': '{d} j {h} h {m} min', '{h}h {m}m {s}s': '{h} h {m} min {s} s',
  'Still sealed. It opens {date}.': "Toujours scellée. Elle s'ouvre le {date}.", 'Save reflection': 'Enregistrer la réflexion', 'Saved.': 'Enregistré.', 'Could not save.': "Échec de l'enregistrement.",
  'Close': 'Fermer', 'Feeling {mood}': 'Humeur : {mood}', 'Looking back': 'Avec du recul',
  'How does this read now? What turned out differently than you expected?': "Que pensez-vous de cette lettre aujourd'hui ? Qu'est-ce qui s'est passé autrement que prévu ?",
  'Your reflection': 'Votre réflexion',
  'Delete this capsule?': 'Supprimer cette capsule ?', '"{title}" will be removed from this device. You can undo for a few seconds afterwards.': '« {title} » sera supprimée de cet appareil. Vous pourrez annuler pendant quelques secondes.',
  'Delete capsule': 'Supprimer la capsule', 'Keep it': 'La garder', 'Capsule deleted.': 'Capsule supprimée.', 'Undo': 'Annuler',
  'Exported {n} capsules.': '{n} capsules exportées.', 'Imported {n} capsules.': '{n} capsules importées.',
  'Imported {n} capsules, skipped {skipped} duplicates or invalid entries.': '{n} capsules importées, {skipped} doublons ou entrées invalides ignorés.',
  'That file is not an Inside My Heart backup. Choose a .json file exported from this app.': "Ce fichier n'est pas une sauvegarde de « Dans mon cœur ». Choisissez un fichier .json exporté depuis cette application.",
  'Sample capsules are already loaded.': "Les capsules d'exemple sont déjà chargées.", 'Loaded {n} sample capsules. "Before the interview" is ready to open.': "{n} capsules d'exemple chargées. « Before the interview » est prête à ouvrir.",
  'There are no sample capsules to remove.': "Il n'y a aucune capsule d'exemple à supprimer.", 'Remove sample capsules?': "Supprimer les capsules d'exemple ?",
  '{n} sample capsules will be removed. Your own letters stay untouched.': "{n} capsules d'exemple seront supprimées. Vos propres lettres restent intactes.",
  'No opened letters yet. Open a ready capsule first.': "Aucune lettre ouverte pour l'instant. Ouvrez d'abord une capsule prête.",
  'Could not save to this browser. Storage may be full or blocked. Export a backup now.': "Impossible d'enregistrer dans ce navigateur. Le stockage est peut-être plein ou bloqué. Exportez une sauvegarde maintenant.",
  'Draft saved on this device.': 'Brouillon enregistré sur cet appareil.', 'Draft could not be saved.': "Le brouillon n'a pas pu être enregistré.", 'Restored your unsent draft.': 'Votre brouillon non envoyé a été restauré.',
  'Add a title so you can recognise this letter later.': 'Ajoutez un titre pour reconnaître cette lettre plus tard.', 'Choose the mood you are in right now.': 'Choisissez votre humeur du moment.',
  'Write something in the letter body.': 'Écrivez quelque chose dans la lettre.', 'Choose the date and time this letter should open.': "Choisissez la date et l'heure d'ouverture de cette lettre.",
  'The opening time must be at least one minute from now.': "L'heure d'ouverture doit être au moins dans une minute.", 'Sealed. It will open {date}.': "Scellée. Elle s'ouvrira le {date}.",
  'Choose a mood first so the prompt fits how you feel.': "Choisissez d'abord une humeur pour que l'idée corresponde à ce que vous ressentez.",
  'Judge demo controls: time travel preview': 'Commandes de démonstration pour le jury : voyage dans le temps',
  "This panel is for demonstrations only. It moves the app's clock forward inside this tab so sealed capsules can be opened without waiting. It is not saved, and a page reload returns to the real time.": "Ce panneau sert uniquement aux démonstrations. Il avance l'horloge de l'application dans cet onglet pour ouvrir les capsules scellées sans attendre. Rien n'est enregistré et un rechargement revient à l'heure réelle.",
  'Jump +1 day': 'Avancer de 1 jour', 'Jump +1 week': 'Avancer de 1 semaine', 'Jump +1 month': 'Avancer de 1 mois', 'Jump +1 year': 'Avancer de 1 an', 'Return to real time': "Revenir à l'heure réelle",
  'Judge demo clock is on. The app is behaving as if today were {date}. Use "Return to real time" to switch it off.': "L'horloge de démonstration est active. L'application se comporte comme si nous étions le {date}. Utilisez « Revenir à l'heure réelle » pour la désactiver.",
  "Inside My Heart keeps everything in this browser's local storage. Clearing site data erases your letters, so export a backup now and then.": "Dans mon cœur conserve tout dans le stockage local de ce navigateur. Effacer les données du site supprime vos lettres : pensez à exporter une sauvegarde de temps en temps.",
  'What are you hoping will be true by the time you read this?': "Qu'espérez-vous voir se réaliser d'ici votre lecture de cette lettre ?",
  'Which small thing today gives you a reason to look forward?': "Quelle petite chose aujourd'hui vous donne envie d'avancer ?",
  'What would make you proud of yourself when this opens?': "Qu'est-ce qui vous rendrait fier de vous à l'ouverture de cette lettre ?",
  'Who helped you recently, and what did they never hear you say?': "Qui vous a aidé récemment, et que ne lui avez-vous jamais dit ?",
  'What ordinary part of today do you hope you never take for granted?': "Quelle part ordinaire d'aujourd'hui espérez-vous ne jamais tenir pour acquise ?",
  'What is something you have now that you once wished for?': "Qu'avez-vous aujourd'hui que vous avez autrefois souhaité ?",
  'What are you quietly afraid to admit right now?': "Qu'avez-vous peur d'admettre, tout bas, en ce moment ?",
  'If the worst did not happen, what will you wish you had worried about less?': "Si le pire n'est pas arrivé, de quoi regretterez-vous de vous être tant inquiété ?",
  'What would you tell a friend who felt exactly like this?': "Que diriez-vous à un ami qui ressentirait exactement la même chose ?",
  'What are you building, and what will you have given up for it?': "Que construisez-vous, et à quoi aurez-vous renoncé pour cela ?",
  'What is the next hard step you are tempted to postpone?': "Quelle est la prochaine étape difficile que vous êtes tenté de repousser ?",
  'How will you know you made it, and will it feel the way you expect?': "Comment saurez-vous que vous avez réussi, et cela ressemblera-t-il à ce que vous attendez ?",
  'What has changed in you over the last year that you did not plan?': "Qu'est-ce qui a changé en vous cette année sans que vous l'ayez prévu ?",
  'What question are you living with that has no answer yet?': "Avec quelle question vivez-vous, sans réponse pour l'instant ?",
  'Which old decision do you see differently now?': "Quelle ancienne décision voyez-vous autrement aujourd'hui ?",
  'What is draining you, and what would rest actually look like?': "Qu'est-ce qui vous épuise, et à quoi ressemblerait un vrai repos ?",
  'What are you carrying that you could set down?': "Que portez-vous que vous pourriez poser ?",
  'Write what you need to hear right now, then ask whether you have heard it by the time this opens.': "Écrivez ce que vous avez besoin d'entendre maintenant, puis demandez-vous si vous l'avez entendu à l'ouverture de cette lettre.",
});

/* ---------- 2. App State & Constants ---------- */
const STORAGE_KEY = 'futureMe.capsules.v1';
const DRAFT_KEY = 'futureMe.draft.v1';
const THEME_KEY = 'futureMe.theme.v1';
const LANG_KEY = 'futureMe.lang.v1';
const DAY_MS = 24 * 60 * 60 * 1000;

const MOODS = ['Hopeful', 'Grateful', 'Anxious', 'Ambitious', 'Reflective', 'Tired'].map((en) => ({
  id: en.toLowerCase(),
  get label() { return t(en); },
}));
const TAGS = ['Career', 'Relationships', 'Growth', 'Gratitude'];

const state = {
  capsules: [],
  filters: { status: 'all', mood: 'all', tag: 'all', query: '' },
  demoOffsetMs: 0,
  lastDeleted: null,
  promptIndex: 0,
  lastFocus: null,
};

/* ---------- 3. Storage & Validation ---------- */
function storageGet(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function storageSet(key, value) {
  try { localStorage.setItem(key, value); return true; } catch { return false; }
}

function storageRemove(key) {
  try { localStorage.removeItem(key); } catch { /* nothing to do */ }
}

function saveCapsules() {
  const ok = storageSet(STORAGE_KEY, JSON.stringify(state.capsules));
  if (!ok) {
    showToast(t('Could not save to this browser. Storage may be full or blocked. Export a backup now.'));
  }
  return ok;
}

function loadCapsules() {
  const raw = storageGet(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(sanitizeCapsule).filter(Boolean) : [];
  } catch {
    return [];
  }
}

function sanitizeCapsule(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const mood = MOODS.find((m) => m.id === raw.mood);
  const unlock = Date.parse(raw.unlockAt);
  const title = typeof raw.title === 'string' ? raw.title.trim().slice(0, 80) : '';
  const body = typeof raw.body === 'string' ? raw.body.slice(0, 5000) : '';
  if (!mood || Number.isNaN(unlock) || !title || !body.trim()) return null;

  const created = Date.parse(raw.createdAt);
  const opened = raw.openedAt ? Date.parse(raw.openedAt) : NaN;
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id.slice(0, 64) : makeId(),
    title,
    body,
    mood: mood.id,
    tag: TAGS.includes(raw.tag) ? raw.tag : 'Growth',
    extra: typeof raw.extra === 'string' ? raw.extra.slice(0, 140) : '',
    createdAt: new Date(Number.isNaN(created) ? Date.now() : created).toISOString(),
    unlockAt: new Date(unlock).toISOString(),
    openedAt: Number.isNaN(opened) ? null : new Date(opened).toISOString(),
    reflection: typeof raw.reflection === 'string' ? raw.reflection.slice(0, 2000) : '',
  };
}

function makeId() {
  return (crypto.randomUUID && crypto.randomUUID()) || `c-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/* ---------- 4. DOM Helpers ---------- */
const $ = (id) => document.getElementById(id);
const dom = {};

function el(tag, opts = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [key, val] of Object.entries(opts)) {
    if (val === null || val === undefined || val === false) continue;
    if (key === 'class') node.className = val;
    else if (key === 'text') node.textContent = val;
    else if (key === 'dataset') Object.assign(node.dataset, val);
    else if (key === 'style') node.setAttribute('style', val);
    else node.setAttribute(key, val === true ? '' : val);
  }
  for (const kid of kids.flat()) {
    if (kid === null || kid === undefined || kid === false) continue;
    node.append(kid);
  }
  return node;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
function svgEl(tag, attrs = {}, ...kids) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  for (const kid of kids) if (kid) node.append(kid);
  return node;
}

const moodById = (id) => MOODS.find((m) => m.id === id);
const moodColor = (id) => `var(--mood-${id})`;

/* ---------- 5. Time & Dates ---------- */
function now() { return Date.now() + state.demoOffsetMs; }

function getStatus(capsule) {
  if (capsule.openedAt) return 'opened';
  return Date.parse(capsule.unlockAt) <= now() ? 'ready' : 'sealed';
}

function formatCountdown(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const v = {
    d: fmtNum(Math.floor(total / 86400)),
    h: fmtNum(Math.floor((total % 86400) / 3600)),
    m: fmtNum(Math.floor((total % 3600) / 60)),
    s: fmtNum(total % 60),
  };
  return total >= 86400 ? t('{d}d {h}h {m}m', v) : t('{h}h {m}m {s}s', v);
}

const _dtf = {};
function dtf(kind) {
  const key = I18N.lang + kind;
  return (_dtf[key] ||= new Intl.DateTimeFormat(localeTag(), kind === 'dt' ? { dateStyle: 'medium', timeStyle: 'short' } : { dateStyle: 'medium' }));
}
const formatDateTime = (iso) => dtf('dt').format(new Date(iso));
const formatDate = (iso) => dtf('d').format(new Date(iso));
function timeEl(iso, formatter) { return el('time', { datetime: iso, text: formatter(iso) }); }

function toLocalInputValue(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function localInputToIso(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/* ---------- 6. Feedback & Illustrations ---------- */
let toastCounter = 0;

function showToast(message, { actionLabel, onAction, duration = 6000 } = {}) {
  const id = `toast-${++toastCounter}`;
  const toast = el('div', { class: 'toast', id }, el('span', { text: message }));
  if (actionLabel) {
    toast.append(el('button', { type: 'button', class: 'btn btn-small' }, actionLabel));
    toast.lastChild.addEventListener('click', () => { onAction(); toast.remove(); });
  }
  dom.toastRegion.append(toast);
  setTimeout(() => toast.remove(), duration);
}

function askConfirm({ title, message, confirmLabel }) {
  return new Promise((resolve) => {
    $('confirmTitle').textContent = title;
    $('confirmMessage').textContent = message;
    $('confirmOk').textContent = confirmLabel;
    dom.confirmDialog.returnValue = '';
    dom.confirmDialog.addEventListener('close', () => resolve(dom.confirmDialog.returnValue === 'confirm'), { once: true });
    dom.confirmDialog.showModal();
  });
}

function buildJar() {
  return svgEl('svg', { viewBox: '0 0 120 140', width: '112', height: '130', class: 'jar', 'aria-hidden': 'true' },
    svgEl('rect', { x: 34, y: 6, width: 52, height: 16, rx: 5, class: 'jar-lid' }),
    svgEl('path', { d: 'M40 22h40v10c14 6 20 18 20 36v44c0 12-8 20-20 20H40c-12 0-20-8-20-20V68c0-18 6-30 20-36z', class: 'jar-glass' }),
    svgEl('rect', { x: 42, y: 80, width: 36, height: 24, rx: 3, class: 'jar-letter', transform: 'rotate(-6 60 92)' }),
    svgEl('circle', { cx: 60, cy: 93, r: 7, class: 'jar-seal' }),
    svgEl('path', { d: 'M30 70v36', class: 'jar-shine' }));
}

/* ---------- 7. Mood Insights ---------- */
function countByMood(capsules) {
  const out = Object.fromEntries(MOODS.map((m) => [m.id, { sealed: 0, ready: 0, opened: 0 }]));
  for (const c of capsules) out[c.mood][getStatus(c)] += 1;
  return out;
}

function totalsByStatus(capsules) {
  const t = { sealed: 0, ready: 0, opened: 0 };
  for (const c of capsules) t[getStatus(c)] += 1;
  return t;
}

function topMood(counts) {
  let best = null;
  let bestTotal = 0;
  for (const m of MOODS) {
    const c = counts[m.id];
    const total = c.sealed + c.ready + c.opened;
    if (total > bestTotal) { best = m; bestTotal = total; }
  }
  return best;
}

function drawMoodChart(counts) {
  const rowH = 28, labelW = 92, barMax = 300;
  const maxTotal = Math.max(1, ...MOODS.map((m) => counts[m.id].sealed + counts[m.id].ready + counts[m.id].opened));
  const unit = barMax / maxTotal;
  const svg = svgEl('svg', {
    viewBox: `0 0 ${labelW + barMax + 40} ${MOODS.length * rowH}`,
    role: 'img',
    'aria-label': t('Bar chart of letters per mood:') + ' ' + MOODS.map((m) => {
      const c = counts[m.id];
      return `${m.label} ${c.sealed + c.ready + c.opened}`;
    }).join(', '),
  });

  MOODS.forEach((m, i) => {
    const c = counts[m.id];
    const y = i * rowH;
    svg.append(svgEl('text', { x: 0, y: y + 17 }, document.createTextNode(m.label)));
    svg.append(svgEl('rect', { x: labelW, y: y + 5, width: barMax, height: 16, rx: 8, class: 'bar-track' }));
    let x = labelW;
    const segments = [
      ['opened', c.opened, `fill:${moodColor(m.id)}`],
      ['ready', c.ready, `fill:none;stroke:${moodColor(m.id)};stroke-width:2;stroke-dasharray:4 3`],
      ['sealed', c.sealed, `fill:${moodColor(m.id)};fill-opacity:.35`],
    ];
    for (const [, count, style] of segments) {
      if (!count) continue;
      const w = count * unit;
      svg.append(svgEl('rect', { x, y: y + 5, width: Math.max(w - 1, 2), height: 16, rx: 5, style }));
      x += w;
    }
    const total = c.sealed + c.ready + c.opened;
    svg.append(svgEl('text', { x: x + 6, y: y + 17, class: 'muted-text' }, document.createTextNode(fmtNum(total))));
  });
  return svg;
}

function drawTimeline(capsules) {
  const w = 420, h = 74, pad = 14, lineY = 34;
  const sorted = [...capsules].sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
  const svg = svgEl('svg', {
    viewBox: `0 0 ${w} ${h}`, role: 'img',
    'aria-label': t('Timeline of {n} letters coloured by the mood they were written in', { n: fmtNum(sorted.length) }),
  });
  svg.append(svgEl('line', { x1: pad, x2: w - pad, y1: lineY, y2: lineY, class: 'axis-line' }));
  if (!sorted.length) {
    svg.append(svgEl('text', { x: w / 2, y: 62, 'text-anchor': 'middle', class: 'muted-text' }, document.createTextNode(t('Your letters will appear here as you write them'))));
    return svg;
  }

  const first = Date.parse(sorted[0].createdAt);
  const last = Date.parse(sorted[sorted.length - 1].createdAt);
  const span = Math.max(1, last - first);

  sorted.forEach((c) => {
    const x = sorted.length === 1 ? w / 2 : pad + ((Date.parse(c.createdAt) - first) / span) * (w - pad * 2);
    const opened = getStatus(c) === 'opened';
    const dot = svgEl('circle', {
      cx: x, cy: lineY, r: opened ? 8 : 6,
      style: `fill:${moodColor(c.mood)};${opened ? 'stroke:var(--ink);stroke-width:2' : ''}`,
    });
    dot.append(svgEl('title', {}, document.createTextNode(`${c.title}: ${moodById(c.mood).label}, ${t('written {date}', { date: formatDate(c.createdAt) })}`)));
    svg.append(dot);
  });

  svg.append(svgEl('text', { x: pad, y: 66, class: 'muted-text' }, document.createTextNode(formatDate(sorted[0].createdAt))));
  if (sorted.length > 1) {
    svg.append(svgEl('text', { x: w - pad, y: 66, 'text-anchor': 'end', class: 'muted-text' }, document.createTextNode(formatDate(sorted[sorted.length - 1].createdAt))));
  }
  return svg;
}

function renderInsights() {
  const counts = countByMood(state.capsules);
  const totals = totalsByStatus(state.capsules);
  const top = topMood(counts);

  dom.insightSummary.textContent = state.capsules.length
    ? t('Letters written: {n}. {sealed} sealed, {ready} ready to open, {opened} opened.', { n: fmtNum(state.capsules.length), sealed: fmtNum(totals.sealed), ready: fmtNum(totals.ready), opened: fmtNum(totals.opened) }) +
      (top ? ' ' + t('Most often you write when you feel {mood}.', { mood: top.label }) : '')
    : t('Once you seal a letter, the mood of each one shows up here.');

  const totalCount = state.capsules.length || 1;
  for (const key of ['sealed', 'ready', 'opened']) {
    $(`stat-${key}`).textContent = fmtNum(totals[key]);
    $(`bar-${key}`).style.width = `${(totals[key] / totalCount) * 100}%`;
  }

  dom.moodChart.replaceChildren(drawMoodChart(counts));
  dom.timelineChart.replaceChildren(drawTimeline(state.capsules));
}

/* ---------- 8. Capsules Vault ---------- */
function matchesFilters(c) {
  const f = state.filters;
  const status = getStatus(c);
  if (f.status !== 'all' && status !== f.status) return false;
  if (f.mood !== 'all' && c.mood !== f.mood) return false;
  if (f.tag !== 'all' && c.tag !== f.tag) return false;
  if (f.query) {
    const q = f.query.toLowerCase();
    let haystack = `${c.title} ${c.tag} ${tagLabel(c.tag)} ${moodById(c.mood).label}`;
    if (status !== 'sealed') haystack += ` ${c.body} ${c.extra} ${c.reflection}`;
    if (!haystack.toLowerCase().includes(q)) return false;
  }
  return true;
}

function sortCapsules(list) {
  const rank = { ready: 0, sealed: 1, opened: 2 };
  return [...list].sort((a, b) => {
    const sa = getStatus(a), sb = getStatus(b);
    if (sa !== sb) return rank[sa] - rank[sb];
    if (sa === 'opened') return Date.parse(b.openedAt) - Date.parse(a.openedAt);
    return Date.parse(a.unlockAt) - Date.parse(b.unlockAt);
  });
}

function renderVault() {
  const visible = sortCapsules(state.capsules.filter(matchesFilters));
  dom.list.replaceChildren(...visible.map(buildCapsuleItem));

  dom.count.textContent = state.capsules.length
    ? t('Showing {shown} of {total}', { shown: fmtNum(visible.length), total: fmtNum(state.capsules.length) })
    : '';

  if (visible.length) {
    dom.empty.hidden = true;
  } else {
    dom.empty.hidden = false;
    const noneYet = state.capsules.length === 0;
    const kids = [
      buildJar(),
      el('h3', { text: noneYet ? t('Your heart has room for a first letter') : t('Nothing matches yet') }),
      el('p', { text: noneYet
        ? t('Write to the person you will be, seal it, and come back when it opens. Or try the sample capsules to see the opening ritual.')
        : t('Clear the search or choose "All" in the filters to see everything again.') }),
    ];
    if (noneYet) {
      const sampleBtn = el('button', { type: 'button', class: 'btn btn-primary btn-small' }, t('Load sample capsules'));
      sampleBtn.addEventListener('click', loadSamples);
      kids.push(sampleBtn);
    }
    dom.empty.replaceChildren(...kids);
  }
  tickCountdowns();
}

function buildCapsuleItem(c) {
  const status = getStatus(c);
  const mood = moodById(c.mood);

  const statusLine = {
    sealed: () => el('p', { class: 'capsule-status' },
      t('Opens'), ' ', timeEl(c.unlockAt, formatDateTime), '. ',
      el('span', { class: 'countdown', dataset: { unlock: c.unlockAt }, 'aria-hidden': 'true' }),
      el('span', { class: 'visually-hidden' }, t('Sealed until {date}', { date: formatDateTime(c.unlockAt) }))),
    ready: () => el('p', { class: 'capsule-status' }, t('Ready since'), ' ', timeEl(c.unlockAt, formatDateTime), '.'),
    opened: () => el('p', { class: 'capsule-status' }, t('Opened'), ' ', timeEl(c.openedAt, formatDate), c.reflection ? `. ${t('You added a reflection.')}` : '.'),
  }[status]();

  const excerpt = status === 'opened'
    ? el('p', { class: 'excerpt', text: c.body.length > 140 ? `${c.body.slice(0, 140).trimEnd()}…` : c.body })
    : null;

  const actions = [];
  if (status === 'ready') actions.push(el('button', { type: 'button', class: 'btn btn-primary btn-small', dataset: { action: 'open', id: c.id } }, t('Break the seal')));
  if (status === 'opened') actions.push(el('button', { type: 'button', class: 'btn btn-small', dataset: { action: 'view', id: c.id } }, t('Read again')));
  actions.push(el('button', { type: 'button', class: 'btn btn-small btn-quiet', dataset: { action: 'delete', id: c.id }, 'aria-label': t('Delete {title}', { title: c.title }) }, t('Delete')));

  const domId = `cap-${c.id.replace(/[^\w-]/g, '')}`;
  return el('li', { class: 'capsule', dataset: { id: c.id, status }, style: `--mood-color:${moodColor(c.mood)}` },
    el('article', { class: 'capsule-body', 'aria-labelledby': domId },
    el('div', { class: `seal is-${status}`, 'aria-hidden': 'true' }),
    el('div', {},
      el('h3', { id: domId, text: c.title }),
      el('div', { class: 'capsule-meta' },
        el('span', { class: 'chip', text: mood.label }),
        el('span', { class: 'chip chip-plain', text: tagLabel(c.tag) }),
        el('span', { class: 'chip chip-plain' }, t('Written'), ' ', timeEl(c.createdAt, formatDate))),
      statusLine,
      excerpt),
    el('div', { class: 'capsule-actions' }, actions)));
}

function tickCountdowns() {
  let crossed = false;
  document.querySelectorAll('.countdown').forEach((node) => {
    const ms = Date.parse(node.dataset.unlock) - now();
    if (ms <= 0) crossed = true;
    else { const text = formatCountdown(ms); if (node.textContent !== text) node.textContent = text; }
  });
  if (crossed) renderAll();
}

function showLetter(id) {
  const capsule = state.capsules.find((c) => c.id === id);
  if (!capsule) return;

  const status = getStatus(capsule);
  if (status === 'sealed') {
    showToast(t('Still sealed. It opens {date}.', { date: formatDateTime(capsule.unlockAt) }));
    return;
  }

  const firstOpening = status === 'ready';
  if (firstOpening) {
    capsule.openedAt = new Date(now()).toISOString();
    saveCapsules();
    renderAll();
  }

  const mood = moodById(capsule.mood);
  const reflectionField = el('textarea', { id: 'reflectionInput', rows: 4, maxlength: 2000 });
  reflectionField.value = capsule.reflection;
  const saveBtn = el('button', { type: 'button', class: 'btn btn-primary btn-small' }, t('Save reflection'));
  const saveNote = el('span', { class: 'hint', 'aria-live': 'polite' });

  saveBtn.addEventListener('click', () => {
    capsule.reflection = reflectionField.value.slice(0, 2000);
    saveNote.textContent = saveCapsules() ? t('Saved.') : t('Could not save.');
    renderAll();
  });

  const closeBtn = el('button', { type: 'button', class: 'btn btn-quiet btn-small letter-close' }, t('Close'));
  closeBtn.addEventListener('click', () => dom.letterDialog.close());

  const inner = el('article', { class: `letter-inner${firstOpening ? '' : ' is-revealed'}`, style: `--mood-color:${moodColor(capsule.mood)}` },
    closeBtn,
    el('div', { class: 'reveal-stage', 'aria-hidden': 'true', hidden: !firstOpening },
      el('div', { class: 'seal-half left' }), el('div', { class: 'seal-half right' })),
    el('div', { class: 'letter-sheet' },
      el('header', {},
        el('h2', { class: 'letter-title', id: 'letterTitle', text: capsule.title }),
        el('p', { class: 'letter-dates' },
          el('span', {}, t('Written'), ' ', timeEl(capsule.createdAt, formatDateTime)),
          el('span', { text: t('Feeling {mood}', { mood: mood.label }) }),
          el('span', { text: tagLabel(capsule.tag) }))),
      el('p', { class: 'letter-text', text: capsule.body }),
      capsule.extra ? el('blockquote', { class: 'letter-extra', text: capsule.extra }) : null,
      el('section', { class: 'reflection', 'aria-labelledby': 'lookingBackTitle' },
        el('h3', { id: 'lookingBackTitle', text: t('Looking back') }),
        el('p', { class: 'hint', text: t('How does this read now? What turned out differently than you expected?') }),
        el('label', { for: 'reflectionInput', class: 'visually-hidden', text: t('Your reflection') }),
        reflectionField,
        el('div', { class: 'reflection-actions' }, saveBtn, saveNote))));

  dom.letterContent.replaceChildren(inner);
  dom.letterDialog.showModal();
  closeBtn.focus();

  if (firstOpening) {
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => inner.classList.add('is-revealed'), 250)));
  }
}

async function deleteCapsule(id) {
  const index = state.capsules.findIndex((c) => c.id === id);
  if (index === -1) return;
  const capsule = state.capsules[index];
  const ok = await askConfirm({
    title: t('Delete this capsule?'),
    message: t('"{title}" will be removed from this device. You can undo for a few seconds afterwards.', { title: capsule.title }),
    confirmLabel: t('Delete capsule'),
  });
  if (!ok) return;

  state.capsules.splice(index, 1);
  state.lastDeleted = { capsule, index };
  saveCapsules();
  renderAll();
  showToast(t('Capsule deleted.'), {
    actionLabel: t('Undo'),
    duration: 8000,
    onAction: () => {
      if (!state.lastDeleted) return;
      state.capsules.splice(state.lastDeleted.index, 0, state.lastDeleted.capsule);
      state.lastDeleted = null;
      saveCapsules();
      renderAll();
    },
  });
}

function exportBackup() {
  const payload = { app: 'inside-my-heart', version: 1, exportedAt: new Date().toISOString(), capsules: state.capsules };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = el('a', { href: url, download: `inside-my-heart-backup-${new Date().toISOString().slice(0, 10)}.json` });
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast(t('Exported {n} capsules.', { n: fmtNum(state.capsules.length) }));
}

async function importBackup(file) {
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    const list = Array.isArray(parsed) ? parsed : parsed.capsules;
    if (!Array.isArray(list)) throw new Error('No capsules array');
    const known = new Set(state.capsules.map((c) => c.id));
    const fresh = list.map(sanitizeCapsule).filter((c) => c && !known.has(c.id));
    state.capsules.push(...fresh);
    saveCapsules();
    renderAll();
    const skipped = list.length - fresh.length;
    showToast(skipped
      ? t('Imported {n} capsules, skipped {skipped} duplicates or invalid entries.', { n: fmtNum(fresh.length), skipped: fmtNum(skipped) })
      : t('Imported {n} capsules.', { n: fmtNum(fresh.length) }));
  } catch {
    showToast(t('That file is not an Inside My Heart backup. Choose a .json file exported from this app.'));
  }
}

function buildSamples() {
  const t = Date.now();
  const iso = (offsetMs) => new Date(t + offsetMs).toISOString();
  return [
    {
      id: 'sample-ready', title: 'Before the interview', mood: 'anxious', tag: 'Career',
      body: 'Tomorrow I sit in front of a panel and try to sound like someone who is not terrified.\n\nWhatever happened, I want you to remember that you prepared for three weeks, and that wanting this much is not a weakness.\n\nI hope you slept at least a little.',
      extra: 'Quote: "Courage is fear that has said its prayers."',
      createdAt: iso(-21 * DAY_MS), unlockAt: iso(-60 * 1000), openedAt: null, reflection: '',
    },
    {
      id: 'sample-sealed-soon', title: 'A note for a Tuesday', mood: 'hopeful', tag: 'Growth',
      body: 'This is hidden until it opens, so judges cannot read it early.',
      extra: '', createdAt: iso(-2 * DAY_MS), unlockAt: iso(2 * DAY_MS + 3 * 3600 * 1000), openedAt: null, reflection: '',
    },
    {
      id: 'sample-sealed-year', title: 'Where I hope to be next year', mood: 'ambitious', tag: 'Career',
      body: 'Placeholder sealed letter.', extra: 'Song: something loud and optimistic',
      createdAt: iso(-5 * DAY_MS), unlockAt: iso(365 * DAY_MS), openedAt: null, reflection: '',
    },
    {
      id: 'sample-sealed-tired', title: 'When you finally rest', mood: 'tired', tag: 'Relationships',
      body: 'Placeholder sealed letter.', extra: '',
      createdAt: iso(-1 * DAY_MS), unlockAt: iso(14 * DAY_MS), openedAt: null, reflection: '',
    },
    {
      id: 'sample-opened', title: 'Thank you, whoever you are by now', mood: 'grateful', tag: 'Gratitude',
      body: 'Today my sister drove two hours just to eat lunch with me and then drove back.\n\nI want to remember that being loved looks like this: unremarkable, inconvenient, and completely certain.',
      extra: 'Song: "Home" by Edward Sharpe and the Magnetic Zeros',
      createdAt: iso(-400 * DAY_MS), unlockAt: iso(-35 * DAY_MS), openedAt: iso(-34 * DAY_MS),
      reflection: 'Reading this made me call her. Some things I thought mattered a lot, like that job, matter much less than the lunch did.',
    },
  ];
}

function loadSamples() {
  const known = new Set(state.capsules.map((c) => c.id));
  const fresh = buildSamples().filter((c) => !known.has(c.id)).map(sanitizeCapsule).filter(Boolean);
  if (!fresh.length) { showToast(t('Sample capsules are already loaded.')); return; }
  state.capsules.push(...fresh);
  saveCapsules();
  renderAll();
  showToast(t('Loaded {n} sample capsules. "Before the interview" is ready to open.', { n: fmtNum(fresh.length) }));
}

async function removeSamples() {
  const samples = state.capsules.filter((c) => c.id.startsWith('sample-'));
  if (!samples.length) { showToast(t('There are no sample capsules to remove.')); return; }
  const ok = await askConfirm({
    title: t('Remove sample capsules?'),
    message: t('{n} sample capsules will be removed. Your own letters stay untouched.', { n: fmtNum(samples.length) }),
    confirmLabel: t('Remove samples'),
  });
  if (!ok) return;
  state.capsules = state.capsules.filter((c) => !c.id.startsWith('sample-'));
  saveCapsules();
  renderAll();
}

function populateCapsuleFilters() {
  const mood = dom.filterMood.value || 'all';
  const tag = dom.filterTag.value || 'all';
  dom.filterMood.replaceChildren(el('option', { value: 'all', text: t('All moods') }), ...MOODS.map((m) => el('option', { value: m.id, text: m.label })));
  dom.filterTag.replaceChildren(el('option', { value: 'all', text: t('All topics') }), ...TAGS.map((x) => el('option', { value: x, text: tagLabel(x) })));
  dom.filterMood.value = mood;
  dom.filterTag.value = tag;
}

function bindCapsules() {
  dom.list.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    state.lastFocus = btn;
    const { action, id } = btn.dataset;
    if (action === 'open' || action === 'view') showLetter(id);
    else if (action === 'delete') deleteCapsule(id);
  });
  let searchTimer;
  dom.search.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { state.filters.query = dom.search.value.trim(); renderVault(); }, 180);
  });
  dom.filterStatus.addEventListener('change', () => { state.filters.status = dom.filterStatus.value; renderVault(); });
  dom.filterMood.addEventListener('change', () => { state.filters.mood = dom.filterMood.value; renderVault(); });
  dom.filterTag.addEventListener('change', () => { state.filters.tag = dom.filterTag.value; renderVault(); });

  $('randomBtn').addEventListener('click', (e) => {
    const opened = state.capsules.filter((c) => getStatus(c) === 'opened');
    if (!opened.length) { showToast(t('No opened letters yet. Open a ready capsule first.')); return; }
    state.lastFocus = e.currentTarget;
    showLetter(opened[Math.floor(Math.random() * opened.length)].id);
  });
  $('exportBtn').addEventListener('click', exportBackup);
  $('importInput').addEventListener('change', (e) => { importBackup(e.target.files[0]); e.target.value = ''; });
  $('samplesBtn').addEventListener('click', loadSamples);
  $('removeSamplesBtn').addEventListener('click', removeSamples);

  dom.letterDialog.addEventListener('close', () => {
    dom.letterContent.replaceChildren();
    const target = state.lastFocus && document.contains(state.lastFocus) ? state.lastFocus : $('vault');
    target.focus();
  });
  dom.letterDialog.addEventListener('click', (e) => { if (e.target === dom.letterDialog) dom.letterDialog.close(); });
  setInterval(() => { if (!document.hidden) tickCountdowns(); }, 1000);
}

/* ---------- 9. Letter Writer ---------- */
const PROMPTS = {
  hopeful: [
    'What are you hoping will be true by the time you read this?',
    'Which small thing today gives you a reason to look forward?',
    'What would make you proud of yourself when this opens?',
  ],
  grateful: [
    'Who helped you recently, and what did they never hear you say?',
    'What ordinary part of today do you hope you never take for granted?',
    'What is something you have now that you once wished for?',
  ],
  anxious: [
    'What are you quietly afraid to admit right now?',
    'If the worst did not happen, what will you wish you had worried about less?',
    'What would you tell a friend who felt exactly like this?',
  ],
  ambitious: [
    'What are you building, and what will you have given up for it?',
    'What is the next hard step you are tempted to postpone?',
    'How will you know you made it, and will it feel the way you expect?',
  ],
  reflective: [
    'What has changed in you over the last year that you did not plan?',
    'What question are you living with that has no answer yet?',
    'Which old decision do you see differently now?',
  ],
  tired: [
    'What is draining you, and what would rest actually look like?',
    'What are you carrying that you could set down?',
    'Write what you need to hear right now, then ask whether you have heard it by the time this opens.',
  ],
};

let draftTimer = null;

function scheduleDraftSave() {
  clearTimeout(draftTimer);
  draftTimer = setTimeout(saveDraft, 400);
}

function saveDraft() {
  const f = dom.form.elements;
  if (!dom.autosave.checked) {
    storageRemove(DRAFT_KEY);
    dom.draftStatus.textContent = '';
    return;
  }
  const draft = {
    title: f.title.value, body: f.body.value, extra: f.extra.value,
    tag: f.tag.value, unlockAt: f.unlockAt.value, mood: getSelectedMood(),
  };
  const empty = !draft.title && !draft.body && !draft.extra;
  if (empty) { storageRemove(DRAFT_KEY); dom.draftStatus.textContent = ''; return; }
  dom.draftStatus.textContent = storageSet(DRAFT_KEY, JSON.stringify(draft)) ? t('Draft saved on this device.') : t('Draft could not be saved.');
}

function restoreDraft() {
  const raw = storageGet(DRAFT_KEY);
  if (!raw) return;
  try {
    const d = JSON.parse(raw);
    const f = dom.form.elements;
    f.title.value = typeof d.title === 'string' ? d.title.slice(0, 80) : '';
    f.body.value = typeof d.body === 'string' ? d.body.slice(0, 5000) : '';
    f.extra.value = typeof d.extra === 'string' ? d.extra.slice(0, 140) : '';
    if (TAGS.includes(d.tag)) f.tag.value = d.tag;
    if (typeof d.unlockAt === 'string') f.unlockAt.value = d.unlockAt;
    const radio = dom.form.querySelector(`input[name="mood"][value="${CSS.escape(String(d.mood))}"]`);
    if (radio) radio.checked = true;
    updateBodyCount();
    dom.draftStatus.textContent = t('Restored your unsent draft.');
  } catch { storageRemove(DRAFT_KEY); }
}

const getSelectedMood = () => (dom.form.querySelector('input[name="mood"]:checked') || {}).value || '';

function updateBodyCount() {
  dom.bodyCount.textContent = `${fmtNum(dom.form.elements.body.value.length)} / ${fmtNum(5000)}`;
}

function refreshUnlockMin() {
  dom.form.elements.unlockAt.min = toLocalInputValue(new Date(now() + 60 * 1000));
}

function showFormError(message) {
  dom.formError.textContent = message;
  dom.formError.hidden = false;
}

function handleSubmit(event) {
  event.preventDefault();
  dom.formError.hidden = true;
  const f = dom.form.elements;
  const title = f.title.value.trim();
  const body = f.body.value.trim();
  const mood = getSelectedMood();
  const unlockIso = f.unlockAt.value ? localInputToIso(f.unlockAt.value) : null;

  if (!title) { showFormError(t('Add a title so you can recognise this letter later.')); f.title.focus(); return; }
  if (!mood) { showFormError(t('Choose the mood you are in right now.')); dom.form.querySelector('input[name="mood"]').focus(); return; }
  if (!body) { showFormError(t('Write something in the letter body.')); f.body.focus(); return; }
  if (!unlockIso) { showFormError(t('Choose the date and time this letter should open.')); f.unlockAt.focus(); return; }
  if (Date.parse(unlockIso) < now() + 60 * 1000) {
    showFormError(t('The opening time must be at least one minute from now.')); f.unlockAt.focus(); return;
  }

  state.capsules.push({
    id: makeId(), title, body, mood, tag: f.tag.value,
    extra: f.extra.value.trim(),
    createdAt: new Date(now()).toISOString(),
    unlockAt: unlockIso, openedAt: null, reflection: '',
  });
  saveCapsules();

  dom.form.reset();
  dom.autosave.checked = true;
  storageRemove(DRAFT_KEY);
  dom.draftStatus.textContent = '';
  dom.promptBox.hidden = true;
  updateBodyCount();
  refreshUnlockMin();
  renderAll();
  showToast(t('Sealed. It will open {date}.', { date: formatDateTime(unlockIso) }));
}

function showPrompt(advance) {
  const mood = getSelectedMood();
  if (!mood) { showToast(t('Choose a mood first so the prompt fits how you feel.')); return; }
  const list = PROMPTS[mood];
  state.promptIndex = advance ? (state.promptIndex + 1) % list.length : state.promptIndex % list.length;
  dom.promptText.textContent = t(list[state.promptIndex]);
  dom.promptBox.hidden = false;
}

function addPromptToLetter() {
  const body = dom.form.elements.body;
  const prefix = body.value && !body.value.endsWith('\n') ? '\n\n' : '';
  body.value = `${body.value}${prefix}${dom.promptText.textContent}\n`;
  body.focus();
  updateBodyCount();
  scheduleDraftSave();
}

function populateWriterControls() {
  const prevMood = getSelectedMood();
  const prevTag = dom.form.elements.tag.value;
  dom.moodOptions.replaceChildren(...MOODS.map((m) =>
    el('label', { class: 'mood-chip', style: `--mood-color:${moodColor(m.id)}` },
      el('input', { type: 'radio', name: 'mood', value: m.id }),
      el('span', { text: m.label }))));
  dom.form.elements.tag.replaceChildren(...TAGS.map((x) => el('option', { value: x, text: tagLabel(x) })));
  if (prevMood) { const r = dom.form.querySelector(`input[name="mood"][value="${prevMood}"]`); if (r) r.checked = true; }
  if (prevTag) dom.form.elements.tag.value = prevTag;
}

function bindLetterWriter() {
  dom.form.addEventListener('submit', handleSubmit);
  dom.form.addEventListener('input', () => { updateBodyCount(); scheduleDraftSave(); });
  dom.autosave.addEventListener('change', saveDraft);
  dom.form.querySelector('.quick-dates').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-days]');
    if (!btn) return;
    dom.form.elements.unlockAt.value = toLocalInputValue(new Date(now() + Number(btn.dataset.days) * DAY_MS));
    scheduleDraftSave();
  });
  $('promptBtn').addEventListener('click', () => showPrompt(false));
  $('nextPromptBtn').addEventListener('click', () => showPrompt(true));
  $('usePromptBtn').addEventListener('click', addPromptToLetter);
}

/* ---------- 10. Judge Demo Controls ---------- */
function renderDemoBanner() {
  if (state.demoOffsetMs === 0) { dom.demoBanner.hidden = true; return; }
  dom.demoBanner.hidden = false;
  dom.demoBanner.textContent =
    t('Judge demo clock is on. The app is behaving as if today were {date}. Use "Return to real time" to switch it off.', { date: formatDateTime(new Date(now()).toISOString()) });
}

function bindJudgeDemo() {
  document.querySelector('.judge-panel').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.id === 'resetClockBtn') state.demoOffsetMs = 0;
    else if (btn.dataset.offsetDays) state.demoOffsetMs += Number(btn.dataset.offsetDays) * DAY_MS;
    refreshUnlockMin();
    renderAll();
  });
}

/* ---------- 11. App Shell & Startup ---------- */
function renderAll() {
  renderVault();
  renderInsights();
  renderDemoBanner();
}

const THEME_CHOICES = ['light', 'dark'];
let themeChoice = 'light';

function applyTheme(choice) {
  themeChoice = THEME_CHOICES.includes(choice) ? choice : 'light';
  document.documentElement.dataset.theme = themeChoice;
  dom.themeSwitch.querySelectorAll('button[data-theme-choice]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.themeChoice === themeChoice));
  });
}

function markLangButtons() {
  dom.langSwitch.querySelectorAll('button[data-lang-choice]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.langChoice === I18N.lang));
  });
}

function onLanguageChange() {
  populateWriterControls();
  populateCapsuleFilters();
  renderAll();
  updateBodyCount();
  refreshUnlockMin();
  markLangButtons();
  dom.draftStatus.textContent = '';
  if (!dom.promptBox.hidden && getSelectedMood()) showPrompt(false);
  if (dom.letterDialog.open) dom.letterDialog.close();
}

function bindShell() {
  dom.themeSwitch.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-theme-choice]');
    if (!btn) return;
    applyTheme(btn.dataset.themeChoice);
    storageSet(THEME_KEY, themeChoice);
  });
  dom.langSwitch.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-lang-choice]');
    if (!btn) return;
    setLanguage(btn.dataset.langChoice);
    storageSet(LANG_KEY, I18N.lang);
  });
}

function init() {
  Object.assign(dom, {
    form: $('capsuleForm'), autosave: $('autosave'), draftStatus: $('draftStatus'),
    bodyCount: $('bodyCount'), formError: $('formError'),
    promptBox: $('promptBox'), promptText: $('promptText'),
    moodOptions: $('moodOptions'), list: $('capsuleList'), empty: $('emptyState'), count: $('vaultCount'),
    search: $('search'), filterStatus: $('filterStatus'), filterMood: $('filterMood'), filterTag: $('filterTag'),
    insightSummary: $('insightSummary'), moodChart: $('moodChart'), timelineChart: $('timelineChart'),
    demoBanner: $('demoBanner'), themeSwitch: $('themeSwitch'), langSwitch: $('langSwitch'),
    letterDialog: $('letterDialog'), letterContent: $('letterContent'),
    confirmDialog: $('confirmDialog'), toastRegion: $('toastRegion'),
  });

  const savedTheme = storageGet(THEME_KEY);
  applyTheme(THEME_CHOICES.includes(savedTheme) ? savedTheme : 'light');

  state.capsules = loadCapsules();
  bindLetterWriter();
  bindCapsules();
  bindJudgeDemo();
  bindShell();

  I18N.listeners.push(onLanguageChange);
  setLanguage(detectLanguage());

  restoreDraft();
  updateBodyCount();
  refreshUnlockMin();
}

document.addEventListener('DOMContentLoaded', init);
