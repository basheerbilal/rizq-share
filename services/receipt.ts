import { jsPDF } from 'jspdf';

export interface ReceiptData {
  donorName: string;
  donorEmail: string;
  donorPhone: string;
  amount: number;
  type: string;
  method: string;
  trxId: string;
  createdAt: number | string;
  status?: string;
}

export function generateDonationReceiptPDF(data: ReceiptData) {
  try {
    const doc = new jsPDF();
    const uniqueRcptNum = `RSZ-${new Date(data.createdAt).getTime().toString().slice(-6)}`;
    
    // Cover Background accent
    doc.setFillColor(5, 150, 105); // emerald color
    doc.rect(0, 0, 210, 40, 'F');

    // Title header
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text("RIZQ-SHARE PAKISTAN", 20, 25);
    doc.setFontSize(10);
    doc.text("Official Zakat & Sadaqah Hub Receipt", 140, 25);

    // Body Section
    doc.setTextColor(30, 41, 59); // deep slate
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text("OFFICIAL IMPACT CERTIFICATE & RECEIPT", 20, 60);

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(1);
    doc.line(20, 65, 190, 65);

    // Infobox
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`Donor Name: ${data.donorName}`, 25, 80);
    doc.text(`Email Address: ${data.donorEmail}`, 25, 90);
    doc.text(`Phone Contact: ${data.donorPhone}`, 25, 100);
    doc.text(`Date of Handover: ${new Date(data.createdAt).toLocaleDateString()}`, 25, 110);

    // Transaction info box
    doc.setFillColor(248, 250, 252); // light slate gray
    doc.rect(20, 120, 170, 50, 'F');
    
    doc.setFont('helvetica', 'bold');
    doc.text("TRANSACTION BREAKDOWN", 25, 130);
    doc.setFont('helvetica', 'normal');
    doc.text(`Receipt Reference: ${uniqueRcptNum}`, 25, 140);
    doc.text(`Payment Gateway: ${data.method.toUpperCase()}`, 25, 148);
    doc.text(`Gateway TRX ID: ${data.trxId}`, 25, 156);
    
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(5, 150, 105);
    doc.text(`TOTAL DONATED AMOUNT: PKR ${data.amount.toLocaleString()}`, 25, 164);

    // Social Impact Box
    const mealsSalvaged = Math.round(data.amount / 100);
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text("SOCIAL IMPACT FOOTPRINT", 20, 190);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.text(`Your generous donation enables Rizq-Share to rescue and deliver approximately`, 20, 200);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(5, 150, 105);
    doc.text(`${mealsSalvaged.toLocaleString()} HIGH-QUALITY SURPLUS MEALS`, 20, 208);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    doc.text(`from wedding catering venues to the hungriest families in Pakistani urban centers.`, 20, 214);

    // Footer disclaimer
    doc.setDrawColor(226, 232, 240);
    doc.line(20, 240, 190, 240);
    
    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184); // muted slate
    doc.text("Rizq-Share distributes certified donations strictly within Shariah guidelines.", 20, 250);
    doc.text("The surplus food match is supervised by verified NGO partners on ground.", 20, 256);
    doc.text("This receipt was digitally compiled. Thank you for making an impact.", 20, 262);

    // QR / Seal Box placeholder style
    doc.setDrawColor(5, 150, 105);
    doc.rect(145, 185, 45, 45);
    doc.setFontSize(8);
    doc.setTextColor(5, 150, 105);
    doc.text("VERIFIED BY", 152, 195);
    doc.setFont('helvetica', 'bold');
    doc.text("RIZQ-SHARE", 152, 202);
    doc.text("SUPPORT", 155, 209);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6);
    doc.setTextColor(148, 163, 184);
    doc.text(`ID: ${uniqueRcptNum}`, 148, 225);

    doc.save(`RizqShare_Receipt_${uniqueRcptNum}.pdf`);
  } catch (e) {
    console.error("PDF generation failed:", e);
  }
}
