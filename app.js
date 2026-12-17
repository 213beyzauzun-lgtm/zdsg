// SUPABASE BAĞLANTISI
const SUPABASE_URL = "https://xojfsfewtoblpovvttzr.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_2yNGJq_PGsaz5hLKHZq_jQ_zKs0w7bk";

let supabaseClient = null;
if (window.supabase && SUPABASE_URL.startsWith("https://") && SUPABASE_PUBLISHABLE_KEY !== "BURAYA_PUBLISHABLE_KEY") {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
}

// SİTE İÇİ BİLDİRİM (TOAST)
function bildirimGoster(mesaj, tur = "bilgi", sure = 3200) {
  const alan = document.getElementById("toast-alani");
  if (!alan) {
    console.log(`[${tur}]`, mesaj);
    return;
  }

  const toast = document.createElement("div");
  toast.className = `toast ${tur}`;
  const ikon = tur === "basari" ? "✓" : (tur === "hata" ? "!" : "i");
  const ikonEl = document.createElement("span");
  ikonEl.textContent = ikon;
  const metinEl = document.createElement("span");
  metinEl.textContent = String(mesaj || "");
  toast.append(ikonEl, metinEl);

  alan.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("goster"));

  setTimeout(() => {
    toast.classList.remove("goster");
    setTimeout(() => toast.remove(), 260);
  }, sure);
}

// KULLANICI VE PANEL YÖNETİMİ
let aktifKullanici = null;

function kullaniciGorunenAdi(user) {
  if (!user) return "Kullanıcı";
  const m = user.user_metadata || {};
  const tamAd = ((m.kullanici_adi || "") + " " + (m.kullanici_soyadi || "")).trim();
  return tamAd || (user.email ? user.email.split("@")[0] : "Kullanıcı");
}

function authKartiAcikMi() {
  const kart = document.getElementById("auth-karti");
  return kart && kart.style.display === "block";
}

function menuAcKapat() {
  const menu = document.getElementById("hesap-menusu");
  const panelAcik =
    document.getElementById("bilgiler-paneli").style.display === "block" ||
    document.getElementById("ayarlar-paneli").style.display === "block" ||
    document.getElementById("yorumlar-paneli").style.display === "block";

  if (authKartiAcikMi() || panelAcik) {
    formKapat();
    panelleriKapat();
    menu.style.display = "block";
    return;
  }

  panelleriKapat();
  menu.style.display = (menu.style.display === "block") ? "none" : "block";
}

function panelAc(panelTuru) {
  document.getElementById("hesap-menusu").style.display = "none";
  formKapat();
  panelleriKapat();
  if (panelTuru === "bilgiler") {
    sosArayuzGuncelle();
    document.getElementById("bilgiler-paneli").style.display = "block";
  } else if (panelTuru === "yorumlar") {
    document.getElementById("yorumlar-paneli").style.display = "block";
    kullaniciYorumlariniYukle();
  } else if (panelTuru === "ayarlar") {
    const u = aktifKullanici;
    const m = (u && u.user_metadata) || {};
    const acil = acilKisiGetir();
    document.getElementById("ayar-ad").value = m.kullanici_adi || "";
    document.getElementById("ayar-soyad").value = m.kullanici_soyadi || "";
    document.getElementById("ayar-cinsiyet").value = m.cinsiyet || "Belirtmek istemiyorum";
    document.getElementById("ayar-acil-ad").value = acil.ad || "";
    document.getElementById("ayar-acil-tel").value = acil.tel || "";
    document.getElementById("ayarlar-paneli").style.display = "block";
  }
}

function panelleriKapat() {
  document.getElementById("bilgiler-paneli").style.display = "none";
  document.getElementById("yorumlar-paneli").style.display = "none";
  document.getElementById("ayarlar-paneli").style.display = "none";
}

function formAc(tur) {
  document.getElementById("hesap-menusu").style.display = "none";
  panelleriKapat();

  const kart = document.getElementById("auth-karti");
  const girisForm = document.getElementById("giris-formu");
  const kayitForm = document.getElementById("kayit-formu");
  const sekmeGiris = document.getElementById("sekme-giris");
  const sekmeKayit = document.getElementById("sekme-kayit");
  const baslik = document.getElementById("auth-baslik");
  const altMetin = document.getElementById("auth-alt-metin");

  kart.style.display = "block";

  if (tur === "giris") {
    girisForm.style.display = "flex";
    kayitForm.style.display = "none";
    sekmeGiris.classList.add("aktif");
    sekmeKayit.classList.remove("aktif");
    baslik.textContent = "Tekrar Hoş Geldin";
    altMetin.textContent = "Devam etmek için hesabına giriş yap.";
  } else {
    girisForm.style.display = "none";
    kayitForm.style.display = "flex";
    sekmeGiris.classList.remove("aktif");
    sekmeKayit.classList.add("aktif");
    baslik.textContent = "Hesap Oluştur";
    altMetin.textContent = "Güvenli rotaları puanlamak ve yorum yapmak için katıl.";
  }
}

function formKapat() {
  const kart = document.getElementById("auth-karti");
  if (kart) kart.style.display = "none";
}

function sifreGosterGizle(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const goster = input.type === "password";
  input.type = goster ? "text" : "password";
  if (btn) btn.textContent = goster ? "🙈" : "👁";
}

// Hesap alanı dışına tıklanınca açık menü/form/panelleri kapat
document.addEventListener("click", function (e) {
  const alan = document.getElementById("hesap-alani");
  if (!alan || alan.contains(e.target)) return;
  document.getElementById("hesap-menusu").style.display = "none";
  formKapat();
  panelleriKapat();
});

function hesapArayuzunuGuncelle(user) {
  aktifKullanici = user || null;
  const oturumDugmesi = document.getElementById("oturum-ac-dugmesi");
  const profilDairesi = document.getElementById("profil-daire");
  const girisYokMenusu = document.getElementById("giris-yok-menusu");
  const girisVarMenusu = document.getElementById("giris-var-menusu");

  if (user) {
    const metadata = user.user_metadata || {};
    const ad = metadata.kullanici_adi || "";
    const soyad = metadata.kullanici_soyadi || "";
    const tamAd = (ad + " " + soyad).trim();
    const basHarfler = ((ad.charAt(0) || "") + (soyad.charAt(0) || "")).toLocaleUpperCase("tr-TR");

    oturumDugmesi.style.display = "none";
    profilDairesi.style.display = "inline-block";
    profilDairesi.textContent = basHarfler || (user.email || "?").charAt(0).toLocaleUpperCase("tr-TR");

    girisYokMenusu.style.display = "none";
    girisVarMenusu.style.display = "block";

    document.getElementById("profil-adsoyad").textContent = tamAd || "Belirtilmemiş";
    document.getElementById("profil-email").textContent = user.email || "Belirtilmemiş";
    document.getElementById("profil-cinsiyet").textContent = metadata.cinsiyet || "Belirtilmemiş";
    document.getElementById("profil-gorunen-ad").textContent = tamAd || "Kullanıcı";
    document.getElementById("profil-email-ozet").textContent = user.email || "";
    document.getElementById("profil-buyuk-harfler").textContent = basHarfler || "?";
  } else {
    oturumDugmesi.style.display = "inline-block";
    profilDairesi.style.display = "none";
    profilDairesi.textContent = "";
    girisYokMenusu.style.display = "block";
    girisVarMenusu.style.display = "none";
    document.getElementById("hesap-menusu").style.display = "none";
    formKapat();
    panelleriKapat();
  }
  sosArayuzGuncelle();
}

async function profilGuncelle() {
  if (!supabaseClient || !aktifKullanici) return bildirimGoster("Önce giriş yapmalısınız.", "hata");
  const ad = document.getElementById("ayar-ad").value.trim();
  const soyad = document.getElementById("ayar-soyad").value.trim();
  const cinsiyet = document.getElementById("ayar-cinsiyet").value;
  const acilAd = document.getElementById("ayar-acil-ad").value.trim();
  const acilTel = document.getElementById("ayar-acil-tel").value.trim();

  if (!ad || !soyad) return bildirimGoster("Ad ve soyad boş bırakılamaz.", "hata");
  if (acilTel && telefonNormalize(acilTel).length < 10) {
    return bildirimGoster("Acil durum telefonu geçerli değil (Örn: 05XX XXX XX XX).", "hata");
  }

  const { data, error } = await supabaseClient.auth.updateUser({
    data: {
      kullanici_adi: ad,
      kullanici_soyadi: soyad,
      cinsiyet,
      acil_kisi_adi: acilAd,
      acil_kisi_tel: acilTel
    }
  });
  if (error) return bildirimGoster("Profil güncellenemedi: " + error.message, "hata");
  hesapArayuzunuGuncelle(data.user);
  bildirimGoster("Profil bilgileriniz güncellendi.", "basari");
  panelleriKapat();
}

async function cikisYap() {
  if (!supabaseClient) return bildirimGoster("Supabase bağlantısı kurulamadı.", "hata");
  const { error } = await supabaseClient.auth.signOut();
  if (error) bildirimGoster("Çıkış yapılamadı: " + error.message, "hata");
  else {
    try { localStorage.removeItem(ACIL_KISI_STORAGE_KEY); } catch (e) {}
    bildirimGoster("Oturumunuz kapatıldı.", "bilgi");
    hesapArayuzunuGuncelle(null);
  }
}

async function girisKontrol(event) {
  event.preventDefault();
  if (!supabaseClient) { bildirimGoster("Supabase bağlantısı kurulamadı.", "hata"); return false; }
  const email = document.getElementById("giris-email").value.trim();
  const sifre = document.getElementById("giris-sifre").value;
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password: sifre });
  if (error) bildirimGoster("Giriş yapılamadı: " + error.message, "hata");
  else {
    formKapat();
    hesapArayuzunuGuncelle(data.user);
    bildirimGoster(`Hoş geldin, ${kullaniciGorunenAdi(data.user)}!`, "basari");
  }
  return false;
}

async function kayitKontrol(event) {
  event.preventDefault();
  if (!supabaseClient) { bildirimGoster("Supabase bağlantısı kurulamadı.", "hata"); return false; }
  const ad = document.getElementById("kayit-ad").value.trim();
  const soyad = document.getElementById("kayit-soyad").value.trim();
  const email = document.getElementById("kayit-email").value.trim();
  const sifre = document.getElementById("kayit-sifre").value;
  const cinsiyet = document.getElementById("kayit-cinsiyet").value;

  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password: sifre,
    options: { data: { kullanici_adi: ad, kullanici_soyadi: soyad, cinsiyet } }
  });

  if (error) bildirimGoster("Kayıt yapılamadı: " + error.message, "hata");
  else if (data.session) {
    formKapat();
    bildirimGoster("Hesabınız oluşturuldu ve giriş yapıldı!", "basari");
  } else {
    formKapat();
    bildirimGoster("Kayıt alındı. E-posta doğrulaması için gelen kutunuzu kontrol edin.", "bilgi", 4500);
  }
  return false;
}

