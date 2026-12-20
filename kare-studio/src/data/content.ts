import type { Accent, DailyTask, GuideItem, HabitItem, Lang, MoodId, NoteItem } from '../types'

export const ACCENT_OPTIONS: Array<{
  id: Accent
  label: Record<Lang, string>
  swatchLight: string
  swatchDark: string
}> = [
  { id: 'graphite', label: { tr: 'Grafit', en: 'Graphite' }, swatchLight: '#18181b', swatchDark: '#e4e4e7' },
  { id: 'sapphire', label: { tr: 'Okyanus', en: 'Ocean' }, swatchLight: '#0066dc', swatchDark: '#3b9eff' },
  { id: 'emerald', label: { tr: 'Adaçayı', en: 'Sage' }, swatchLight: '#047857', swatchDark: '#34d399' },
  { id: 'amber', label: { tr: 'Kehribar', en: 'Amber' }, swatchLight: '#b45309', swatchDark: '#f59e0b' },
  { id: 'iris', label: { tr: 'Lavanta', en: 'Lavender' }, swatchLight: '#4f46e5', swatchDark: '#8b85ff' },
]

export const MOOD_OPTIONS: Array<{
  id: MoodId
  emoji: string
  label: Record<Lang, string>
  note: Record<Lang, string>
}> = [
  {
    id: 'calm',
    emoji: '🌿',
    label: { tr: 'Sakin', en: 'Calm' },
    note: { tr: 'Hafif bir yağmur sesi ve sakin bir okuma zamanı iyi gider.', en: 'Soft rain and a slow read pair nicely right now.' },
  },
  {
    id: 'happy',
    emoji: '☀️',
    label: { tr: 'İyi', en: 'Good' },
    note: { tr: 'Enerjin güzel — bugün keyif alacağın küçük bir plan ekle.', en: 'Great energy — add one small thing you enjoy today.' },
  },
  {
    id: 'focused',
    emoji: '🎯',
    label: { tr: 'Odaklı', en: 'Focused' },
    note: { tr: '25 dakikalık tek bir seans açıp aklındakini bitirebilirsin.', en: 'Start one 25-minute session and clear your top item.' },
  },
  {
    id: 'tired',
    emoji: '🌙',
    label: { tr: 'Yorgun', en: 'Tired' },
    note: { tr: 'Kendine yüklenme; 2 dakikalık nefes egzersizi harika gelir.', en: 'Go easy on yourself; a 2-minute breathing break helps.' },
  },
  {
    id: 'dreamy',
    emoji: '✨',
    label: { tr: 'Dalgın', en: 'Drifting' },
    note: { tr: 'Kafa dağıtmak için su dalgaları veya baloncuk patlatma hazır.', en: 'Try the water ripples pond or bubble wrap to unwind.' },
  },
]

