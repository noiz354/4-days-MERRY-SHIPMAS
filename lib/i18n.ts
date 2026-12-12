"use client";

import { useSyncExternalStore } from "react";

export type Lang = "en" | "id";

type Dict = {
  title: string;
  subtitle: string;
  badge: string;
  ctaDemo: string;
  ctaStart: string;
  ctaJoin: string;
  loading: string;
  error: string;
  retry: string;
  staleError: string;
  staleLink: string;
  overlayTitle: string;
  overlayBody: string;
  overlayBodyNoDestination: string;
  overlayContinue: string;
  overlayLater: string;
  offline: string;
  footnote: string;
  busyDemo: string;
  actionError: string;
  language: string;
  brand: string;
  installed: string;
  installTitle: string;
  installBody: string;
  installCta: string;
  dismiss: string;
  prev: string;
  next: string;
  stepperLabel: string;
  step1Title: string;
  familyNameLabel: string;
  familyNamePlaceholder: string;
  yourNameLabel: string;
  yourNamePlaceholder: string;
  roleLabel: string;
  roleDad: string;
  roleMom: string;
  roleOther: string;
  voiceIdle: string;
  voiceRecording: string;
  voiceFilling: string;
  voiceSuccess: string;
  voiceDenied: string;
  voiceFailed: string;
  voiceOffline: string;
  errorRequired: string;
  errorMin: string;
  errorMax: string;
  step2Title: string;
  step2Subtitle: string;
  hostBadge: string;
  addMember: string;
  nameLabel: string;
  memberRoleLabel: string;
  memberRoleMom: string;
  memberRoleChild: string;
  memberRoleOther: string;
  ageGroupLabel: string;
  ageAdult: string;
  ageKid: string;
  ageToddler: string;
  ageSenior: string;
  specialNeedsLabel: string;
  needMotionSickness: string;
  needAllergy: string;
  needSchedule: string;
  needStroller: string;
  maxMembersError: string;
  removeMember: string;
  addSubmit: string;
  cancel: string;
  step3Title: string;
  debriefPrefill: string;
  debriefMemberCount: string;
  originLabel: string;
  originPlaceholder: string;
  destinationLabel: string;
  destinationPlaceholder: string;
  pickOnMap: string;
  departureLabel: string;
  checkoutLabel: string;
  vehicleLabel: string;
  routeError: string;
  scheduleError: string;
  durationDay: string;
  durationDays: string;
  durationNight: string;
  durationNights: string;
  clear: string;
  mapTitle: string;
  mapSearchPlaceholder: string;
  mapUseLocation: string;
  mapStart: string;
  mapStop: string;
  mapDestination: string;
  mapAddStop: string;
  mapConfirmRoute: string;
  mapConfirming: string;
  mapOfflineBanner: string;
  mapGpsDenied: string;
  mapGpsUnsupported: string;
  mapSearchNoMatch: string;
  mapMinutes: string;
  mapRemoveStop: string;
  mapWeatherLoading: string;
  mapWeatherFailed: string;
  mapDistance: string;
  mapDuration: string;
  mapStatusOnline: string;
  mapStatusOffline: string;
  mapRouteConfirmed: string;
  mapSavedOffline: string;
  mapBack: string;
  mapStopsTitle: string;
  mapLat: string;
  mapLng: string;
  mapStopNameError: string;
  connectTitle: string;
  connectSubtitle: string;
  familyCodeLabel: string;
  familyCodeHint: string;
  copyCode: string;
  shareLink: string;
  codeCopied: string;
  linkCopied: string;
  copyFailed: string;
  membersTitle: string;
  membersJoinedCount: string;
  membersEmpty: string;
  joined: string;
  waiting: string;
  hardwareTitle: string;
  hardwareSubtitle: string;
  telegramToggle: string;
  telegramHint: string;
  mibandToggle: string;
  mibandHint: string;
  enablePush: string;
  pushEnabledText: string;
  pushUnsupported: string;
  pushInsecure: string;
  pushDenied: string;
  pushError: string;
  pairBluetooth: string;
  bluetoothUnsupported: string;
  bluetoothPairing: string;
  bluetoothConnected: string;
  bluetoothUnknownDevice: string;
  bluetoothError: string;
  openPlanner: string;
  skipForNow: string;
  connectNoSession: string;
  connectErrorTitle: string;
  connectErrorBody: string;
  connectSaveFailed: string;
  connectNeedsInternet: string;
  offlineToggleNote: string;
  joinTitle: string;
  joinSubtitle: string;
  joinIdentityTitle: string;
  joinCodeLabel: string;
  joinCta: string;
  joinBusy: string;
  joinCodeNotFound: string;
  joinMemberNotFound: string;
  joinNetworkError: string;
  joinStep: string;
  joinOffline: string;
  joinBack: string;
  planTitle: string;
  planMap: string;
  planConnect: string;
  planEmptyTitle: string;
  planEmptyBody: string;
  planGenerate: string;
  planGenerating: string;
  planCoreTitle: string;
  planCoreSafe: string;
  planCoreProgress: string;
  planFooter: string;
  planDeleteQuestion: string;
  planDelete: string;
  planTabEmpty: string;
  planSpecialPolicy: string;
  planHoldVoice: string;
  planRecording: string;
  planTranscribing: string;
  planVoiceFallback: string;
  planDumpPlaceholder: string;
  planSend: string;
  planAddPlaceholder: string;
  planAdd: string;
  planTabCore: string;
  planTabCabin: string;
  planTabTrunk: string;
  planTabVehicle: string;
  planTabPast: string;
  planFromPastTrip: string;
  planHandoff: string;
  planStartPacking: string;
  planStartAnyway: string;
  planBelowCore: string;
  planOwner: string;
  planZone: string;
  planPolicy: string;
  planZoneCabin: string;
  planZoneTrunk: string;
  planZonePersonalBag: string;
  planZoneRoom: string;
  planPolicyMustOffload: string;
  planPolicyStay: string;
  planPolicyCheckout: string;
  planUpdateFailed: string;
  planLoadError: string;
  planBrainDumpFailed: string;
  planPendingSync: string;
  planQuantity: string;
  planDeleteItem: string;
};

