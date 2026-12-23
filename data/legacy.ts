import type { ImageMetadata } from 'astro';
import type { Language, Route } from './site';

const files = import.meta.glob<ImageMetadata>('/assets/**/*.webp', { eager: true, import: 'default' });

export interface CampaignChapter {
  id: 'rails' | 'old-city';
  number: string;
  images: ImageMetadata[];
}

export const chapters: CampaignChapter[] = [
  { id: 'rails', number: 'I', images: [] },
  { id: 'old-city', number: 'II', images: [] },
];
for (const chapter of chapters) {
  chapter.images = Object.entries(files)
    .filter(([path]) => path.startsWith('/assets/campaigns/' + chapter.id + '/'))
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([, image]) => image);
}
export const editorial = {
  hero: files['/assets/editorial/1.webp'] ?? chapters[0].images[0],
  about: files['/assets/editorial/2.webp'],
  house: files['/assets/editorial/3.webp'],
  word: files['/assets/editorial/4.webp'],
};
export const hasArchive = chapters.some(({ images }) => images.length > 1);

interface LocalizedContent {
  nav: Record<Route, string>;
  headings: Record<Route, string>;
  seo: Record<Route, string>;
  location: string;
  hero: string;
  campaignLink: string;
  word: string;
  noun: string;
  definition: string;
  manifesto: string;
  statements: string[];
  chapters: Record<CampaignChapter['id'], string>;
  photoDescriptions: Record<CampaignChapter['id'], string[]>;
  campaignDescription: string;
  archiveDescription: string;
  house: string;
  about: string[];
  contact: string[];
  open: string;
  close: string;
  back: string;
  skip: string;
  sound: string;
  view: string;
  drag: string;
  previous: string;
  next: string;
  explore: string;
  pause: string;
  play: string;
  reveal: string;
  missing: string;
  notFound: string;
}

