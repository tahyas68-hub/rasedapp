import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export function exportToExcel(data: any[], filename: string) {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

export function exportToPDF(columns: { header: string, dataKey: string }[], data: any[], filename: string, title: string) {
  const doc = new jsPDF('p', 'pt', 'a4');
  
  // Note: Standard jspdf doesn't support Arabic out of the box without providing a custom font.
  // For production, you would add a base64 font like Cairo here.
  
  doc.text(title, 40, 40);
  
  const formattedData = data.map(item => {
    const row: any = {};
    columns.forEach(col => {
      row[col.dataKey] = item[col.dataKey];
    });
    return row;
  });

  (doc as any).autoTable({
    head: [columns.map(c => c.header)],
    body: data.map(item => columns.map(c => item[c.dataKey])),
    startY: 60,
    theme: 'grid',
    styles: { font: 'helvetica', halign: 'right' },
  });

  doc.save(`${filename}.pdf`);
}

export function printData() {
  window.print();
}
