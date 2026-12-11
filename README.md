# Kelime Kutusu

Yabancı dil kelimelerini **Leitner kutu sistemi** ile kalıcı olarak öğrenmeye yarayan bir web uygulaması.
Kartlarını ekle; hangi kelimeyi ne zaman tekrar etmen gerektiğini Kelime Kutusu senin yerine hesaplasın.

**Canlı demo:** https://wordbox-kelimekutusu.netlify.app

![Ana sayfa](docs/screenshots/ana-sayfa.png)

| Tekrar ekranı | Desteler (koyu tema) |
|---|---|
| ![Tekrar](docs/screenshots/tekrar.png) | ![Desteler](docs/screenshots/desteler-koyu.png) |

## Özellikler

- **Leitner tekrar sistemi:** Bilinen kart bir üst kutuya çıkar ve daha seyrek sorulur. Bilinmeyen kart 1. kutuya döner.
- **Çevrilebilir kartlar** ve klavye kısayolları: `Boşluk` çevir, `→` bildim, `←` bilemedim.
- **Animasyonlu geri bildirim:** Doğru bilinen kart ✓ damgasıyla devrilerek uçar, yanlış bilinen kart ✗ ile sallanıp düşer.
- **Ana sayfa istatistikleri:** bugün bekleyen kartlar, günlük seri, kutu dağılımı, son 7 günün aktivitesi.
- **Desteler:** kelimeleri dile veya konuya göre gruplama, deste bazında çalışma ve ilerleme.
- **Kart yönetimi:** ekleme, düzenleme, silme, arama, deste ve kutu filtresi, "Ekle ve devam et" ile hızlı giriş.
- **Kalıcı veri:** her şey tarayıcının LocalStorage'ında saklanır, sunucu gerekmez.
- **Yedekleme:** JSON olarak dışa ve içe aktarma.
- **Açık/koyu tema** ve **mobil uyumlu** arayüz.

## Leitner sistemi nasıl çalışır?

| Kutu | Anlamı | Tekrar aralığı |
|------|--------|----------------|
| 1 | Yeni | her gün |
| 2 | Tanıdık | 2 günde bir |
| 3 | Öğreniliyor | 4 günde bir |
| 4 | İyi | 7 günde bir |
| 5 | Öğrenildi | 14 günde bir |

Doğru cevap verilen kart bir üst kutuya çıkar, yanlış cevap verilen kart 1. kutuya döner.
Böylece zorlandığın kelimeler sık, iyi bildiklerin seyrek karşına çıkar.

## Kullanılan teknolojiler

| Teknoloji | Kullanım amacı |
|-----------|----------------|
| [React 19](https://react.dev) | Bileşen tabanlı arayüz |
| [Vite](https://vite.dev) | Geliştirme sunucusu ve derleme |
| [React Router](https://reactrouter.com) | Sayfa yönlendirme |
| [Tailwind CSS v4](https://tailwindcss.com) | Stil |
| Context API + `useReducer` | Uygulama durumu |
| LocalStorage | Veri saklama |
| [Claude](https://claude.ai) | Yapay zeka asistanı (planlama, kod, hata ayıklama, dokümantasyon) |

## Kurulum

Gereksinim: [Node.js](https://nodejs.org) 20 veya üzeri.

```bash
git clone https://github.com/mehmetsayman2/web_gelistirme.git
cd web_gelistirme
npm install
npm run dev
```

Ardından tarayıcıda `http://localhost:5173` adresini aç.

| Komut | Açıklama |
|-------|----------|
| `npm run dev` | Geliştirme sunucusunu başlatır |
| `npm run build` | Yayın için `dist/` klasörüne derler |
| `npm run preview` | Derlenmiş sürümü yerelde önizler |
| `npm run lint` | Kodu oxlint ile denetler |

## Proje yapısı

```
src/
├── components/     # Layout, Modal, formlar, grafikler, rozetler, ikonlar
├── context/        # AppProvider, reducer ve useApp hook'u
├── lib/            # leitner.js, dates.js, storage.js, seed.js, ui.js
├── pages/          # Dashboard, Review, Cards, Decks, Settings, NotFound
├── App.jsx         # Yönlendirme
└── main.jsx
docs/
├── PLAN.md         # Fikir, ekranlar, veri modeli
├── AI_LOG.md       # Yapay zeka kullanım günlüğü
└── screenshots/
```

## Yayına alma

Proje **Netlify**'da yayında: https://wordbox-kelimekutusu.netlify.app

`npm run build` ile üretilen `dist` klasörü [Netlify Drop](https://app.netlify.com/drop) ile yüklendi.
GitHub'a bağlanarak yayınlamak için build komutu `npm run build`, yayın klasörü `dist` olarak ayarlanır.
Sayfa yenilendiğinde 404 almamak için `public/_redirects` dosyası eklendi.

**Vercel:** Framework olarak "Vite" seçilir. Yönlendirme ayarı `vercel.json` dosyasında.

## Yapay zeka kullanımı

Projenin her aşamasında **Claude** kullanıldı. Ayrıntılı istemler ve çözülen hatalar [docs/AI_LOG.md](docs/AI_LOG.md) dosyasında.

| Aşama | Yapay zekanın katkısı |
|-------|------------------------|
| Fikir | Proje yönergesini analiz edip 4 fikir önerdi, gereksinim kontrol listesi çıkardı |
| Planlama | Ekranları, veri modelini ve Leitner kurallarını [PLAN.md](docs/PLAN.md) olarak yazdı |
| Geliştirme | React bileşenlerini, reducer'ı ve Leitner algoritmasını üretti |
| Animasyon | Kart çevirme, doğru/yanlış cevap animasyonları ve buton basma efektlerini ekledi |
| Hata ayıklama | Windows PATH sorunu, kart çevirme animasyonunda cevabın görünmesi, Tailwind sınıf çakışması gibi hataları buldu ve düzeltti |
| Test | Uygulamayı tarayıcıda açıp tekrar akışını, formları, koyu temayı ve mobil görünümü test etti |
| Dokümantasyon | README ve kullanım günlüğünün taslağını hazırladı |

Yapay zekanın ürettiği kod okunup tarayıcıda test edilerek doğrulandı.
