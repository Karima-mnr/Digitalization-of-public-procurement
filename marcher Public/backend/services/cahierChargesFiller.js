const { PDFDocument, rgb } = require('pdf-lib');
const fontkit = require('@pdf-lib/fontkit');
const fs = require('fs');
const path = require('path');

const formatMoney = (amount) => {
  return new Intl.NumberFormat('fr-DZ').format(amount || 0) + ' DA';
};

const generateConsultationNumber = (project) => {
  const year = new Date().getFullYear();
  const shortId = project._id.toString().slice(-6);
  return `${year}/${shortId}`;
};

const generateCahierCharges = async (project, language = 'fr') => {
  try {
    // Load the standard PDF template
    const templatePath = path.join(__dirname, '../templates/cahier_charge_standard.pdf');
    
    if (!fs.existsSync(templatePath)) {
      throw new Error('Template PDF not found at: ' + templatePath);
    }
    
    const templateBytes = fs.readFileSync(templatePath);
    
    // Load the PDF document
    const pdfDoc = await PDFDocument.load(templateBytes);
    
    // Register fontkit
    pdfDoc.registerFontkit(fontkit);
    
    // Load Arabic fonts
    const regularFontPath = path.join(__dirname, '../fonts/NotoSansArabic-Regular.ttf');
    const boldFontPath = path.join(__dirname, '../fonts/NotoSansArabic-Bold.ttf');
    
    const regularFontBytes = fs.readFileSync(regularFontPath);
    const boldFontBytes = fs.readFileSync(boldFontPath);
    
    const arabicFont = await pdfDoc.embedFont(regularFontBytes);
    const arabicBoldFont = await pdfDoc.embedFont(boldFontBytes);
    
    console.log('✅ Arabic fonts loaded successfully');
    
    const consultationNumber = generateConsultationNumber(project);
    const lots = project.technicalDocs?.lots || [];
    const deliveryDeadline = project.technicalDocs?.duration || '30 jours';
    
    // Calculate totals
    const totalHT = lots.reduce((sum, lot) => 
      sum + lot.items.reduce((s, i) => s + (i.quantity * i.price), 0), 0);
    const tvaAmount = totalHT * 0.19;
    const totalTTC = totalHT + tvaAmount;
    
    // Get the first page
    const pages = pdfDoc.getPages();
    const firstPage = pages[0];
    
    // ========== DRAW TEXT ON THE EXISTING PDF ==========
    // Consultation Number
    firstPage.drawText(consultationNumber, {
      x: 350,
      y: 550,
      size: 12,
      font: arabicBoldFont,
      color: rgb(0, 0, 0),
    });
    
    // Project Name
    firstPage.drawText(project.projectName, {
      x: 200,
      y: 520,
      size: 10,
      font: arabicFont,
      color: rgb(0, 0, 0),
    });
    
    // Lots information
    let lotY = 490;
    for (let i = 0; i < lots.length; i++) {
      const lot = lots[i];
      const lotText = `الحصة رقم :${lot.lotId.toString().padStart(2, '0')}  ${lot.lotName}`;
      firstPage.drawText(lotText, {
        x: 200,
        y: lotY - (i * 20),
        size: 9,
        font: arabicFont,
        color: rgb(0, 0, 0),
      });
    }
    
    // Delivery deadline
    firstPage.drawText(deliveryDeadline, {
      x: 400,
      y: 300,
      size: 10,
      font: arabicFont,
      color: rgb(0, 0, 0),
    });
    
    // ========== ADD NEW PAGES FOR LOT TABLES ==========
    for (let lotIdx = 0; lotIdx < lots.length; lotIdx++) {
      const lot = lots[lotIdx];
      
      // Add a new page for this lot's tables
      const newPage = pdfDoc.addPage();
      let y = 750;
      
      // Lot title
      newPage.drawText(`الحصة رقم ${lot.lotId.toString().padStart(2, '0')} : ${lot.lotName}`, {
        x: 50,
        y: y,
        size: 12,
        font: arabicBoldFont,
        color: rgb(0, 0, 0),
      });
      
      y -= 40;
      
      // ===== UNIT PRICE TABLE =====
      newPage.drawText("جدول الأسعار الوحدوي", {
        x: 50,
        y: y,
        size: 11,
        font: arabicBoldFont,
        color: rgb(0, 0, 0),
      });
      
      y -= 25;
      
      // Table headers
      newPage.drawText("N°", { x: 50, y: y, size: 9, font: arabicBoldFont });
      newPage.drawText("Désignation", { x: 80, y: y, size: 9, font: arabicBoldFont });
      newPage.drawText("PU HT", { x: 350, y: y, size: 9, font: arabicBoldFont });
      newPage.drawText("PU HT En lettres", { x: 420, y: y, size: 9, font: arabicBoldFont });
      
      y -= 15;
      
      // Draw separator line
      newPage.drawLine({
        start: { x: 50, y: y + 5 },
        end: { x: 550, y: y + 5 },
        thickness: 1,
        color: rgb(0, 0, 0),
      });
      
      y -= 15;
      
      // Unit price items
      for (let idx = 0; idx < lot.items.length; idx++) {
        const item = lot.items[idx];
        if (y < 100) {
          const nextPage = pdfDoc.addPage();
          y = 750;
        }
        
        newPage.drawText((idx + 1).toString(), { x: 50, y: y, size: 8, font: arabicFont });
        newPage.drawText(item.designation.length > 30 ? item.designation.substring(0, 30) + '...' : item.designation, { x: 80, y: y, size: 8, font: arabicFont });
        newPage.drawText(formatMoney(item.price), { x: 350, y: y, size: 8, font: arabicFont });
        newPage.drawText(formatMoney(item.price), { x: 420, y: y, size: 8, font: arabicFont });
        
        y -= 15;
      }
      
      y -= 30;
      
      // ===== QUANTITATIVE TABLE =====
      newPage.drawText("الكشف الكمي و النوعي", {
        x: 50,
        y: y,
        size: 11,
        font: arabicBoldFont,
        color: rgb(0, 0, 0),
      });
      
      y -= 25;
      
      // Table headers
      newPage.drawText("N°", { x: 50, y: y, size: 9, font: arabicBoldFont });
      newPage.drawText("Désignation", { x: 80, y: y, size: 9, font: arabicBoldFont });
      newPage.drawText("Qté", { x: 300, y: y, size: 9, font: arabicBoldFont });
      newPage.drawText("PU HT", { x: 350, y: y, size: 9, font: arabicBoldFont });
      newPage.drawText("Montant HT", { x: 420, y: y, size: 9, font: arabicBoldFont });
      
      y -= 15;
      
      // Draw separator line
      newPage.drawLine({
        start: { x: 50, y: y + 5 },
        end: { x: 550, y: y + 5 },
        thickness: 1,
        color: rgb(0, 0, 0),
      });
      
      y -= 15;
      
      let lotTotal = 0;
      
      // Quantitative items
      for (let idx = 0; idx < lot.items.length; idx++) {
        const item = lot.items[idx];
        const itemTotal = item.quantity * item.price;
        lotTotal += itemTotal;
        
        if (y < 100) {
          const nextPage = pdfDoc.addPage();
          y = 750;
        }
        
        newPage.drawText((idx + 1).toString(), { x: 50, y: y, size: 8, font: arabicFont });
        newPage.drawText(item.designation.length > 30 ? item.designation.substring(0, 30) + '...' : item.designation, { x: 80, y: y, size: 8, font: arabicFont });
        newPage.drawText(item.quantity.toString(), { x: 300, y: y, size: 8, font: arabicFont });
        newPage.drawText(formatMoney(item.price), { x: 350, y: y, size: 8, font: arabicFont });
        newPage.drawText(formatMoney(itemTotal), { x: 420, y: y, size: 8, font: arabicFont });
        
        y -= 15;
      }
      
      y -= 20;
      
      // Lot totals
      newPage.drawText(`Montant DA (HT): ${formatMoney(lotTotal)}`, { x: 350, y: y, size: 9, font: arabicBoldFont });
      y -= 15;
      newPage.drawText(`T.V.A 19%: ${formatMoney(lotTotal * 0.19)}`, { x: 350, y: y, size: 9, font: arabicBoldFont });
      y -= 15;
      newPage.drawText(`Montant DA (TTC): ${formatMoney(lotTotal * 1.19)}`, { x: 350, y: y, size: 9, font: arabicBoldFont });
      
      y -= 30;
      
      // Delivery deadline
      newPage.drawText(`أجل التسليم : ${deliveryDeadline}`, { x: 50, y: y, size: 9, font: arabicFont });
      
      y -= 40;
      
      // Signature
      newPage.drawText("حرر و يوم ....................", { x: 50, y: y, size: 8, font: arabicFont });
      y -= 15;
      newPage.drawText("قرئ و قبل (مكتوبة بخط اليد)", { x: 50, y: y, size: 8, font: arabicFont });
      y -= 15;
      newPage.drawText("المشهد (الإضاءة و الملم)", { x: 50, y: y, size: 8, font: arabicFont });
    }
    
    // ===== FINAL PAGE - GLOBAL TOTALS =====
    const totalsPage = pdfDoc.addPage();
    let y = 750;
    
    totalsPage.drawText("الموجز العام", {
      x: 50,
      y: y,
      size: 12,
      font: arabicBoldFont,
      color: rgb(0, 0, 0),
    });
    
    y -= 40;
    
    totalsPage.drawText(`المبلغ الإجمالي (HT): ${formatMoney(totalHT)}`, { x: 50, y: y, size: 10, font: arabicFont });
    y -= 20;
    totalsPage.drawText(`رسم القيمة المضافة (19%): ${formatMoney(tvaAmount)}`, { x: 50, y: y, size: 10, font: arabicFont });
    y -= 20;
    totalsPage.drawText(`المبلغ الإجمالي (TTC): ${formatMoney(totalTTC)}`, { x: 50, y: y, size: 11, font: arabicBoldFont });
    
    // Save the modified PDF
    const pdfBytes = await pdfDoc.save();
    return Buffer.from(pdfBytes);
    
  } catch (error) {
    console.error('PDF generation error:', error);
    throw error;
  }
};

module.exports = { generateCahierCharges };