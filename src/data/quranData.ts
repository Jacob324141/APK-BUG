export interface QuranVerse {
  number: number;
  arabic: string;
  latin: string;
  translation: string;
}

export interface QuranSurah {
  id: number;
  name: string;
  arabicName: string;
  meaning: string;
  revelation: string;
  verses: QuranVerse[];
}

export const QURAN_SURAHS: QuranSurah[] = [
  {
    id: 1,
    name: 'Al-Fatihah',
    arabicName: 'الفاتحة',
    meaning: 'Pembukaan',
    revelation: 'Makkiyah · 7 Ayat',
    verses: [
      {
        number: 1,
        arabic: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
        latin: 'Bismillāhir-raḥmānir-raḥīm',
        translation: 'Dengan nama Allah Yang Maha Pengasih, Maha Penyayang.',
      },
      {
        number: 2,
        arabic: 'اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ',
        latin: 'Al-ḥamdu lillāhi rabbil-‘ālamīn',
        translation: 'Segala puji bagi Allah, Tuhan seluruh alam,',
      },
      {
        number: 3,
        arabic: 'الرَّحْمٰنِ الرَّحِيْمِ',
        latin: 'Ar-raḥmānir-raḥīm',
        translation: 'Yang Maha Pengasih, Maha Penyayang,',
      },
      {
        number: 4,
        arabic: 'مٰلِكِ يَوْمِ الدِّيْنِ',
        latin: 'Māliki yaumid-dīn',
        translation: 'Pemilik hari pembalasan.',
      },
      {
        number: 5,
        arabic: 'اِيَّاكَ نَعْبُدُ وَاِيَّاكَ نَسْتَعِيْنُ',
        latin: 'Iyyāka na‘budu wa iyyāka nasta‘īn',
        translation: 'Hanya kepada Engkaulah kami menyembah dan hanya kepada Engkaulah kami mohon pertolongan.',
      },
      {
        number: 6,
        arabic: 'اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيْمَ',
        latin: 'Ihdinaṣ-ṣirāṭal-mustaqīm',
        translation: 'Tunjukilah kami jalan yang lurus,',
      },
      {
        number: 7,
        arabic: 'صِرَاطَ الَّذِيْنَ اَنْعَمْتَ عَلَيْهِمْ ەۙ غَيْرِ الْمَغْضُوْبِ عَلَيْهِمْ وَلَا الضَّاۤلِّيْنَ',
        latin: 'Ṣirāṭallażīna an‘amta ‘alaihim gairil-magḍūbi ‘alaihim wa laḍ-ḍāllīn',
        translation: '(yaitu) jalan orang-orang yang telah Engkau beri nikmat kepadanya; bukan (jalan) mereka yang dimurkai, dan bukan (pula jalan) mereka yang sesat.',
      },
    ],
  },
  {
    id: 112,
    name: 'Al-Ikhlas',
    arabicName: 'الإخلاص',
    meaning: 'Ikhlas / Kemurnian Tauhid',
    revelation: 'Makkiyah · 4 Ayat',
    verses: [
      {
        number: 1,
        arabic: 'قُلْ هُوَ اللّٰهُ اَحَدٌ',
        latin: 'Qul huwallāhu aḥad',
        translation: 'Katakanlah (Muhammad), "Dialah Allah, Yang Maha Esa.',
      },
      {
        number: 2,
        arabic: 'اَللّٰهُ الصَّمَدُ',
        latin: 'Allāhuṣ-ṣamad',
        translation: 'Allah tempat meminta segala sesuatu.',
      },
      {
        number: 3,
        arabic: 'لَمْ يَلِدْ وَلَمْ يُوْلَدْ',
        latin: 'Lam yalid wa lam yūlad',
        translation: '(Allah) tidak beranak dan tidak pula diperanakkan.',
      },
      {
        number: 4,
        arabic: 'وَلَمْ يَكُنْ لَّهٗ كُفُوًا اَحَدٌ',
        latin: 'Wa lam yakul lahū kufuwan aḥad',
        translation: 'Dan tidak ada sesuatu yang setara dengan Dia."',
      },
    ],
  },
  {
    id: 113,
    name: 'Al-Falaq',
    arabicName: 'الفلق',
    meaning: 'Waktu Subuh',
    revelation: 'Makkiyah · 5 Ayat',
    verses: [
      {
        number: 1,
        arabic: 'قُلْ اَعُوْذُ بِرَبِّ الْفَلَقِ',
        latin: 'Qul a‘ūżu birabbil-falaq',
        translation: 'Katakanlah, "Aku berlindung kepada Tuhan yang menguasai subuh (fajar),',
      },
      {
        number: 2,
        arabic: 'مِنْ شَرِّ مَا خَلَقَ',
        latin: 'Min syarri mā khalaq',
        translation: 'dari kejahatan (makhluk yang) Dia ciptakan,',
      },
      {
        number: 3,
        arabic: 'وَمِنْ شَرِّ غَاسِقٍ اِذَا وَقَبَ',
        latin: 'Wa min syarri gāsiqin iżā waqab',
        translation: 'dan dari kejahatan malam apabila telah gelap gulita,',
      },
      {
        number: 4,
        arabic: 'وَمِنْ شَرِّ النَّفّٰثٰتِ فِى الْعُقَدِ',
        latin: 'Wa min syarrin-naffāṡāti fil-‘uqad',
        translation: 'dan dari kejahatan (perempuan-perempuan) penyihir yang meniup pada buhul-buhul (talinya),',
      },
      {
        number: 5,
        arabic: 'وَمِنْ شَرِّ حَاسِدٍ اِذَا حَسَدَ',
        latin: 'Wa min syarri ḥāsidin iżā ḥasad',
        translation: 'dan dari kejahatan orang yang dengki apabila dia dengki."',
      },
    ],
  },
  {
    id: 114,
    name: 'An-Nas',
    arabicName: 'الناس',
    meaning: 'Manusia',
    revelation: 'Makkiyah · 6 Ayat',
    verses: [
      {
        number: 1,
        arabic: 'قُلْ اَعُوْذُ بِرَبِّ النَّاسِ',
        latin: 'Qul a‘ūżu birabbin-nās',
        translation: 'Katakanlah, "Aku berlindung kepada Tuhannya manusia,',
      },
      {
        number: 2,
        arabic: 'مَلِكِ النَّاسِ',
        latin: 'Malikin-nās',
        translation: 'Raja manusia,',
      },
      {
        number: 3,
        arabic: 'اِلٰهِ النَّاسِ',
        latin: 'Ilāhin-nās',
        translation: 'sembahan manusia,',
      },
      {
        number: 4,
        arabic: 'مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ',
        latin: 'Min syarril-waswāsil-khannās',
        translation: 'dari kejahatan (bisikan) setan yang bersembunyi,',
      },
      {
        number: 5,
        arabic: 'الَّذِيْ يُوَسْوِسُ فِيْ صُدُوْرِ النَّاسِ',
        latin: 'Allażī yuwaswisu fī ṣudūrin-nās',
        translation: 'yang membisikkan (kejahatan) ke dalam dada manusia,',
      },
      {
        number: 6,
        arabic: 'مِنَ الْجِنَّةِ وَالنَّاسِ',
        latin: 'Minal-jinnati wan-nās',
        translation: 'dari (golongan) jin dan manusia."',
      },
    ],
  },
  {
    id: 255,
    name: 'Ayat Kursi (Al-Baqarah: 255)',
    arabicName: 'آية الكرسي',
    meaning: 'Ayat Singgasana',
    revelation: 'Madaniyah · 1 Ayat Agung',
    verses: [
      {
        number: 255,
        arabic: 'اَللّٰهُ لَآ اِلٰهَ اِلَّا هُوَۚ اَلْحَيُّ الْقَيُّوْمُ ەۚ لَا تَأْخُذُهٗ سِنَةٌ وَّلَا نَوْمٌۗ لَهٗ مَا فِى السَّمٰوٰتِ وَمَا فِى الْاَرْضِۗ',
        latin: 'Allāhu lā ilāha illā huw, al-ḥayyul-qayyūm, lā ta’khużuhū sinatuw wa lā naum, lahū mā fis-samāwāti wa mā fil-arḍ',
        translation: 'Allah, tidak ada tuhan selain Dia. Yang Maha Hidup, yang terus-menerus mengurus (makhluk-Nya), tidak mengantuk dan tidak tidur. Milik-Nya apa yang ada di langit dan apa yang ada di bumi.',
      },
    ],
  },
];