// ACİL DURUM (SOS), 30 SN GERİ SAYIM VE KONUM PAYLAŞIM
const ACIL_KISI_STORAGE_KEY = "guvenli_yol_acil_kisi_v1";
const SOS_SAYAC_BASLANGIC = 30;

let sosSayacTimer = null;
let sosKalanSaniye = SOS_SAYAC_BASLANGIC;
let sirenAktif = false;
let sirenAudioCtx = null;
let sirenOsc = null;
let sirenTimer = null;

function telefonNormalize(tel) {
  let rakam = String(tel || "").replace(/\D/g, "");
  if (rakam.startsWith("00")) rakam = rakam.slice(2);
  if (rakam.length === 11 && rakam.startsWith("0")) {
    rakam = "90" + rakam.slice(1);
  } else if (rakam.length === 10 && rakam.startsWith("5")) {
    rakam = "90" + rakam;
  }
  return rakam;
}

function acilKisiGetir() {
  if (aktifKullanici) {
    const m = aktifKullanici.user_metadata || {};
    if (m.acil_kisi_tel) {
      return { ad: m.acil_kisi_adi || "Acil Durum Kişisi", tel: m.acil_kisi_tel };
    }
    return { ad: "", tel: "" };
  }

  try {
    const kayit = JSON.parse(localStorage.getItem(ACIL_KISI_STORAGE_KEY) || "null");
    if (kayit && kayit.tel) return { ad: kayit.ad || "Acil Durum Kişisi", tel: kayit.tel };
  } catch (e) {}
  return { ad: "", tel: "" };
}

async function acilKisiKaydet(ad, tel) {
  const temizAd = String(ad || "").trim();
  const temizTel = String(tel || "").trim();

  if (supabaseClient && aktifKullanici) {
    const { data, error } = await supabaseClient.auth.updateUser({
      data: { acil_kisi_adi: temizAd, acil_kisi_tel: temizTel }
    });
    if (!error && data && data.user) {
      aktifKullanici = data.user;
    }
  } else {
    try {
      localStorage.setItem(ACIL_KISI_STORAGE_KEY, JSON.stringify({ ad: temizAd, tel: temizTel }));
    } catch (e) {}
  }

  sosArayuzGuncelle();
}

function sosArayuzGuncelle() {
  const acil = acilKisiGetir();
  const ozetMetin = acil.tel
    ? `${acil.ad || "Acil Kişi"} (${acil.tel})`
    : "Henüz kayıtlı kişi yok";

  const sosOzet = document.getElementById("sos-kisi-ozet");
  if (sosOzet) sosOzet.textContent = ozetMetin;

  const profilAcil = document.getElementById("profil-acil-kisi");
  if (profilAcil) profilAcil.textContent = acil.tel ? ozetMetin : "Belirtilmemiş";
}

function konumLinkiOlustur() {
  if (Number.isFinite(guncelEnlem) && Number.isFinite(guncelBoylam)) {
    return `https://maps.google.com/?q=${guncelEnlem.toFixed(6)},${guncelBoylam.toFixed(6)}`;
  }
  return null;
}

async function konumPaylasGenel() {
  const link = konumLinkiOlustur();
  if (!link) {
    bildirimGoster("Konumunuz henüz alınamadı. GPS iznini kontrol edin.", "hata");
    if (gpsTakipId === null) gpsTakibiniBaslat();
    return;
  }

  const metin = `Şu anki konumum: ${link}`;

  if (navigator.share) {
    try {
      await navigator.share({ title: "Konumum", text: metin, url: link });
      return;
    } catch (e) {
      if (e && e.name === "AbortError") return;
    }
  }

  try {
    await navigator.clipboard.writeText(link);
    bildirimGoster("Konum linki panoya kopyalandı.", "basari");
  } catch (e) {
    window.prompt("Konum linkini kopyalamak için Ctrl+C / basılı tutun:", link);
  }
}

function sesMotorunuHazirla() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    if (!sirenAudioCtx || sirenAudioCtx.state === "closed") {
      sirenAudioCtx = new AudioCtx();
    }
    if (sirenAudioCtx.state === "suspended") {
      sirenAudioCtx.resume().catch(() => {});
    }
  } catch (e) {}
}

function sosSayacDurdur(etiketMetni = "Dokunarak sireni başlat") {
  if (sosSayacTimer) {
    clearInterval(sosSayacTimer);
    sosSayacTimer = null;
  }
  const sayacEl = document.getElementById("sos-siren-sayac");
  if (sayacEl && !sirenAktif) {
    sayacEl.textContent = etiketMetni;
  }
}

function sosSayacBaslat() {
  sosSayacDurdur();
  if (sirenAktif) {
    sirenButonGorunumuGuncelle();
    return;
  }

  sosKalanSaniye = SOS_SAYAC_BASLANGIC;
  const sayacEl = document.getElementById("sos-siren-sayac");
  if (sayacEl) sayacEl.textContent = `${sosKalanSaniye} sn içinde otomatik çalacak`;

  sosSayacTimer = setInterval(() => {
    sosKalanSaniye -= 1;
    if (sosKalanSaniye <= 0) {
      sosSayacDurdur();
      if (!sirenAktif) sirenBaslat();
      return;
    }
    if (sayacEl) sayacEl.textContent = `${sosKalanSaniye} sn içinde otomatik çalacak`;
  }, 1000);
}

function sirenButonGorunumuGuncelle() {
  const btn = document.getElementById("sos-siren-btn");
  const metinEl = document.getElementById("sos-siren-metin");
  const sayacEl = document.getElementById("sos-siren-sayac");
  const sosBtn = document.getElementById("sos-btn");

  if (sirenAktif) {
    if (btn) btn.classList.add("aktif");
    if (metinEl) metinEl.textContent = "Sireni Durdur";
    if (sayacEl) sayacEl.textContent = "Siren aktif — durdurmak için dokunun";
    if (sosBtn) sosBtn.classList.add("siren-caliyor");
  } else {
    if (btn) btn.classList.remove("aktif");
    if (metinEl) metinEl.textContent = "Siren Çal";
    if (sosBtn) sosBtn.classList.remove("siren-caliyor");
  }
}

function sirenDurdur() {
  sirenAktif = false;
  if (sirenTimer) {
    clearInterval(sirenTimer);
    sirenTimer = null;
  }
  if (sirenOsc) {
    try { sirenOsc.stop(); sirenOsc.disconnect(); } catch (e) {}
    sirenOsc = null;
  }
  if (sirenAudioCtx) {
    try { sirenAudioCtx.close(); } catch (e) {}
    sirenAudioCtx = null;
  }
  sirenButonGorunumuGuncelle();
  const sayacEl = document.getElementById("sos-siren-sayac");
  if (sayacEl) sayacEl.textContent = "Siren durduruldu";
}

function sirenBaslat() {
  sosSayacDurdur();
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    return bildirimGoster("Tarayıcınız sesli siren özelliğini desteklemiyor.", "hata");
  }

  try {
    if (!sirenAudioCtx || sirenAudioCtx.state === "closed") {
      sirenAudioCtx = new AudioCtx();
    }
    if (sirenAudioCtx.state === "suspended") {
      sirenAudioCtx.resume().catch(() => {});
    }

    sirenOsc = sirenAudioCtx.createOscillator();
    const gain = sirenAudioCtx.createGain();

    sirenOsc.type = "sawtooth";
    sirenOsc.frequency.setValueAtTime(700, sirenAudioCtx.currentTime);
    gain.gain.setValueAtTime(0.55, sirenAudioCtx.currentTime);

    sirenOsc.connect(gain);
    gain.connect(sirenAudioCtx.destination);
    sirenOsc.start();

    let yuksek = true;
    sirenTimer = setInterval(() => {
      if (!sirenAudioCtx || !sirenOsc) return;
      const now = sirenAudioCtx.currentTime;
      sirenOsc.frequency.cancelScheduledValues(now);
      sirenOsc.frequency.setValueAtTime(sirenOsc.frequency.value, now);
      sirenOsc.frequency.linearRampToValueAtTime(yuksek ? 1400 : 650, now + 0.32);
      yuksek = !yuksek;
    }, 350);

    sirenAktif = true;
    sirenButonGorunumuGuncelle();
  } catch (e) {
    sirenDurdur();
    bildirimGoster("Siren başlatılamadı. Telefonunuzun ses ayarlarını kontrol edin.", "hata");
  }
}

function sirenAcKapat() {
  if (sirenAktif) sirenDurdur();
  else sirenBaslat();
}

window.addEventListener("pagehide", () => {
  sosSayacDurdur();
  sirenDurdur();
});

function sosModalAc() {
  sesMotorunuHazirla();
  sosArayuzGuncelle();
  const acil = acilKisiGetir();
  document.getElementById("sos-ad-input").value = acil.ad || "";
  document.getElementById("sos-tel-input").value = acil.tel || "";
  document.getElementById("sos-kisi-form").style.display = "none";
  document.getElementById("sos-modal-arka").style.display = "block";

  if (sirenAktif) {
    sosSayacDurdur();
    sirenButonGorunumuGuncelle();
  } else {
    sosSayacBaslat();
  }
}

function sosModalKapat() {
  sosSayacDurdur();
  document.getElementById("sos-modal-arka").style.display = "none";
}

function sosKisiFormAcKapat() {
  sosSayacDurdur("Geri sayım durduruldu");
  const form = document.getElementById("sos-kisi-form");
  form.style.display = (form.style.display === "block") ? "none" : "block";
}

async function sosKisiKaydetButonu() {
  sosSayacDurdur("Geri sayım durduruldu");
  const ad = document.getElementById("sos-ad-input").value.trim();
  const tel = document.getElementById("sos-tel-input").value.trim();
  if (telefonNormalize(tel).length < 10) {
    return bildirimGoster("Geçerli bir telefon numarası girin (Örn: 05XX XXX XX XX).", "hata");
  }
  await acilKisiKaydet(ad || "Acil Durum Kişisi", tel);
  document.getElementById("sos-kisi-form").style.display = "none";
  bildirimGoster("Acil durum kişisi kaydedildi.", "basari");
}

function sosWhatsAppGonder() {
  sosSayacDurdur("Geri sayım durduruldu");
  const acil = acilKisiGetir();
  const numara = telefonNormalize(acil.tel);
  if (numara.length < 10) {
    document.getElementById("sos-kisi-form").style.display = "block";
    document.getElementById("sos-tel-input").focus();
    return bildirimGoster("Önce acil durum kişisinin numarasını kaydedin.", "hata");
  }

  const konumLinki = konumLinkiOlustur();
  const mesaj = konumLinki
    ? `ACİL DURUM! Yardıma ihtiyacım var. Şu anki konumum: ${konumLinki}`
    : `ACİL DURUM! Yardıma ihtiyacım var. (GPS konumum henüz alınamadı, lütfen beni ara.)`;

  window.open(`https://wa.me/${numara}?text=${encodeURIComponent(mesaj)}`, "_blank", "noopener");
}

