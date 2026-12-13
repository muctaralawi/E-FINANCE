const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');

const ROOT_DIR = path.join(app.getPath('documents'), 'E-finance School');
const DB_FILE = path.join(ROOT_DIR, 'database.json');
const SUBFOLDERS = ['Dokumentasi', 'Dokumen_Pendukung', 'Logo_Toko', 'Kop_Sekolah', 'RKAS_PDF'];

function ensureDirectories() {
  if (!fs.existsSync(ROOT_DIR)) fs.mkdirSync(ROOT_DIR, { recursive: true });
  SUBFOLDERS.forEach(sub => {
    const p = path.join(ROOT_DIR, sub);
    if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
  });
}

function getDefaultDB() {
  return {
    users: [
      { ID: 'USR-01', Username: 'admin', Password: 'admin123', NamaLengkap: 'Administrator Bendahara', Role: 'ADMIN' }
    ],
    penanggungJawab: [
      { ID: 'PJ-01', NamaSekolah: 'Sekolah Contoh Nusantara', Jabatan: 'Kepala Sekolah', NamaPejabat: 'Nama Kepala Sekolah, M.Pd', NIP: '197001011995031001', Status: 'Aktif' },
      { ID: 'PJ-02', NamaSekolah: 'Sekolah Contoh Nusantara', Jabatan: 'Bendahara Sekolah', NamaPejabat: 'Nama Bendahara, S.Pd', NIP: '198505122010012005', Status: 'Aktif' },
      { ID: 'PJ-03', NamaSekolah: 'Sekolah Contoh Nusantara', Jabatan: 'Pengguna Anggaran', NamaPejabat: 'Nama Pengguna Anggaran', NIP: '197501012000011001', Status: 'Aktif' }
    ],
    tempatBelanja: [],
    rkas: [],
    realisasi: [],
    settings: {
      NAMA_SEKOLAH: 'Sekolah Contoh Nusantara',
      KOP_SEKOLAH_URL: ''
    }
  };
}

function loadDB() {
  ensureDirectories();
  if (!fs.existsSync(DB_FILE)) {
    const def = getDefaultDB();
    fs.writeFileSync(DB_FILE, JSON.stringify(def, null, 2), 'utf-8');
    return def;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } catch (e) {
    return getDefaultDB();
  }
}