export const DICT: Record<Lang, Dict> = {
  en: {
    title: "Your family trip, one card at a time.",
    subtitle: "Pick a way to start. No typing, no long lists.",
    badge: "Jury demo",
    ctaDemo: "Start Jury Demo Mode",
    ctaStart: "Start a new trip",
    ctaJoin: "Join with a 6-digit code",
    loading: "Checking your last trip…",
    error: "Couldn't check your last trip.",
    retry: "Try again",
    staleError: "That trip is gone.",
    staleLink: "Enter a code",
    overlayTitle: "Continue your trip?",
    overlayBody: "{destination} — {phase}. Pick up where your family stopped.",
    overlayBodyNoDestination: "{phase}. Pick up where your family stopped.",
    overlayContinue: "Continue",
    overlayLater: "Not now",
    offline: "Offline — saved on this phone",
    footnote: "After the trip starts, this screen keeps working without signal.",
    busyDemo: "Opening demo…",
    actionError: "Didn't go through. Try once more.",
    language: "Language",
    brand: "Family Travel Co-Pilot",
    installed: "App installed.",
    installTitle: "Keep this on your phone",
    installBody: "Open it like an app, even with no signal.",
    installCta: "Install",
    dismiss: "Dismiss",
    prev: "Prev",
    next: "Next",
    stepperLabel: "Step {step} of 4",
    step1Title: "Your name and family",
    familyNameLabel: "Family name",
    familyNamePlaceholder: "Pratama family",
    yourNameLabel: "Your name",
    yourNamePlaceholder: "First name",
    roleLabel: "Your role",
    roleDad: "Dad",
    roleMom: "Mom",
    roleOther: "Other adult",
    voiceIdle: "Hold to fill by voice",
    voiceRecording: "Listening… release to fill",
    voiceFilling: "Filling…",
    voiceSuccess:
      "Voice filled your trip details. Change anything you like.",
    voiceDenied: "Microphone blocked. You can type your details below.",
    voiceFailed: "Voice fill didn't work. Type your details below.",
    voiceOffline: "No signal for voice. Type your details below.",
    errorRequired: "Enter a name.",
    errorMin: "Use at least 2 characters.",
    errorMax: "Use 40 characters or fewer.",
    step2Title: "Who's coming along?",
    step2Subtitle:
      "Add family members and special needs so cards match each person.",
    hostBadge: "Host (You)",
    addMember: "Add family member",
    nameLabel: "Name",
    memberRoleLabel: "Role",
    memberRoleMom: "Mom",
    memberRoleChild: "Child",
    memberRoleOther: "Other",
    ageGroupLabel: "Age group",
    ageAdult: "Adult",
    ageKid: "Kid",
    ageToddler: "Toddler",
    ageSenior: "Senior",
    specialNeedsLabel: "Special needs",
    needMotionSickness: "Motion sickness",
    needAllergy: "Allergy",
    needSchedule: "Milk/meds schedule",
    needStroller: "Stroller",
    maxMembersError: "Maximum 8 members per trip.",
    removeMember: "Remove {name}",
    addSubmit: "Add",
    cancel: "Cancel",
    step3Title: "Route, schedule & vehicle",
    debriefPrefill: "Family roster loaded from your last trip.",
    debriefMemberCount: "{count} members",
    originLabel: "Origin",
    originPlaceholder: "Jakarta",
    destinationLabel: "Destination",
    destinationPlaceholder: "Lembang",
    pickOnMap: "Pick route & stops on map",
    departureLabel: "Departure",
    checkoutLabel: "Check-out",
    vehicleLabel: "Vehicle",
    routeError: "Enter origin and destination.",
    scheduleError: "Check-out must be after departure.",
    durationDay: "{days} day",
    durationDays: "{days} days",
    durationNight: "{nights} night",
    durationNights: "{nights} nights",
    clear: "Clear {field}",
    mapTitle: "Pick route & stops",
    mapSearchPlaceholder: "Search city, hotel, or rest area",
    mapUseLocation: "Use my location",
    mapStart: "Start",
    mapStop: "Stop",
    mapDestination: "Destination",
    mapAddStop: "+ Add Stop",
    mapConfirmRoute: "Confirm Route",
    mapConfirming: "Saving…",
    mapOfflineBanner: "Offline map view — route saved locally",
    mapGpsDenied: "Location blocked. Drag pins or type your route.",
    mapGpsUnsupported:
      "Location isn't available on this device. Drag pins instead.",
    mapSearchNoMatch: "No matching place. Drag the pins instead.",
    mapMinutes: "{min} min",
    mapRemoveStop: "Remove {name}",
    mapWeatherLoading: "Checking route weather…",
    mapWeatherFailed: "Weather unavailable offline",
    mapDistance: "Distance",
    mapDuration: "Duration",
    mapStatusOnline: "Live map",
    mapStatusOffline: "Offline map",
    mapRouteConfirmed: "Route saved.",
    mapSavedOffline: "Route saved on this phone. It will sync later.",
    mapBack: "Back",
    mapStopsTitle: "Route & stops",
    mapLat: "Lat",
    mapLng: "Lng",
    mapStopNameError: "Name every stop or remove it.",
    connectTitle: "Connect your family",
    connectSubtitle: "Share this 6-digit code so everyone stays in sync.",
    familyCodeLabel: "Family code",
    familyCodeHint: "Everyone joins with these six digits.",
    copyCode: "Copy code",
    shareLink: "Share link",
    codeCopied: "Code copied!",
    linkCopied: "Join link copied!",
    copyFailed: "Couldn't copy. Select the code and copy it manually.",
    membersTitle: "Family members",
    membersJoinedCount: "{joined} of {total} joined",
    membersEmpty: "No members yet. Add them in setup.",
    joined: "Joined",
    waiting: "Waiting",
    hardwareTitle: "Hardware & alerts",
    hardwareSubtitle: "Optional. In-App Alert always works.",
    telegramToggle: "Telegram Family Group",
    telegramHint: "Send trip alerts to your family chat.",
    mibandToggle: "Mi Band Wrist Vibration",
    mibandHint: "Stronger wrist buzz for Level 3 alerts.",
    enablePush: "Enable Browser Push",
    pushEnabledText: "Browser push is on.",
    pushUnsupported: "Push isn't available in this browser.",
    pushInsecure: "Push needs HTTPS on this device.",
    pushDenied: "Notifications are blocked. Allow them in browser settings.",
    pushError: "Push setup failed. In-App Alert still works.",
    pairBluetooth: "Pair Bluetooth Device",
    bluetoothUnsupported: "This device doesn't support Web Bluetooth.",
    bluetoothPairing: "Pairing…",
    bluetoothConnected: "Connected: {name}",
    bluetoothUnknownDevice: "Unknown device",
    bluetoothError: "Pairing didn't finish. Try again or use Telegram.",
    openPlanner: "Open Trip Planner",
    skipForNow: "Skip for now (use In-App Alert)",
    connectNoSession: "Create or join a trip first.",
    connectErrorTitle: "Couldn't load this trip",
    connectErrorBody:
      "Check your signal and try again. You can still open the planner.",
    connectSaveFailed: "Not saved. Toggle it again.",
    connectNeedsInternet: "Needs internet. The code above still works.",
    offlineToggleNote:
      "Toggles need internet. Your cached code and In-App Alert still work.",
    joinTitle: "Join a family trip",
    joinSubtitle: "Enter the 6-digit code from the trip host.",
    joinIdentityTitle: "Who are you in this family?",
    joinCodeLabel: "6-digit trip code",
    joinCta: "Join Trip",
    joinBusy: "Joining…",
    joinCodeNotFound:
      "Code not found. Ask the host for the latest 6-digit code.",
    joinMemberNotFound: "That person left the trip. Pick another name.",
    joinNetworkError: "Couldn't reach the trip. Try again.",
    joinStep: "Step {step} of 8",
    joinOffline: "Connect to the internet to join this trip.",
    joinBack: "Back",
    planTitle: "Trip planner",
    planMap: "Route & stops",
    planConnect: "Connect family",
    planEmptyTitle: "Your draft is empty",
    planEmptyBody:
      "One tap fills 80% of the list. Edit later, one small tab at a time.",
    planGenerate: "Generate instant 80% draft",
    planGenerating: "Building your draft…",
    planCoreTitle: "Core 6",
    planCoreSafe:
      "Core 6 essentials covered — everything else is optional.",
    planCoreProgress: "{n} / 6 essentials ready",
    planFooter: "{total} items · {core} essentials",
    planDeleteQuestion: "Delete this item?",
    planDelete: "Delete",
    planTabEmpty: "Nothing in this tab yet. Add one below.",
    planSpecialPolicy: "Special policy",
    planHoldVoice: "Hold to voice brain-dump",
    planRecording: "Listening… release to add",
    planTranscribing: "Turning your voice into items…",
    planVoiceFallback: "Voice isn't available here. Type it below.",
    planDumpPlaceholder: "Brain-dump: colokan dan popok bayi",
    planSend: "Send",
    planAddPlaceholder: "Add one item",
    planAdd: "Add",
    planTabCore: "Core 6",
    planTabCabin: "Cabin",
    planTabTrunk: "Trunk",
    planTabVehicle: "Vehicle",
    planTabPast: "Past Trip",
    planFromPastTrip: "From past trip",
    planHandoff: "{name} updated the plan.",
    planStartPacking: "Start Packing Now",
    planStartAnyway: "Start anyway",
    planBelowCore: "Only {n} of 6 essentials ready. You can still start.",
    planOwner: "Owner",
    planZone: "Zone",
    planPolicy: "Policy",
    planZoneCabin: "Cabin",
    planZoneTrunk: "Trunk",
    planZonePersonalBag: "Personal bag",
    planZoneRoom: "Room",
    planPolicyMustOffload: "Must offload",
    planPolicyStay: "Stays in vehicle",
    planPolicyCheckout: "Check-out only",
    planUpdateFailed: "Couldn't save that change. Put back the old value.",
    planLoadError: "Couldn't load this draft.",
    planBrainDumpFailed: "Brain-dump didn't work. Type the item below.",
    planPendingSync: "Waiting to sync",
    planQuantity: "Quantity",
    planDeleteItem: "Delete {name}",
  },
  id: {
    title: "Perjalanan keluarga, satu kartu sekali waktu.",
    subtitle: "Pilih cara mulai. Tanpa mengetik, tanpa daftar panjang.",
    badge: "Demo juri",
    ctaDemo: "Mulai Mode Demo Juri",
    ctaStart: "Mulai perjalanan baru",
    ctaJoin: "Gabung dengan kode 6 digit",
    loading: "Memeriksa perjalanan terakhir…",
    error: "Gagal memeriksa perjalanan terakhir.",
    retry: "Coba lagi",
    staleError: "Perjalanan itu sudah tidak ada.",
    staleLink: "Masukkan kode",
    overlayTitle: "Lanjutkan perjalanan?",
    overlayBody: "{destination} — {phase}. Lanjutkan dari titik terakhir keluarga.",
    overlayBodyNoDestination: "{phase}. Lanjutkan dari titik terakhir keluarga.",
    overlayContinue: "Lanjutkan",
    overlayLater: "Nanti saja",
    offline: "Mode Offline — tersimpan di HP ini",
    footnote: "Setelah perjalanan mulai, layar ini tetap jalan tanpa sinyal.",
    busyDemo: "Membuka demo…",
    actionError: "Belum berhasil. Coba sekali lagi.",
    language: "Bahasa",
    brand: "Family Travel Co-Pilot",
    installed: "Aplikasi terpasang.",
    installTitle: "Simpan di HP ini",
    installBody: "Buka seperti aplikasi, walau tanpa sinyal.",
    installCta: "Pasang",
    dismiss: "Tutup",
    prev: "Prev",
    next: "Next",
    stepperLabel: "Langkah {step} dari 4",
    step1Title: "Nama kamu dan keluarga",
    familyNameLabel: "Nama keluarga",
    familyNamePlaceholder: "Keluarga Pratama",
    yourNameLabel: "Nama kamu",
    yourNamePlaceholder: "Nama panggilan",
    roleLabel: "Peran kamu",
    roleDad: "Ayah",
    roleMom: "Ibu",
    roleOther: "Dewasa Lainnya",
    voiceIdle: "Tahan untuk isi via Suara",
    voiceRecording: "Mendengarkan… lepas untuk isi",
    voiceFilling: "Mengisi…",
    voiceSuccess: "Suara sudah mengisi data perjalanan. Ubah bila perlu.",
    voiceDenied: "Izin mikrofon ditolak. Isi manual di bawah.",
    voiceFailed: "Isi via suara belum berhasil. Isi manual di bawah.",
    voiceOffline: "Tidak ada sinyal untuk suara. Isi manual di bawah.",
    errorRequired: "Isi nama.",
    errorMin: "Minimal 2 karakter.",
    errorMax: "Maksimal 40 karakter.",
    step2Title: "Siapa saja yang ikut?",
    step2Subtitle:
      "Tambah anggota keluarga dan kebutuhan khusus agar kartu tepat sasaran.",
    hostBadge: "Host (Kamu)",
    addMember: "Tambah anggota keluarga",
    nameLabel: "Nama",
    memberRoleLabel: "Peran",
    memberRoleMom: "Ibu",
    memberRoleChild: "Anak",
    memberRoleOther: "Lainnya",
    ageGroupLabel: "Kelompok usia",
    ageAdult: "Dewasa",
    ageKid: "Anak",
    ageToddler: "Balita",
    ageSenior: "Lansia",
    specialNeedsLabel: "Kebutuhan khusus",
    needMotionSickness: "Mabuk darat",
    needAllergy: "Alergi",
    needSchedule: "Jadwal susu/obat",
    needStroller: "Stroller",
    maxMembersError: "Maksimal 8 anggota per perjalanan.",
    removeMember: "Hapus {name}",
    addSubmit: "Tambah",
    cancel: "Batal",
    step3Title: "Rute, jadwal & kendaraan",
    debriefPrefill: "Roster keluarga terisi dari perjalanan sebelumnya.",
    debriefMemberCount: "{count} anggota",
    originLabel: "Asal",
    originPlaceholder: "Jakarta",
    destinationLabel: "Tujuan",
    destinationPlaceholder: "Lembang",
    pickOnMap: "Pilih rute & stop di peta",
    departureLabel: "Berangkat",
    checkoutLabel: "Check-out",
    vehicleLabel: "Kendaraan",
    routeError: "Isi asal dan tujuan.",
    scheduleError: "Waktu check-out harus setelah berangkat.",
    durationDay: "{days} Hari",
    durationDays: "{days} Hari",
    durationNight: "{nights} Malam",
    durationNights: "{nights} Malam",
    clear: "Hapus {field}",
    mapTitle: "Pilih rute & stop",
    mapSearchPlaceholder: "Cari kota, hotel, atau rest area",
    mapUseLocation: "Pakai lokasiku",
    mapStart: "Titik Awal",
    mapStop: "Stop",
    mapDestination: "Tujuan",
    mapAddStop: "+ Tambah Stop",
    mapConfirmRoute: "Konfirmasi Rute",
    mapConfirming: "Menyimpan…",
    mapOfflineBanner: "Peta offline — rute tersimpan di HP ini",
    mapGpsDenied: "Izin lokasi ditolak. Geser pin atau ketik rute.",
    mapGpsUnsupported:
      "Lokasi tidak tersedia di perangkat ini. Geser pin saja.",
    mapSearchNoMatch: "Tempat tidak ditemukan. Geser pin saja.",
    mapMinutes: "{min} mnt",
    mapRemoveStop: "Hapus {name}",
    mapWeatherLoading: "Memeriksa cuaca rute…",
    mapWeatherFailed: "Cuaca tidak tersedia saat offline",
    mapDistance: "Jarak",
    mapDuration: "Durasi",
    mapStatusOnline: "Peta live",
    mapStatusOffline: "Peta offline",
    mapRouteConfirmed: "Rute tersimpan.",
    mapSavedOffline: "Rute tersimpan di HP ini. Akan disinkronkan nanti.",
    mapBack: "Kembali",
    mapStopsTitle: "Rute & stop",
    mapLat: "Lat",
    mapLng: "Lng",
    mapStopNameError: "Beri nama setiap stop atau hapus.",
    connectTitle: "Hubungkan keluarga",
    connectSubtitle: "Bagikan kode 6 digit ini agar semua HP tersinkron.",
    familyCodeLabel: "Kode keluarga",
    familyCodeHint: "Semua orang bergabung dengan enam digit ini.",
    copyCode: "Salin kode",
    shareLink: "Bagikan tautan",
    codeCopied: "Kode tersalin!",
    linkCopied: "Tautan gabung tersalin!",
    copyFailed: "Gagal menyalin. Pilih kode dan salin manual.",
    membersTitle: "Anggota keluarga",
    membersJoinedCount: "{joined} dari {total} bergabung",
    membersEmpty: "Belum ada anggota. Tambahkan saat setup.",
    joined: "Bergabung",
    waiting: "Menunggu",
    hardwareTitle: "Hardware & alert",
    hardwareSubtitle: "Opsional. In-App Alert selalu jalan.",
    telegramToggle: "Grup Telegram Keluarga",
    telegramHint: "Kirim alert perjalanan ke chat keluarga.",
    mibandToggle: "Getar Pergelangan Mi Band",
    mibandHint: "Getar lebih kuat untuk alert Level 3.",
    enablePush: "Aktifkan Push Browser",
    pushEnabledText: "Push browser aktif.",
    pushUnsupported: "Push tidak tersedia di browser ini.",
    pushInsecure: "Push butuh HTTPS di perangkat ini.",
    pushDenied: "Notifikasi diblokir. Izinkan lewat pengaturan browser.",
    pushError: "Setup push gagal. In-App Alert tetap jalan.",
    pairBluetooth: "Hubungkan Bluetooth",
    bluetoothUnsupported: "Perangkat tidak mendukung Bluetooth web.",
    bluetoothPairing: "Menghubungkan…",
    bluetoothConnected: "Terhubung: {name}",
    bluetoothUnknownDevice: "Perangkat tanpa nama",
    bluetoothError: "Pairing belum selesai. Coba lagi atau pakai Telegram.",
    openPlanner: "Buka Rencana Perjalanan",
    skipForNow: "Lewati dulu (pakai In-App Alert)",
    connectNoSession: "Buat atau gabung perjalanan dulu.",
    connectErrorTitle: "Gagal memuat perjalanan ini",
    connectErrorBody:
      "Cek sinyal lalu coba lagi. Kamu tetap bisa membuka rencana.",
    connectSaveFailed: "Belum tersimpan. Ubah sakelar sekali lagi.",
    connectNeedsInternet: "Butuh internet. Kode di atas tetap bisa dipakai.",
    offlineToggleNote:
      "Sakelar butuh internet. Kode cache dan In-App Alert tetap jalan.",
    joinTitle: "Gabung perjalanan keluarga",
    joinSubtitle: "Masukkan kode 6 digit dari host perjalanan.",
    joinIdentityTitle: "Siapa kamu di keluarga ini?",
    joinCodeLabel: "Kode perjalanan 6 digit",
    joinCta: "Gabung Perjalanan",
    joinBusy: "Bergabung…",
    joinCodeNotFound:
      "Kode tidak ditemukan. Minta kode 6 digit terbaru ke host.",
    joinMemberNotFound:
      "Anggota itu sudah keluar dari trip. Pilih nama lain.",
    joinNetworkError: "Gagal menghubungi trip. Coba lagi.",
    joinStep: "Langkah {step} dari 8",
    joinOffline: "Hubungkan ke internet untuk bergabung dengan perjalanan ini.",
    joinBack: "Kembali",
    planTitle: "Rencana perjalanan",
    planMap: "Rute & stop",
    planConnect: "Hubungkan keluarga",
    planEmptyTitle: "Draf kamu masih kosong",
    planEmptyBody:
      "Satu ketukan mengisi 80% daftar. Ubah nanti, satu tab kecil sekali waktu.",
    planGenerate: "Buat draf 80% instan",
    planGenerating: "Menyusun draf…",
    planCoreTitle: "Wajib 6",
    planCoreSafe:
      "Inti 6 barang wajib aman — sisanya opsional, siap mulai kapan saja.",
    planCoreProgress: "{n} / 6 inti siap",
    planFooter: "{total} barang · {core} inti",
    planDeleteQuestion: "Hapus barang ini?",
    planDelete: "Hapus",
    planTabEmpty: "Belum ada barang di tab ini. Tambah satu di bawah.",
    planSpecialPolicy: "Kebijakan khusus",
    planHoldVoice: "Tahan untuk brain-dump suara",
    planRecording: "Mendengarkan… lepas untuk menambah",
    planTranscribing: "Mengubah suara jadi barang…",
    planVoiceFallback: "Suara tidak tersedia di sini. Ketik di bawah.",
    planDumpPlaceholder: "Brain-dump: colokan dan popok bayi",
    planSend: "Kirim",
    planAddPlaceholder: "Tambah satu barang",
    planAdd: "Tambah",
    planTabCore: "Wajib 6",
    planTabCabin: "Kabin",
    planTabTrunk: "Bagasi",
    planTabVehicle: "Kendaraan",
    planTabPast: "Dari Trip Lalu",
    planFromPastTrip: "Dari trip lalu",
    planHandoff: "{name} memperbarui rencana.",
    planStartPacking: "Mulai Packing Sekarang",
    planStartAnyway: "Tetap mulai",
    planBelowCore: "Baru {n} dari 6 inti siap. Kamu tetap bisa mulai.",
    planOwner: "Pemilik",
    planZone: "Zona",
    planPolicy: "Kebijakan",
    planZoneCabin: "Kabin",
    planZoneTrunk: "Bagasi",
    planZonePersonalBag: "Tas pribadi",
    planZoneRoom: "Kamar",
    planPolicyMustOffload: "Wajib turun",
    planPolicyStay: "Tetap di mobil",
    planPolicyCheckout: "Saat check-out",
    planUpdateFailed: "Gagal menyimpan perubahan. Nilai lama dikembalikan.",
    planLoadError: "Gagal memuat draf ini.",
    planBrainDumpFailed: "Brain-dump gagal. Ketik barangnya di bawah.",
    planPendingSync: "Menunggu sinkron",
    planQuantity: "Jumlah",
    planDeleteItem: "Hapus {name}",
  },
};

const KEY = "pb.lang";
const listeners = new Set<() => void>();
let cached: Lang | null = null;

function readLang(): Lang {
  if (cached) return cached;
  try {
    cached = window.localStorage.getItem(KEY) === "id" ? "id" : "en";
  } catch {
    cached = "en";
  }
  return cached;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getLang(): Lang {
  return readLang();
}

export function setLang(lang: Lang) {
  cached = lang;
  try {
    window.localStorage.setItem(KEY, lang);
  } catch {
    /* storage unavailable: keep in-memory language */
  }
  listeners.forEach((listener) => listener());
}

export function translate(
  lang: Lang,
  key: keyof Dict,
  vars?: Record<string, string>,
) {
  const template = DICT[lang][key];
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    vars[name] ?? match,
  );
}

export function useLang() {
  const lang = useSyncExternalStore(subscribe, readLang, () => "en" as Lang);
  return {
    lang,
    setLang,
    t: (key: keyof Dict, vars?: Record<string, string>) =>
      translate(lang, key, vars),
  };
}