export const CALM_QUOTES: Array<{ text: Record<Lang, string>; author: string }> = [
  {
    text: {
      tr: 'Sakinlik, hızın azaldığı yerde başlar; dikkat, gereksizin silindiği yerde doğar.',
      en: 'Calm begins where hurry slows down; clarity arrives when excess fades.',
    },
    author: 'Kare Notları',
  },
  {
    text: {
      tr: 'Her şeyi bugün bitirmek zorunda değilsin. Bir küçük adımı güzel atmak yeter.',
      en: 'You do not have to finish everything today. One thoughtful step is enough.',
    },
    author: 'Günlük Hatırlatma',
  },
  {
    text: {
      tr: 'Bir odayı ferah yapan şey eşyalar değil, aralarında kalan boşluktur.',
      en: 'What makes a room feel peaceful is not what fills it, but the space between.',
    },
    author: 'Mimari Not',
  },
  {
    text: {
      tr: 'Beş dakikalık gerçek bir mola, iki saatlik yorgun çalışmadan daha çok kazandırır.',
      en: 'Five minutes of true rest beats two hours of tired pushing.',
    },
    author: 'Ritim Defteri',
  },
  {
    text: {
      tr: 'Zihnini boşaltmak için onu durdurmaya çalışma; ona sakin bir ritim ver.',
      en: 'Do not force your mind to stop; simply give it a softer rhythm.',
    },
    author: 'Akşam Notu',
  },
  {
    text: {
      tr: 'İyi geçen bir günün sırrı, kendine ayırdığın küçük ve kesintisiz anlardır.',
      en: 'A good day is built out of small, uninterrupted moments kept for yourself.',
    },
    author: 'Sakin Saatler',
  },
]

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'n-1',
    title: 'İzlenecek Sakin Filmler',
    folder: 'Film & Dizi',
    modified: 'Bugün',
    modifiedTs: 1797725880,
    tag: 'blue',
    pinned: true,
    palette: ['#dbeafe', '#1e3a8a'],
    content: `• The Secret Life of Walter Mitty — ilham ve yol hissi
• Lost in Translation — gece sessizliği ve Tokyo atmosferi
• Little Forest — yavaş yaşam, yemek ve huzur
• Perfect Days — gündelik rutinin güzelliği
• About Time — küçük anların kıymeti

Not: Hafta sonu yağmurlu bir akşamda birini aç.`,
  },
  {
    id: 'n-2',
    title: 'Gece Yatmadan Önce',
    folder: 'Günlük',
    modified: 'Bugün',
    modifiedTs: 1797725040,
    tag: 'green',
    pinned: true,
    palette: ['#dcfce7', '#14532d'],
    content: `1. Telefonu sessize alıp ekran parlaklığını kıs
2. Yarın yapacağın en önemli tek şeyi bir satır yaz
3. Bir bardak su iç ve omuzlarını gevşet
4. 4-7-8 nefes tekniğiyle 4 sakin döngü yap
5. Işıkları yumuşat ve odayı hafif havalandır`,
  },
  {
    id: 'n-3',
    title: 'Sevdiğim Alıntılar',
    folder: 'Alıntılar',
    modified: 'Dün',
    modifiedTs: 1797626100,
    tag: 'violet',
    palette: ['#ede9fe', '#4c1d95'],
    content: `"Yavaşlamak, hayattan geri kalmak değil; içinde bulunduğun anı gerçekten yaşamaktır."

"Basit olan zordur ama en uzun süre kalan hep basit olandır."

"İyi bir kahve, sakin bir müzik ve telaşsız bir sabah çoğu şeyi düzeltir."`,
  },
  {
    id: 'n-4',
    title: 'Hafta Sonu Planı',
    folder: 'Günlük',
    modified: 'Dün',
    modifiedTs: 1797610000,
    tag: 'amber',
    palette: ['#fef3c7', '#78350f'],
    content: `Cumartesi:
- Geç ve keyifli kahvaltı
- Deniz kenarında / parkta 40 dk kulaklıksız yürüyüş
- Yeni bir kahveci keşfet

Pazar:
- Evi biraz toparla, masayı sadeleştir
- Film izle veya kitabın kalan 30 sayfasını bitir`,
  },
  {
    id: 'n-5',
    title: 'Ev & Market Listesi',
    folder: 'Alışveriş',
    modified: '18 Ara',
    modifiedTs: 1797523800,
    tag: 'rose',
    palette: ['#ffe4e6', '#881337'],
    content: `• Filtre kahve & yulaf sütü
• Limon, taze nane, yeşil çay
• Ekşi mayalı ekmek
• Avokado ve çeri domates
• Bitter çikolata (%70)`,
  },
  {
    id: 'n-6',
    title: 'Kafa Dağıtma Fikirleri',
    folder: 'Fikirler',
    modified: '16 Ara',
    modifiedTs: 1797429060,
    tag: 'blue',
    palette: ['#e0f2fe', '#0c4a6e'],
    content: `• Ekrandan kalkıp 5 dakika camdan dışarı bak
• Sevdiğin eski bir albümü baştan sona dinle
• Balkonda veya mutfakta kendine güzel bir içecek hazırla
• Aklındaki dağınık düşünceleri tek sayfaya filtresiz dök
• Birkaç dakika baloncuk patlat veya su dalgalarıyla oyna`,
  },
]

