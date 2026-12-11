# Yapay Zeka Kullanım Günlüğü

Bu projede yapay zeka asistanı olarak **Claude** (Claude Code, masaüstü uygulaması) kullanıldı.
Aşağıda hangi aşamada ne istendiği, yapay zekanın ne ürettiği ve sonucun nasıl kontrol edildiği yer alıyor.

---

## 1. Yönergenin analizi ve fikir üretme

**İstem:**
> "Bu proje dosyasındaki talimatlara uyan bir proje yapmamız gerekiyor. Teslim için güzel bir yol haritası çiz ve ona göre bir proje fikri belirleyelim."

**Yapay zekanın yaptıkları:**
- Proje yönergesi PDF'ini okudu ve gereksinimleri bir kontrol listesine çevirdi (çatı, LocalStorage, CSS kütüphanesi, README, GitHub, canlı link).
- 6 aşamalı bir yol haritası çıkardı.
- 4 proje fikri önerdi: Kelime Kutusu, Abonelik Takipçisi, Alışkanlık/Odak Takibi, Buzdolabı Tarif Defteri.

**Benim kararım:** *Kelime Kutusu*'nu seçtim. Yönergedeki "kelime defteri" örneğinden yola çıkıyor ama Leitner algoritması sayesinde ondan daha kapsamlı.

## 2. Planlama (ekranlar ve veri modeli)

**İstem:** "A: Kelime Kutusu" (seçilen fikrin planlanması ve hayata geçirilmesi)

**Çıktı:** [PLAN.md](PLAN.md). İçinde Leitner kuralları (5 kutu: 1, 2, 4, 7 ve 14 gün), 6 ekran, LocalStorage veri modeli ve MVP/ekstra özellik listesi var.

## 3. Kurulum

Yapay zekanın çalıştırdığı komutlar:

```bash
npm create vite@latest kelime-kutusu -- --template react
npm install react-router
npm install -D tailwindcss @tailwindcss/vite
```

## 4. Bileşen üretimi

Yapay zeka şu dosyaları üretti:

| Dosya | Görevi |
|-------|--------|
| `src/lib/leitner.js` | Kutu aralıkları, cevaba göre kartı güncelleme, bekleyen kartları sıralama, seri hesabı |
| `src/lib/dates.js` | Saat diliminden bağımsız `YYYY-MM-DD` tarih yardımcıları |
| `src/lib/storage.js` | LocalStorage okuma/yazma, içe aktarılan JSON'u doğrulama |
| `src/context/appReducer.js` | Tüm veri değişiklikleri (deste/kart CRUD, cevap, ayarlar) |
| `src/pages/*.jsx` | Ana Sayfa, Tekrar, Kartlar, Desteler, Ayarlar, 404 |
| `src/components/*.jsx` | Modal, formlar, grafikler, rozetler, menü |

## 5. Yapay zeka destekli hata ayıklama

Geliştirme sırasında karşılaşılan gerçek hatalar:

### Hata 1: `'vite' is not recognized as an internal or external command`
- **Sebep:** Proje klasörünün yolu (`Web Geliştirme; Yapay Zeka`) noktalı virgül içeriyor. Windows PATH değişkeni yolları `;` ile ayırdığı için npm, `node_modules/.bin` klasörünü bulamadı.
- **Çözüm:** `package.json` script'leri Vite'ı doğrudan Node ile çalıştıracak şekilde değiştirildi: `node node_modules/vite/bin/vite.js`

### Hata 2: Tekrar ekranında cevabın bir anlığına görünmesi
- **Sebep:** "Bildim" denince kart ters yüzden düz yüze 0,5 saniyelik animasyonla dönüyordu. Bu sırada arka yüzde *bir sonraki kartın* anlamı görünüyordu.
- **Çözüm:** Çevrilen kutuya `key={current.id}` verildi. Böylece React her yeni kartı sıfırdan, kapalı hâliyle oluşturuyor.

