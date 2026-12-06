// Ana sayfadaki iki canlı ders. Ekranlar gerçek kurslardan alındı:
//   algi        · 1. bölüm "Algı nedir": h1 (giriş), a1 (Kör noktanı bul), a2 (soru), a3 (açıklama)
//   istatistik  · 6. bölüm "Yanıltıcı grafikler ve rakamlar": a1 (Eksen nereden başlıyor)
// Web için tek değişiklik: kursta "telefon" denen yerde burada "ekran" deniyor, çünkü ziyaretçi bilgisayarda da olabilir.
// Kurs metni değişirse bu dosya elle güncellenir (kaynak: ierenbu/kroki courses/<id>/course.<dil>.json).
export const DEMOS = {
  tr: [
    {
      id: 'algi', course: 'algi', chapter: 1, tab: 'Kör noktanı bul', eyebrow: 'Algı · 1. bölüm',
      screens: [
        { type: 'hook', art: 'room', headline: 'Başını ekrandan kaldır ve etrafındaki odaya bak.',
          body: ['Duvarlar, lamba, pencere: her şey aynı anda, net ve eksiksiz oradaymış gibi görünür.', 'Oysa kendi gözünle yapacağın bir dakikalık bir test, bu resmin bir parçasının hep eksik olduğunu gösterir. Bunu hiç fark etmedin. Neden?'] },
        { type: 'build', art: 'blindspot', headline: 'Kör noktanı bul',
          beats: ['Solda bir artı, sağda bir nokta var. Ekrana bir kol boyu uzaktan bak. Sol gözünü kapat ve yalnızca sağ gözünle artıya bak.', 'Gözünü artıdan ayırmadan ekrana yavaşça yaklaş. Noktaya bakma; görüşünün kenarında kalması yeter.', 'Belli bir uzaklıkta sağdaki nokta kaybolur ve çizgiler onun yerinden kesintisiz geçiyormuş gibi görünür. Biraz daha yaklaş, nokta geri gelir.'],
          hint: 'Nokta hiç kaybolmuyorsa sol gözünün kapalı olduğundan ve noktaya değil artıya baktığından emin ol.' },
        { type: 'mc', q: 'Nokta nereye gitti?', options: [
          { t: 'Artıya bakmaktan gözün yoruldu', fb: 'Yorgunluk tam belli bir uzaklıkta gelip gitmezdi; üstelik biraz kıpırdadığın an nokta geri geliyor. Burada sabit bir şey oluyor.' },
          { t: 'Ekran noktayı bir anlığına soldurdu', fb: 'Ekran değişmedi: o anda ekran görüntüsü alsan nokta orada olurdu. Değişen, noktanın ışığının gözünün içinde nereye düştüğü.' },
          { t: 'Gözünün o kısmı görmüyor; beyin boşluğu doldurdu', ok: true, fb: 'Doğru. O uzaklıkta noktanın ışığı gözünün göremeyen bir kısmına düşüyor. Orada karanlık bir delik görmezsin: beynin o yeri çevredeki çizgilerle boyar.' },
          { t: 'Artıya baktığın için gözünden kaçtı', fb: 'Görüşünün kenarındaki şeyler bulanıklaşır ama kaybolmaz. Bu büyüklükte bir nokta, düz çizgiler üstünde, yalnızca belli bir uzaklıkta kayboluyor: bu da gözde bir boşluğa işaret ediyor.' },
        ] },
        { type: 'story', art: 'eye', eyebrow: 'Kör nokta', headline: 'Her gözde bir tane var ve hep orada.',
          labels: ['Retina', 'Kör nokta', 'Beyne giden sinir'],
          body: ['Her gözün arka yüzünde retina vardır: ışığı yakalayan hücrelerden oluşan ince bir tabaka. Gözün sinyallerini beyne taşıyan sinir, retinanın bir noktasından gözü terk eder. O noktada ışık yakalayan hücre olmadığı için orası hiçbir şey görmez.', 'Yine de delik görmezsin, çünkü beyin o noktayı çevresindekiyle doldurur. Yani “gördüğün” şeyin bir kısmı hiç gözünden gelmiyor.'] },
      ],
    },
    {
      id: 'istatistik', course: 'istatistik', chapter: 6, tab: 'Eksen nereden başlıyor', eyebrow: 'İstatistik · 6. bölüm',
      screens: [
        { type: 'slider', art: 'bars', eyebrow: 'Eksen nereden başlıyor', headline: 'Bir rakam doğru olup yine de yanlış bir hikâye anlatabilir.',
          q: 'İki çubuk var: geçen yılın satışları 50, bu yılınki 52. Eksenin başladığı yeri kaydır, ikinci çubuğun kaç kat uzun göründüğüne bak. Ekseni 49’dan başlat.',
          min: 0, max: 49, start: 0, target: 49, varLabel: 'Eksenin başladığı yer', outLabel: 'İkinci çubuk kaç kat uzun görünüyor', bars: ['Geçen yıl', 'Bu yıl'],
          hit: '49’dan başlayınca çubuklar 1 ve 3 birim uzunluğunda, ikincisi üç kat uzun görünür. 0’dan başlayınca 50 ve 52 birimdirler, neredeyse eşit görünürler. Aynı sayılar, iki ayrı hikâye: çubuğun boyu ancak eksen sıfırdan başlıyorsa bir şey anlatır.' },
      ],
    },
  ],
  en: [
    {
      id: 'algi', course: 'algi', chapter: 1, tab: 'Find your blind spot', eyebrow: 'Perception · Chapter 1',
      screens: [
        { type: 'hook', art: 'room', headline: 'Look up from your screen at the room around you.',
          body: ['The walls, the lamp, the window: everything seems to be there at once, sharp and whole.', 'A one-minute test with your own eye shows that a piece of that picture is missing, all the time. You have never noticed it. Why not?'] },
        { type: 'build', art: 'blindspot', headline: 'Find your blind spot',
          beats: ['There is a cross on the left and a dot on the right. Look at the screen from arm’s length. Close your left eye, and look at the cross with your right eye only.', 'Keep your eye on the cross and move slowly closer to the screen. Do not look at the dot; just keep it at the edge of your view.', 'At one distance the dot on the right is gone, and the stripes seem to run straight through where it was. Move closer still, and the dot comes back.'],
          hint: 'If the dot never vanishes, check that your left eye is closed and that you are looking at the cross, not at the dot.' },
        { type: 'mc', q: 'Where did the dot go?', options: [
          { t: 'Your eye got tired from staring at the cross', fb: 'Tiredness would not come and go at one exact distance, and the dot returns the moment you move. Something fixed is going on.' },
          { t: 'The screen dimmed the dot for a moment', fb: 'The screen did not change: a screenshot would show the dot. What changed is where the dot’s light fell inside your eye.' },
          { t: 'That part of your eye is blind; the brain filled it', ok: true, fb: 'Right. At that distance the dot’s light lands on a part of your eye that cannot see. You do not see a dark hole there: your brain paints in the stripes from around it.' },
          { t: 'You missed it because you looked at the cross', fb: 'Things at the edge of your view get blurry, but they do not vanish. A dot this big, on plain stripes, disappears at one distance only: that points to a gap in the eye.' },
        ] },
        { type: 'story', art: 'eye', eyebrow: 'The blind spot', headline: 'Each eye has one, all the time.',
          labels: ['Retina', 'Blind spot', 'Nerve to the brain'],
          body: ['At the back of each eye is the retina, a thin layer of cells that catch light. In one place, the nerve that carries the eye’s signals to the brain leaves the eye. There are no light-catching cells there, so that spot sees nothing.', 'You do not see a hole, because the brain fills it with what is around it. So part of what you “see” does not come from your eye at all.'] },
      ],
    },
    {
      id: 'istatistik', course: 'istatistik', chapter: 6, tab: 'Where the axis starts', eyebrow: 'Statistics · Chapter 6',
      screens: [
        { type: 'slider', art: 'bars', eyebrow: 'Where the axis starts', headline: 'A figure can be true and still tell a wrong story.',
          q: 'Two bars show last year’s sales, 50, and this year’s, 52. Slide where the bars’ axis starts and watch how much taller the second bar looks. Start the axis at 49.',
          min: 0, max: 49, start: 0, target: 49, varLabel: 'Axis starts at', outLabel: 'Second bar looks × as tall', bars: ['Last year', 'This year'],
          hit: 'From 49, the bars are 1 and 3 units tall, so the second looks three times as tall. From 0 they are 50 and 52 and look nearly equal. Same numbers, two stories: a bar’s height means something only when its axis starts at zero.' },
      ],
    },
  ],
};