export interface GojoSticker {
  id: string;
  label: string;
  caption: string;
  bgClass: string;
}

export const GOJO_STICKERS: GojoSticker[] = [
  { id: 'hollow-purple', label: 'Hollow Purple', caption: '虚式「茈」', bgClass: 'from-violet-600 to-fuchsia-600' },
  { id: 'infinite-void', label: 'Infinite Void', caption: '無量空処', bgClass: 'from-indigo-600 to-violet-600' },
  { id: 'six-eyes', label: 'Six Eyes', caption: '六眼 ACTIVE', bgClass: 'from-cyan-500 to-blue-600' },
  { id: 'daijoubu', label: 'Daijoubu!', caption: '大丈夫 僕最強だから', bgClass: 'from-purple-600 to-pink-600' },
  { id: 'jacob-owner', label: 'Jacob Owner', caption: 'OWNER PASS', bgClass: 'from-amber-500 to-rose-600' },
  { id: 'gg-wp', label: 'GG Squad!', caption: 'DOMAIN CLEAR', bgClass: 'from-emerald-500 to-teal-600' },
];

export interface DynamicTrack {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  baseFreq: number;
  scale: number[];
}

export const DYNAMIC_TRACKS: DynamicTrack[] = [
  {
    id: 'void-synth',
    title: 'Infinite Void (Domain Synth)',
    artist: 'Gojo X Soundpack · Jacob',
    bpm: 124,
    baseFreq: 220,
    scale: [220, 261.63, 329.63, 392, 440, 329.63],
  },
  {
    id: 'six-eyes-lofi',
    title: 'Six Eyes Midnight Flow',
    artist: 'Jacob × Midnight Beat',
    bpm: 96,
    baseFreq: 196,
    scale: [196, 246.94, 293.66, 392, 329.63, 246.94],
  },
  {
    id: 'shibuya-rush',
    title: 'Shibuya Purple Rush',
    artist: 'JJK Phonk Remix',
    bpm: 138,
    baseFreq: 146.83,
    scale: [146.83, 174.61, 220, 293.66, 261.63, 174.61],
  },
];

