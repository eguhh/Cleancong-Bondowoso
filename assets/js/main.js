'use strict';

/* Ganti nomor ini dengan nomor WhatsApp admin (format internasional tanpa +). */
const WA_NUMBER = '6281234567890';
const RATE_PER_M2 = 5000;

const PACKAGES = {
  ekonomis: { name: 'Ekonomis' },
  reguler: { name: 'Reguler' },
  eksklusif: { name: 'Eksklusif' },
  custom: { name: 'Custom' }
};

const FREQUENCIES = {
  1: { label: 'Sekali bersih', tag: 'Sekali bersih', per: 'sekali bersih' },
  4: { label: 'Bulanan · 4× sebulan', tag: 'Bulanan · 4×', per: 'per bulan' },
  8: { label: 'Mingguan · 8× sebulan', tag: 'Mingguan · 8×', per: 'per bulan' }
};

const ADDONS = {
  jendela: { name: 'Jendela & kaca', price: 25000 },
  sofa: { name: 'Sofa & karpet', price: 50000 },
  kulkas: { name: 'Kulkas', price: 20000 },
  teras: { name: 'Teras & halaman', price: 30000 }
};

const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const numberFormat = new Intl.NumberFormat('id-ID');
const rp = value => 'Rp' + numberFormat.format(value);
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  packageId: 'reguler',
  area: 40,
  freq: 1,
  addons: new Set()
};

document.documentElement.classList.add('js');

