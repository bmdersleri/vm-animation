# VM Animasyon

Veri madenciliği kavramlarını adım adım animasyonlarla anlatan, ders sırasında kullanılmak üzere hazırlanmış statik bir Türkçe öğretim sitesi. Yayındaki kavramlar: **k-En Yakın Komşu (k-NN)**, **Karar Ağacı**, **Naive Bayes**, **Eksik Veri ve IQR Aykırı Değer** ile **Ölçekleme ve Veri Sızıntısı**, **PCA ve t-SNE ile Boyut İndirgeme**, **Özellik Seçimi (filtre ve sarmalayıcı)**, **Karmaşıklık Matrisi ve Metrikler**, **ROC, PR ve Karar Eşiği**, **Çapraz Doğrulama ve Veri Sızıntısı**, **Düzenlileştirme (ridge ve lasso katsayı yolu)**, **K-Means Döngüsü**, **k Sayısının Seçimi**, **DBSCAN**, **Hiyerarşik Kümeleme ve Dendrogram**, **Destek, Güven ve Lift**, **Apriori ve FP-Growth**, **Bootstrap ve Bagging**, **Random Forest, OOB ve Öznitelik Önemi**, **Gradyan Artırma (artıklarla düzeltme)**, **Boosting Ayarları (öğrenme oranı, erken durdurma, arama)**, **Dağılım, Ortalama–Medyan ve Çarpıklık**, **Normal Dağılım ve Standart Sapma**, **Korelasyon, Isı Haritası ve Anscombe Dörtlüsü**, **Kutu Grafiği (çeyrekler ve aykırı değerler)**, **CRISP-DM döngüsü (altı evre ve geri dönüşler)** ile **Model Kayması ve İzleme Eşiği**.

İçerik, "Modern Veri Madenciliğine Giriş" kitabına (Prof. Dr. İsmail KIRBAŞ) dayanır.

## Canlı site

- Ana sayfa: https://bmdersleri.github.io/vm-animation/
- k-NN: https://bmdersleri.github.io/vm-animation/knn/
- Ders modu: https://bmdersleri.github.io/vm-animation/knn/?mod=ders
- Karar ağacı: https://bmdersleri.github.io/vm-animation/karar-agaci/
- Naive Bayes: https://bmdersleri.github.io/vm-animation/naive-bayes/
- IQR ve aykırı değer: https://bmdersleri.github.io/vm-animation/iqr-aykiri/
- Ölçekleme: https://bmdersleri.github.io/vm-animation/olcekleme/
- PCA ve t-SNE: https://bmdersleri.github.io/vm-animation/pca/
- Özellik seçimi: https://bmdersleri.github.io/vm-animation/ozellik-secimi/
- Dağılım, ortalama–medyan ve çarpıklık: https://bmdersleri.github.io/vm-animation/dagilim-carpiklik/
- Normal dağılım ve standart sapma: https://bmdersleri.github.io/vm-animation/normal-dagilim/
- Korelasyon, ısı haritası ve Anscombe Dörtlüsü: https://bmdersleri.github.io/vm-animation/korelasyon-isi-haritasi/
- Kutu grafiği (çeyrekler ve aykırı değerler): https://bmdersleri.github.io/vm-animation/kutu-grafigi/
- DBSCAN: https://bmdersleri.github.io/vm-animation/dbscan/
- Hiyerarşik kümeleme ve dendrogram: https://bmdersleri.github.io/vm-animation/dendrogram/
- Destek, güven ve lift: https://bmdersleri.github.io/vm-animation/birliktelik-olculeri/
- Apriori ve FP-Growth: https://bmdersleri.github.io/vm-animation/apriori/
- Bootstrap ve bagging: https://bmdersleri.github.io/vm-animation/bagging/
- Random Forest, OOB ve öznitelik önemi: https://bmdersleri.github.io/vm-animation/random-forest/
- Gradyan artırma: https://bmdersleri.github.io/vm-animation/gradyan-artirma/
- Boosting ayarları: https://bmdersleri.github.io/vm-animation/boosting-ayarlari/
- CRISP-DM döngüsü: https://bmdersleri.github.io/vm-animation/crisp-dm/
- Model kayması ve izleme eşiği: https://bmdersleri.github.io/vm-animation/model-kaymasi/
- Dengesiz veri (doğruluk tuzağı, SMOTE, sınıf ağırlığı): https://bmdersleri.github.io/vm-animation/dengesiz-veri/
- SMOTE sızıntısı ve PR-AUC: https://bmdersleri.github.io/vm-animation/smote-sizinti/
- TF-IDF ve kosinüs benzerliği: https://bmdersleri.github.io/vm-animation/tfidf-kosinus/
- Duygu analizi (TF-IDF ve lojistik regresyon): https://bmdersleri.github.io/vm-animation/duygu-analizi/
- SHAP: Shapley değerleriyle katkı: https://bmdersleri.github.io/vm-animation/shap-degerleri/
- LIME: yerel vekil model ve SHAP ile karşılaştırma: https://bmdersleri.github.io/vm-animation/lime-yerel/
- Karmaşıklık matrisi: https://bmdersleri.github.io/vm-animation/karmasiklik-matrisi/
- ROC ve karar eşiği: https://bmdersleri.github.io/vm-animation/roc-esik/
- Çapraz doğrulama: https://bmdersleri.github.io/vm-animation/capraz-dogrulama/
- Düzenlileştirme (ridge ve lasso katsayı yolu): https://bmdersleri.github.io/vm-animation/duzenlilestirme/
- K-Means döngüsü: https://bmdersleri.github.io/vm-animation/k-means/
- k sayısının seçimi: https://bmdersleri.github.io/vm-animation/k-secimi/

