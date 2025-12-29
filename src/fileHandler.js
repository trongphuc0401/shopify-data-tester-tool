import * as XLSX from 'xlsx';

export class FileHandler {
  handleFile(file, type, callback) {
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
        
        callback(jsonData);
      } catch (error) {
        console.error('Error reading file:', error);
        alert('Lỗi khi đọc file. Vui lòng kiểm tra lại định dạng file.');
      }
    };
    
    reader.readAsArrayBuffer(file);
  }
}
