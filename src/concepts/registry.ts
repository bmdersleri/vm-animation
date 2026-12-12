export interface ConceptEntry {
  id: string;
  chapter: number;
  chapterTitle: string;
  title: string;
  status: 'hazir' | 'yakinda';
  href?: string;
}

const CH: Record<number, string> = {
  1: 'Modern Veri Madenciliğine Giriş ve CRISP-DM Metodolojisi',
  2: 'Keşifçi Veri Analizi (EDA) ve İstatistiksel Görselleştirme',
  3: 'Veri Ön İşleme: Eksik Veriler, Aykırı Değerler ve Dönüştürme',
  4: 'Özellik Mühendisliği ve Boyut İndirgeme',
  5: 'Sınıflandırmaya Giriş: Karar Ağaçları, k-NN, Naive Bayes ve SVM',
  6: 'Model Değerlendirme, Çapraz Doğrulama ve Metrikler',
  7: 'Regresyon Analizi: Doğrusal Regresyon, Düzenlileştirme ve Regresyon Ağaçları',
  8: 'Kümeleme Analizi: K-Means, Hiyerarşik Kümeleme ve DBSCAN',
  9: 'Birliktelik Kuralı Madenciliği: Apriori ve FP-Growth',
  10: 'Topluluk Öğrenmesi (Ensemble): Bagging ve Random Forest',
  11: 'İleri Gradyan Artırma: XGBoost, LightGBM ve Optimizasyon',
  12: 'Dengesiz Veri Kümeleri ve Gerçek Dünya Veri Tuzakları',
  13: 'Metin Madenciliğine Giriş: TF-IDF ve Duygu Analizi',
  14: 'Açıklanabilir Yapay Zekâ ve Model Yorumlanabilirliği (XAI)',
  15: 'Büyük Veri, MLOps Temelleri, Etik ve Veri Gizliliği',
};

/** Placeholder for a page that is planned but not built; unused while every chapter is ready, kept exported for the next one. */
export function soon(id: string, chapter: number, title: string): ConceptEntry {
  return { id, chapter, chapterTitle: CH[chapter], title, status: 'yakinda' };
}