export const INITIAL_DAILY_TASKS: DailyTask[] = [
  { id: 't-1', title: 'Bir bardak su iç ve kısa bir esneme yap', done: true, priority: 'low', tag: 'Sağlık', createdAt: 1797725000 },
  { id: 't-2', title: 'Bugün gerçekten önemli olan tek işi seç', done: false, priority: 'high', tag: 'Odak', createdAt: 1797724000 },
  { id: 't-3', title: 'Akşam 20 dakika kafa dağıtma / yürüyüş', done: false, priority: 'medium', tag: 'Mola', createdAt: 1797723000 },
  { id: 't-4', title: 'Uyumadan önce 10 sayfa kitap oku', done: false, priority: 'low', tag: 'Keyif', createdAt: 1797722000 },
]

export const INITIAL_HABITS: HabitItem[] = [
  { id: 'h-1', label: { tr: 'Bol su içmek', en: 'Stay hydrated' }, color: '#0284c7', days: [true, true, true, false, true, true, false] },
  { id: 'h-2', label: { tr: 'Kısa yürüyüş', en: 'Short walk' }, color: '#059669', days: [true, false, true, true, false, true, false] },
  { id: 'h-3', label: { tr: 'Ekran molası', en: 'Screen break' }, color: '#d97706', days: [true, true, false, true, true, false, true] },
  { id: 'h-4', label: { tr: 'Kitap / okuma', en: 'Reading time' }, color: '#6366f1', days: [false, true, true, true, true, false, false] },
  { id: 'h-5', label: { tr: 'Sakin uyku saati', en: 'Calm bedtime' }, color: '#e11d48', days: [true, true, true, false, false, true, false] },
]

