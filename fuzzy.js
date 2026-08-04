// ─────────────────────────────────────────────────────────────
// TEHLİKELİ KELİME SÖZLÜKLERİ
// ─────────────────────────────────────────────────────────────

const URGENCY_WORDS = [
  { w: 'hemen',                       s: 18 },
  { w: 'acil',                        s: 18 },
  { w: 'derhal',                      s: 18 },
  { w: 'ivedilikle',                  s: 15 },
  { w: 'son dakika',                  s: 22 },
  { w: 'bugün',                       s: 10 },
  { w: '24 saat',                     s: 22 },
  { w: '48 saat',                     s: 18 },
  { w: 'hesabınız kapatılacak',       s: 30 },
  { w: 'hesabınız askıya alındı',     s: 30 },
  { w: 'hesabınız donduruldu',        s: 28 },
  { w: 'hesabınız bloke',             s: 28 },
  { w: 'şifrenizi değiştirin',        s: 22 },
  { w: 'şifrenizi sıfırlayın',        s: 20 },
  { w: 'doğrulayın',                  s: 16 },
  { w: 'doğrulama yapın',             s: 18 },
  { w: 'tıklayın',                    s: 14 },
  { w: 'buraya tıklayın',             s: 18 },
  { w: 'ödeme yapılmadı',             s: 25 },
  { w: 'fatura gecikti',              s: 22 },
  { w: 'ödemeniz reddedildi',         s: 28 },
  { w: 'işleminiz iptal',             s: 22 },
  { w: 'kazandınız',                  s: 24 },
  { w: 'ödül',                        s: 16 },
  { w: 'hediye',                      s: 14 },
  { w: 'ücretsiz',                    s: 10 },
  { w: 'bedava',                      s: 10 },
  { w: 'kampanya',                    s:  6 },
  { w: 'bilgilerinizi girin',         s: 25 },
  { w: 'kimliğinizi doğrulayın',      s: 26 },
  { w: 'kişisel bilgi',               s: 20 },
  { w: 'kredi kartı',                 s: 22 },
  { w: 'kart numarası',               s: 25 },
  { w: 'şifre',                       s: 16 },
  { w: 'parola',                      s: 16 },
  { w: 'güvenlik kodu',               s: 22 },
  { w: 'risk',                        s: 10 },
  { w: 'tehlike',                     s: 14 },
  { w: 'uyarı',                       s: 10 },
  { w: 'dikkat',                      s:  7 },
  { w: 'banka',                       s: 12 },
  { w: 'hesap',                       s: 10 },
  { w: 'onaylayın',                   s: 18 },
  { w: 'süresi doldu',                s: 22 },
  { w: '24 saat içinde',              s: 28 },
  { w: 'hesabınız silinecek',         s: 32 },
  { w: 'acilen',                      s: 20 },
  { w: 'yanıt verin',                 s: 16 },
  { w: 'kişisel veriler',             s: 20 },
  { w: 'giriş yapın',                 s: 18 },
];

const SUSPICIOUS_DOMAINS = [
  'gmail.com', 'hotmail.com', 'yahoo.com',
  'outlook.com', 'yandex.com', 'protonmail.com', 'icloud.com'
];

const LEGIT_PATTERNS = [
  /\.(gov\.tr|edu\.tr|com\.tr|org\.tr)$/,
  /^[a-z0-9._%+-]+@[a-z0-9.-]+\.(gov|edu|mil)(\.[a-z]{2})?$/i
];

// ─────────────────────────────────────────────────────────────
// BULANIK MANTIK — ÜYELİK FONKSİYONLARI
// ─────────────────────────────────────────────────────────────

function tri(x, a, b, c) {
  if (x <= a || x >= c) return 0;
  if (x <= b) return (x - a) / (b - a);
  return (c - x) / (c - b);
}

function trap(x, a, b, c, d) {
  if (x <= a || x >= d) return 0;
  if (x >= b && x <= c) return 1;
  if (x < b) return (x - a) / (b - a);
  return (d - x) / (d - c);
}

function mU(v) {
  return {
    low:  trap(v,  0,  0, 15, 40),
    mid:  tri (v, 20, 50, 80),
    high: trap(v, 55, 75, 100, 100)
  };
}

function mL(v) {
  return {
    few:    trap(v, 0,   0,   1,   2.5),
    normal: tri (v, 1.5, 3,   5),
    many:   trap(v, 4,   6,   10,  10)
  };
}