Site, GitHub Pages etkinleştirildiğinde (Settings > Pages > Source: GitHub Actions) `main` dalına her push ile yayına girer. GitHub Actions yalnızca derleyip yayınlar; testler yerelde çalışır. `npm ci` bir push öncesi kancası (`.githooks/pre-push`) kurar: `main`'e her push'tan önce `npm run check` kendiliğinden çalışır ve geçmezse push durur.

## Ders modu

Herhangi bir kavram sayfasına `?mod=ders` eklemek, sınıfta projeksiyon için tasarlanmış ders modunu açar.

## Klavye kısayolları

| Tuş | İşlev |
| --- | --- |
| → / Boşluk | Sonraki adım |
| ← | Önceki adım |
| P | Oynat / duraklat |
| F | Tam ekran |
| Home / End | İlk / son adım |
| ? | Yardım |
| + / - | k-NN: k değerini artır / azalt |
| M | k-NN: Öklid / Manhattan |
| S | k-NN: ölçekleme |
| D | k-NN: veri seti |
| B | k-NN: karar bölgeleri |
| G | Karar ağacı: ölçüt (Gini / Entropi) |
| + / - | Karar ağacı: derinliği artır / azalt |
| T | Karar ağacı: test noktalarını göster / gizle |
| L | Naive Bayes: Laplace α (0 / 1) |
| B | Naive Bayes: karar bölgelerini göster / gizle |
| + / - | Naive Bayes: öncülü artır / azalt |
| D | IQR: doldurma stratejisi (yok / ortalama / medyan) |
| K | IQR: katsayı 1,5 / 3,0 |
| C | IQR: müdahale yok / sil / kırp |
| U | Ölçekleme: birim ay / yıl / gün |
| S | Ölçekleme: StandardScaler aç / kapat |
| T | Ölçekleme: fit kapsamı (yalnız eğitim / tüm veri) |
| B | PCA: 9. öznitelik ×1 / ×1000 |
| Y | PCA: PC1’i bul |
| T | PCA: perplexity 5 / 30 / 50 |
| V | Özellik seçimi: varyans eşiği 0 / 0,01 / 1 / 10 |
| S | Özellik seçimi: ölçekleme yok / StandardScaler |
| S | Dağılım: seri 002 / 003 / simetrik / sol |
| K | Dağılım: kova sayısı 3 / 5 / 10 |
| L | Dağılım: log1p aç / kapat |
| E | Dağılım: uç değer 28 ↔ 60 |
| K | Kutu grafiği: IQR katsayısı 1,5 ↔ 3,0 |
| A | Kutu grafiği: 6. öğrenci kapalı / açık |
| N | Kutu grafiği: noktalar görünür / gizli |
| S | Korelasyon: set I / II / III / IV |
| C | Korelasyon: churn sütunu kapalı / açık |
| K | Korelasyon: kaldıraç noktası y 6 → 20 |