/* ---------- WhatsApp links ---------- */
const defaultWaMessage = 'Halo Cleancong, saya ingin bertanya tentang layanan kebersihan di Bondowoso.';
const defaultWaUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(defaultWaMessage)}`;
$$('[data-wa-link]').forEach(link => {
  link.href = defaultWaUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
});

/* ---------- Elements ---------- */
const siteHead = $('#siteHead');
const menu = $('#mobileMenu');
const menuBtn = $('#menuBtn');
const menuClose = $('#menuClose');
const mobileCta = $('#mobileCta');
const toast = $('#toast');

const calcPackageRadios = $$('input[name="calc-package"]');
const calcFreqRadios = $$('input[name="calc-freq"]');
const areaInput = $('#area');
const formArea = $('#formArea');
const areaRange = $('#areaRange');
const addonChecks = $$('.addon input[type="checkbox"]');

const paketSelect = $('#paket');
const frekuensiSelect = $('#frekuensi');
const resultTotal = $('#resultTotal');
const resultTag = $('#resultTag');
const resultSub = $('#resultSub');
const resultNote = $('#resultNote');
const breakdown = $('#breakdown');
const summaryPackage = $('#summaryPackage');
const summaryMeta = $('#summaryMeta');
const summaryTotal = $('#summaryTotal');
const summaryTotalNote = $('#summaryTotalNote');
const summaryAddons = $('#summaryAddons');
const toBookingBtn = $('#toBooking');

const bookingForm = $('#bookingForm');
const namaInput = $('#nama');
const teleponInput = $('#telepon');
const alamatInput = $('#alamat');
const tanggalInput = $('#tanggal');
const waktuInput = $('#waktu');
const catatanInput = $('#catatan');

/* ---------- Toast ---------- */
let toastTimer = null;
function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 4500);
}

/* ---------- Quote rendering ---------- */
function addonItems() {
  return Array.from(state.addons).map(id => ({ id, ...ADDONS[id] }));
}

function quoteValues() {
  const basePerVisit = state.area * RATE_PER_M2;
  const items = addonItems();
  const addonsPerVisit = items.reduce((sum, item) => sum + item.price, 0);
  const perVisit = basePerVisit + addonsPerVisit;
  return {
    basePerVisit,
    items,
    addonsPerVisit,
    perVisit,
    total: perVisit * state.freq
  };
}

function renderOutputs(animate = false) {
  const quote = quoteValues();
  const frequency = FREQUENCIES[state.freq];
  const packageName = PACKAGES[state.packageId].name;

  if (resultTotal) resultTotal.textContent = numberFormat.format(quote.total);
  if (resultTag) resultTag.textContent = frequency.tag;
  if (resultSub) {
    resultSub.textContent = `${packageName} · ${state.area} m² · ${state.freq} ${state.freq > 1 ? 'kunjungan/bulan' : 'kunjungan'}`;
  }

  if (breakdown) {
    const rows = [];
    if (state.area > 0) {
      rows.push({
        label: `Bersih dasar · ${state.area} m²${state.freq > 1 ? ` × ${state.freq}` : ''}`,
        value: rp(quote.basePerVisit * state.freq)
      });
    } else {
      rows.push({ label: 'Luas area belum diisi', value: '—', empty: true });
    }
    quote.items.forEach(item => {
      rows.push({
        label: `${item.name}${state.freq > 1 ? ` × ${state.freq}` : ''}`,
        value: rp(item.price * state.freq)
      });
    });
    if (!quote.items.length) {
      rows.push({ label: 'Tambahan', value: 'Tidak ada', empty: true });
    }
    breakdown.innerHTML = rows
      .map(row => `<li${row.empty ? ' class="is-empty"' : ''}><span>${row.label}</span><strong>${row.value}</strong></li>`)
      .join('');
  }

  if (resultNote) {
    resultNote.textContent = state.packageId === 'custom'
      ? 'Paket Custom: admin akan mengonfirmasi ruangan khusus dan harga akhir sebelum jadwal dikunci.'
      : 'Estimasi awal. Harga akhir dikonfirmasi admin sebelum kru berangkat.';
  }

  if (summaryPackage) summaryPackage.textContent = packageName;
  if (summaryMeta) summaryMeta.textContent = `${state.area} m² · ${frequency.label}`;
  if (summaryTotal) summaryTotal.textContent = rp(quote.total);
  if (summaryTotalNote) summaryTotalNote.textContent = frequency.per;
  if (summaryAddons) {
    summaryAddons.innerHTML = quote.items.length
      ? quote.items.map(item => `<li><span>${item.name}${state.freq > 1 ? ` × ${state.freq}` : ''}</span><span>+${rp(item.price * state.freq)}</span></li>`).join('')
      : '<li><span>Tambahan</span><span>Tidak ada</span></li>';
  }

  if (animate && resultTotal && !prefersReducedMotion) {
    resultTotal.classList.remove('is-bumping');
    void resultTotal.offsetWidth;
    resultTotal.classList.add('is-bumping');
  }
}

function syncControls(except) {
  const active = document.activeElement;

  calcPackageRadios.forEach(radio => {
    radio.checked = radio.value === state.packageId;
  });
  if (paketSelect && paketSelect.value !== state.packageId) paketSelect.value = state.packageId;

  if (areaInput && areaInput !== except && active !== areaInput) {
    areaInput.value = state.area > 0 ? state.area : '';
  }
  if (formArea && formArea !== except && active !== formArea) {
    formArea.value = state.area > 0 ? state.area : '';
  }
  if (areaRange) {
    const rangeValue = clamp(state.area || 10, 10, 300);
    areaRange.value = rangeValue;
    const fill = ((rangeValue - 10) / (300 - 10)) * 100;
    areaRange.style.setProperty('--fill', `${fill}%`);
  }

  calcFreqRadios.forEach(radio => {
    radio.checked = Number(radio.value) === state.freq;
  });
  if (frekuensiSelect && frekuensiSelect.value !== String(state.freq)) {
    frekuensiSelect.value = String(state.freq);
  }

  addonChecks.forEach(check => {
    check.checked = state.addons.has(check.value);
  });
}

function updateAll(animate = false, except) {
  syncControls(except);
  renderOutputs(animate);
}

/* ---------- Calculator events ---------- */
calcPackageRadios.forEach(radio => {
  radio.addEventListener('change', () => {
    if (!radio.checked) return;
    state.packageId = radio.value;
    updateAll(true);
  });
});

if (paketSelect) {
  paketSelect.addEventListener('change', () => {
    state.packageId = paketSelect.value;
    updateAll(true);
  });
}

calcFreqRadios.forEach(radio => {
  radio.addEventListener('change', () => {
    if (!radio.checked) return;
    state.freq = Number(radio.value);
    updateAll(true);
  });
});

if (frekuensiSelect) {
  frekuensiSelect.addEventListener('change', () => {
    state.freq = Number(frekuensiSelect.value);
    updateAll(true);
  });
}

addonChecks.forEach(check => {
  check.addEventListener('change', () => {
    if (check.checked) state.addons.add(check.value);
    else state.addons.delete(check.value);
    updateAll(true);
  });
});

function handleAreaTyping(input) {
  const value = parseInt(input.value, 10);
  state.area = Number.isFinite(value) ? clamp(value, 0, 1000) : 0;
  updateAll(true, input);
}

function handleAreaBlur(input) {
  const value = parseInt(input.value, 10);
  state.area = clamp(Number.isFinite(value) ? value : 1, 1, 1000);
  updateAll(false);
}

if (areaInput) {
  areaInput.addEventListener('input', () => handleAreaTyping(areaInput));
  areaInput.addEventListener('blur', () => handleAreaBlur(areaInput));
}
if (formArea) {
  formArea.addEventListener('input', () => handleAreaTyping(formArea));
  formArea.addEventListener('blur', () => handleAreaBlur(formArea));
}

if (areaRange) {
  areaRange.addEventListener('input', () => {
    state.area = Number(areaRange.value);
    updateAll(true);
  });
}

const areaMinus = $('#areaMinus');
const areaPlus = $('#areaPlus');
if (areaMinus) areaMinus.addEventListener('click', () => {
  state.area = clamp((state.area || 0) - 5, 1, 1000);
  updateAll(true);
});
if (areaPlus) areaPlus.addEventListener('click', () => {
  state.area = clamp((state.area || 0) + 5, 1, 1000);
  updateAll(true);
});

$$('[data-package]').forEach(button => {
  button.addEventListener('click', () => {
    state.packageId = button.dataset.package;
    updateAll(true);
    const target = $('#harga');
    if (target) target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
  });
});

if (toBookingBtn) {
  toBookingBtn.addEventListener('click', () => {
    const target = $('#pesan');
    if (target) target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    showToast('Ringkasanmu sudah terisi. Tinggal lengkapi nama, alamat, dan tanggal.');
  });
}

/* ---------- Booking form ---------- */
function fieldOf(input) {
  return input ? input.closest('.field') : null;
}

function setFieldError(input, message) {
  const field = fieldOf(input);
  if (!field) return;
  field.classList.toggle('is-invalid', Boolean(message));
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  const error = field.querySelector('.field-error');
  if (error) error.textContent = message || '';
}

function clearFieldError(input) {
  setFieldError(input, '');
}

function validPhone(value) {
  const digits = value.replace(/[\s\-().+]/g, '');
  return digits === '' || (/^\d{8,15}$/.test(digits));
}

function todayIso() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

if (tanggalInput) tanggalInput.min = todayIso();

function validateForm() {
  let firstInvalid = null;

  if (namaInput.value.trim().length < 2) {
    setFieldError(namaInput, 'Isi nama minimal 2 karakter.');
    firstInvalid = firstInvalid || namaInput;
  } else {
    clearFieldError(namaInput);
  }

  if (!validPhone(teleponInput.value.trim())) {
    setFieldError(teleponInput, 'Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890.');
    firstInvalid = firstInvalid || teleponInput;
  } else {
    clearFieldError(teleponInput);
  }

  if (alamatInput.value.trim().length < 8) {
    setFieldError(alamatInput, 'Isi alamat lengkap dengan patokan yang jelas.');
    firstInvalid = firstInvalid || alamatInput;
  } else {
    clearFieldError(alamatInput);
  }

  if (!tanggalInput.value) {
    setFieldError(tanggalInput, 'Pilih tanggal mulai layanan.');
    firstInvalid = firstInvalid || tanggalInput;
  } else if (tanggalInput.value < todayIso()) {
    setFieldError(tanggalInput, 'Pilih tanggal hari ini atau setelahnya.');
    firstInvalid = firstInvalid || tanggalInput;
  } else {
    clearFieldError(tanggalInput);
  }

  if (firstInvalid) {
    firstInvalid.focus();
    showToast('Lengkapi dulu bagian yang ditandai.');
    return false;
  }
  return true;
}

[namaInput, teleponInput, alamatInput, tanggalInput].forEach(input => {
  if (!input) return;
  input.addEventListener('input', () => {
    if (fieldOf(input)?.classList.contains('is-invalid')) clearFieldError(input);
  });
});

function formatDate(value) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  }).format(date);
}

if (bookingForm) {
  bookingForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!validateForm()) return;

    const quote = quoteValues();
    const addons = quote.items.length ? quote.items.map(item => item.name).join(', ') : 'Tidak ada';
    const lines = [
      'Halo Cleancong, saya ingin memesan layanan.',
      '',
      `Nama: ${namaInput.value.trim()}`,
      `WhatsApp: ${teleponInput.value.trim() || '-'}`,
      `Alamat: ${alamatInput.value.trim()}`,
      `Paket: ${PACKAGES[state.packageId].name}`,
      `Luas: ${state.area} m²`,
      `Frekuensi: ${FREQUENCIES[state.freq].label}`,
      `Tanggal mulai: ${formatDate(tanggalInput.value)}`,
      `Waktu: ${waktuInput.value}`,
      `Tambahan: ${addons}`,
      `Estimasi: ${rp(quote.total)} (${FREQUENCIES[state.freq].per})`,
      `Catatan: ${catatanInput.value.trim() || '-'}`
    ];

    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    showToast('Membuka WhatsApp... Lanjutkan kirim pesan ke admin.');
  });
}

/* ---------- Opening status ---------- */
const openStatus = $('#openStatus');
const statusText = $('#statusText');
const statusNote = $('#statusNote');
const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function nextOpening(now) {
  const probe = new Date(now);
  for (let i = 1; i <= 8; i += 1) {
    probe.setDate(probe.getDate() + 1);
    const day = probe.getDay();
    if (day >= 1 && day <= 6) {
      return `${i === 1 ? 'besok' : dayNames[day]} 07.00`;
    }
  }
  return 'Senin 07.00';
}

function updateOpenStatus() {
  if (!openStatus || !statusText || !statusNote) return;
  const now = new Date();
  const day = now.getDay();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const isOpen = day >= 1 && day <= 6 && minutes >= 420 && minutes < 1020;
  openStatus.classList.toggle('is-closed', !isOpen);

  if (isOpen) {
    statusText.textContent = 'Buka sekarang';
    statusNote.textContent = 'tutup 17.00';
    return;
  }

  statusText.textContent = 'Tutup sekarang';
  statusNote.textContent = (day >= 1 && day <= 6 && minutes < 420)
    ? 'buka hari ini 07.00'
    : `buka ${nextOpening(now)}`;
}

updateOpenStatus();
setInterval(updateOpenStatus, 60000);

/* ---------- Header scroll ---------- */
function handleScroll() {
  if (siteHead) siteHead.classList.toggle('is-scrolled', window.scrollY > 8);
}
handleScroll();
window.addEventListener('scroll', handleScroll, { passive: true });

/* ---------- Mobile menu ---------- */
let lastFocused = null;

function menuFocusables() {
  return $$('a[href], button:not([disabled])', menu).filter(element => element.offsetParent !== null);
}

function openMenu() {
  if (!menu || !menuBtn) return;
  lastFocused = document.activeElement;
  menu.inert = false;
  menu.removeAttribute('inert');
  menu.classList.add('is-open');
  menu.setAttribute('aria-hidden', 'false');
  menuBtn.setAttribute('aria-expanded', 'true');
  menuBtn.setAttribute('aria-label', 'Tutup menu');
  document.body.classList.add('menu-open');
  if (menuClose) menuClose.focus();
}

function closeMenu(restoreFocus = true) {
  if (!menu || !menuBtn) return;
  menu.classList.remove('is-open');
  menu.setAttribute('aria-hidden', 'true');
  menu.inert = true;
  menu.setAttribute('inert', '');
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.setAttribute('aria-label', 'Buka menu');
  document.body.classList.remove('menu-open');
  if (restoreFocus) {
    const target = lastFocused instanceof HTMLElement ? lastFocused : menuBtn;
    target.focus();
  }
}

if (menuBtn) {
  menuBtn.addEventListener('click', () => {
    if (menu.classList.contains('is-open')) closeMenu();
    else openMenu();
  });
}
if (menuClose) menuClose.addEventListener('click', () => closeMenu());

$$('[data-menu-close]').forEach(element => {
  element.addEventListener('click', () => closeMenu());
});

$$('[data-menu-link]', menu).forEach(link => {
  link.addEventListener('click', () => closeMenu(false));
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu?.classList.contains('is-open')) {
    closeMenu();
  }
});

if (menu) {
  menu.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const focusables = menuFocusables();
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

/* ---------- Reveal on scroll ---------- */
const revealElements = $$('.reveal');
if ('IntersectionObserver' in window && revealElements.length) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });
  revealElements.forEach(element => revealObserver.observe(element));
} else {
  revealElements.forEach(element => element.classList.add('is-in'));
}

/* ---------- Active nav ---------- */
const navLinks = $$('.nav a');
const navSections = ['layanan', 'harga', 'cara-kerja', 'garansi', 'faq']
  .map(id => document.getElementById(id))
  .filter(Boolean);

if ('IntersectionObserver' in window && navLinks.length) {
  const linkMap = new Map(navLinks.map(link => [link.getAttribute('href').slice(1), link]));
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        link.classList.remove('is-active');
        link.removeAttribute('aria-current');
      });
      const active = linkMap.get(entry.target.id);
      if (active) {
        active.classList.add('is-active');
        active.setAttribute('aria-current', 'true');
      }
    });
  }, { rootMargin: '-38% 0px -54% 0px', threshold: 0 });
  navSections.forEach(section => navObserver.observe(section));
}

/* ---------- Hide sticky CTA over interactive sections ---------- */
const ctaSections = [$('#harga'), $('#pesan')].filter(Boolean);
if (mobileCta && ctaSections.length && 'IntersectionObserver' in window) {
  const visibleSections = new Set();
  const ctaObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && entry.intersectionRatio > 0.08) {
        visibleSections.add(entry.target);
      } else {
        visibleSections.delete(entry.target);
      }
    });
    mobileCta.classList.toggle('is-hidden', visibleSections.size > 0);
  }, { threshold: [0, 0.08, 0.3] });
  ctaSections.forEach(section => ctaObserver.observe(section));
}

/* ---------- Year ---------- */
const year = $('#year');
if (year) year.textContent = new Date().getFullYear();

/* ---------- Init ---------- */
updateAll(false);