function guvendeyimGonder() {
  const acil = acilKisiGetir();
  const numara = telefonNormalize(acil.tel);
  if (numara.length < 10) {
    sosModalAc();
    sosSayacDurdur("Geri sayım durduruldu");
    document.getElementById("sos-kisi-form").style.display = "block";
    return bildirimGoster("Önce acil durum kişisinin numarasını kaydedin.", "hata");
  }

  const konumLinki = konumLinkiOlustur();
  const mesaj = konumLinki
    ? `Hedefime ulaştım, güvendeyim. Konumum: ${konumLinki}`
    : `Hedefime ulaştım, güvendeyim.`;

  window.open(`https://wa.me/${numara}?text=${encodeURIComponent(mesaj)}`, "_blank", "noopener");
}

function vardimBildir() {
  const acil = acilKisiGetir();
  if (telefonNormalize(acil.tel).length < 10) {
    sosModalAc();
    sosSayacDurdur("Geri sayım durduruldu");
    document.getElementById("sos-kisi-form").style.display = "block";
    return bildirimGoster("Vardım mesajı için önce acil durum kişisi kaydedin.", "hata");
  }
  guvendeyimGonder();
  rotayiIptalEt();
}

// YORUM VE PUANLAMA
let seciliIsletmePuani = 0;
let seciliGuvenlikPuani = 0;
let secilenYorumMekani = null;
let sonTiklananYolKonum = null;

function kalkanSvg() {
  return '<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M12 1.8 21 5v7.2c0 6-3.8 10.7-9 13.8-5.2-3.1-9-7.8-9-13.8V5z"/></svg>';
}

function htmlGuvenli(metin) {
  return String(metin ?? "").replace(/[&<>"']/g, karakter => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[karakter]));
}

function yolKimligi(yol) {
  const hamIsim = String((yol && yol.isim) || "").trim();
  const kucuk = hamIsim.toLocaleLowerCase("tr-TR");
  const isimsizMi = !hamIsim || kucuk === "isimsiz" || kucuk === "isimsiz sokak" || kucuk === "isimsiz yol" || kucuk === "belirtilmemiş";
  if (!isimsizMi) {
    return "yol_" + kucuk.replace(/\s+/g, "_").slice(0, 100);
  }
  if (yol && (yol.osm_id || yol.id)) return "yol_" + String(yol.osm_id || yol.id);
  const ilk = (yol && yol.koordinatlar && yol.koordinatlar[0]) || [0, 0];
  return `yol_nokta_${Number(ilk[0]).toFixed(5)}_${Number(ilk[1]).toFixed(5)}`;
}

function mekanKimligi(yer) {
  if (yer && yer._tur === "yol") return yolKimligi(yer);
  return String(yer.osm_id || yer.id || (Number(yer.lat).toFixed(6) + "_" + Number(yer.lon).toFixed(6)));
}

function kategoriIkonuBul(yer) {
  const metin = `${yer.kategori || ""} ${yer.isim || ""}`.toLocaleLowerCase("tr-TR");

  if (/eczane|pharmacy|sağlık|saglik|hastane|klinik|doktor|diş|dis|veteriner|medikal/.test(metin)) return "➕";
  if (/kafe|cafe|kahve|coffee|çay|cay|pastane|bakery|fırın|firin/.test(metin)) return "☕";
  if (/restoran|lokanta|restaurant|yemek|fast_food|burger|pizza|pide|döner|doner|kebap|tost|büfe|bufe|köfte|kofte/.test(metin)) return "🍽";
  if (/market|süpermarket|supermarket|bakkal|manav|kasap|bütçe|şok|sok|bim|a101|migros|tekel/.test(metin)) return "🛒";
  if (/okul|lise|kolej|üniversite|universite|eğitim|egitim|kurs|kreş|kres|anaokulu|kütüphane/.test(metin)) return "🎓";
  if (/cami|mosque|ibadet|kilise/.test(metin)) return "🕌";
  if (/banka|atm|döviz|doviz/.test(metin)) return "💳";
  if (/otel|hotel|pansiyon|hostel|yurt/.test(metin)) return "🏨";
  if (/park|bahçe|bahce|spor|gym|fitness|halı saha/.test(metin)) return "🌳";
  if (/kuaför|kuafor|berber|güzellik|guzellik|spa|masaj/.test(metin)) return "✂";
  if (/benzin|akaryakıt|petrol|istasyon|fuel|oto|tamir|servis|lastik/.test(metin)) return "⛽";
  if (/giyim|mağaza|magaza|butik|ayakkabı|ayakkabi|avm|alışveriş|alisveris/.test(metin)) return "🛍";
  if (/polis|karakol|jandarma|itfaiye|zabıta|belediye/.test(metin)) return "🛡";
  if (/sinema|tiyatro|müze|muze|kültür|kultur/.test(metin)) return "🎭";
  return "●";
}

function yildizlariOlustur(kapsayiciId, tur) {
  const kapsayici = document.getElementById(kapsayiciId);
  kapsayici.innerHTML = "";
  for (let i = 1; i <= 5; i++) {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", tur === "isletme" ? i + " yıldız" : i + " kalkan");
    if (tur === "isletme") b.textContent = "★";
    else b.innerHTML = kalkanSvg();
    b.onclick = () => {
      if (tur === "isletme") seciliIsletmePuani = i;
      else seciliGuvenlikPuani = i;
      [...kapsayici.children].forEach((el, index) => el.classList.toggle("secili", index < i));
    };
    kapsayici.appendChild(b);
  }
}

async function yorumPaneliniAc() {
  if (!secilenYorumMekani) return;
  const yolMu = secilenYorumMekani._tur === "yol";

  document.getElementById("yorum-modal-arka").style.display = "block";
  document.getElementById("yorum-modal-baslik").textContent = yolMu
    ? "Sokak / Cadde güvenlik değerlendirmesi"
    : "İşletme değerlendirmesi";
  document.getElementById("yorum-mekan-adi").textContent = yolMu
    ? `🛣 ${secilenYorumMekani.isim || "İsimsiz Yol"} (${secilenYorumMekani.tur || "Sokak"})`
    : (secilenYorumMekani.isim || "İşletme");
  document.getElementById("isletme-puan-alani").style.display = yolMu ? "none" : "block";
  document.getElementById("yorum-metni").placeholder = yolMu
    ? "Bu sokak/caddenin aydınlatması, yaya yoğunluğu ve güvenliği hakkındaki gözlemlerinizi yazın (10-1000 karakter)."
    : "Deneyiminizi ve çevreyle ilgili gözlemlerinizi yazın (10-1000 karakter).";

  document.getElementById("yorum-liste").textContent = "Yorumlar yükleniyor...";
  document.getElementById("yorum-metni").value = "";
  seciliIsletmePuani = 0;
  seciliGuvenlikPuani = 0;
  yildizlariOlustur("isletme-yildizlari", "isletme");
  yildizlariOlustur("guvenlik-yildizlari", "guvenlik");
  await isletmeYorumlariniYukle();
}

function yorumModalKapat() {
  document.getElementById("yorum-modal-arka").style.display = "none";
}

async function yorumSil(yorumId) {
  if (!supabaseClient || !aktifKullanici) {
    return bildirimGoster("Yorum silmek için önce giriş yapmalısınız.", "hata");
  }
  if (!yorumId) return;
  if (!confirm("Bu değerlendirmeyi silmek istediğinize emin misiniz?")) return;

  const { error } = await supabaseClient
    .from("isletme_yorumlari")
    .delete()
    .eq("id", yorumId)
    .eq("user_id", aktifKullanici.id);

  if (error) {
    bildirimGoster("Yorum silinemedi: " + error.message, "hata");
    console.error("Yorum silme hatası:", error.message);
    return;
  }

  bildirimGoster("Değerlendirmeniz silindi.", "basari");
  await tumGuvenlikPuanlariniYukle();

  const yorumModalAcik = document.getElementById("yorum-modal-arka")?.style.display === "block";
  if (yorumModalAcik && secilenYorumMekani) {
    await isletmeYorumlariniYukle();
    await isletmePuanOzetiniYukle();
  }

  const yorumlarPanelAcik = document.getElementById("yorumlar-paneli")?.style.display === "block";
  if (yorumlarPanelAcik) {
    await kullaniciYorumlariniYukle();
  }
}

async function isletmeYorumlariniYukle() {
  if (!supabaseClient || !secilenYorumMekani) {
    document.getElementById("yorum-liste").textContent = "Yorumları görmek için bağlantı kurulmalıdır.";
    return;
  }
  const yolMu = secilenYorumMekani._tur === "yol";
  const id = mekanKimligi(secilenYorumMekani);
  const { data, error } = await supabaseClient.from("isletme_yorumlari")
    .select("id, place_name, user_id, user_name, rating, safety_rating, comment, created_at")
    .eq("place_id", id).order("created_at", { ascending: false }).limit(30);
  if (error) {
    document.getElementById("yorum-liste").textContent =
      "Yorumlar yüklenemedi. Supabase SQL kurulumunu ve RLS izinlerini kontrol edin.";
    console.error("Yorum yükleme hatası:", error.message);
    return;
  }
  if (!data.length) {
    document.getElementById("yorum-liste").textContent = yolMu
      ? "Bu sokak/cadde için henüz güvenlik değerlendirmesi yok. İlk yorumu siz yapabilirsiniz."
      : "Bu işletme için henüz değerlendirme yok. İlk yorumu siz yapabilirsiniz.";
    return;
  }
  const ort = (alan) => (data.reduce((top, y) => top + Number(y[alan]), 0) / data.length).toFixed(1);
  const liste = document.getElementById("yorum-liste");
  liste.innerHTML = yolMu
    ? `<p class="yildiz-ozet" style="color:#23845a">🛡 ${ort("safety_rating")}/5 sokak güvenliği · ${data.length} değerlendirme</p>`
    : `<p class="yildiz-ozet">★ ${ort("rating")} işletme · 🛡 ${ort("safety_rating")} güvenlik · ${data.length} değerlendirme</p>`;

  data.forEach(y => {
    const kart = document.createElement("article");
    kart.className = "yorum-karti";
    const tarih = new Date(y.created_at).toLocaleDateString("tr-TR");

    const ust = document.createElement("div");
    ust.className = "yorum-ust";
    const yazar = document.createElement("div");
    yazar.className = "yorum-yazar";
    yazar.textContent = y.user_name || "Kullanıcı";
    ust.appendChild(yazar);

    if (aktifKullanici && y.user_id === aktifKullanici.id) {
      const silBtn = document.createElement("button");
      silBtn.type = "button";
      silBtn.className = "yorum-sil-btn";
      silBtn.textContent = "Sil";
      silBtn.onclick = () => yorumSil(y.id);
      ust.appendChild(silBtn);
    }

    const baslik = document.createElement("div");
    baslik.className = "yildiz-ozet";
    if (yolMu) {
      baslik.style.color = "#23845a";
      baslik.textContent = `🛡 ${y.safety_rating}/5 güvenlik`;
    } else {
      baslik.textContent = `★ ${y.rating}/5 işletme  ·  🛡 ${y.safety_rating}/5 güvenlik`;
    }
    const yorum = document.createElement("p");
    yorum.textContent = y.comment;
    const meta = document.createElement("div");
    meta.className = "yorum-meta";
    meta.textContent = tarih;
    kart.append(ust, baslik, yorum, meta);
    liste.appendChild(kart);
  });
}

async function yorumGonder() {
  if (!supabaseClient || !aktifKullanici) {
    bildirimGoster("Yorum yapmak için önce giriş yapmalısınız.", "hata");
    return;
  }
  if (!secilenYorumMekani) return;
  const yolMu = secilenYorumMekani._tur === "yol";
  const comment = document.getElementById("yorum-metni").value.trim();

  if (yolMu) {
    if (seciliGuvenlikPuani < 1)
      return bildirimGoster("Lütfen 1-5 arası güvenlik kalkanı seçin.", "hata");
  } else {
    if (seciliIsletmePuani < 1 || seciliGuvenlikPuani < 1)
      return bildirimGoster("Lütfen işletme ve güvenlik için ayrı ayrı puan seçin.", "hata");
  }

  if (comment.length < 10 || comment.length > 1000)
    return bildirimGoster("Yorumunuz 10 ile 1000 karakter arasında olmalıdır.", "hata");

  const payload = {
    place_id: mekanKimligi(secilenYorumMekani),
    place_name: String(secilenYorumMekani.isim || (yolMu ? "İsimsiz Sokak" : "İşletme")).slice(0, 160),
    user_id: aktifKullanici.id,
    user_name: kullaniciGorunenAdi(aktifKullanici).slice(0, 100),
    rating: yolMu ? seciliGuvenlikPuani : seciliIsletmePuani,
    safety_rating: seciliGuvenlikPuani,
    comment
  };
  const { error } = await supabaseClient.from("isletme_yorumlari")
    .upsert(payload, { onConflict: "place_id,user_id" });
  if (error) {
    bildirimGoster("Yorum kaydedilemedi: " + error.message, "hata");
    return;
  }
  bildirimGoster("Değerlendirmeniz kaydedildi.", "basari");
  document.getElementById("yorum-metni").value = "";

  await tumGuvenlikPuanlariniYukle();
  await isletmeYorumlariniYukle();
  await isletmePuanOzetiniYukle();
}

async function kullaniciYorumlariniYukle() {
  const alan = document.getElementById("yorum-bilgi");
  if (!supabaseClient || !aktifKullanici) {
    alan.textContent = "Yorumlarınızı görmek için giriş yapmalısınız.";
    return;
  }
  const { data, error } = await supabaseClient.from("isletme_yorumlari")
    .select("id, place_id, place_name, rating, safety_rating, comment, created_at")
    .eq("user_id", aktifKullanici.id).order("created_at", { ascending: false }).limit(50);
  if (error) {
    alan.textContent = "Yorumlar yüklenemedi. Supabase tablo ve RLS ayarlarını kontrol edin.";
    console.error(error.message);
    return;
  }
  alan.innerHTML = "";
  if (!data.length) { alan.textContent = "Henüz yorum yapmadınız."; return; }
  data.forEach(y => {
    const yolMu = String(y.place_id || "").startsWith("yol_");
    const kart = document.createElement("article");
    kart.className = "yorum-karti";

    const ust = document.createElement("div");
    ust.className = "yorum-ust";
    const baslik = document.createElement("strong");
    baslik.textContent = yolMu ? `🛣 ${y.place_name}` : y.place_name;
    const silBtn = document.createElement("button");
    silBtn.type = "button";
    silBtn.className = "yorum-sil-btn";
    silBtn.textContent = "Sil";
    silBtn.onclick = () => yorumSil(y.id);
    ust.append(baslik, silBtn);

    const puan = document.createElement("div");
    puan.className = "yildiz-ozet";
    if (yolMu) {
      puan.style.color = "#23845a";
      puan.textContent = `🛡 ${y.safety_rating}/5 sokak güvenliği`;
    } else {
      puan.textContent = `★ ${y.rating}/5 işletme · 🛡 ${y.safety_rating}/5 güvenlik`;
    }
    const yorum = document.createElement("p");
    yorum.textContent = y.comment;
    const tarih = document.createElement("div");
    tarih.className = "yorum-meta";
    tarih.textContent = new Date(y.created_at).toLocaleDateString("tr-TR");
    kart.append(ust, puan, yorum, tarih);
    alan.appendChild(kart);
  });
}

async function isletmePuanOzetiniYukle() {
  const alan = document.getElementById("popup-puan-ozet");
  const yorumAlan = document.getElementById("popup-son-yorumlar");
  if (!alan || !secilenYorumMekani) return;
  if (!supabaseClient) {
    alan.textContent = "Puanları görmek için Supabase bağlantısı gerekli.";
    return;
  }
  const yolMu = secilenYorumMekani._tur === "yol";
  const { data, error } = await supabaseClient.from("isletme_yorumlari")
    .select("user_name, rating, safety_rating, comment, created_at")
    .eq("place_id", mekanKimligi(secilenYorumMekani))
    .order("created_at", { ascending: false }).limit(5000);
  if (error) {
    alan.textContent = "Değerlendirmeler şu anda yüklenemedi.";
    console.error("Puan özeti:", error.message);
    return;
  }
  if (!data.length) {
    alan.textContent = "Henüz puanlama yok · İlk değerlendirmeyi siz yapın.";
    if (yorumAlan) yorumAlan.textContent = "Henüz yorum yapılmamış.";
    return;
  }
  const avg = key => (data.reduce((sum, row) => sum + Number(row[key]), 0) / data.length).toFixed(1);
  alan.innerHTML = yolMu
    ? `<span class="kalkan-ozet">🛡 ${avg("safety_rating")}/5 güvenlik</span><br><small>${data.length} toplam değerlendirme</small>`
    : `<span>★ ${avg("rating")}/5 işletme</span><br><span class="kalkan-ozet">🛡 ${avg("safety_rating")}/5 güvenlik</span><br><small>${data.length} toplam değerlendirme</small>`;
  if (yorumAlan) {
    yorumAlan.innerHTML = "";
    data.slice(0, 3).forEach(row => {
      const item = document.createElement("div");
      item.className = "popup-yorum";
      const yazar = document.createElement("strong");
      yazar.textContent = row.user_name || "Kullanıcı";
      const txt = document.createElement("span");
      txt.textContent = row.comment;
      const meta = document.createElement("small");
      meta.textContent = yolMu
        ? `🛡 ${row.safety_rating}/5 güvenlik · ${new Date(row.created_at).toLocaleDateString("tr-TR")}`
        : `★ ${row.rating}/5 · 🛡 ${row.safety_rating}/5 · ${new Date(row.created_at).toLocaleDateString("tr-TR")}`;
      item.append(yazar, txt, meta);
      yorumAlan.appendChild(item);
    });
  }
}

// OTURUM BAŞLATMA
if (supabaseClient) {
  supabaseClient.auth.getSession().then(({ data, error }) => {
    if (error) { hesapArayuzunuGuncelle(null); return; }
    hesapArayuzunuGuncelle(data.session ? data.session.user : null);
  });
  supabaseClient.auth.onAuthStateChange((event, session) => {
    hesapArayuzunuGuncelle(session ? session.user : null);
  });
} else {
  hesapArayuzunuGuncelle(null);
}

// HARİTA KURULUMU (Standart OpenStreetMap)
const map = L.map("map", { zoomControl: false }).setView([37.7500, 29.0950], 14);
L.control.zoom({ position: "bottomright" }).addTo(map);

const temelHarita = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  updateWhenZooming: false,
  keepBuffer: 3
});
temelHarita.addTo(map);