function mS(v) {
  return {
    safe:  trap(v,  0,  0, 15, 35),
    sus:   tri (v, 20, 50, 80),
    risky: trap(v, 60, 78, 100, 100)
  };
}

// ─────────────────────────────────────────────────────────────
// MAMDANİ ÇIKARIM MOTORU
// ─────────────────────────────────────────────────────────────

function mamdani(urgency, links, sender) {
  const u = mU(urgency);
  const l = mL(links);
  const s = mS(sender);

  const rules = [
    { str: Math.min(u.high, s.risky),   out: 95 },
    { str: Math.min(u.high, l.many),    out: 92 },
    { str: Math.min(s.risky, l.many),   out: 88 },
    { str: Math.min(u.high, l.normal),  out: 82 },
    { str: Math.min(u.high, s.sus),     out: 78 },
    { str: Math.min(s.risky, l.normal), out: 74 },
    { str: Math.min(u.mid, s.risky),    out: 72 },
    { str: Math.min(s.risky, l.few),    out: 65 },
    { str: Math.min(u.mid, l.many),     out: 62 },
    { str: Math.min(u.mid, s.sus),      out: 55 },
    { str: Math.min(u.high, s.safe),    out: 50 },
    { str: Math.min(l.many, s.sus),     out: 58 },
    { str: Math.min(u.mid, l.normal),   out: 42 },
    { str: Math.min(u.mid, s.safe),     out: 30 },
    { str: Math.min(u.low, s.sus),      out: 28 },
    { str: Math.min(u.low, l.normal),   out: 22 },
    { str: Math.min(u.low, s.safe),     out: 12 },
    { str: Math.min(u.low, l.few),      out:  8 },
  ];

  let numerator = 0, denominator = 0;
  for (const r of rules) {
    numerator   += r.str * r.out;
    denominator += r.str;
  }
  return denominator < 0.001 ? 15 : Math.round(numerator / denominator);
}

// ─────────────────────────────────────────────────────────────
// METİN ANALİZ FONKSİYONLARI
// ─────────────────────────────────────────────────────────────

function extractUrgency(text) {
  let score = 0;
  const found = [];
  const lower = text.toLowerCase();

  for (const { w, s } of URGENCY_WORDS) {
    if (lower.includes(w)) { score += s; found.push(w); }
  }

  const criticalCount = found.filter(
    w => URGENCY_WORDS.find(x => x.w === w && x.s >= 22)
  ).length;
  if (criticalCount >= 3) score = Math.round(score * 1.25);
  if (criticalCount >= 2) score = Math.max(score, 55);

  return { score: Math.min(score, 100), found };
}

function extractLinks(text) {
  const pattern = /https?:\/\/[^\s]+|www\.[^\s]+/gi;
  const matches = text.match(pattern) || [];
  const shorteners = /bit\.ly|tinyurl|t\.co|goo\.gl|ow\.ly|short\.io|rebrand\.ly/gi;
  const suspicious = (text.match(shorteners) || []).length;
  return { count: matches.length, suspicious, raw: matches };
}

function analyzeSender(addr) {
  if (!addr || addr.trim() === '')
    return { score: 45, reason: 'Adres girilmedi — orta risk varsayıldı' };

  const lower = addr.toLowerCase().trim();

  if (!lower.includes('@'))
    return { score: 65, reason: 'Geçersiz e-posta formatı' };

  const domain = lower.split('@')[1] || '';

  for (const pat of LEGIT_PATTERNS) {
    if (pat.test(lower)) return { score: 5, reason: 'Güvenilir resmi domain' };
  }

  if (SUSPICIOUS_DOMAINS.includes(domain))
    return { score: 60, reason: 'Ücretsiz e-posta servisi kullanılmış' };

  const susPatterns = [
    { p: /[0-9]{3,}/,
      sc: 20, r: 'Domain içinde 3+ rakam' },
    { p: /[-_]{2,}/,
      sc: 15, r: 'Çoklu tire/alt çizgi' },
    { p: /\.(xyz|top|click|tk|ml|cf|ga|pw|cc|online|site|live|info)$/,
      sc: 30, r: 'Yüksek riskli TLD' },
    { p: /support|secure|verify|update|account|login|bank|paypal|amazon|apple|microsoft|netflix/i,
      sc: 35, r: 'Marka/servis taklit girişimi' },
    { p: /\d+[a-z]+\d+/,
      sc: 15, r: 'Karmaşık alfanümerik domain' },
  ];

  let totalSus = 0;
  const reasons = [];

  for (const { p, sc, r } of susPatterns) {
    if (p.test(domain)) { totalSus += sc; reasons.push(r); }
  }

  const subCount = (domain.match(/\./g) || []).length;
  if (subCount >= 3) { totalSus += 20; reasons.push('Çok derin subdomain yapısı'); }
  if (domain.length > 35) { totalSus += 15; reasons.push('Uzun domain adı'); }

  const finalScore = Math.min(totalSus, 92);

  if (finalScore >= 70) return { score: finalScore, reason: reasons.join(', ') || 'Yüksek riskli domain' };
  if (finalScore >= 40) return { score: finalScore, reason: reasons.join(', ') || 'Şüpheli domain deseni' };
  if (finalScore > 0)   return { score: Math.max(finalScore, 30), reason: reasons.join(', ') || 'Bilinmeyen domain' };
  return { score: 30, reason: 'Bilinmeyen domain — doğrulanamadı' };
}

