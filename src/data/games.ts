export type GameCategoryId =
  | 'all'
  | 'action'
  | 'adventure'
  | 'puzzle'
  | 'racing'
  | 'sports'
  | 'multiplayer';

export type MiniGameMode =
  | 'neon-dodger'
  | 'highway-drift'
  | 'relic-catcher'
  | 'target-duel'
  | 'prism-memory'
  | 'penalty-volley'
  | 'prism-breaker'
  | 'star-dodger';

export interface GameCategory {
  id: GameCategoryId;
  label: string;
  description: string;
}

export interface GameItem {
  id: string;
  title: string;
  englishSubtitle: string;
  categoryId: Exclude<GameCategoryId, 'all'>;
  categoryLabel: string;
  rating: number;
  playCount: number;
  playCountLabel: string;
  releaseYear: string;
  developer: string;
  shortDescription: string;
  fullDescription: string;
  controls: string[];
  features: string[];
  imageUrl: string | null;
  galleryImages: { url: string | null; caption: string; variant?: 'prism' | 'echo' | 'star' }[];
  customCover?: 'echo' | 'star';
  accentFrom: string;
  accentTo: string;
  isFeatured?: boolean;
  isPopular?: boolean;
  isNew?: boolean;
  mode: MiniGameMode;
  durationHint: string;
}

export const CATEGORIES: GameCategory[] = [
  { id: 'all', label: 'الكل', description: 'جميع الألعاب المتوفرة في GameZone' },
  { id: 'action', label: 'أكشن', description: 'سرعة بديهة، مراوغة، ومواجهات حماسية' },
  { id: 'adventure', label: 'مغامرات', description: 'عوالم غامضة واستكشاف ومهام مشوّقة' },
  { id: 'puzzle', label: 'ألغاز', description: 'تحديات ذهنية وأنماط ضوئية ذكية' },
  { id: 'racing', label: 'سباقات', description: 'سرعة فائقة وانجراف ليلي على المضمار' },
  { id: 'sports', label: 'رياضة', description: 'منافسات الملاعب والتسديد الدقيق' },
  { id: 'multiplayer', label: 'ألعاب جماعية', description: 'تحديات تنافسية ضد صديق أو خصم ذكي' },
];