map.createPane("yollarKatmani");
map.getPane("yollarKatmani").style.zIndex = 350;

let kulkonum = null;
let gidilecek = null;
let aktifHedefBilgisi = null;
let rotaKatmanlari = [];
let sonPuanliRotalar = [];
let onizlenenRotaIndeksi = 0;
let navigasyonModu = false;
let aktifRotaKoordinatlari = [];
let aktifNavAnaliz = null;
let sonYenidenRotaZamani = 0;
let yenidenRotaHesaplaniyor = false;
let yollarListesi = [];
let yolCizgileri = [];
let yerlerListesi = [];
let isletmeNoktalari = [];
let guncelEnlem = null;
let guncelBoylam = null;
let guvenlikPuanHaritasi = {};
let rotaIstekId = 0;

// GECE / GÜNDÜZ MODU (CSS filtresi ile)
const TEMA_STORAGE_KEY = "guvenli_yol_tema_v1";
let geceModuAktif = false;

function temaUygula(geceMi) {
  geceModuAktif = Boolean(geceMi);
  document.body.classList.toggle("gece-modu", geceModuAktif);

  const temaBtn = document.getElementById("tema-btn");
  if (temaBtn) {
    temaBtn.textContent = geceModuAktif ? "☀️" : "🌙";
    temaBtn.title = geceModuAktif ? "Gündüz Moduna Geç" : "Gece Moduna Geç";
  }

  try { localStorage.setItem(TEMA_STORAGE_KEY, geceModuAktif ? "gece" : "gunduz"); } catch (e) {}
  if (yolCizgileri.length) yolStilleriniGuncelle();
}

function geceModuDegistir() {
  temaUygula(!geceModuAktif);
}

(function temaBaslat() {
  let kayitli = null;
  try { kayitli = localStorage.getItem(TEMA_STORAGE_KEY); } catch (e) {}
  if (kayitli === "gece") temaUygula(true);
  else if (kayitli === "gunduz") temaUygula(false);
  else {
    const saat = new Date().getHours();
    temaUygula(saat >= 20 || saat < 6);
  }
})();

function konumaOdaklan() {
  if (kulkonum && Number.isFinite(guncelEnlem) && Number.isFinite(guncelBoylam)) {
    map.setView([guncelEnlem, guncelBoylam], Math.max(map.getZoom(), 16), { animate: true });
  } else {
    gpsDurumMesaji("Konumunuz henüz alınamadı. GPS iznini kontrol edin.");
    if (gpsTakipId === null) gpsTakibiniBaslat();
  }
}

