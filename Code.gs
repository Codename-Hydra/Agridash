// Pengaturan Keamanan: Ganti dengan Email Google Utama Kamu
const AUTHORIZED_EMAIL = "email_kamu@gmail.com"; 

/**
 * Middleware untuk mengecek apakah user memiliki hak akses.
 */
function checkAccess() {
  var userEmail = Session.getActiveUser().getEmail();
  if (userEmail !== "" && userEmail !== AUTHORIZED_EMAIL) {
    throw new Error("Akses Ditolak: Anda (" + userEmail + ") tidak memiliki izin untuk menggunakan dashboard ini.");
  }
}

function doGet(e) {
  try {
    checkAccess();
  } catch(error) {
    return HtmlService.createHtmlOutput("<div style='font-family:sans-serif; text-align:center; padding:50px;'><h2>" + error.message + "</h2></div>");
  }

  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('Agri-Dashboard')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Menyimpan data log aktivitas dari Frontend ke Spreadsheet.
 */
function saveLog(data) {
  checkAccess();
  var userEmail = Session.getActiveUser().getEmail();

  var lock = LockService.getScriptLock();
  var isLocked = lock.tryLock(10000); 
  if (!isLocked) {
    throw new Error("Sistem sedang sibuk diproses perangkat lain. Harap coba lagi beberapa saat.");
  }

  try {
    if (!data.tanggal || !data.kategori || !data.detail) {
      throw new Error("Data tidak lengkap! Tanggal, kategori, atau detail kosong.");
    }
    
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheetName = 'Aktivitas'; 
    var sheet = ss.getSheetByName(sheetName);
    
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      sheet.appendRow(["Timestamp", "Tanggal", "Kategori", "Detail", "Biaya", "User"]);
      sheet.getRange("A1:F1").setFontWeight("bold").setBackground("#dcfce7"); // green-100
      sheet.setFrozenRows(1);
    }

    var timestamp = new Date();
    var biayaClean = parseFloat(data.biaya) || 0;

    sheet.appendRow([
      timestamp, 
      data.tanggal, 
      data.kategori, 
      data.detail, 
      biayaClean, 
      userEmail || "Anonymous"
    ]);
    
    return "Log aktivitas berhasil disimpan ke server aman!";
  } catch (error) {
    throw new Error("Gagal menyimpan: " + error.toString());
  } finally {
    lock.releaseLock();
  }
}

/**
 * Menghitung Summary Finance (Pengeluaran vs Pemasukan) bulan ini.
 */
function getSummary() {
  checkAccess();

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('Aktivitas');
    
    var summary = { pengeluaran: 0, pemasukan: 0 };
    if (!sheet) return summary;

    var data = sheet.getDataRange().getValues();
    if (data.length <= 1) return summary; 

    var now = new Date();
    var currentMonth = now.getMonth();     // 0-11
    var currentYear = now.getFullYear();

    for (var i = 1; i < data.length; i++) {
        var row = data[i];
        var rowDate = new Date(row[1]); 
        var kategori = String(row[2]).toLowerCase();
        var biaya = parseFloat(row[4]) || 0;

        if (rowDate.getMonth() === currentMonth && rowDate.getFullYear() === currentYear) {
            if (kategori.includes('pemasukan')) {
                summary.pemasukan += biaya;
            } else if (kategori.includes('pengeluaran') || kategori.includes('perawatan')) {
                // Asumsi untuk aplikasi real: Segala yang bukan 'pemasukan' adalah biaya rawat/pengeluaran jika biayanya > 0
                summary.pengeluaran += biaya;
            }
        }
    }
    
    return summary;
  } catch (error) {
    throw new Error("Gagal load summary: " + error.message);
  }
}

/**
 * Menarik histori Harga Jual Panen khusus untuk visualisasi Chart.js
 */
function getHarvestData() {
  checkAccess(); 

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('Aktivitas');
    if (!sheet) return { labels: [], dataset: [] };

    var data = sheet.getDataRange().getValues();
    if (data.length <= 1) return { labels: [], dataset: [] };

    var labels = [];
    var dataset = [];

    // Loop data mengabaikan header
    for (var i = 1; i < data.length; i++) {
        var row = data[i];
        var tanggalStr = row[1];
        var kategori = String(row[2]).toLowerCase();
        var biaya = parseFloat(row[4]) || 0;

        // Cek jika kategori berhubungan dengan Penjualan Hasil Panen
        if (kategori.includes('panen') || kategori.includes('jual') || kategori.includes('pemasukan')) {
            // Karena ini tanggal log lapangan (String yyyy-mm-dd atau Obj Date), kita sesuaikan formatnya
            var tanggalObj = new Date(tanggalStr);
            var tglFormat = tanggalObj.getDate() + '/' + (tanggalObj.getMonth() + 1);
            
            labels.push(tglFormat);
            dataset.push(biaya);
        }
    }
    
    return { labels: labels, dataset: dataset };
  } catch (error) {
    throw new Error("Gagal mengambil load history panen: " + error.message);
  }
}