export const GAMES: GameItem[] = [
  {
    id: 'cyber-pulse',
    title: 'نبض السايبر',
    englishSubtitle: 'Cyber Pulse',
    categoryId: 'action',
    categoryLabel: 'أكشن',
    rating: 4.9,
    playCount: 184200,
    playCountLabel: '184K',
    releaseYear: '2026',
    developer: 'استوديو نبض',
    shortDescription: 'انطلق فوق أسطح المدينة الليلية وتفادَ الحواجز الليزرية لجمع شظايا الطاقة وتحقيق أعلى نتيجة.',
    fullDescription:
      'في قلب مدينة تغمرها أضواء النيون الزرقاء والبنفسجية، تتولى قيادة عدّاء السايبر في سباق لا يتوقف للبقاء. كل ثانية تزيد السرعة وتضاعف التحدي، ومع كل سلسلة جمع متتالية يرتفع معامل النقاط لتصل إلى أرقام قياسية جديدة.',
    controls: ['الأسهم يمين/يسار أو A / D للتحرك', 'المسافة أو النقر السريع لاندفاع قصير', 'اللمس المباشر على الجوال'],
    features: ['إيقاع سريع متصاعد', 'نظام مضاعفة النقاط', 'مؤثرات صوتية تفاعلية', 'حفظ تلقائي لأفضل رقم'],
    imageUrl: '/src/assets/images/hero_cyber_striker_1797679993102.jpg',
    galleryImages: [
      { url: '/src/assets/images/hero_cyber_striker_1797679993102.jpg', caption: 'مشهد السطح الرئيسي تحت المطر' },
      { url: '/src/assets/images/game_nexus_multiplayer_1797679995314.jpg', caption: 'منطقة العمليات الليلية' },
      { url: '/src/assets/images/game_velocity_racing_1797679995146.jpg', caption: 'الجسر السريع في القطاع الثاني' },
    ],
    accentFrom: '#2563eb',
    accentTo: '#7c3aed',
    isFeatured: true,
    isPopular: true,
    mode: 'neon-dodger',
    durationHint: 'جولات سريعة · لاعب واحد',
  },
  {
    id: 'horizon-velocity',
    title: 'سرعة الأفق',
    englishSubtitle: 'Horizon Velocity',
    categoryId: 'racing',
    categoryLabel: 'سباقات',
    rating: 4.8,
    playCount: 142800,
    playCountLabel: '142K',
    releaseYear: '2026',
    developer: 'فريق المدار',
    shortDescription: 'سباق ليلي فائق السرعة فوق الجسر الساحلي مع تجاوز المركبات واستخدام دفعة النيترو.',
    fullDescription:
      'استمتع بتجربة قيادة ليلية مشوقة على طريق معلق فوق الخليج المضيء. تنقل بين المسارات بسلاسة فائقة، تجاوز السيارات المنافسة بأقل هامش أمان، وفعّل دفعة النيترو الزرقاء لمضاعفة سرعتك ونتيجتك.',
    controls: ['السهم الأيمن/الأيسر أو A / D لتغيير المسار', 'السهم للأعلى أو Shift لتفعيل النيترو', 'أزرار التحكم باللمس على الجوال'],
    features: ['3 مسارات ديناميكية', 'شريط نيترو متجدد', 'انعكاسات ليلية أنيقة', 'زيادة سرعة تدريجية'],
    imageUrl: '/src/assets/images/game_velocity_racing_1797679995146.jpg',
    galleryImages: [
      { url: '/src/assets/images/game_velocity_racing_1797679995146.jpg', caption: 'منعطف الخليج السريع' },
      { url: '/src/assets/images/hero_cyber_striker_1797679993102.jpg', caption: 'أضواء المدينة البعيدة' },
    ],
    accentFrom: '#0ea5e9',
    accentTo: '#6366f1',
    isPopular: true,
    mode: 'highway-drift',
    durationHint: 'سباق مفتوح · لاعب واحد',
  },
  {
    id: 'astralis-horizon',
    title: 'أفق أستراليس',
    englishSubtitle: 'Astralis Horizon',
    categoryId: 'adventure',
    categoryLabel: 'مغامرات',
    rating: 4.8,
    playCount: 118500,
    playCountLabel: '118K',
    releaseYear: '2026',
    developer: 'دار الآفاق',
    shortDescription: 'استكشف الجزر الحجرية العائمة واجمع الفوانيس النجمية مع تفادي شظايا الظلام المتساقطة.',
    fullDescription:
      'رحلة هادئة ومشوقة بين الآثار العائمة فوق الغيوم البنفسجية. التقط البلورات المضيئة لإنارة فانوسك السحري ورفع رصيدك، مع الانتباه إلى الصخور الهاوية التي قد تنهي مغامرتك إن لم تراوغها في الوقت المناسب.',
    controls: ['الأسهم يمين/يسار أو تحريك المؤشر', 'يدعم السحب المباشر على شاشة اللمس'],
    features: ['أجواء خيالية غامرة', 'نظام قلوب وحياة متعددة', 'بلورات ذهبية نادرة', 'تحكم فائق السلاسة'],
    imageUrl: '/src/assets/images/game_astralis_adventure_1797679994208.jpg',
    galleryImages: [
      { url: '/src/assets/images/game_astralis_adventure_1797679994208.jpg', caption: 'المسلات العائمة عند الشفق' },
      { url: '/src/assets/images/game_prism_puzzle_1797679993979.jpg', caption: 'بوابة المعبد الزجاجي' },
    ],
    accentFrom: '#3b82f6',
    accentTo: '#8b5cf6',
    isPopular: true,
    isNew: true,
    mode: 'relic-catcher',
    durationHint: 'مغامرة متدرجة · لاعب واحد',
  },
  {
    id: 'alliance-arena',
    title: 'ساحة التحالف',
    englishSubtitle: 'Alliance Arena',
    categoryId: 'multiplayer',
    categoryLabel: 'ألعاب جماعية',
    rating: 4.7,
    playCount: 163400,
    playCountLabel: '163K',
    releaseYear: '2025',
    developer: 'مختبر الساحة',
    shortDescription: 'تحدي سرعة رد فعل ثنائي! نافس خصمًا ذكيًا أو العب مع صديقك على نفس الجهاز لالتقاط الأهداف المضيئة.',
    fullDescription:
      'ارفع وتيرة المنافسة في ساحة التحالف التكتيكية. تظهر الأهداف الضوئية فجأة داخل الشبكة، وعلى اللاعب الأسرع التقاطها قبل منافسه لكسب النقطة. يمكنك اختيار التحدي ضد الكمبيوتر أو خوض مواجهة محلية مباشرة مع صديقك.',
    controls: ['انقر على الهدف المضيء فور ظهوره', 'في وضع اللاعبَين: تبادل الأدوار السريع على الشاشة'],
    features: ['وضع ضد صديق محلي', 'وضع ضد الخصم الذكي', 'قياس سرعة رد الفعل', 'جولة من 15 هدفًا'],
    imageUrl: '/src/assets/images/game_nexus_multiplayer_1797679995314.jpg',
    galleryImages: [
      { url: '/src/assets/images/game_nexus_multiplayer_1797679995314.jpg', caption: 'فريق التحالف أعلى الساحة' },
      { url: '/src/assets/images/hero_cyber_striker_1797679993102.jpg', caption: 'منطقة الاشتباك الليلية' },
    ],
    accentFrom: '#6366f1',
    accentTo: '#a855f7',
    isPopular: true,
    mode: 'target-duel',
    durationHint: '1–2 لاعبين · جولات تنافسية',
  },
  {
    id: 'prism-maze',
    title: 'متاهة المنشور',
    englishSubtitle: 'Prism Maze',
    categoryId: 'puzzle',
    categoryLabel: 'ألغاز',
    rating: 4.9,
    playCount: 89600,
    playCountLabel: '89K',
    releaseYear: '2026',
    developer: 'استوديو الكريستال',
    shortDescription: 'اختبر ذاكرتك البصرية عبر إعادة ترتيب النبضات الضوئية داخل غرفة المرايا الزجاجية.',
    fullDescription:
      'داخل معبد المنشور الهادئ، تضيء المكعبات الكريستالية بتسلسل متصاعد من النغمات والألوان. احفظ النمط بدقة وأعد النقر عليه لتفتح المستوى التالي وتصل إلى أعلى سلسلة تركيز ممكنة.',
    controls: ['انقر على البلاطات الزجاجية بنفس ترتيب إضاءتها', 'استمع للنغمات الموسيقية لتسهيل الحفظ'],
    features: ['9 بلاطات بلورية تفاعلية', 'صعوبة متصاعدة لا نهائية', 'إيقاع صوتي هادئ', 'تمرين رائع للتركيز'],
    imageUrl: '/src/assets/images/game_prism_puzzle_1797679993979.jpg',
    galleryImages: [
      { url: '/src/assets/images/game_prism_puzzle_1797679993979.jpg', caption: 'مصفوفة المرايا الضوئية' },
      { url: '/src/assets/images/game_astralis_adventure_1797679994208.jpg', caption: 'المدخل الخارجي للمعبد' },
    ],
    accentFrom: '#38bdf8',
    accentTo: '#8b5cf6',
    isNew: true,
    mode: 'prism-memory',
    durationHint: 'ألغاز ذاكرة · لاعب واحد',
  },
  {
    id: 'floodlight-cup',
    title: 'كأس الأضواء',
    englishSubtitle: 'Floodlight Cup',
    categoryId: 'sports',
    categoryLabel: 'رياضة',
    rating: 4.6,
    playCount: 97300,
    playCountLabel: '97K',
    releaseYear: '2026',
    developer: 'أرينا سبورت',
    shortDescription: 'مواجهة ركلات ترجيح تحت أضواء الملعب الليلية. اختر زاوية التسديد بدقة وتجاوز حارس المرمى.',
    fullDescription:
      'قف على نقطة الجزاء وسط مدرجات مضيئة بالنيون الأزرق والبنفسجي. راقب حركة حارس المرمى المترقب، وحدد إحدى الزوايا الست لتسديد كرة قوية ومتقنة قبل أن يقفز للتصدي لها.',
    controls: ['اختر زاوية التسديد بالنقر المباشر على المرمى', 'حقق 5 أهداف متتالية لتفعيل مضاعف الكأس'],
    features: ['5 جولات حاسمة مع أهداف إضافية', 'حارس مرمى متفاعل', 'تأثير ارتداد وتسديد فوري', 'إحصائيات الأهداف والتصديات'],
    imageUrl: '/src/assets/images/game_arena_sports_1797679995147.jpg',
    galleryImages: [
      { url: '/src/assets/images/game_arena_sports_1797679995147.jpg', caption: 'الملعب الرئيسي في النهائي' },
      { url: '/src/assets/images/game_nexus_multiplayer_1797679995314.jpg', caption: 'احتفالية البطولة' },
    ],
    accentFrom: '#2563eb',
    accentTo: '#9333ea',
    isNew: true,
    mode: 'penalty-volley',
    durationHint: 'ركلات ترجيح · لاعب واحد',
  },
  {
    id: 'echo-blocks',
    title: 'صدى المكعبات',
    englishSubtitle: 'Echo Blocks',
    categoryId: 'puzzle',
    categoryLabel: 'ألغاز',
    rating: 4.7,
    playCount: 54100,
    playCountLabel: '54K',
    releaseYear: '2026',
    developer: 'استوديو الكريستال',
    shortDescription: 'نسخة حديثة من تحدي تحطيم الطوب المضيء بفيزياء دقيقة وزوايا ارتداد متتابعة.',
    fullDescription:
      'أطلق كرة الطاقة وحطّم جدران المكعبات الزرقاء والبنفسجية عبر تحريك المضرب بسرعة ودقة. كل صف تتحطم قطعه يرفع إيقاع اللعبة ويفتح جولة جديدة أكثر تشويقًا.',
    controls: ['حرّك المؤشر أو استخدم الأسهم يمين/يسار', 'اسحب بإصبعك على شاشة الجوال'],
    features: ['مراحل متجددة تلقائيًا', 'ارتداد زاوي ذكي', 'ألوان نيون متدرجة', 'أداء فائق السرعة 60 إطارًا'],
    imageUrl: null,
    customCover: 'echo',
    galleryImages: [
      { url: null, variant: 'echo', caption: 'تكوين الشبكة الزجاجية' },
      { url: '/src/assets/images/game_prism_puzzle_1797679993979.jpg', caption: 'مصدر الضوء الرئيسي' },
    ],
    accentFrom: '#38bdf8',
    accentTo: '#6366f1',
    isNew: true,
    mode: 'prism-breaker',
    durationHint: 'تحدي أركيد · لاعب واحد',
  },
  {
    id: 'star-sprint',
    title: 'وثبة النجوم',
    englishSubtitle: 'Star Sprint',
    categoryId: 'action',
    categoryLabel: 'أكشن',
    rating: 4.5,
    playCount: 61900,
    playCountLabel: '61K',
    releaseYear: '2026',
    developer: 'فريق المدار',
    shortDescription: 'قد مركبتك الخفيفة عبر حقل النيازك الكوني وتفادَ العوائق السريعة لجمع النجوم.',
    fullDescription:
      'مناورة فضائية خاطفة بين السدم الزرقاء والبنفسجية. كلما استمررت فترة أطول داخل حقل النيازك تضاعفت السرعة واشتدت الإثارة لاختبار ردود أفعالك.',
    controls: ['الأسهم يمين/يسار أو A / D للانحراف', 'اسحب باللمس لتوجيه المركبة'],
    features: ['حركة سلسة في الفضاء', 'شظايا نجوم ذهبية', 'تدرج سرعة ذكي', 'مناسب للجلسات السريعة'],
    imageUrl: null,
    customCover: 'star',
    galleryImages: [
      { url: null, variant: 'star', caption: 'الممر الكوني الأول' },
      { url: '/src/assets/images/game_astralis_adventure_1797679994208.jpg', caption: 'السماء المفتوحة' },
    ],
    accentFrom: '#4f46e5',
    accentTo: '#a855f7',
    isNew: true,
    mode: 'star-dodger',
    durationHint: 'بقاء سريع · لاعب واحد',
  },
];

export const FEATURED_GAME = GAMES[0];

export function getGameById(id: string): GameItem | undefined {
  return GAMES.find((g) => g.id === id);
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US').format(n);
}