// SAKİN VE FERAH HARİTA STİLLERİ
function yolStiliHesapla(yol) {
  const anaCaddeMi = (yol.tur === "Ana Cadde");
  const puan = guvenlikPuanHaritasi[yolKimligi(yol)];

  if (Number.isFinite(puan)) {
    if (puan < 2.5) {
      return {
        color: "#dc2626",
        weight: anaCaddeMi ? 6 : 5,
        opacity: 0.45,
        dashArray: "7, 7"
      };
    }
    if (puan >= 4.0) {
      return {
        color: "#16a34a",
        weight: anaCaddeMi ? 6 : 5,
        opacity: 0.40,
        dashArray: null
      };
    }
    return {
      color: "#d97706",
      weight: anaCaddeMi ? 5 : 4,
      opacity: 0.28,
      dashArray: null
    };
  }

  return {
    color: geceModuAktif ? "#94a3b8" : "#475569",
    weight: anaCaddeMi ? 10 : 8,
    opacity: 0,
    dashArray: null
  };
}

function yolTooltipMetni(yol) {
  const puan = guvenlikPuanHaritasi[yolKimligi(yol)];
  let puanSatiri = `<br><span style="color:#8792a2">Puanlamak için dokunun</span>`;
  if (Number.isFinite(puan)) {
    if (puan < 2.5) {
      puanSatiri = `<br><span style="color:#dc2626;font-weight:700;">⚠ ${puan.toFixed(1)}/5 riskli sokak</span>`;
    } else if (puan >= 4.0) {
      puanSatiri = `<br><span class="kalkan-ozet">🛡 ${puan.toFixed(1)}/5 güvenli sokak</span>`;
    } else {
      puanSatiri = `<br><span class="kalkan-ozet">🛡 ${puan.toFixed(1)}/5 güvenlik</span>`;
    }
  }
  return `<div><strong>${htmlGuvenli(yol.isim || "İsimsiz Sokak")}</strong><br><span style="color:var(--muted)">${htmlGuvenli(yol.tur || "Sokak")}</span>${puanSatiri}</div>`;
}

function yolStilleriniGuncelle() {
  yolCizgileri.forEach(({ cizgi, yol }) => {
    cizgi.setStyle(yolStiliHesapla(yol));
    cizgi.setTooltipContent(yolTooltipMetni(yol));
  });
}

async function tumGuvenlikPuanlariniYukle() {
  if (!supabaseClient) return;
  const { data, error } = await supabaseClient
    .from("isletme_yorumlari")
    .select("place_id, safety_rating");
  if (error || !data) return;

  const toplamlar = {};
  data.forEach(row => {
    if (!toplamlar[row.place_id]) toplamlar[row.place_id] = { top: 0, adet: 0 };
    toplamlar[row.place_id].top += Number(row.safety_rating);
    toplamlar[row.place_id].adet += 1;
  });

  guvenlikPuanHaritasi = {};
  Object.keys(toplamlar).forEach(id => {
    guvenlikPuanHaritasi[id] = toplamlar[id].top / toplamlar[id].adet;
  });

  yolStilleriniGuncelle();
}
tumGuvenlikPuanlariniYukle();

// MESAFE VE YAKINLIK HESAPLARI
function mesafeHesapla(lat1, lon1, lat2, lon2) {
  if (![lat1, lon1, lat2, lon2].every(v => Number.isFinite(Number(v)))) return 9999;
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function noktaYolaYakinMi(pt, koordinatlar, maxKm) {
  if (!koordinatlar || !koordinatlar.length) return false;
  const [pLat, pLon] = pt;
  const cosLat = Math.cos(pLat * Math.PI / 180);
  const latTol = maxKm / 111;
  const lonTol = maxKm / (111 * Math.max(0.2, cosLat));

  if (koordinatlar.length === 1) {
    return mesafeHesapla(pLat, pLon, koordinatlar[0][0], koordinatlar[0][1]) <= maxKm;
  }

  for (let i = 0; i < koordinatlar.length - 1; i++) {
    const [aLat, aLon] = koordinatlar[i];
    const [bLat, bLon] = koordinatlar[i + 1];

    if (pLat < Math.min(aLat, bLat) - latTol || pLat > Math.max(aLat, bLat) + latTol) continue;
    if (pLon < Math.min(aLon, bLon) - lonTol || pLon > Math.max(aLon, bLon) + lonTol) continue;

    const dx = bLat - aLat;
    const dy = (bLon - aLon) * cosLat;
    const uzunlukKare = dx * dx + dy * dy;

    let t = 0;
    if (uzunlukKare > 0) {
      t = ((pLat - aLat) * dx + (pLon - aLon) * cosLat * dy) / uzunlukKare;
      t = Math.max(0, Math.min(1, t));
    }

    const projLat = aLat + t * dx;
    const projLon = aLon + t * (bLon - aLon);
    if (mesafeHesapla(pLat, pLon, projLat, projLon) <= maxKm) return true;
  }
  return false;
}

function yurumeTahminiDakika(km) {
  return Math.max(1, Math.round((km * 1.30 / 4.8) * 60));
}

// GÖRÜNEN İŞLETMELER LİSTESİ (KÜÇÜLTÜLEBİLİR)
let gorunenListeAcik = true;

function isletmeListesiniAc() {
  gorunenListeAcik = true;
  gorunenIsletmeleriGuncelle();
}

function gorunenIsletmeleriGuncelle() {
  const panel = document.getElementById("gorunen-isletmeler");
  const acBtn = document.getElementById("gorunen-ac-btn");
  const liste = document.getElementById("gorunen-liste");
  if (!panel || !liste || !yerlerListesi.length) return;

  panel.style.display = "none";
  if (acBtn) acBtn.style.display = "none";

  if (navigasyonModu || map.getZoom() < 16) return;

  if (!gorunenListeAcik) {
    if (acBtn) acBtn.style.display = "inline-flex";
    return;
  }

  const bounds = map.getBounds();
  const center = map.getCenter();
  const items = yerlerListesi
    .filter(y => Number.isFinite(Number(y.lat)) && Number.isFinite(Number(y.lon)) &&
      bounds.contains([Number(y.lat), Number(y.lon)]))
    .map(y => ({ yer: y, km: mesafeHesapla(center.lat, center.lng, Number(y.lat), Number(y.lon)) }))
    .sort((a, b) => a.km - b.km);

  panel.style.display = "block";
  document.getElementById("gorunen-sayi").textContent = `${items.length} işletme · en yakındaki 6 tanesi`;
  liste.innerHTML = "";
  if (!items.length) {
    const bos = document.createElement("p");
    bos.className = "gorunen-bos";
    bos.textContent = "Bu harita alanında kayıtlı işletme bulunamadı.";
    liste.appendChild(bos);
    return;
  }
  items.slice(0, 6).forEach(({ yer, km }) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gorunen-satir";
    const sol = document.createElement("span");
    const ad = document.createElement("strong");
    ad.textContent = yer.isim || "İsimsiz işletme";
    const kat = document.createElement("small");
    kat.textContent = yer.kategori || "Kategori belirtilmemiş";
    sol.append(ad, kat);
    const mesafe = document.createElement("span");
    mesafe.className = "gorunen-mesafe";
    mesafe.textContent = km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
    btn.append(sol, mesafe);
    btn.addEventListener("click", () => {
      const marker = isletmeNoktalari.find(m =>
        Math.abs(m.getLatLng().lat - Number(yer.lat)) < 0.0000001 &&
        Math.abs(m.getLatLng().lng - Number(yer.lon)) < 0.0000001);
      map.setView([Number(yer.lat), Number(yer.lon)], Math.max(map.getZoom(), 17));
      if (marker) marker.openPopup();
    });
    liste.appendChild(btn);
  });
}

// GPS TAKİP SİSTEMİ
const konumIkonu = L.divIcon({
  className: "",
  html: '<div class="nav-konum-kapsayici"><div class="nav-konum-halka"></div><div class="nav-konum-nokta"></div></div>',
  iconSize: [22, 22],
  iconAnchor: [11, 11]
});

let gpsTakipId = null;
let gpsDogruKonum = false;
let gpsSonHata = null;
let gpsIlkKonumAlindi = false;
let gpsDogrulukCemberi = null;

function gpsDurumMesaji(metin) {
  if (!navigasyonModu) {
    document.getElementById("msj").textContent = metin;
  }
}

function gpsTakibiniBaslat() {
  if (!navigator.geolocation) {
    gpsDogruKonum = false;
    gpsDurumMesaji("Tarayıcınız konum özelliğini desteklemiyor. Haritayı serbest kullanabilirsiniz.");
    return;
  }
  if (!window.isSecureContext && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
    gpsDurumMesaji("GPS için HTTPS bağlantısı veya localhost kullanmalısınız.");
  }
  if (gpsTakipId !== null) return;

  gpsDurumMesaji("GPS konumunuz alınıyor...");

  gpsTakipId = navigator.geolocation.watchPosition(
    function (pos) {
      const enlem = Number(pos.coords.latitude);
      const boylam = Number(pos.coords.longitude);
      const dogruluk = Number(pos.coords.accuracy);

      if (!Number.isFinite(enlem) || !Number.isFinite(boylam)) {
        gpsDogruKonum = false;
        gpsDurumMesaji("GPS geçerli bir konum bilgisi döndürmedi.");
        return;
      }

      guncelEnlem = enlem;
      guncelBoylam = boylam;
      gpsDogruKonum = true;
      gpsSonHata = null;

      const yeniKonum = [enlem, boylam];

      if (!kulkonum) {
        kulkonum = L.marker(yeniKonum, {
          icon: konumIkonu,
          zIndexOffset: 1000,
          keyboard: false
        }).addTo(map).bindPopup("<b>Şu Anki Konumunuz</b>");

        if (!gpsIlkKonumAlindi) {
          map.setView(yeniKonum, 16);
          gpsIlkKonumAlindi = true;
        }
      } else {
        kulkonum.setLatLng(yeniKonum);
      }

      if (Number.isFinite(dogruluk) && dogruluk > 0) {
        if (!gpsDogrulukCemberi) {
          gpsDogrulukCemberi = L.circle(yeniKonum, {
            radius: dogruluk,
            color: "#2878d0",
            weight: 1,
            opacity: 0.45,
            fillColor: "#2878d0",
            fillOpacity: 0.08,
            interactive: false
          }).addTo(map);
        } else {
          gpsDogrulukCemberi.setLatLng(yeniKonum);
          gpsDogrulukCemberi.setRadius(dogruluk);
        }
      }

      if (navigasyonModu) {
        map.panTo(yeniKonum, { animate: true, duration: 0.35 });
        aktifRotayiKirp(enlem, boylam);
      }

      if (!gpsIlkKonumAlindi || !navigasyonModu) {
        const dogrulukMetni = Number.isFinite(dogruluk)
          ? Math.round(dogruluk) + " metre"
          : "bilinmiyor";
        if (Number.isFinite(dogruluk) && dogruluk > 50) {
          gpsDurumMesaji("GPS sinyali zayıf. Yaklaşık doğruluk: " + dogrulukMetni + ".");
        } else if (gpsIlkKonumAlindi && !gidilecek) {
          gpsDurumMesaji("Konumunuz bulundu. GPS doğruluğu: " + dogrulukMetni + ".");
        }
      }
    },
    function (hata) {
      gpsSonHata = hata.code;
      gpsDogruKonum = false;

      let mesaj = "Konum alınamadı. Haritayı serbest kullanabilirsiniz.";
      if (hata.code === 1) {
        mesaj = "Konum izni verilmedi. Tarayıcı ayarlarından bu siteye konum izni verin.";
      } else if (hata.code === 2) {
        mesaj = "Cihaz konumu belirleyemiyor. GPS veya konum servislerini kontrol edin.";
      } else if (hata.code === 3) {
        mesaj = "GPS yanıt vermedi. Konum tekrar denenmeye devam edecek.";
      }

      gpsDurumMesaji(mesaj);
      console.warn("GPS hatası:", hata.message, "Kod:", hata.code);
    },
    { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 }
  );
}