### Hata 3: Ana sayfadaki butonun yazısının görünmemesi
- **Sebep:** Aynı elemanda hem `bg-white` hem `bg-stone-800` sınıfı vardı. Tailwind'de hangisinin kazanacağı sınıf sırasına değil CSS sırasına bağlı olduğu için beyaz zemin üzerine beyaz yazı çıktı.
- **Çözüm:** Çakışan sınıflar kaldırıldı, buton için ayrı bir sınıf listesi yazıldı.

### Hata 4: Modal açılınca imlecin ilk alana gitmemesi
- **Sebep:** `<dialog>.showModal()` odağı ilk butona (Kapat) veriyor. React'in `autoFocus` özelliği bunu geçersiz kılamadı.
- **Çözüm:** `showModal()` çağrısından sonra formdaki ilk alana elle `focus()` yapıldı.

### Lint uyarısı: render sırasında `new Date()` kullanımı
- oxlint, render sırasında `Date` çağrılmasını "saf olmayan fonksiyon" olarak işaretledi. Bunun yerine zaten hesaplanmış olan `today` değeri kullanıldı.

## 6. Test ve doğrulama

Yapay zeka uygulamayı tarayıcıda açıp şunları test etti:
- 7 kartlık bir tekrar oturumu (klavye kısayollarıyla). Doğru bilinen kartların bir üst kutuya çıktığı, yanlış bilinenlerin 1. kutuya döndüğü görüldü.
- Ana sayfa istatistiklerinin (seri, doğru oranı, 7 günlük grafik) oturumdan sonra güncellendiği görüldü.
- Kart formunda boş alan ve aynı kelime doğrulamaları denendi.
- Sayfa yenilenince verilerin LocalStorage'dan geri geldiği görüldü.
- Koyu tema ve mobil (375px) görünüm kontrol edildi.
- Tarayıcı konsolunda hata olmadığı doğrulandı.

## 7. Animasyonlar (geri bildirimle geliştirme)

**İstem:**
> "Tuşlara bir animasyon eklesek güzel olabilir. Mesela kartları okuduktan sonra doğruysa sonraki karta geçerken kart devrilerek gitsin, yanlışsa sallansın."

**Yapay zekanın yaptıkları:**
- `index.css` içinde Tailwind v4'ün `@theme` bloğuna 6 animasyon eklendi: `card-in`, `card-correct`, `card-wrong`, `stamp`, `pop`, `nudge`.
- **Doğru cevapta** kart hafifçe geri çekilip sağa doğru devrilerek uçuyor, üstünde yeşil ✓ ve yeni kutu numarası beliriyor.
- **Yanlış cevapta** kart kırmızı çerçeveyle sallanıp aşağı düşüyor, üstünde ✗ ve "→ Kutu 1" çıkıyor.
- **Yeni kart** alttan kayarak geliyor.
- **Butonlar:** basınca içe göçüyor (`active:scale`). Klavyeyle cevap verilse bile ilgili buton tepki veriyor ("Bildim" nabız gibi atıyor, "Bilemedim" sallanıyor).
- Animasyon sürerken ikinci bir cevap verilmesi engellendi. Cevap animasyonu beklemeden hemen kaydediliyor.
- İşletim sisteminde "hareketi azalt" ayarı açık olan kullanıcılarda animasyonlar kapatılıyor (`motion-reduce`).

**Bu sırada bulunan hatalar:**
- **Tailwind sınıf çakışması (tekrar):** Butonlarda `text-sm` ile `text-base` ve `py-2.5` ile `py-3.5` aynı elemanda kullanılıyordu, büyük butonlar aslında küçük kalıyordu. Buton sınıfları *taban + boyut + renk* olarak üç parçaya ayrıldı ve `btn('primary', 'lg')` yardımcı fonksiyonu yazıldı. Ölçümle doğrulandı: buton yazısı 14px'ten 16px'e çıktı.
- **Yatay kaydırma çubuğu:** Kart sağa uçarken sayfa genişliğini aşıyordu. `body`'ye `overflow-x: clip` verildi. `hidden` yerine `clip` seçildi, çünkü `hidden` yapışkan (sticky) menüyü bozardı.