function highlightRisks(text, foundWords) {
  if (!text || text.trim() === '')
    return '<span class="placeholder-text">İçerik girilmedi.</span>';

  let result = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const urlPat = /(https?:\/\/[^\s]+|www\.[^\s]+)/gi;
  result = result.replace(urlPat, m => `<span class="hl-warn">${m}</span>`);

  const sorted = [...new Set(foundWords)].sort((a, b) => b.length - a.length);
  for (const w of sorted) {
    const re = new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    result = result.replace(re, m => `<span class="hl-danger">${m}</span>`);
  }
  return result;
}

// ─────────────────────────────────────────────────────────────
// SIFIRLA
// ─────────────────────────────────────────────────────────────

function resetUI() {
  document.getElementById('score-n').textContent      = '—';
  document.getElementById('score-n').style.color      = '#ccc';
  document.getElementById('verdict').textContent      = 'E-posta girin';
  document.getElementById('verdict').style.color      = '#aaa';
  document.getElementById('verdict-sub').textContent  =
    'Analiz başlamak için sol tarafa e-posta içeriği yazın.';
  document.getElementById('arc').style.strokeDashoffset = '314.2';
  document.getElementById('arc').style.stroke         = 'var(--track)';
  document.getElementById('signals').innerHTML        =
    '<div class="empty">Henüz analiz yapılmadı.</div>';
  document.getElementById('highlight-text').innerHTML =
    '<span class="placeholder-text">Analiz sonrası riskli kelimeler burada işaretlenir.</span>';
  ['bar-urgency', 'bar-links', 'bar-sender'].forEach(id => {
    document.getElementById(id).style.width = '0%';
  });
  document.getElementById('val-urgency').textContent = '0 / 100';
  document.getElementById('val-links').textContent   = '0 link';
  document.getElementById('val-sender').textContent  = '0 / 100';
}

// ─────────────────────────────────────────────────────────────
// ANA ANALİZ FONKSİYONU
// ─────────────────────────────────────────────────────────────