function gpsTakibiniDurdur() {
  if (gpsTakipId !== null && navigator.geolocation) {
    navigator.geolocation.clearWatch(gpsTakipId);
    gpsTakipId = null;
  }
}

window.addEventListener("pagehide", gpsTakibiniDurdur);
window.addEventListener("pageshow", function () {
  if (gpsTakipId === null) gpsTakibiniBaslat();
});

gpsTakibiniBaslat();

// GÜVENLİ ROTA PUANLAMA VE VALHALLA NAVİGASYON
function rotaGuvenlikPuaniHesapla(koordinatlar, mesafeMetre, enKisaMetre) {
  const adim = Math.max(1, Math.floor(koordinatlar.length / 40));
  const ornekNoktalar = koordinatlar.filter((_, i) => i % adim === 0);

  const yakinIsletmeler = new Set();
  let acikDukkanSayisi = 0;
  let kalkanToplam = 0;
  let kalkanAdet = 0;

  yerlerListesi.forEach(yer => {
    const lat = Number(yer.lat), lon = Number(yer.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;

    const rotayaYakinMi = ornekNoktalar.some(
      pt => mesafeHesapla(pt[0], pt[1], lat, lon) <= 0.06
    );
    if (!rotayaYakinMi) return;

    const id = mekanKimligi(yer);
    if (yakinIsletmeler.has(id)) return;
    yakinIsletmeler.add(id);

    if (yer._suAnAcik) acikDukkanSayisi++;
    if (guvenlikPuanHaritasi[id]) {
      kalkanToplam += guvenlikPuanHaritasi[id];
      kalkanAdet++;
    }
  });

  const anaCaddeler = yollarListesi.filter(y => y.tur === "Ana Cadde");
  const puanliYollar = yollarListesi.filter(y => Number.isFinite(guvenlikPuanHaritasi[yolKimligi(y)]));

  let anaCaddeNoktaSayisi = 0;
  let yolKalkanToplam = 0;
  let yolKalkanAdet = 0;

  ornekNoktalar.forEach(pt => {
    const anaCaddedeMi = anaCaddeler.some(cadde => noktaYolaYakinMi(pt, cadde.koordinatlar, 0.035));
    if (anaCaddedeMi) anaCaddeNoktaSayisi++;

    let noktaYolTop = 0;
    let noktaYolSay = 0;
    puanliYollar.forEach(yol => {
      if (noktaYolaYakinMi(pt, yol.koordinatlar, 0.035)) {
        noktaYolTop += guvenlikPuanHaritasi[yolKimligi(yol)];
        noktaYolSay++;
      }
    });
    if (noktaYolSay > 0) {
      yolKalkanToplam += (noktaYolTop / noktaYolSay);
      yolKalkanAdet++;
    }
  });

  const anaCaddeYuzde = ornekNoktalar.length
    ? Math.round((anaCaddeNoktaSayisi / ornekNoktalar.length) * 100)
    : 0;

  const uzamaOrani = enKisaMetre > 0 ? Math.max(0, (mesafeMetre - enKisaMetre) / enKisaMetre) : 0;

  const dukkanPuani = Math.min(35, acikDukkanSayisi * 3.5);
  const anaCaddePuani = (anaCaddeYuzde / 100) * 35;
  const ortKalkan = kalkanAdet ? (kalkanToplam / kalkanAdet) : null;
  const yorumPuani = ortKalkan ? (ortKalkan - 2.5) * 8 : 0;

  const ortYolKalkan = yolKalkanAdet ? (yolKalkanToplam / yolKalkanAdet) : null;
  let yolYorumPuani = 0;
  if (ortYolKalkan !== null) {
    const kapsamaOrani = Math.min(1, Math.max(0.2, yolKalkanAdet / Math.max(1, ornekNoktalar.length * 0.2)));
    yolYorumPuani = (ortYolKalkan - 3.0) * 15 * kapsamaOrani;
  }

  const mesafeCezasi = uzamaOrani * 60;
  const hamSkor = 30 + dukkanPuani + anaCaddePuani + yorumPuani + yolYorumPuani - mesafeCezasi;
  const skor = Math.max(1, Math.min(100, Math.round(hamSkor)));

  return { skor, acikDukkanSayisi, anaCaddeYuzde, ortKalkan, ortYolKalkan };
}

function rotayiOnizle(indeks) {
  onizlenenRotaIndeksi = indeks;

  rotaKatmanlari.forEach((katman, i) => {
    const aktif = (i === indeks);
    katman.setStyle({
      color: aktif ? (i === 0 ? "#1f8f5f" : "#2878d0") : "#7b8a9b",
      weight: aktif ? 7 : 5,
      opacity: aktif ? 0.95 : 0.45,
      dashArray: aktif ? null : "8, 8"
    });
    if (aktif) katman.bringToFront();
  });

  document.querySelectorAll(".rota-kart").forEach((kart, i) => {
    kart.classList.toggle("secili", i === indeks);
  });
}

function koordinatUzunluguKm(noktalar) {
  let toplam = 0;
  for (let i = 0; i < noktalar.length - 1; i++) {
    toplam += mesafeHesapla(noktalar[i][0], noktalar[i][1], noktalar[i + 1][0], noktalar[i + 1][1]);
  }
  return toplam;
}

function navBilgiGuncelle(kalanKm, analiz, durumNotu = "") {
  const bilgiEl = document.getElementById("nav-bilgi");
  if (!bilgiEl || !analiz) return;

  const yolPuanMetni = analiz.ortYolKalkan
    ? ` · 🛡 Sokak ${analiz.ortYolKalkan.toFixed(1)}`
    : "";
  const altSatir = durumNotu
    ? durumNotu
    : `🟢 ${analiz.acikDukkanSayisi} açık · 🛣 %${analiz.anaCaddeYuzde} ana cadde${yolPuanMetni}`;

  if (kalanKm <= 0.025) {
    bilgiEl.innerHTML =
      `🎉 Hedefe ulaştınız! · 🛡 ${analiz.skor}/100` +
      `<small>${altSatir}</small>`;
    return;
  }

  const mesafeMetni = kalanKm < 1
    ? `${Math.round(kalanKm * 1000)} m`
    : `${kalanKm.toFixed(2)} km`;
  const dk = Math.max(1, Math.round((kalanKm / 5.0) * 60));

  bilgiEl.innerHTML =
    `🚶 ${dk} dk (${mesafeMetni}) · 🛡 ${analiz.skor}/100` +
    `<small>${altSatir}</small>`;
}

async function otomatikYenidenRotaHesapla(enlem, boylam) {
  if (!navigasyonModu || !aktifHedefBilgisi || yenidenRotaHesaplaniyor) return;
  const simdi = Date.now();
  if (simdi - sonYenidenRotaZamani < 10000) return;

  yenidenRotaHesaplaniyor = true;
  sonYenidenRotaZamani = simdi;
  const istekNo = rotaIstekId;

  if (aktifNavAnaliz) {
    const tahminiKm = mesafeHesapla(enlem, boylam, aktifHedefBilgisi.lat, aktifHedefBilgisi.lng);
    navBilgiGuncelle(tahminiKm, aktifNavAnaliz, "🔄 Rotadan sapıldı, yeni güvenli rota hesaplanıyor...");
  }

  try {
    const yanit = await fetch("https://valhalla1.openstreetmap.de/route", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        locations: [
          { lat: enlem, lon: boylam, type: "break" },
          { lat: aktifHedefBilgisi.lat, lon: aktifHedefBilgisi.lng, type: "break" }
        ],
        costing: "pedestrian",
        alternates: 2,
        costing_options: {
          pedestrian: {
            walking_speed: 5.0,
            walkway_factor: 1,
            sidewalk_factor: 1,
            alley_factor: 2,
            driveway_factor: 5
          }
        },
        directions_options: { units: "kilometers" },
        format: "osrm",
        shape_format: "geojson"
      })
    });

    if (!navigasyonModu || istekNo !== rotaIstekId) return;
    if (!yanit.ok) throw new Error("Yeniden rota servisi yanıt vermedi.");

    const veri = await yanit.json();
    if (!navigasyonModu || istekNo !== rotaIstekId) return;

    const rotalar = (veri.routes || []).filter(r => r.geometry?.coordinates?.length);
    if (!rotalar.length) return;

    const enKisaMetre = Math.min(...rotalar.map(r => r.distance));
    const enGuvenli = rotalar.map(r => {
      const koordinatlar = r.geometry.coordinates.map(n => [n[1], n[0]]);
      const analiz = rotaGuvenlikPuaniHesapla(koordinatlar, r.distance, enKisaMetre);
      return { rota: r, koordinatlar, analiz };
    }).sort((a, b) => b.analiz.skor - a.analiz.skor)[0];

    if (!enGuvenli || !rotaKatmanlari.length) return;

    aktifRotaKoordinatlari = enGuvenli.koordinatlar.slice();
    aktifNavAnaliz = enGuvenli.analiz;
    rotaKatmanlari[0].setLatLngs(aktifRotaKoordinatlari);
    rotaKatmanlari[0].bringToFront();

    navBilgiGuncelle(enGuvenli.rota.distance / 1000, aktifNavAnaliz);
  } catch (e) {
    console.warn("Otomatik yeniden rota hatası:", e);
  } finally {
    yenidenRotaHesaplaniyor = false;
  }
}

