import type { GalleryItem, ProgramItem, ScheduleItem } from '../types/pesantren';

export const DAYAH_ASSETS = {
  logoDayah: '/assets/aistudio/logo_darul_falah_terkompres_a3f04ad7.webp',
  logoYayasan: '/assets/aistudio/logo_darul_falah_terkompres_a3f04ad7.webp',
  gerbangUtama: '/assets/aistudio/WhatsApp_Image_2025-06-10_at_14.29.46_08cada6d.jpeg',
  baleeHalaman: '/assets/aistudio/WhatsApp_Image_2025-06-10_at_14.29.33_5c231b0e.jpeg',
  musholla: '/assets/aistudio/WhatsApp_Image_2025-06-10_at_14.30.07_4643b9b6.jpeg',
  kenduriBalee: '/assets/aistudio/176458848_141219524630635_8404740146491154882_n_28da7cf5.jpg',
  gotongRoyong: '/assets/aistudio/169388439_132617205490867_5472268249935096544_n_0eac53e1.jpg',
  musyawarahMalam: '/assets/aistudio/263955768_275321714553748_5891866149296628652_n_efeab8f5.jpg',
};

export const DAYAH_PROFILE = {
  name: 'Dayah Madinatuddiniyyah Darul Falah Al-Aziziyyah',
  shortName: 'Dayah Darul Falah',
  foundation: 'Yayasan Darul Falah Al-Aziziyah',
  addressLine: 'Jln. Padat Karya, Simpang Kapal Dusun Jaya',
  village: 'Kampung Matang Ara Aceh, Kec. Manyak Payed',
  regency: 'Kab. Aceh Tamiang, Kode Pos 24471',
  facebookUrl: 'https://www.facebook.com/share/1A2PNtWXD2/',
  email: 'ustaddarulfalah@gmail.com',
  academicYear: '2026 / 2027',
};

export const PRESET_GALLERY_IMAGES = [
  { label: 'Gerbang Utama Dayah', url: DAYAH_ASSETS.gerbangUtama },
  { label: 'Balee & Halaman Utama', url: DAYAH_ASSETS.baleeHalaman },
  { label: 'Musholla Dayah', url: DAYAH_ASSETS.musholla },
  { label: 'Kenduri & Makan Bersama', url: DAYAH_ASSETS.kenduriBalee },
  { label: 'Gotong Royong Santri', url: DAYAH_ASSETS.gotongRoyong },
  { label: 'Musyawarah & Pengajian Malam', url: DAYAH_ASSETS.musyawarahMalam },
];

export const DEFAULT_PROGRAMS: ProgramItem[] = [
  {
    id: 'prog-tahfizh',
    title: 'Tahsin & Tahfizh Al-Qur’an',
    level: 'Semua Jenjang',
    duration: 'Berjenjang',
    description:
      'Pembinaan bacaan Al-Qur’an sesuai kaidah tajwid dan setoran hafalan harian dengan bimbingan langsung dewan guru.',
    focus: 'Tajwid, makharijul huruf, muroja’ah harian, adab Ahlul Qur’an',
    order: 1,
  },
  {
    id: 'prog-salafiyah',
    title: 'Pendidikan Dayah Salafiyah (Kitab Kuning)',
    level: 'Ula · Wustha · Ulya',
    duration: '3 – 6 Tahun',
    description:
      'Kajian kitab klasik Ahlussunnah wal Jama’ah bermanhaj Syafi’iyyah dalam kurikulum terstruktur khas Dayah Aceh.',
    focus: 'Nahwu, Sharaf, Fiqih, Tauhid, Tasawuf, Hadits, Tafsir',
    order: 2,
  },
  {
    id: 'prog-madinatuddiniyyah',
    title: 'Madinatuddiniyyah & Diniyah Takmiliyah',
    level: 'Santri Mukim & Non-Mukim',
    duration: 'Reguler',
    description:
      'Penguatan dasar-dasar ilmu agama, ibadah harian, doa-doa ma’tsurah, dan bahasa Arab praktis bagi santri usia sekolah.',
    focus: 'Ibadah amaliyah, akhlak karimah, imla’, percakapan Arab dasar',
    order: 3,
  },
  {
    id: 'prog-dakwah',
    title: 'Muhadharah & Kaderisasi Da’i',
    level: 'Wustha & Ulya',
    duration: 'Mingguan',
    description:
      'Latihan khutbah, pidato keislaman, pembacaan dalail khairat, serta pengabdian masyarakat untuk melatih kepemimpinan santri.',
    focus: 'Retorika dakwah, khutbah Jum’at, bahtsul masa’il, pengabdian umat',
    order: 4,
  },
];