## 8. Örnek verilerin genişletilmesi

**İstem:**
> "Tekrar test etmek istiyorum ama hakkımı doldurdum. Kelime sayısını arttır ve bugün tekrar edilecek en az 5 kelime olsun."

**Yapay zekanın yaptıkları:**
- Örnek kelime sayısı 17'den 43'e çıkarıldı ve yeni bir deste eklendi: "İspanyolca: Seyahat".
- Ayarlar'daki "Örnek veriler" butonu eskiden tüm verileri silip baştan yüklüyordu. Artık **mevcut kartlara dokunmadan** sadece eksik kelimeleri ekliyor (`mergeSampleCards`). Böylece seri ve istatistikler korunuyor.
- Aynı adlı deste varsa yeni deste açılmıyor, destede zaten olan kelime tekrar eklenmiyor. Butona ikinci kez basıldığında "Tüm örnek kelimeler zaten eklenmiş" mesajı çıkıyor.
- Sonuç: 26 yeni kelime eklendi, bugün tekrar edilecek kart sayısı 18 oldu.

**Geri bildirim:**
> "Çok kolay olmasın ama bu kadar da zor olmasın, orta seviye bir şeyler ayarla."

Akademik İngilizce, Almanca ve İspanyolca kelimeler kullanıcıya fazla zor geldi. Örnek veriler **orta seviye (B1-B2) İngilizce** ile değiştirildi. Toplam 35 kelime, üç deste:
- **Günlük Hayat:** afford, appointment, refund…
- **Okul ve İş:** deadline, improve, opportunity…
- **Phrasal Verbs:** give up, figure out, put off…

Kullanıcının kendi eklediği kart ("calculator") silinmeden yeni desteye taşındı. Seri ve istatistikler korundu. Bugün tekrar edilecek kart sayısı 12.

## 9. Dokümantasyon

README ve bu günlüğün ilk taslağını yapay zeka hazırladı.

**Ekran görüntüleri:** Örnek veriler değişince README'deki görüntüler eskide kaldı. Yapay zeka, arka planda görünmez (headless) bir Chrome'u Chrome DevTools Protocol ile kontrol eden bir Node.js betiği yazdı. Betik uygulamayı 1280×800 boyutunda açtı, istatistikler dolsun diye 8 kartı klavye olaylarıyla cevapladı, sonra ana sayfa, tekrar ekranı ve koyu temadaki desteler sayfasının görüntüsünü PNG olarak aldı. Chrome boş bir profille açıldığı için kullanıcının kendi verilerine dokunulmadı.

---

## Kendi değerlendirmem

- Proje fikrini ben seçtim. Kelime ezberlemekte zorlandığım için Kelime Kutusu'nu yapmak istedim, Leitner sistemini de bu proje sayesinde öğrendim.
- Uygulamayı kendim kullanarak test ettim. İlk eklenen örnek kelimeler çok zordu, bu yüzden orta seviye (B1-B2) kelimelerle değiştirttim.
- Kart animasyonları benim fikrimdi. Doğru cevapta kartın devrilmesi, yanlışta sallanması uygulamayı daha keyifli hale getirdi.
- Yapay zekanın yazdığı kod her zaman ilk seferde doğru çalışmadı. Görünmeyen butonlar ve çalışmayan komutlar gibi hataları test ederken fark edip düzelttirdim.
- Netlify'a site yayınlamayı ilk kez bu projede öğrendim.
- GitHub hesabım işaretlendiği için repo dışarıdan görünmüyordu, bu yüzden projeyi yeni bir hesaba taşıdım.
- Yapay zeka işimi çok hızlandırdı ama ne istediğimi net söylemem ve sonucu kontrol etmem gerekiyordu.