export const concepts: ConceptEntry[] = [
  { id: 'crisp-dm', chapter: 1, chapterTitle: CH[1], title: 'CRISP-DM döngüsü: altı evre ve geri dönüşler', status: 'hazir', href: 'crisp-dm/' },
  {
    id: 'dagilim-carpiklik',
    chapter: 2,
    chapterTitle: CH[2],
    title: 'Dağılım, ortalama–medyan ve çarpıklık',
    status: 'hazir',
    href: 'dagilim-carpiklik/',
  },
  {
    id: 'normal-dagilim',
    chapter: 2,
    chapterTitle: CH[2],
    title: 'Normal dağılım ve standart sapma',
    status: 'hazir',
    href: 'normal-dagilim/',
  },
  {
    id: 'korelasyon-isi-haritasi',
    chapter: 2,
    chapterTitle: CH[2],
    title: 'Korelasyon, ısı haritası ve Anscombe Dörtlüsü',
    status: 'hazir',
    href: 'korelasyon-isi-haritasi/',
  },
  {
    id: 'kutu-grafigi',
    chapter: 2,
    chapterTitle: CH[2],
    title: 'Kutu grafiği: çeyrekler ve aykırı değerler',
    status: 'hazir',
    href: 'kutu-grafigi/',
  },
  {
    id: 'iqr-aykiri',
    chapter: 3,
    chapterTitle: CH[3],
    title: 'Eksik veri ve IQR ile aykırı değer',
    status: 'hazir',
    href: 'iqr-aykiri/',
  },
  { id: 'olcekleme', chapter: 3, chapterTitle: CH[3], title: 'Ölçekleme ve veri sızıntısı', status: 'hazir', href: 'olcekleme/' },
  { id: 'pca', chapter: 4, chapterTitle: CH[4], title: 'PCA ve t-SNE ile boyut indirgeme', status: 'hazir', href: 'pca/' },
  { id: 'ozellik-secimi', chapter: 4, chapterTitle: CH[4], title: 'Özellik seçimi: filtre ve sarmalayıcı', status: 'hazir', href: 'ozellik-secimi/' },
  {
    id: 'karar-agaci',
    chapter: 5,
    chapterTitle: CH[5],
    title: 'Karar ağacı (Gini/Entropi)',
    status: 'hazir',
    href: 'karar-agaci/',
  },
  {
    id: 'knn',
    chapter: 5,
    chapterTitle: CH[5],
    title: 'k-En Yakın Komşu (k-NN)',
    status: 'hazir',
    href: 'knn/',
  },
  {
    id: 'naive-bayes',
    chapter: 5,
    chapterTitle: CH[5],
    title: 'Naive Bayes',
    status: 'hazir',
    href: 'naive-bayes/',
  },
  { id: 'karmasiklik-matrisi', chapter: 6, chapterTitle: CH[6], title: 'Karmaşıklık matrisi ve metrikler', status: 'hazir', href: 'karmasiklik-matrisi/' },
  { id: 'roc-esik', chapter: 6, chapterTitle: CH[6], title: 'ROC, PR ve karar eşiği', status: 'hazir', href: 'roc-esik/' },
  { id: 'capraz-dogrulama', chapter: 6, chapterTitle: CH[6], title: 'Çapraz doğrulama ve veri sızıntısı', status: 'hazir', href: 'capraz-dogrulama/' },
  { id: 'duzenlilestirme', chapter: 7, chapterTitle: CH[7], title: 'Düzenlileştirme: ridge ve lasso katsayı yolu', status: 'hazir', href: 'duzenlilestirme/' },
  { id: 'k-means', chapter: 8, chapterTitle: CH[8], title: 'K-Means döngüsü', status: 'hazir', href: 'k-means/' },
  { id: 'k-secimi', chapter: 8, chapterTitle: CH[8], title: 'k sayısının seçimi', status: 'hazir', href: 'k-secimi/' },
  { id: 'dbscan', chapter: 8, chapterTitle: CH[8], title: 'DBSCAN', status: 'hazir', href: 'dbscan/' },
  { id: 'dendrogram', chapter: 8, chapterTitle: CH[8], title: 'Hiyerarşik kümeleme ve dendrogram', status: 'hazir', href: 'dendrogram/' },
  { id: 'birliktelik-olculeri', chapter: 9, chapterTitle: CH[9], title: 'Destek, güven ve lift', status: 'hazir', href: 'birliktelik-olculeri/' },
  { id: 'apriori', chapter: 9, chapterTitle: CH[9], title: 'Apriori ve FP-Growth', status: 'hazir', href: 'apriori/' },
  { id: 'bagging', chapter: 10, chapterTitle: CH[10], title: 'Bootstrap ve bagging', status: 'hazir', href: 'bagging/' },
  { id: 'random-forest', chapter: 10, chapterTitle: CH[10], title: 'Random Forest, OOB ve öznitelik önemi', status: 'hazir', href: 'random-forest/' },
  { id: 'gradyan-artirma', chapter: 11, chapterTitle: CH[11], title: 'Gradyan artırma: artıklarla düzeltme', status: 'hazir', href: 'gradyan-artirma/' },
  { id: 'boosting-ayarlari', chapter: 11, chapterTitle: CH[11], title: 'Boosting ayarları: öğrenme oranı, erken durdurma, arama', status: 'hazir', href: 'boosting-ayarlari/' },
  { id: 'dengesiz-veri', chapter: 12, chapterTitle: CH[12], title: 'Dengesiz veri: doğruluk tuzağı, SMOTE ve sınıf ağırlığı', status: 'hazir', href: 'dengesiz-veri/' },
  { id: 'smote-sizinti', chapter: 12, chapterTitle: CH[12], title: 'SMOTE sızıntısı ve PR-AUC', status: 'hazir', href: 'smote-sizinti/' },
  { id: 'tfidf-kosinus', chapter: 13, chapterTitle: CH[13], title: 'TF-IDF ve kosinüs benzerliği', status: 'hazir', href: 'tfidf-kosinus/' },
  { id: 'duygu-analizi', chapter: 13, chapterTitle: CH[13], title: 'Duygu analizi: TF-IDF ve lojistik regresyon', status: 'hazir', href: 'duygu-analizi/' },
  { id: 'shap-degerleri', chapter: 14, chapterTitle: CH[14], title: 'SHAP: Shapley değerleriyle katkı', status: 'hazir', href: 'shap-degerleri/' },
  { id: 'lime-yerel', chapter: 14, chapterTitle: CH[14], title: 'LIME: yerel vekil model ve SHAP ile karşılaştırma', status: 'hazir', href: 'lime-yerel/' },
  { id: 'model-kaymasi', chapter: 15, chapterTitle: CH[15], title: 'Model kayması ve izleme eşiği', status: 'hazir', href: 'model-kaymasi/' },
];