function saveDB(db) {
  ensureDirectories();
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

function saveBase64File(base64Data, fileName, subFolder) {
  ensureDirectories();
  const safeName = Date.now() + '_' + String(fileName || 'file').replace(/[^a-zA-Z0-9._-]/g, '_');
  const fullPath = path.join(ROOT_DIR, subFolder, safeName);
  const raw = base64Data.split(',').pop();
  fs.writeFileSync(fullPath, Buffer.from(raw, 'base64'));
  return fullPath;
}

function createWindow() {
  ensureDirectories();
  loadDB();

  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    title: 'E-finance School',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.setMenuBarVisibility(false);
  win.loadFile('index.html');
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// =========================================================================
// IPC HANDLERS (API LOKAL OFFLINE)
// =========================================================================
ipcMain.handle('loginAdmin', (_, username, password) => {
  const db = loadDB();
  const found = db.users.find(u => String(u.Username) === String(username) && String(u.Password) === String(password));
  if (!found) return { success: false, message: 'Username atau password salah.' };
  return { success: true, user: { id: found.ID, username: found.Username, nama: found.NamaLengkap, role: found.Role } };
});

ipcMain.handle('getInitialData', () => {
  const db = loadDB();
  return { ...db, dataFolder: ROOT_DIR };
});

ipcMain.handle('openDataFolder', () => {
  ensureDirectories();
  shell.openPath(ROOT_DIR);
  return { success: true };
});

ipcMain.handle('openExternalFile', (_, filePath) => {
  if (filePath && fs.existsSync(filePath)) shell.openPath(filePath);
  return { success: true };
});

ipcMain.handle('savePenanggungJawab', (_, payload) => {
  const db = loadDB();
  const newItem = {
    ID: payload.ID || 'PJ-' + Date.now().toString().slice(-5),
    NamaSekolah: payload.NamaSekolah,
    Jabatan: payload.Jabatan,
    NamaPejabat: payload.NamaPejabat,
    NIP: payload.NIP || '',
    Status: 'Aktif'
  };
  db.penanggungJawab.push(newItem);
  saveDB(db);
  return { success: true, message: 'Data penanggung jawab berhasil ditambahkan.' };
});

ipcMain.handle('saveTempatBelanja', (_, payload) => {
  const db = loadDB();
  let logoUrl = payload.LogoUrl || '';
  if (payload.logoBase64) {
    saveBase64File(payload.logoBase64, (payload.NamaToko || 'logo') + '.png', 'Logo_Toko');
    logoUrl = payload.logoBase64;
  }
  db.tempatBelanja.push({
    ID: 'TK-' + Date.now().toString().slice(-5),
    NamaToko: payload.NamaToko || '',
    Kategori: payload.Kategori || '',
    Alamat: payload.Alamat || '',
    NoTelp: payload.NoTelp || '',
    Penerima: payload.Penerima || '',
    LogoUrl: logoUrl
  });
  saveDB(db);
  return { success: true, message: 'Data tempat belanja berhasil ditambahkan.' };
});

ipcMain.handle('saveRKAS', (_, payload) => {
  const db = loadDB();
  const jumlah = Number(String(payload.Jumlah || '0').replace(/[^0-9]/g, '')) || 0;
  db.rkas.push({
    ID: 'RKAS-' + Date.now().toString().slice(-6),
    TahunAnggaran: payload.TahunAnggaran,
    No: db.rkas.length + 1,
    NomorTransaksi: payload.NomorTransaksi || '-',
    TanggalTransaksi: payload.TanggalTransaksi || '-',
    NamaKegiatan: payload.NamaKegiatan || '-',
    DiterimaDari: payload.DiterimaDari || 'BENDAHARA SEKOLAH',
    UntukPembayaran: payload.UntukPembayaran || '-',
    Jumlah: jumlah,
    Terbilang: payload.Terbilang || '-',
    LunasDibayarTanggal: payload.LunasDibayarTanggal || payload.TanggalTransaksi || '-',
    PenggunaAnggaran: payload.PenggunaAnggaran || '-',
    Sumber: 'Manual'
  });
  saveDB(db);
  return { success: true, message: 'Data RKAS berhasil ditambahkan.' };
});

ipcMain.handle('importRKASFromCSV', (_, csvRows, tahunAnggaran) => {
  const db = loadDB();
  let count = 0;
  csvRows.forEach((r, idx) => {
    const noTrx = String(r['NOMOR TRANSAKSI'] || r.NomorTransaksi || '').trim();
    const untuk = String(r['UNTUK PEMBAYARAN'] || r.UntukPembayaran || '').trim();
    if (!noTrx && !untuk) return;

    const jumlah = Number(String(r['JUMLAH'] || r.Jumlah || '0').replace(/[^0-9]/g, '')) || 0;
    const tglTrx = String(r['TANGGAL TRANSAKSI'] || r.TanggalTransaksi || '').trim();
    const thn = (tglTrx.match(/\d{4}/) || [tahunAnggaran])[0];

    db.rkas.push({
      ID: 'RKAS-' + (Date.now() + idx).toString().slice(-6),
      TahunAnggaran: thn,
      No: r['NO'] || r.No || (db.rkas.length + 1),
      NomorTransaksi: noTrx,
      TanggalTransaksi: tglTrx,
      NamaKegiatan: r['NAMA KEGIATAN'] || r.NamaKegiatan || '-',
      DiterimaDari: r['DI TERIMA DARI'] || r.DiterimaDari || 'BENDAHARA SEKOLAH',
      UntukPembayaran: untuk,
      Jumlah: jumlah,
      Terbilang: r['TERBILANG'] || r.Terbilang || '-',
      LunasDibayarTanggal: r['LUNAS DI BAYAR TANGGAL'] || r.LunasDibayarTanggal || tglTrx,
      PenggunaAnggaran: r['PENGGUNA ANGGARAN'] || r.PenggunaAnggaran || '-',
      Sumber: 'Impor CSV'
    });
    count++;
  });
  saveDB(db);
  return { success: true, message: count + ' baris data RKAS berhasil diimpor.' };
});

ipcMain.handle('savePdfRKAS', (_, base64Data, fileName) => {
  const savedPath = saveBase64File(base64Data, fileName, 'RKAS_PDF');
  return {
    success: true,
    message: 'File PDF berhasil diarsipkan di: ' + savedPath + '\nGunakan "Impor CSV (10 Kolom)" untuk memasukkan rincian tabel ke database.'
  };
});

ipcMain.handle('saveRealisasi', (_, payload) => {
  const db = loadDB();
  let docPath = '';
  if (payload.docBase64) {
    const sub = payload.jenisFolder === 'Pendukung' ? 'Dokumen_Pendukung' : 'Dokumentasi';
    docPath = saveBase64File(payload.docBase64, payload.docName || 'bukti.jpg', sub);
  }
  const qty = Number(payload.Qty) || 1;
  const harga = Number(payload.HargaSatuan) || 0;
  db.realisasi.push({
    ID: 'REAL-' + Date.now().toString().slice(-6),
    NoTransaksi: payload.NoTransaksi || ('INV/' + payload.TahunAnggaran + '/' + Date.now().toString().slice(-4)),
    Tanggal: payload.Tanggal,
    TahunAnggaran: payload.TahunAnggaran,
    RKAS_ID: payload.RKAS_ID,
    KodeBelanja: payload.KodeBelanja,
    Uraian: payload.Uraian,
    Toko_ID: payload.Toko_ID,
    NamaToko: payload.NamaToko,
    Qty: qty,
    HargaSatuan: harga,
    TotalBelanja: qty * harga,
    DokumenUrl: docPath,
    Keterangan: payload.Keterangan || ''
  });
  saveDB(db);
  return { success: true, message: 'Realisasi belanja berhasil disimpan.' };
});

ipcMain.handle('uploadKopSekolah', (_, base64Data, fileName, namaSekolah) => {
  const db = loadDB();
  if (namaSekolah) db.settings.NAMA_SEKOLAH = namaSekolah;
  if (base64Data) {
    saveBase64File(base64Data, 'KOP_' + (fileName || 'kop.png'), 'Kop_Sekolah');
    db.settings.KOP_SEKOLAH_URL = base64Data;
  }
  saveDB(db);
  return { success: true, message: 'Kop Sekolah & Nama Sekolah berhasil disimpan.' };
});

ipcMain.handle('deleteRowById', (_, sheetKey, id) => {
  const map = {
    PENANGGUNG_JAWAB: 'penanggungJawab',
    TEMPAT_BELANJA: 'tempatBelanja',
    RKAS: 'rkas',
    REALISASI: 'realisasi'
  };
  const key = map[sheetKey];
  if (!key) return { success: false, message: 'Kategori data tidak valid.' };
  const db = loadDB();
  db[key] = db[key].filter(item => String(item.ID) !== String(id));
  saveDB(db);
  return { success: true, message: 'Data berhasil dihapus.' };
});

// =========================================================================
// FITUR BACKUP & PULIHKAN (RESTORE) DATABASE
// =========================================================================
ipcMain.handle('backupDatabase', async () => {
  const db = loadDB();
  const tgl = new Date().toISOString().slice(0, 10);
  const { canceled, filePath } = await dialog.showSaveDialog({
    title: 'Simpan File Backup E-finance School',
    defaultPath: path.join(app.getPath('desktop'), `Backup_EfinanceSchool_${tgl}.json`),
    filters: [{ name: 'E-finance Backup (*.json)', extensions: ['json'] }]
  });
  if (canceled || !filePath) return { success: false, message: 'Backup dibatalkan.' };

  const backupPayload = {
    app: 'E-finance School',
    version: '1.0.0',
    backupDate: new Date().toISOString(),
    data: db
  };
  fs.writeFileSync(filePath, JSON.stringify(backupPayload, null, 2), 'utf-8');
  return { success: true, message: 'Backup berhasil disimpan ke:\n' + filePath };
});

ipcMain.handle('restoreDatabase', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    title: 'Pilih File Backup E-finance School (.json)',
    properties: ['openFile'],
    filters: [{ name: 'E-finance Backup (*.json)', extensions: ['json'] }]
  });
  if (canceled || !filePaths || !filePaths[0]) return { success: false, message: 'Pemulihan dibatalkan.' };

  try {
    const raw = JSON.parse(fs.readFileSync(filePaths[0], 'utf-8'));
    const restored = raw.data || raw;
    if (!restored.rkas || !restored.realisasi || !restored.settings) {
      return { success: false, message: 'Format file backup tidak valid.' };
    }
    saveDB(restored);
    return { success: true, message: 'Database berhasil dipulihkan! Aplikasi akan memuat ulang data.' };
  } catch (err) {
    return { success: false, message: 'Gagal membaca file backup: ' + err.message };
  }
});
