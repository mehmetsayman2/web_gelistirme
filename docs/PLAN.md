# Kelime Kutusu — Proje Planı

> Bu plan, yapay zeka (Claude) ile birlikte hazırlanmıştır. Bkz. [AI_LOG.md](AI_LOG.md).

## 1. Fikir

**Kelime Kutusu**, yabancı dil kelimelerini **Leitner kutu sistemi** ile kalıcı olarak öğrenmeye yarayan bir web uygulamasıdır.

Kullanıcı kelime kartları oluşturur (kelime, anlamı, örnek cümle) ve bunları destelere ayırır.
Her gün "tekrar zamanı gelmiş" kartlar önüne gelir:

- **Bildim** → kart bir üst kutuya geçer ve daha seyrek sorulur.
- **Bilemedim** → kart 1. kutuya geri döner ve yarın tekrar sorulur.

Böylece zor kelimeler sık, öğrenilmiş kelimeler seyrek tekrar edilir (aralıklı tekrar / spaced repetition).

## 2. Leitner kuralları

| Kutu | Tekrar aralığı |
|------|----------------|
| 1 | Her gün |
| 2 | 2 günde bir |
| 3 | 4 günde bir |
| 4 | 7 günde bir |
| 5 | 14 günde bir ("öğrenildi") |

- Yeni kart 1. kutuda başlar ve hemen tekrara açıktır.
- Doğru cevap: `kutu = min(kutu + 1, 5)`, `sonrakiTekrar = bugün + aralık[kutu]`
- Yanlış cevap: `kutu = 1`, `sonrakiTekrar = bugün + 1`

## 3. Ekranlar

| Yol | Ekran | İçerik |
|-----|-------|--------|
| `/` | Ana Sayfa | Bugün tekrar edilecek kart sayısı, günlük seri (streak), 5 kutunun dağılımı, son 7 günün aktivite grafiği, "Tekrara Başla" butonu |
| `/tekrar` | Tekrar | Çevrilebilir kart, "Bildim / Bilemedim" butonları, ilerleme çubuğu, oturum sonu özeti. Klavye: `Boşluk` çevir, `→` bildim, `←` bilemedim. Deste filtresi: `/tekrar?deste=<id>` |
| `/kartlar` | Kartlar | Kart listesi, arama, deste ve kutu filtresi, kart ekleme / düzenleme / silme |
| `/desteler` | Desteler | Deste listesi (kart sayısı, bugün bekleyen), deste ekleme / düzenleme / silme, desteye özel tekrar |
| `/ayarlar` | Ayarlar | Açık/koyu tema, günlük tekrar limiti, JSON dışa/içe aktarma, örnek veri yükleme, tüm verileri sıfırlama |
| `*` | 404 | Sayfa bulunamadı |

## 4. Veri modeli (LocalStorage)

Tüm veri tek bir anahtar altında saklanır: `kelime-kutusu:v1`

```js
{
  decks: [
    { id: "d_x1", name: "İngilizce Temel", color: "amber", createdAt: "2026-12-08T10:00:00.000Z" }
  ],
  cards: [
    {
      id: "c_x1",
      deckId: "d_x1",
      word: "resilient",
      meaning: "dayanıklı, çabuk toparlanan",
      example: "Children are often more resilient than adults.",
      box: 1,                     // 1-5
      nextReview: "2026-12-08",   // yerel tarih (YYYY-MM-DD)
      correct: 0,
      wrong: 0,
      createdAt: "2026-12-08T10:00:00.000Z"
    }
  ],
  activity: {                     // gün bazında tekrar istatistiği
    "2026-12-08": { reviewed: 12, correct: 9 }
  },
  settings: { theme: "light", dailyLimit: 30 }
}
```

## 5. Teknoloji

- **React 19 + Vite**: bileşen tabanlı arayüz, hızlı geliştirme sunucusu
- **React Router**: sayfalar arası geçiş
- **Tailwind CSS v4**: stil
- **Context + useReducer**: uygulama durumu; her değişiklikte LocalStorage'a yazılır
- Grafikler harici kütüphane olmadan, saf HTML/CSS ile çizilir

## 6. Kapsam

**MVP (zorunlu)**
- [x] Deste CRUD
- [x] Kart CRUD + arama/filtre
- [x] Leitner tekrar oturumu
- [x] Ana sayfa istatistikleri (bekleyen, seri, kutu dağılımı, 7 günlük aktivite)
- [x] LocalStorage kalıcılığı + ilk açılışta örnek veri

**Ekstralar**
- [x] Koyu tema
- [x] Klavye kısayolları
- [x] JSON dışa/içe aktarma
- [x] Mobil uyumlu tasarım
- [ ] (İleride) Kelimeyi sesli okuma (Web Speech API)

## 7. Teslim kontrol listesi

- [ ] README: açıklama, kurulum, teknolojiler, yapay zeka kullanımı
- [ ] En az 1 ekran görüntüsü (`docs/screenshots/`)
- [ ] GitHub'da public repo
- [ ] Netlify / Vercel canlı link
- [ ] Teslim formuna GitHub + canlı link