export const GUIDE_ITEMS: GuideItem[] = [
  {
    id: 'g-1',
    badge: 'İmleç',
    category: 'design',
    title: { tr: 'Özel siyah fare imleci ve akıcı şekil geçişleri', en: 'Custom black pointer with fluid state morphing' },
    summary: {
      tr: 'Sitede standart beyaz ok yerine keskin, mat siyah ve hafif gölgeli özel bir imleç kullanılır. Butonlara, yazılara ve tıklamalara yumuşak yay fiziğiyle tepki verir.',
      en: 'A crisp matte-black sculpted pointer replaces the default OS cursor and responds smoothly to hovers, inputs, and clicks.',
    },
    details: {
      tr: [
        'Ayarlar → İmleç bölümünden 4 farklı şekil (Siyah Ok, Nokta, Halka, Sistem) ve 2 boyut seçilebilir.',
        'Sağ tık menüsünden de imleç şeklini tek tıkla değiştirebilirsin.',
      ],
      en: [
        'Switch between 4 shapes (Black Arrow, Dot, Ring, System) and 2 sizes in Settings.',
        'Cycle cursor shapes right from the custom right-click menu anytime.',
      ],
    },
  },
  {
    id: 'g-2',
    badge: 'Sağ Tık',
    category: 'daily',
    title: { tr: 'Edge / tarayıcı menüsü yerine kendi macOS sağ tık menüsü', en: 'Custom macOS right-click menu across the whole site' },
    summary: {
      tr: 'Sayfanın neresinde sağ tıklarsan tıkla, tarayıcının soğuk varsayılan menüsü yerine bu sitenin buzlu cam bağlam menüsü açılır.',
      en: 'Right-clicking anywhere opens a tailored frosted glass context menu instead of the browser default.',
    },
    details: {
      tr: [
        'Metin seçiliyse "Seçili Metni Kopyala" seçeneği otomatik en üstte belirir.',
        'Tema değiştirme, yeni not, ortam sesi, imleç değiştirme ve odak modu elinin altındadır.',
      ],
      en: [
        'Automatically surfaces "Copy Selection" when text is highlighted.',
        'Quick toggles for theme, new note, ambient sound, cursor style, and focus mode.',
      ],
    },
  },
  {
    id: 'g-3',
    badge: 'Rahatlama',
    category: 'relax',
    title: { tr: 'Canlı ortam ses mikseri, nefes egzersizi ve mini oyunlar', en: 'Live ambient mixer, guided breathing & zen mini-games' },
    summary: {
      tr: 'Dışarıdan hiçbir ağır ses dosyası indirmeden yağmur, gece esintisi, sıcak şömine çıtırtısı ve huzurlu tonları karıştırabilir; baloncuk patlatıp hafıza oyunu oynayabilirsin.',
      en: 'Mix soft rain, breeze, hearth crackle, and warm tones synthesized live—plus bubble wrap, memory match, and musical water ripples.',
    },
    details: {
      tr: [
        'Su Dalgaları tuvaline her dokunduğunda uyumlu bir pentatonik tını çalar.',
        'Hafıza kartlarındaki en iyi hamle sayın ve tüm günlük alışkanlıkların tarayıcında saklanır.',
      ],
      en: [
        'Every tap on the Water Ripples pond plays a peaceful pentatonic note.',
        'Best memory scores and daily habits persist cleanly in localStorage.',
      ],
    },
  },
  {
    id: 'g-4',
    badge: 'Kişisel',
    category: 'daily',
    title: { tr: 'Üyelik yok, takip yok — her şey tarayıcında güvende', en: 'No accounts, no tracking — saved locally in your browser' },
    summary: {
      tr: 'Görevlerin, hızlı notların, arşivdeki yazıların, ruh halin ve tema tercihlerin tarayıcıda otomatik saklanır; dilediğinde tek tıkla JSON yedeğini indirebilirsin.',
      en: 'Tasks, notes, mood check-ins, habits, and appearance settings save automatically with one-click JSON backup.',
    },
    details: {
      tr: [
        'Notlar (Finder) görünümünde Liste, Izgara ve Sütun düzenleri arasında geçip Space ile Hızlı Bakış açabilirsin.',
        'Yanlışlıkla sildiğin görev veya notlarda üstte "Geri Al" bildirimi çıkar.',
      ],
      en: [
        'Browse Notes in List, Grid, or Miller Columns and press Space for Quick Look.',
        'Accidental deletions always offer an instant Undo toast.',
      ],
    },
  },
]

export const SHORTCUT_GROUPS: Array<{
  title: Record<Lang, string>
  items: Array<{ keys: string[]; label: Record<Lang, string> }>
}> = [
  {
    title: { tr: 'Gezinme & Arama', en: 'Navigation & Search' },
    items: [
      { keys: ['⌘', 'K'], label: { tr: 'Hızlı arama ve komut paletini aç', en: 'Open Spotlight search & actions' } },
      { keys: ['1', '–', '6'], label: { tr: 'Sayfalar arasında anında geç', en: 'Jump between workspace views' } },
      { keys: ['N'], label: { tr: 'Hızlıca yeni not ekle', en: 'Create a quick note' } },
      { keys: ['Space'], label: { tr: 'Notlarda seçili öğeye Hızlı Bakış', en: 'Quick Look selected note' } },
      { keys: ['Esc'], label: { tr: 'Açık pencere veya menüyü kapat', en: 'Close open overlay or menu' } },
    ],
  },
  {
    title: { tr: 'Görünüm & Atmosfer', en: 'Appearance & Mood' },
    items: [
      { keys: ['T'], label: { tr: 'Açık / koyu temayı değiştir', en: 'Toggle light / dark theme' } },
      { keys: ['M'], label: { tr: 'Mikro ses efektlerini aç / kapat', en: 'Toggle micro sound effects' } },
      { keys: ['I'], label: { tr: 'Sağ inceleyici panelini aç / kapat', en: 'Toggle right inspector' } },
      { keys: ['F'], label: { tr: 'Tam odak (geniş ekran) pencere', en: 'Expand window to focus mode' } },
      { keys: ['?'], label: { tr: 'Bu kısayol rehberini aç', en: 'Open shortcut reference' } },
    ],
  },
]