function aktifRotayiKirp(enlem, boylam) {
  if (!navigasyonModu || !rotaKatmanlari.length || aktifRotaKoordinatlari.length < 2) return;

  const cosLat = Math.cos(enlem * Math.PI / 180);
  let enYakinIndeks = 0;
  let enKucukMesafe = Infinity;
  let enYakinNokta = [enlem, boylam];

  for (let i = 0; i < aktifRotaKoordinatlari.length - 1; i++) {
    const [aLat, aLon] = aktifRotaKoordinatlari[i];
    const [bLat, bLon] = aktifRotaKoordinatlari[i + 1];

    const dx = bLat - aLat;
    const dy = (bLon - aLon) * cosLat;
    const uzunlukKare = dx * dx + dy * dy;

    let t = 0;
    if (uzunlukKare > 0) {
      t = ((enlem - aLat) * dx + (boylam - aLon) * cosLat * dy) / uzunlukKare;
      t = Math.max(0, Math.min(1, t));
    }

    const pLat = aLat + t * dx;
    const pLon = aLon + t * (bLon - aLon);
    const mesafe = mesafeHesapla(enlem, boylam, pLat, pLon);

    if (mesafe < enKucukMesafe) {
      enKucukMesafe = mesafe;
      enYakinIndeks = i;
      enYakinNokta = [pLat, pLon];
    }
  }

  if (enKucukMesafe <= 0.05) {
    const kalanRota = [enYakinNokta, ...aktifRotaKoordinatlari.slice(enYakinIndeks + 1)];
    rotaKatmanlari[0].setLatLngs(kalanRota);
    const kalanKm = koordinatUzunluguKm(kalanRota);
    navBilgiGuncelle(kalanKm, aktifNavAnaliz);
  } else {
    otomatikYenidenRotaHesapla(enlem, boylam);
  }
}

function rotayiBaslat() {
  const seciliIndeks = onizlenenRotaIndeksi;
  const seciliKatman = rotaKatmanlari[seciliIndeks];
  const seciliVeri = sonPuanliRotalar[seciliIndeks];
  if (!seciliKatman || !seciliVeri) return;

  navigasyonModu = true;
  aktifRotaKoordinatlari = seciliVeri.koordinatlar.slice();
  aktifNavAnaliz = seciliVeri.analiz;
  sonYenidenRotaZamani = 0;
  yenidenRotaHesaplaniyor = false;

  rotaKatmanlari.forEach((katman, i) => {
    if (i !== seciliIndeks) map.removeLayer(katman);
  });
  rotaKatmanlari = [seciliKatman];

  seciliKatman.setStyle({
    color: "#1f8f5f",
    weight: 7,
    opacity: 0.95,
    dashArray: null
  });
  seciliKatman.bringToFront();

  document.getElementById("arama-kapsayici").style.display = "none";
  document.getElementById("gorunen-isletmeler").style.display = "none";
  document.getElementById("gorunen-ac-btn").style.display = "none";
  document.getElementById("msj").style.display = "none";

  navBilgiGuncelle(seciliVeri.rota.distance / 1000, aktifNavAnaliz);
  document.getElementById("navigasyon-bar").style.display = "flex";

  if (Number.isFinite(guncelEnlem) && Number.isFinite(guncelBoylam)) {
    aktifRotayiKirp(guncelEnlem, guncelBoylam);
  }

  map.fitBounds(seciliKatman.getBounds(), { padding: [60, 60] });
}

function rotayiIptalEt() {
  rotaIstekId++;
  navigasyonModu = false;
  aktifRotaKoordinatlari = [];
  aktifNavAnaliz = null;
  aktifHedefBilgisi = null;
  yenidenRotaHesaplaniyor = false;
  onizlenenRotaIndeksi = 0;

  rotaKatmanlari.forEach(k => map.removeLayer(k));
  rotaKatmanlari = [];
  sonPuanliRotalar = [];

  if (gidilecek) {
    map.removeLayer(gidilecek);
    gidilecek = null;
  }

  map.closePopup();

  document.getElementById("navigasyon-bar").style.display = "none";
  document.getElementById("arama-kapsayici").style.display = "block";
  document.getElementById("arama-input").value = "";
  document.getElementById("arama-sonuclari").innerHTML = "";
  document.getElementById("arama-ipucu").textContent = "Yakındaki işletmeleri arayın";

  const mesafeKutusu = document.getElementById("mesafe-bilgisi");
  mesafeKutusu.innerHTML = "";
  mesafeKutusu.style.display = "none";

  const msjEl = document.getElementById("msj");
  msjEl.style.display = "block";
  msjEl.textContent = "Arama yapın veya haritadan gitmek istediğiniz yere dokunun.";

  if (kulkonum) {
    map.setView(kulkonum.getLatLng(), 16);
  }

  gorunenIsletmeleriGuncelle();
}

function navigasyonuBitir() {
  rotayiIptalEt();
}

function rotaIptalButonuOlustur() {
  const iptalBtn = document.createElement("button");
  iptalBtn.type = "button";
  iptalBtn.className = "btn-rota btn-iptal";
  iptalBtn.textContent = "Rota İptal";
  iptalBtn.onclick = () => rotayiIptalEt();
  return iptalBtn;
}

function tiklananYoluHedefSec() {
  if (!sonTiklananYolKonum) return;
  const ad = (window.acikYorumMekani && window.acikYorumMekani.isim) || "Seçilen Sokak";
  map.closePopup();
  hedefBelirle(sonTiklananYolKonum.lat, sonTiklananYolKonum.lng, ad);
}

function secilenIsletmeyiHedefSec() {
  const yer = window.acikYorumMekani;
  if (!yer) return;
  map.closePopup();
  hedefBelirle(Number(yer.lat), Number(yer.lon), yer.isim || "İşletme");
}

async function hedefBelirle(lat, lng, isim = "Hedef Noktası") {
  const gecerliIstekId = ++rotaIstekId;
  aktifHedefBilgisi = { lat: Number(lat), lng: Number(lng), isim };

  // Hedef seçildiğinde işletme listesini "İşletmeleri Göster" butonu olarak küçült
  gorunenListeAcik = false;
  gorunenIsletmeleriGuncelle();

  if (navigasyonModu) {
    navigasyonModu = false;
    aktifRotaKoordinatlari = [];
    aktifNavAnaliz = null;
    document.getElementById("navigasyon-bar").style.display = "none";
    document.getElementById("arama-kapsayici").style.display = "block";
    document.getElementById("msj").style.display = "block";
  }

  if (gidilecek) map.removeLayer(gidilecek);
  gidilecek = L.marker([lat, lng]).addTo(map).bindPopup(`<b>${htmlGuvenli(isim)}</b>`).openPopup();
  document.getElementById("msj").textContent = `Hedef seçildi: ${String(isim)}`;

  rotaKatmanlari.forEach(k => map.removeLayer(k));
  rotaKatmanlari = [];
  sonPuanliRotalar = [];
  aktifRotaKoordinatlari = [];

  const mesafeKutusu = document.getElementById("mesafe-bilgisi");
  mesafeKutusu.style.display = "block";

  if (!kulkonum) {
    mesafeKutusu.innerHTML = "<div>Rota çizmek için konumunuzun bulunması bekleniyor...</div>";
    mesafeKutusu.appendChild(rotaIptalButonuOlustur());
    return;
  }

  const baslangic = kulkonum.getLatLng();
  mesafeKutusu.innerHTML = "<div>En güvenli yaya rotaları hesaplanıyor...</div>";
  mesafeKutusu.appendChild(rotaIptalButonuOlustur());

  try {
    const yanit = await fetch("https://valhalla1.openstreetmap.de/route", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        locations: [
          { lat: baslangic.lat, lon: baslangic.lng, type: "break" },
          { lat: lat, lon: lng, type: "break" }
        ],
        costing: "pedestrian",
        alternates: 2,
        costing_options: {
          pedestrian: {
            walking_speed: 5.0,
            walkway_factor: 1,
            sidewalk_factor: 1,
            alley_factor: 2,
            driveway_factor: 5
          }
        },
        directions_options: { units: "kilometers" },
        format: "osrm",
        shape_format: "geojson"
      })
    });

    if (gecerliIstekId !== rotaIstekId) return;
    if (!yanit.ok) throw new Error("Yaya rota servisi yanıt vermedi.");
    const veri = await yanit.json();
    if (gecerliIstekId !== rotaIstekId) return;

    const rotalar = (veri.routes || []).filter(r => r.geometry?.coordinates?.length);
    if (!rotalar.length) throw new Error("Uygun yaya rotası bulunamadı.");

    const enKisaMetre = Math.min(...rotalar.map(r => r.distance));
    const puanliRotalar = rotalar.map(r => {
      const koordinatlar = r.geometry.coordinates.map(n => [n[1], n[0]]);
      const analiz = rotaGuvenlikPuaniHesapla(koordinatlar, r.distance, enKisaMetre);
      return { rota: r, koordinatlar, analiz };
    }).sort((a, b) => b.analiz.skor - a.analiz.skor);

    sonPuanliRotalar = puanliRotalar;

    const kapsayici = document.createElement("div");
    kapsayici.className = "rota-secenekleri";
    const tumSinirlar = L.latLngBounds();

    puanliRotalar.forEach((item, indeks) => {
      const cizgi = L.polyline(item.koordinatlar, {
        color: indeks === 0 ? "#1f8f5f" : "#7b8a9b",
        weight: indeks === 0 ? 7 : 5,
        opacity: indeks === 0 ? 0.95 : 0.45,
        dashArray: indeks === 0 ? null : "8, 8"
      }).addTo(map);

      cizgi.on("click", (e) => {
        L.DomEvent.stopPropagation(e);
        rotayiOnizle(indeks);
      });

      rotaKatmanlari.push(cizgi);
      tumSinirlar.extend(cizgi.getBounds());

      const km = (item.rota.distance / 1000).toFixed(2);
      const dk = Math.max(1, Math.round(item.rota.duration / 60));
      const yolKalkanMetni = item.analiz.ortYolKalkan ? ` · 🛡 Sokak ${item.analiz.ortYolKalkan.toFixed(1)}` : "";
      const kalkanMetni = item.analiz.ortKalkan ? ` · 🏪 ${item.analiz.ortKalkan.toFixed(1)}` : "";

      const kart = document.createElement("div");
      kart.className = "rota-kart" + (indeks === 0 ? " secili" : "");
      kart.innerHTML = `
        <div class="rota-kart-ust">
          <span>${indeks === 0 ? "🛡 En Güvenli Rota" : `Alternatif Rota ${indeks + 1}`}</span>
          <span>${item.analiz.skor}/100</span>
        </div>
        <div class="rota-kart-detay">
          🚶 ${dk} dk (${km} km) · 🟢 ${item.analiz.acikDukkanSayisi} açık · 🛣 %${item.analiz.anaCaddeYuzde} ana cadde${yolKalkanMetni}${kalkanMetni}
        </div>
      `;
      kart.onclick = () => rotayiOnizle(indeks);
      kapsayici.appendChild(kart);
    });

    const secBtn = document.createElement("button");
    secBtn.type = "button";
    secBtn.className = "btn-rota";
    secBtn.style.background = "#1f8f5f";
    secBtn.textContent = "Rotayı Seç";
    secBtn.onclick = () => rotayiBaslat();
    kapsayici.appendChild(secBtn);

    kapsayici.appendChild(rotaIptalButonuOlustur());

    mesafeKutusu.innerHTML = "";
    mesafeKutusu.appendChild(kapsayici);
    rotayiOnizle(0);
    map.fitBounds(tumSinirlar, { padding: [50, 50] });

    document.getElementById("msj").textContent =
      `${puanliRotalar.length} rota bulundu. İnceleyip "Rotayı Seç" tuşuna basın.`;
  } catch (hata) {
    if (gecerliIstekId !== rotaIstekId) return;
    console.error("Yaya rota hatası:", hata);
    mesafeKutusu.innerHTML = "<div>Yaya rotası oluşturulamadı. Lütfen tekrar deneyin.</div>";
    mesafeKutusu.appendChild(rotaIptalButonuOlustur());
  }
}

