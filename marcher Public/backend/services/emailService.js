const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendVendorInvitationEmail = async (vendor, project, frontendUrl) => {
  const publishedDate = project.publicationDate ? new Date(project.publicationDate).toLocaleDateString('fr-DZ') : 'N/A';
  const deadlineDate = project.submissionDeadline ? new Date(project.submissionDeadline).toLocaleDateString('fr-DZ') : 'N/A';
  const openingTime = project.offersOpeningTime ? new Date(project.offersOpeningTime).toLocaleString('fr-DZ') : 'N/A';

  // Use the full URL for the PDF
const pdfUrl = `${frontendUrl}/api/cahier-charge/${project._id}`;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Invitation à Consultation</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; }
        .container { max-width: 600px; margin: 20px auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { background: #455A44; color: white; padding: 20px; text-align: center; }
        .header h2 { margin: 0 0 5px 0; color: white; }
        .header p { margin: 0; color: rgba(255,255,255,0.9); }
        .content { padding: 30px; }
        .greeting { font-size: 16px; margin-bottom: 20px; }
        .info { background: #EAF7E9; padding: 15px; border-radius: 8px; margin: 15px 0; }
        .info strong { color: #455A44; }
        .button-container { text-align: center; margin: 20px 0; }
        .button { display: inline-block; background: #455A44; color: white !important; text-decoration: none; padding: 12px 25px; border-radius: 5px; font-weight: bold; }
        .button:hover { background: #3a4d39; }
        .link { color: #455A44; text-decoration: none; }
        .footer { background: #f8f8f8; padding: 15px; text-align: center; font-size: 12px; color: #666; }
        .footer p { margin: 5px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h2>📢 Invitation à Consultation</h2>
          <p>Direction des Marchés Publics</p>
        </div>
        <div class="content">
          <p class="greeting">Bonjour <strong>${vendor.vendorName}</strong>,</p>
          
          <p>Vous êtes invité(e) à participer à la consultation suivante :</p>
          
          <div class="info">
            <strong>📋 Projet :</strong> ${project.projectName}<br>
            <strong>🔖 Référence :</strong> #${project._id.toString().slice(-8)}
          </div>
          
          <div class="info">
            <strong>📅 Dates importantes :</strong><br>
            • 📢 Publication : ${publishedDate}<br>
            • ⏰ Date limite de soumission : ${deadlineDate} (23:59)<br>
            • 👁️ Ouverture des offres : ${openingTime}
          </div>
          
        <div class="button-container">
            <a href="${pdfUrl}" class="button" style="color: white; background: #455A44; display: inline-block; text-decoration: none;">📄 Télécharger le Cahier des Charges</a>
        </div>
          
          <div style="text-align: center; margin-top: 20px;">
            <a href="${frontendUrl}/login" style="color: #455A44; text-decoration: none;">🔑 Accéder à mon espace</a>
          </div>
        </div>
        <div class="footer">
          <p>Cet email est généré automatiquement, merci de ne pas y répondre.</p>
          <p>© 2024 Direction des Marchés Publics - Algérie</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"Direction des Marchés Publics" <${process.env.EMAIL_USER}>`,
    to: vendor.vendorEmail,
    subject: `[INVITATION] Consultation: ${project.projectName}`,
    html: htmlContent,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent to ${vendor.vendorEmail}`);
    return { success: true };
  } catch (error) {
    console.error(`❌ Failed to send email to ${vendor.vendorEmail}:`, error.message);
    return { success: false, error: error.message };
  }
};

const sendVendorInvitations = async (vendors, project, frontendUrl) => {
  const results = [];
  for (const vendor of vendors) {
    const result = await sendVendorInvitationEmail(vendor, project, frontendUrl);
    results.push(result);
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  return results;
};

module.exports = { sendVendorInvitations };