## Yerel geliştirme

```bash
npm ci
npm run dev        # geliştirme sunucusu
npm test           # birim testleri
npm run build      # tip denetimi + üretim derlemesi (dist/)
npm run test:e2e   # Playwright; Google Chrome kurulu olmalı
npm run check      # yayın öncesi kapı: birim testleri + derleme + Playwright
```

## Veriyi yeniden üretme

```bash
pip install -r scripts/requirements.txt
python scripts/make_knn_data.py <csv yolu>
python scripts/make_tree_data.py
python scripts/make_nb_data.py
python scripts/make_onisleme_data.py
python scripts/make_boyut_data.py
python scripts/make_eda_data.py
python scripts/make_degerlendirme_data.py
python scripts/make_duzenlilestirme_data.py [csv yolu]
python scripts/make_kmeans_data.py
python scripts/make_dbscan_data.py
python scripts/make_dendrogram_data.py
python scripts/make_birliktelik_data.py
python scripts/make_dengesiz_data.py
python scripts/make_metin_data.py
python scripts/make_crisp_data.py
python scripts/make_kayma_data.py
```

- `make_knn_data.py`: Telco churn CSV'sinden k-NN örneğini ve scikit-learn referans değerlerini üretir.
- `make_tree_data.py`: karar ağacı sayfasının churn örneğini (`src/concepts/karar-agaci/data/churn_tree.json`) ve `tests/fixtures/karar-agaci_sklearn.json` referanslarını üretir; CSV gerekmez.
- `make_nb_data.py`: Naive Bayes sayfasının spam sayımlarını ve Gauss eğitim kümesini (`src/concepts/naive-bayes/data/nb_data.json`) ve `tests/fixtures/naive-bayes_sklearn.json` referanslarını üretir; CSV gerekmez.
- `make_onisleme_data.py`: IQR ve ölçekleme sayfalarının verisini üretir (kitabın 002, 003, 004 ve 006 örnekleri): `src/concepts/iqr-aykiri/data/iqr_data.json`, `src/concepts/olcekleme/data/olcekleme_data.json` ve `tests/fixtures/onisleme_sklearn.json` referansları; CSV gerekmez.
- `make_boyut_data.py`: PCA ve özellik seçimi sayfalarının verisini üretir (kitabın 002, 003, 004 ve 005 örnekleri): `src/concepts/pca/data/pca_data.json`, `src/concepts/ozellik-secimi/data/secim_data.json` ve `tests/fixtures/boyut_sklearn.json` referansları; t-SNE altı kez koşar; CSV gerekmez.
- `make_eda_data.py`: Bölüm 2 sayfalarının verisini üretir (kitabın 002, 003, 004, 005 ve 006 örnekleri ile Anscombe Dörtlüsü): `src/concepts/dagilim-carpiklik/data/dagilim_data.json`, `src/concepts/kutu-grafigi/data/kutu_data.json`, `src/concepts/korelasyon-isi-haritasi/data/korelasyon_data.json` ve `tests/fixtures/eda_pandas.json` referansları; CSV gerekmez.
- `make_degerlendirme_data.py`: Bölüm 6 sayfalarının (karmaşıklık matrisi, ROC/PR ve çapraz doğrulama) ortak verisini (`src/concepts/degerlendirme/data/degerlendirme.json`) ve `tests/fixtures/degerlendirme_sklearn.json` referanslarını üretir; Python, NumPy ve scikit-learn sürümleri dosyaya yazılır; ikinci çalıştırma fark üretmez; CSV gerekmez.
- `make_duzenlilestirme_data.py`: Bölüm 7 sayfasının katsayı yolu ve CV eğrilerini (`src/concepts/duzenlilestirme/data/yol.json`) kitabın `telco_fatura_regresyon.csv` dosyasından üretir; kitabın α değerlerini (CV en küçük hata, 1-SE, lasso eleme sırası) ve EKK katsayılarını doğrular, uyuşmazlıkta 1 koduyla çıkar; `--check` yazmadan doğrular.
- `make_kmeans_data.py`: Bölüm 8 sayfalarının (K-Means döngüsü ve k sayısının seçimi) ortak Iris verisini ve scikit-learn referanslarını üretir (`src/concepts/kmeans/data/`); CSV gerekmez.
- `make_dbscan_data.py`: DBSCAN sayfasının iki hilal verisini ve scikit-learn referanslarını üretir (`src/concepts/dbscan/data/`); CSV gerekmez.
- `make_dendrogram_data.py`: Hiyerarşik kümeleme ve dendrogram sayfasının verisini ve SciPy/scikit-learn referanslarını üretir (`src/concepts/dendrogram/data/`); CSV gerekmez.
- `make_birliktelik_data.py`: Bölüm 9 sayfalarının (destek/güven/lift ve Apriori/FP-Growth) ortak 18 fişlik sepet verisini ve mlxtend referanslarını üretir (`src/concepts/birliktelik/data/`); CSV gerekmez.
- `make_dengesiz_data.py`: Bölüm 12 sayfalarının (dengesiz veri ve SMOTE sızıntısı) ortak verisini (`src/concepts/dengesiz/data/dengesiz.json`) ve `tests/fixtures/dengesiz_sklearn.json` referanslarını üretir; `imbalanced-learn` kurulmaz, SMOTE elle yazılmıştır. Girdisi kitabın veri kümesinin birebir kopyası olan `scripts/data/telco_churn_synthetic_severe.csv` dosyasıdır (üreticinin kendi kopyası); `--check` hiçbir şey yazmadan sapmayı denetler.
- `make_metin_data.py`: Bölüm 13 sayfalarının (TF-IDF ve kosinüs benzerliği, duygu analizi) ortak verisini (`src/concepts/metin/data/metin.json`: kitabın kod 01-04 örnekleri ve Python'ın `random.Random(42)` ile şablonlardan ürettiği sentetik yorum külliyatı) ve `tests/fixtures/metin_sklearn.json` scikit-learn referanslarını üretir; CSV gerekmez; `--check` hiçbir şey yazmadan sapmayı denetler.
- `make_xai_data.py`: Bölüm 14 sayfalarının (SHAP ve LIME) ortak verisini (`src/concepts/xai/data/xai.json`: kitabın kod 01 modeli ve 100 test müşterisi, ağaç koşullu beklentisiyle SHAP değerleri, LIME için 11 tohum x 5 örnek sayısı çalıştırmaları) ve `tests/fixtures/xai_shap_lime.json` scikit-learn referanslarını üretir; `shap` ve `lime` paketleri kurulmaz; CSV gerekmez; `--check` hiçbir şey yazmadan sapmayı denetler.
- `make_crisp_data.py`: Bölüm 1 kafe verisini (`src/concepts/crisp-dm/data/crisp.json`: kitabın pandas sayıları, 70 günlük kafe tablosu, 32 hücrelik seçim ızgarası) ve pandas/scikit-learn referansını (`tests/fixtures/crisp_pandas.json`) üretir; CSV gerektirmez; `--check` yazmadan doğrular.
- `make_kayma_data.py`: Bölüm 15 kayma verisini (`src/concepts/model-kaymasi/data/kayma.json`: beş senaryo x 24 ay, PSI, referans lojistik model) ve scikit-learn referansını (`tests/fixtures/kayma_sklearn.json`) üretir; CSV gerektirmez; `--check` yazmadan doğrular.

## Yeni kavram ekleme

1. İskeleti üretin: `npm run yeni-kavram -- <kimlik> "<Başlık>"`. Betik `<kimlik>/index.html`, `src/concepts/<kimlik>/` (`main.ts`, `scenario.ts`, `<kimlik>.css`), birim ve e2e test dosyalarını oluşturur ve `vite.config.ts` girdisini ekler.
2. `main.ts` içindeki `ConceptPage` (bkz. `src/core/shell.ts`) sahnesini, parametrelerini ve senaryosunu doldurun.
3. `src/concepts/registry.ts` içinde ilgili kaydı `hazir` durumuna çevirip `href` değerini verin.