export const copy: Record<Language, LocalizedContent> = {
  en: {
    nav: { home: 'Home', campaign: 'Campaign', archive: 'Archive', about: 'About', contact: 'Contact' },
    headings: {
      home: 'Leave a trace.',
      campaign: 'The campaign.',
      archive: 'The archive.',
      about: 'Our story.',
      contact: 'Be part of what remains.',
    },
    seo: {
      home: 'LEGACY — TRACE REMAINS. A fashion house in Homs, Syria. Discover Rails and Old City.',
      campaign: 'Explore Rails and Old City, the two chapters of the LEGACY fashion campaign.',
      archive: 'Photographs from the LEGACY campaign, collected in the editorial archive.',
      about: 'The story and philosophy of LEGACY, a fashion house in Homs, Syria.',
      contact: 'Find LEGACY in Homs, Syria and connect on Instagram, WhatsApp or by email.',
    },
    location: 'Homs, Syria',
    hero: 'Leave a trace.',
    campaignLink: 'Explore the campaign',
    word: 'The word',
    noun: 'Legacy · noun',
    definition: 'What remains after you. The trace you leave behind.',
    manifesto: 'The manifesto',
    statements: [
      'A legacy is not bought. It is built — one piece, one day, one memory at a time.',
      'We make clothes to be lived in, worn in, and handed down.',
      'What you wear today is the trace you leave tomorrow.',
    ],
    chapters: { rails: 'Rails', 'old-city': 'Old City' },
    photoDescriptions: {
      rails: [
        'A model in burgundy steps down from a railcar.',
        'A model balances on the edge of a weathered railcar.',
        'The back of a burgundy hooded layer against dark machinery.',
        'A close-up of folded arms in burgundy beside a railing.',
      ],
      'old-city': [
        'A model seen from behind through the edge of a blue car door.',
        'A model stands beside a silver car and a stone facade.',
        'A street portrait framed by a blue car and a silver car.',
        'A close-up of a model with a hand in a light trouser pocket.',
      ],
    },
    campaignDescription: 'The story behind the drop, told in chapters.',
    archiveDescription: 'Photographs from Rails and Old City.',
    house: 'The house',
    about: [
      'At Legacy, we believe that what you wear every day deserves to be built as though it will endure for years.',
      "Our lines are pure. Our palette is restrained. Our designs don't announce themselves. They simply give you confidence.",
      'We chose the name Legacy because what we make is meant to endure beyond the season.',
      'It is something we leave behind in your wardrobe, in your taste, and in the way you carry yourself.',
    ],
    contact: ['Instagram', 'WhatsApp', 'Email', 'Location'],
    open: 'Menu',
    close: 'Close',
    back: 'Back to top',
    skip: 'Skip to content',
    sound: 'Mute sound',
    view: 'View',
    drag: 'Drag',
    previous: 'Previous',
    next: 'Next',
    explore: 'Explore',
    pause: 'Pause',
    play: 'Play',
    reveal: 'Reveal',
    missing: 'Campaign photography is currently unavailable.',
    notFound: 'Page not found.',
  },
  ar: {
    nav: { home: 'الرئيسية', campaign: 'الحملة', archive: 'الأرشيف', about: 'من نحن', contact: 'تواصل معنا' },
    headings: {
      home: 'اترك أثراً.',
      campaign: 'الحملة',
      archive: 'الأرشيف',
      about: 'قصتنا',
      contact: 'كن جزءاً مما يبقى',
    },
    seo: {
      home: 'LEGACY — TRACE REMAINS. دار أزياء في حمص، سوريا. اكتشف السكك والمدينة القديمة.',
      campaign: 'اكتشف السكك والمدينة القديمة، الفصلين المصوّرين من حملة LEGACY.',
      archive: 'صور حملة LEGACY من السكك والمدينة القديمة في الأرشيف التحريري.',
      about: 'قصة دار أزياء LEGACY وفلسفتها في حمص، سوريا.',
      contact: 'تواصل مع LEGACY في حمص، سوريا عبر إنستغرام وواتساب والبريد الإلكتروني.',
    },
    location: 'حمص، سوريا',
    hero: 'اترك أثراً.',
    campaignLink: 'اكتشف الحملة',
    word: 'الكلمة',
    noun: 'Legacy · اسم',
    definition: 'ما يبقى بعدك. الأثر الذي تتركه خلفك.',
    manifesto: 'البيان',
    statements: [
      'الإرث لا يُشترى، بل يُبنى — قطعةً بعد قطعة، ويوماً بعد يوم، وذكرى بعد ذكرى.',
      'نصنع ملابس لتُعاش وتُلبَس وتُورَّث.',
      'ما ترتديه اليوم هو الأثر الذي تتركه غداً.',
    ],
    chapters: { rails: 'السكك', 'old-city': 'المدينة القديمة' },
    photoDescriptions: {
      rails: [
        'عارض باللون العنابي ينزل من عربة قطار.',
        'عارض يتوازن على حافة عربة قطار قديمة.',
        'ظهر لباس عنابي بقبّعة أمام آلات داكنة.',
        'لقطة قريبة لذراعين متقاطعتين باللون العنابي إلى جانب درابزين.',
      ],
      'old-city': [
        'عارض من الخلف عبر حافة باب سيارة زرقاء.',
        'عارض يقف إلى جانب سيارة فضية وواجهة حجرية.',
        'صورة في الشارع تؤطّرها سيارة زرقاء وأخرى فضية.',
        'لقطة قريبة لعارض يضع يده في جيب سروال فاتح.',
      ],
    },
    campaignDescription: 'القصة وراء الإصدار، مرويّة في فصول.',
    archiveDescription: 'صور من السكك والمدينة القديمة.',
    house: 'الدار',
    about: [
      'في Legacy نؤمن أن القطعة التي ترتديها كل يوم تستحق أن تُصنع كأنها ستبقى سنوات.',
      'خطوطنا نقيّة، وألواننا هادئة، تصاميمنا ليست ملابس، بل ثقة.',
      'اسمنا Legacy، أي إرث، لأن ما نصنعه لا يزول مع الموسم.',
      'إرثٌ نتركه في حياتك، وفي ذوقك، وفي طريقة حضورك.',
    ],
    contact: ['إنستغرام', 'واتساب', 'البريد الإلكتروني', 'الموقع'],
    open: 'القائمة',
    close: 'إغلاق',
    back: 'العودة للأعلى',
    skip: 'تخطَّ إلى المحتوى',
    sound: 'كتم الصوت',
    view: 'عرض',
    drag: 'اسحب',
    previous: 'السابق',
    next: 'التالي',
    explore: 'استكشف',
    pause: 'إيقاف مؤقت',
    play: 'تشغيل',
    reveal: 'كشف',
    missing: 'صور الحملة غير متاحة حالياً.',
    notFound: 'الصفحة غير موجودة.',
  },
};