export const DEFAULT_SCHEDULES: ScheduleItem[] = [
  {
    id: 'sch-01',
    time: '04.30 – 05.30',
    period: 'Subuh & Pagi',
    activity: 'Qiyamullail & Shalat Subuh Berjamaah',
    detail: 'Persiapan subuh, shalat berjamaah di musholla, wirid, dan zikir pagi.',
    order: 1,
  },
  {
    id: 'sch-02',
    time: '05.30 – 07.00',
    period: 'Subuh & Pagi',
    activity: 'Halaqah Al-Qur’an & Tahsin',
    detail: 'Setoran hafalan, perbaikan bacaan tajwid, dan tadarus pagi di balee pengajian.',
    order: 2,
  },
  {
    id: 'sch-03',
    time: '07.00 – 08.00',
    period: 'Subuh & Pagi',
    activity: 'Sarapan, Kebersihan & Persiapan',
    detail: 'Piket halaman, asrama, serta persiapan menuju kelas diniyah atau sekolah.',
    order: 3,
  },
  {
    id: 'sch-04',
    time: '08.30 – 12.00',
    period: 'Siang',
    activity: 'Pengajian Kitab Kuning Pagi',
    detail: 'Kelas berjenjang bidang Nahwu, Sharaf, Fiqih, dan Tauhid bersama Teungku/Ustadz.',
    order: 4,
  },
  {
    id: 'sch-05',
    time: '12.15 – 13.30',
    period: 'Siang',
    activity: 'Shalat Zuhur Berjamaah & Makan Siang',
    detail: 'Ibadah Zuhur di musholla dilanjutkan makan bersama dan istirahat siang.',
    order: 5,
  },
  {
    id: 'sch-06',
    time: '14.00 – 15.30',
    period: 'Siang',
    activity: 'Muzakarah & Istirahat Terjadwal',
    detail: 'Pengulangan pelajaran kitab dan pendalaman catatan santri bersama senior.',
    order: 6,
  },
  {
    id: 'sch-07',
    time: '15.45 – 17.30',
    period: 'Sore',
    activity: 'Shalat Ashar & Pengajian Sore',
    detail: 'Kajian kitab akhlak/tasawuf, tahsin sore, atau kegiatan gotong royong lingkungan.',
    order: 7,
  },
  {
    id: 'sch-08',
    time: '18.15 – 19.30',
    period: 'Malam',
    activity: 'Shalat Maghrib, Yasin & Wirid',
    detail: 'Shalat Maghrib berjamaah, pembacaan Al-Qur’an, serta kajian adab di balee utama.',
    order: 8,
  },
  {
    id: 'sch-09',
    time: '19.45 – 21.30',
    period: 'Malam',
    activity: 'Shalat Isya & Pengajian Kitab Malam',
    detail: 'Kajian utama malam hari, latihan muhadharah (malam tertentu), dan tanya jawab fiqih.',
    order: 9,
  },
  {
    id: 'sch-10',
    time: '21.30 – 22.00',
    period: 'Malam',
    activity: 'Muroja’ah & Istirahat Malam',
    detail: 'Evaluasi harian santri, membaca doa tidur, dan istirahat di asrama masing-masing.',
    order: 10,
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'gal-01',
    title: 'Gerbang Utama Dayah Darul Falah',
    category: 'Fasilitas',
    caption: 'Pintu masuk utama Dayah Madinatuddiniyyah Darul Falah Al-Aziziyyah di Kampung Matang Ara Aceh, Manyak Payed, Aceh Tamiang.',
    imageUrl: DAYAH_ASSETS.gerbangUtama,
    dateLabel: 'Profil Dayah',
    order: 1,
  },
  {
    id: 'gal-02',
    title: 'Balee Pengajian & Halaman Utama',
    category: 'Fasilitas',
    caption: 'Suasana asri halaman dan balee kayu tempat berlangsungnya pengajian kitab kuning, halaqah, dan kegiatan harian santri.',
    imageUrl: DAYAH_ASSETS.baleeHalaman,
    dateLabel: 'Lingkungan Dayah',
    order: 2,
  },
  {
    id: 'gal-03',
    title: 'Musholla Darul Falah',
    category: 'Fasilitas',
    caption: 'Pusat ibadah berjamaah lima waktu, zikir, dan halaqah Al-Qur’an bagi seluruh santri dan dewan guru.',
    imageUrl: DAYAH_ASSETS.musholla,
    dateLabel: 'Sarana Ibadah',
    order: 3,
  },
  {
    id: 'gal-04',
    title: 'Kenduri & Makan Bersama di Balee',
    category: 'Kebersamaan',
    caption: 'Tradisi makan bersama dan silaturahmi hangat antara dewan guru, santri, serta jamaah di balee utama dayah.',
    imageUrl: DAYAH_ASSETS.kenduriBalee,
    dateLabel: 'Dokumentasi',
    order: 4,
  },
  {
    id: 'gal-05',
    title: 'Gotong Royong Lingkungan Dayah',
    category: 'Kegiatan',
    caption: 'Kebersamaan santri putra, santri putri, dan masyarakat dalam kerja bakti merawat serta memperluas fasilitas pesantren.',
    imageUrl: DAYAH_ASSETS.gotongRoyong,
    dateLabel: 'Dokumentasi',
    order: 5,
  },
  {
    id: 'gal-06',
    title: 'Musyawarah & Pengajian Malam',
    category: 'Kebersamaan',
    caption: 'Pertemuan malam dewan guru dan tokoh masyarakat dalam rangka musyawarah pendidikan serta pembinaan dayah.',
    imageUrl: DAYAH_ASSETS.musyawarahMalam,
    dateLabel: 'Dokumentasi',
    order: 6,
  },
];