export const GOJO_VIDEO_CLIPS = [
  {
    id: 'clip-1',
    title: 'Gojo 4K Clips — Limitless Aura',
    src: '/assets/aistudio/vidssave.com_GOJO_4K_CLIPS_720P_fad422ca.mp4',
  },
  {
    id: 'clip-2',
    title: 'Satoru Gojo — Six Eyes Edit',
    src: '/assets/aistudio/vidssave.com_THIS_IS_4K_ANIME__Satoru_Gojo__144P_9ba3447c.mp4',
  },
  {
    id: 'clip-3',
    title: 'Gojo vs Sukuna — Manga Twixtor',
    src: '/assets/aistudio/vidssave.com_Gojo_Vs_Sukuna_Manga_Twixtor_Clips__4k__Jujutsu_Kaisen___720P_22c785a1.mp4',
  },
];

export const WATCH_PARTY_MOVIES = [
  {
    id: 'movie-gojo-1',
    title: 'JJK Special: Gojo Satoru Domain Cut',
    genre: 'Anime Action · HD',
    duration: '01:45',
    type: 'mp4' as const,
    src: '/assets/aistudio/vidssave.com_GOJO_4K_CLIPS_720P_fad422ca.mp4',
  },
  {
    id: 'movie-gojo-2',
    title: 'Shibuya Showdown: Gojo vs Sukuna',
    genre: 'Manga Twixtor · 4K',
    duration: '01:20',
    type: 'mp4' as const,
    src: '/assets/aistudio/vidssave.com_Gojo_Vs_Sukuna_Manga_Twixtor_Clips__4k__Jujutsu_Kaisen___720P_22c785a1.mp4',
  },
  {
    id: 'movie-yt-1',
    title: 'Muse Indonesia — Anime Marathon Stream',
    genre: 'YouTube Movie / Anime',
    duration: 'Live Embed',
    type: 'youtube' as const,
    src: 'https://www.youtube.com/embed/5qap5aO4i9A',
  },
];

export const STREAMING_EMBEDS = [
  {
    id: 'spotify-embed',
    platform: 'Spotify',
    title: 'Gojo X Phonk & Anime Mix',
    embedUrl: 'https://open.spotify.com/embed/playlist/37i9dQZF1DX0XUsuxWHRQd?theme=0',
    externalUrl: 'https://open.spotify.com',
  },
  {
    id: 'youtube-embed',
    platform: 'YouTube',
    title: 'DJ Breakbeat & Anime OST Live',
    embedUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk',
    externalUrl: 'https://www.youtube.com',
  },
  {
    id: 'tiktok-embed',
    platform: 'TikTok',
    title: 'Viral TikTok Breakbeat & Edit',
    embedUrl: 'https://www.tiktok.com/embed/v2/7300000000000000000',
    externalUrl: 'https://www.tiktok.com/tag/jujutsukaisen',
  },
];