map.on("click", function (e) {
  if (navigasyonModu) return;
  hedefBelirle(e.latlng.lat, e.latlng.lng, "Seçilen Nokta");
});

// YOLLAR.JSON YÜKLEME
fetch("yollar.json")
  .then(response => {
    if (!response.ok) throw new Error("Yollar dosyası okunamadı");
    return response.json();
  })
  .then(yolListesi => {
    yollarListesi = yolListesi;
    yolListesi.forEach(yol => {
      yol._tur = "yol";
      const stil = yolStiliHesapla(yol);
      const cizgi = L.polyline(yol.koordinatlar, {
        pane: "yollarKatmani",
        ...stil
      }).addTo(map);

      const yolPopupIcerigi = `
        <div class="popup-isletme">
          <h3>🛣 ${htmlGuvenli(yol.isim || "İsimsiz Sokak")}</h3>
          <div class="popup-kategori">${htmlGuvenli(yol.tur || "Sokak")}</div>
          <div class="popup-puan"><strong>Sokak / Cadde güvenlik puanı</strong><span id="popup-puan-ozet">Puanlar yükleniyor...</span></div>
          <strong style="font-size:12px">Son yorumlar</strong>
          <div class="popup-yorumlar" id="popup-son-yorumlar">Yorumlar yükleniyor...</div>
          <button class="btn-rota" onclick="tiklananYoluHedefSec()">Bu Noktayı Hedef Seç</button>
          <button class="btn-rota" style="background:#25845c" onclick="secilenYorumMekani = window.acikYorumMekani; yorumPaneliniAc()">Sokağı Puanla ve Yorum Yap</button>
        </div>`;

      cizgi.bindPopup(yolPopupIcerigi);
      cizgi.bindTooltip(yolTooltipMetni(yol), {
        sticky: true, direction: "top", opacity: .96, className: "yer-tooltip"
      });

      cizgi.on("mouseover", function () {
        if (!Number.isFinite(guvenlikPuanHaritasi[yolKimligi(yol)])) {
          cizgi.setStyle({ opacity: 0.28, weight: 5 });
        }
      });

      cizgi.on("mouseout", function () {
        cizgi.setStyle(yolStiliHesapla(yol));
      });

      cizgi.on("click", function (e) {
        L.DomEvent.stopPropagation(e);
        sonTiklananYolKonum = e.latlng;
        window.acikYorumMekani = yol;
        secilenYorumMekani = yol;
      });

      cizgi.on("popupopen", function () {
        window.acikYorumMekani = yol;
        secilenYorumMekani = yol;
        isletmePuanOzetiniYukle();
      });

      yolCizgileri.push({ cizgi, yol });
    });

    yolStilleriniGuncelle();
  })
  .catch(hata => console.error("Yollar yüklenirken hata:", hata));

// YERLER.JSON YÜKLEME (Kategori ikonlu, yumuşak renkli pinler; sabit isim baloncuğu yok)
fetch("yerler.json")
  .then(response => {
    if (!response.ok) throw new Error("JSON dosyası okunamadı: " + response.statusText);
    return response.json();
  })
  .then(veriler => {
    yerlerListesi = veriler;
    veriler.forEach(yer => {
      yer._tur = "isletme";
      let acikMi = false;
      const suAn = new Date();
      const suAnSaat = suAn.getHours() + (suAn.getMinutes() / 60);

      if (yer.acilis_saatleri && yer.acilis_saatleri !== "Belirtilmemiş") {
        const saatMetni = yer.acilis_saatleri.toLowerCase();
        if (saatMetni.includes("24/7") || saatMetni.includes("24 saat") || saatMetni.includes("24 hours")) {
          acikMi = true;
        } else {
          const eslesme = saatMetni.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
          if (eslesme) {
            const acilis = parseInt(eslesme[1], 10) + (parseInt(eslesme[2], 10) / 60);
            const kapanis = parseInt(eslesme[3], 10) + (parseInt(eslesme[4], 10) / 60);
            acikMi = (kapanis < acilis)
              ? (suAnSaat >= acilis || suAnSaat <= kapanis)
              : (suAnSaat >= acilis && suAnSaat <= kapanis);
          }
        }
      }

      yer._suAnAcik = acikMi;
      const kategoriIkon = kategoriIkonuBul(yer);

      const pinIkon = L.divIcon({
        className: "kategori-pin-kapsayici",
        html: `<div class="kategori-pin ${acikMi ? "acik" : "kapali"}">${kategoriIkon}</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        popupAnchor: [0, -12]
      });

      const nokta = L.marker([yer.lat, yer.lon], { icon: pinIkon }).addTo(map);

      nokta.on("click", function (e) {
        L.DomEvent.stopPropagation(e);
        window.acikYorumMekani = yer;
        secilenYorumMekani = yer;
      });

      const mekan = `
        <div class="popup-isletme">
          <h3>${kategoriIkon} ${htmlGuvenli(yer.isim || "İşletme")}</h3>
          <div class="popup-kategori">${htmlGuvenli(yer.kategori || "Kategori belirtilmemiş")}</div>
          <div class="popup-satir"><b>Çalışma saati:</b> ${htmlGuvenli(yer.acilis_saatleri || "Belirtilmemiş")}</div>
          <div class="popup-satir">${htmlGuvenli(yer.saat_durumu || "")}</div>
          <div class="popup-puan"><strong>İşletme değerlendirmesi</strong><span id="popup-puan-ozet">Puanlar yükleniyor...</span></div>
          <strong style="font-size:12px">Son yorumlar</strong>
          <div class="popup-yorumlar" id="popup-son-yorumlar">Yorumlar yükleniyor...</div>
          <button class="btn-rota" onclick="secilenIsletmeyiHedefSec()">Burayı Hedef Seç</button>
          <button class="btn-rota" style="background:#25845c" onclick="secilenYorumMekani = window.acikYorumMekani; yorumPaneliniAc()">Yorum Yap ve Puanla</button>
        </div>`;
      nokta._yerVerisi = yer;

      const hoverBilgisi = `
        <div style="min-width:190px">
          <strong>${htmlGuvenli(yer.isim || "İşletme")}</strong><br>
          <span style="color:var(--muted)">${htmlGuvenli(yer.kategori || "Kategori belirtilmemiş")}</span><br>
          <span>Çalışma saati: ${htmlGuvenli(yer.acilis_saatleri || "Belirtilmemiş")}</span>
        </div>`;
      nokta.bindTooltip(hoverBilgisi, {
        sticky: true, direction: "top", opacity: .98, className: "yer-tooltip", permanent: false
      });

      isletmeNoktalari.push(nokta);
      nokta.bindPopup(mekan);
      nokta.on("popupopen", function () {
        window.acikYorumMekani = yer;
        secilenYorumMekani = yer;
        isletmePuanOzetiniYukle();
      });
    });

    gorunenIsletmeleriGuncelle();
  })
  .catch(hata => console.error("Veri yüklenirken hata oluştu:", hata));

map.on("zoomend moveend", gorunenIsletmeleriGuncelle);

// ARAMA ÇUBUĞU OLAYLARI
const aramaInput = document.getElementById("arama-input");
const aramaSonuclari = document.getElementById("arama-sonuclari");

aramaInput.addEventListener("input", function () {
  const aranan = this.value.toLocaleLowerCase("tr-TR");
  aramaSonuclari.innerHTML = "";

  if (aranan.length < 1) {
    if (!gidilecek) document.getElementById("mesafe-bilgisi").style.display = "none";
    return;
  }

  const bulunanlar = yerlerListesi.filter(yer =>
    String(yer.isim || "").toLocaleLowerCase("tr-TR").includes(aranan) ||
    String(yer.kategori || "").toLocaleLowerCase("tr-TR").includes(aranan)
  );

  if (guncelEnlem && guncelBoylam) {
    bulunanlar.forEach(yer => {
      yer.uzaklikHesap = mesafeHesapla(guncelEnlem, guncelBoylam, yer.lat, yer.lon);
    });
    bulunanlar.sort((a, b) => a.uzaklikHesap - b.uzaklikHesap);
  }

  document.getElementById("arama-ipucu").textContent =
    bulunanlar.length ? `${bulunanlar.length} sonuç bulundu` : "Eşleşen işletme bulunamadı";

  bulunanlar.slice(0, 15).forEach(yer => {
    const li = document.createElement("li");
    const ad = document.createElement("span");
    ad.textContent = yer.isim || "İsimsiz işletme";
    li.appendChild(ad);
    if (Number.isFinite(yer.uzaklikHesap)) {
      const sure = document.createElement("span");
      sure.className = "zaman-etiketi";
      sure.textContent = `~${yurumeTahminiDakika(yer.uzaklikHesap)} dk yürüyüş`;
      li.appendChild(sure);
    } else {
      const konum = document.createElement("span");
      konum.className = "zaman-etiketi";
      konum.textContent = "Konum gerekli";
      li.appendChild(konum);
    }

    li.onclick = function () {
      aramaInput.value = yer.isim;
      aramaSonuclari.innerHTML = "";
      hedefBelirle(yer.lat, yer.lon, yer.isim);
      map.setView([yer.lat, yer.lon], 16);
    };
    aramaSonuclari.appendChild(li);
  });
});

document.getElementById("gorunen-kapat").addEventListener("click", function () {
  gorunenListeAcik = false;
  gorunenIsletmeleriGuncelle();
});

document.getElementById("arama-temizle").addEventListener("click", function () {
  rotayiIptalEt();
  aramaInput.focus();
});