function analyze() {
  const addr     = document.getElementById('sender-addr').value;
  const subject  = document.getElementById('subject').value;
  const body     = document.getElementById('body').value;
  const fullText = subject + ' ' + body;

  if (!fullText.trim() && !addr.trim()) { resetUI(); return; }

  // 1) Girdi değişkenleri
  const { score: urgencyScore, found: foundWords } = extractUrgency(fullText);
  const { count: linkCount, suspicious: suspLinks } = extractLinks(fullText);
  const senderInfo = analyzeSender(addr);

  // 2) Normalize
  const linkNorm      = linkCount === 0 ? 0 : Math.min(Math.log2(linkCount + 1) * 3.5, 10);
  const linkNormFinal = Math.min(linkNorm + (suspLinks * 1.5), 10);

  // 3) Mamdani skoru
  const score = mamdani(urgencyScore, linkNormFinal, senderInfo.score);

  // 4) Dairesel gösterge
  document.getElementById('score-n').textContent = score;
  document.getElementById('arc').style.strokeDashoffset = 314.2 * (1 - score / 100);

  // 5) Renk ve etiket
  let color, verdict, vsub;
  if (score >= 60) {
    color   = '#E24B4A';
    verdict = 'Kritik Risk';
    vsub    = 'Kimlik avı girişimi olasılığı yüksek. Bağlantılara tıklamayın, bilgi vermeyin.';
  } else if (score >= 35) {
    color   = '#EF9F27';
    verdict = 'Dikkatli Olun';
    vsub    = 'Şüpheli sinyaller mevcut. Göndericiyi bağımsız kanaldan doğrulayın.';
  } else {
    color   = '#639922';
    verdict = 'Görece Güvenli';
    vsub    = 'Belirgin tehdit sinyali tespit edilmedi.';
  }

  document.getElementById('arc').style.stroke        = color;
  document.getElementById('score-n').style.color     = color;
  document.getElementById('verdict').textContent     = verdict;
  document.getElementById('verdict').style.color     = color;
  document.getElementById('verdict-sub').textContent = vsub;

  // 6) Metrik barlar
  const linkBarVal = Math.min(linkCount * 12, 100);
  document.getElementById('bar-urgency').style.width = urgencyScore + '%';
  document.getElementById('bar-links').style.width   = linkBarVal + '%';
  document.getElementById('bar-sender').style.width  = senderInfo.score + '%';
  document.getElementById('val-urgency').textContent = urgencyScore + ' / 100';
  document.getElementById('val-links').textContent   =
    linkCount + ' link' + (suspLinks > 0 ? ' (' + suspLinks + ' kısaltılmış)' : '');
  document.getElementById('val-sender').textContent  = senderInfo.score + ' / 100';

  // 7) Sinyaller
  const sigs = [];

  if (foundWords.length > 0) {
    const uniq      = [...new Set(foundWords)];
    const critWords = uniq.filter(
      w => URGENCY_WORDS.find(x => x.w === w && x.s >= 22)
    );
    sigs.push({
      dot:   '#E24B4A',
      title: `Baskı / aciliyet dili tespit edildi (${uniq.length} ifade)`,
      desc:  (critWords.length > 0
               ? 'Kritik: ' + critWords.slice(0, 3).join(', ') + '. '
               : '') +
             'Tüm ifadeler: ' + uniq.slice(0, 5).join(', ') +
             (uniq.length > 5 ? ' ve ' + (uniq.length - 5) + ' daha' : '') +
             ' — Aciliyet skoru: ' + urgencyScore + '/100'
    });
  }

  if (linkCount > 0) {
    const dot = linkCount >= 2 || suspLinks > 0 ? '#E24B4A' : '#EF9F27';
    sigs.push({
      dot,
      title: `${linkCount} bağlantı bulundu` +
             (suspLinks > 0 ? ` (${suspLinks} şüpheli kısaltma)` : ''),
      desc: suspLinks > 0
        ? "Kısaltılmış URL'ler gerçek hedefi gizler — tıklamadan önce açın ve doğrulayın."
        : linkCount >= 2
          ? 'Anormal sayıda link — yönlendirme saldırısı riski yüksek.'
          : "Tıklamadan önce URL'yi dikkatlice inceleyin."
    });
  }

  if (senderInfo.score >= 55) {
    sigs.push({
      dot:   '#E24B4A',
      title: 'Şüpheli gönderici adresi',
      desc:  senderInfo.reason + '. Risk skoru: ' + senderInfo.score + '/100'
    });
  } else if (senderInfo.score >= 30 && addr.trim()) {
    sigs.push({
      dot:   '#EF9F27',
      title: 'Bilinmeyen gönderici',
      desc:  senderInfo.reason + '. Risk skoru: ' + senderInfo.score + '/100'
    });
  }

  if (senderInfo.score < 10 && addr.trim()) {
    sigs.push({
      dot:   '#639922',
      title: "Güvenilir gönderici domain'i",
      desc:  senderInfo.reason
    });
  }

  if (urgencyScore === 0 && linkCount === 0 && senderInfo.score < 30) {
    sigs.push({
      dot:   '#639922',
      title: 'Tehdit sinyali bulunamadı',
      desc:  'Baskı dili, şüpheli link veya sahte domain tespit edilmedi.'
    });
  }

  document.getElementById('signals').innerHTML = sigs.length === 0
    ? '<div class="empty">Sinyal bulunamadı.</div>'
    : sigs.map(s => `
        <div class="sig-row">
          <div class="sig-dot" style="background:${s.dot}"></div>
          <div>
            <div class="sig-title">${s.title}</div>
            <div class="sig-desc">${s.desc}</div>
          </div>
        </div>`
      ).join('');

  // 8) Metin vurgulama
  document.getElementById('highlight-text').innerHTML =
    highlightRisks(body || subject, foundWords);
}