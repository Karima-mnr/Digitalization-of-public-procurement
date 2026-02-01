const Member = require('../models/MemberCommission');
const nodemailer = require('nodemailer');

exports.createMember = async (req, res) => {
  try {
    const { name, email, phone, grade, memberId } = req.body;
    if (!name || !email || !memberId) return res.status(400).json({ error: 'name, email and memberId are required' });

    // prevent duplicate memberId or email
    const exists = await Member.findOne({ $or: [{ memberId }, { email }] });
    if (exists) return res.status(409).json({ error: 'Member with this ID or email already exists' });

    const member = await Member.create({ name, email, phone: phone || '', grade: grade || '', memberId });
    res.status(201).json({ message: 'Member created', member });
  } catch (err) {
    console.error('Error creating member:', err);
    res.status(500).json({ error: 'Failed to create member' });
  }
};

exports.listMembers = async (req, res) => {
  try {
    const members = await Member.find().sort({ createdAt: -1 });
    res.json(members);
  } catch (err) {
    console.error('Error listing members:', err);
    res.status(500).json({ error: 'Failed to list members' });
  }
};

exports.deleteMember = async (req, res) => {
  try {
    const { id } = req.params;
    const m = await Member.findByIdAndDelete(id);
    if (!m) return res.status(404).json({ error: 'Member not found' });
    res.json({ message: 'Member deleted' });
  } catch (err) {
    console.error('Error deleting member:', err);
    res.status(500).json({ error: 'Failed to delete member' });
  }
};

exports.updateMember = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, grade, memberId } = req.body;

    if (!name || !email || !memberId) {
      return res.status(400).json({ error: 'name, email and memberId are required' });
    }

    // ensure member exists
    const member = await Member.findById(id);
    if (!member) return res.status(404).json({ error: 'Member not found' });

    // check for duplicate email or memberId on other documents
    const conflict = await Member.findOne({
      $or: [{ email }, { memberId }],
      _id: { $ne: id }
    });
    if (conflict) return res.status(409).json({ error: 'Another member with this email or ID already exists' });

    member.name = name;
    member.email = email;
    member.phone = phone || '';
    member.grade = grade || '';
    member.memberId = memberId;

    await member.save();

    res.json({ message: 'Member updated', member });
  } catch (err) {
    console.error('Error updating member:', err);
    res.status(500).json({ error: 'Failed to update member' });
  }
};

// Send email to all members
exports.sendEmailToAll = async (req, res) => {
  try {
    const { subject, message, fromName } = req.body;
    if (!subject || !message) return res.status(400).json({ error: 'subject and message are required' });

    const members = await Member.find().select('email name');
    if (!members || members.length === 0) return res.status(404).json({ error: 'No members found' });

    // Configure transporter from env
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      } : undefined
    });

    // verify
    try { await transporter.verify(); } catch (err) {
      console.warn('SMTP verification failed', err.message);
      // continue — attempt to send anyway
    }

    const fromAddress = process.env.FROM_EMAIL || process.env.SMTP_USER || 'no-reply@example.com';
    const results = [];

    // Send sequentially to avoid rate limits; for production consider bulk or queue
    for (const m of members) {
      const mailOptions = {
        from: `${fromName || 'Procurement'} <${fromAddress}>`,
        to: m.email,
        subject,
        text: `Hello ${m.name || ''},\n\n${message}`,
        html: `<p>Hello ${m.name || ''},</p><p>${message.replace(/\n/g, '<br/>')}</p>`
      };

      try {
        const info = await transporter.sendMail(mailOptions);
        results.push({ email: m.email, ok: true, info });
      } catch (err) {
        console.error('Error sending to', m.email, err.message);
        results.push({ email: m.email, ok: false, error: err.message });
      }
    }

    res.json({ message: 'Emails processed', results });
  } catch (err) {
    console.error('Error in sendEmailToAll:', err);
    res.status(500).json({ error: 'Failed to send emails', details: err.message });
  }
};
