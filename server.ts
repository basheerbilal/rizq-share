import express from 'express';
import { createServer as createViteServer } from 'vite';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';

import fs from 'fs';
import makeWASocket, { DisconnectReason, useMultiFileAuthState } from '@whiskeysockets/baileys';
import qrcodeTerminal from 'qrcode-terminal';
import pino from 'pino';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Manual .env loader for Node process
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split(/\r?\n/).forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const parts = trimmed.split('=');
    if (parts.length >= 2) {
      const key = parts[0].trim();
      const val = parts.slice(1).join('=').trim();
      process.env[key] = val;
    }
  });
}

let sock: any = null;

async function connectToWhatsApp() {
  try {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');
    
    const waConfig = {
      auth: state,
      printQRInTerminal: false,
      logger: pino({ level: 'silent' }),
      syncFullHistory: false,
      markOnlineOnConnect: false,
      getMessage: async () => undefined
    };

    sock = (makeWASocket as any).default ? (makeWASocket as any).default(waConfig) : makeWASocket(waConfig);

    sock.ev.on('connection.update', (update: any) => {
      const { connection, lastDisconnect, qr } = update;
      if (qr) {
        console.log('\n--- SCAN THIS QR CODE WITH WHATSAPP TO LINK RIZQ-SHARE GATEWAY ---\n');
        qrcodeTerminal.generate(qr, { small: true });
        console.log('\n--------------------------------------------------------------\n');
      }
      
      if (connection === 'close') {
        const statusCode = (lastDisconnect?.error as any)?.output?.statusCode;
        const isLoggedOut = statusCode === DisconnectReason.loggedOut || statusCode === 401 || statusCode === 403;
        
        if (isLoggedOut) {
          console.log('⚠️ WhatsApp session unlinked/expired. Clearing session folder to generate a new QR Code...');
          try {
            if (fs.existsSync('auth_info_baileys')) {
              fs.rmSync('auth_info_baileys', { recursive: true, force: true });
            }
          } catch (e) {
            console.error('Error clearing auth folder:', e);
          }
        } else {
          console.log(`WhatsApp connection closed (Code: ${statusCode || 'unknown'}). Retrying in 3 seconds...`);
        }

        setTimeout(() => {
          connectToWhatsApp();
        }, 3000);
      } else if (connection === 'open') {
        console.log('🟢 RIZQ-SHARE GATEWAY: WhatsApp connection is open and ready!');
      }
    });

    sock.ev.on('creds.update', saveCreds);
  } catch (err) {
    console.error('Failed to initialize Baileys:', err);
  }
}

connectToWhatsApp();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Email Configuration
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: false
    }
  });

  // Verify SMTP connection
  transporter.verify((error, success) => {
    if (error) {
      console.log('SMTP connection error:', error);
    } else {
      console.log('SMTP server is ready to send messages');
    }
  });

  // API Routes
  app.post('/api/contact', async (req, res) => {
    const { name, email, subject, message } = req.body;

    const mailOptions = {
      from: '"Rizq-Share Support" <rizqshare.pk@gmail.com>',
      to: email,
      subject: 'Message Received: Rizq-Share Support',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            .email-container { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; }
            .header { background: #059669; padding: 40px 20px; text-align: center; color: white; }
            .content { padding: 40px 30px; line-height: 1.6; color: #1e293b; }
            .footer { background: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #64748b; }
            .message-box { background: #f1f5f9; padding: 20px; border-radius: 8px; margin-top: 20px; font-style: italic; }
            .btn { display: inline-block; padding: 12px 24px; background: #059669; color: white !important; text-decoration: none; border-radius: 6px; font-weight: bold; margin-top: 25px; }
          </style>
        </head>
        <body>
          <div class="email-container">
            <div class="header">
              <h1 style="margin:0; font-size: 28px; letter-spacing: -0.5px;">Rizq-Share</h1>
              <p style="margin:10px 0 0; opacity: 0.9;">Connecting Surplus to Need</p>
            </div>
            <div class="content">
              <h2 style="color: #059669; margin-top: 0;">Hello ${name},</h2>
              <p>Thank you for reaching out to Rizq-Share. We've successfully received your message regarding <strong>"${subject}"</strong>.</p>
              <p>Our advocacy team is currently reviewing your inquiry and will provide a detailed response within 24-48 hours.</p>
              
              <div class="message-box">
                "Hi, I've received your message: ${message.substring(0, 100)}${message.length > 100 ? '...' : ''}"
              </div>

              <p>In the meantime, you can explore our latest impact metrics on the platform.</p>
              <a href="${process.env.APP_URL || '#'}" class="btn">View Dashboard</a>
            </div>
            <div class="footer">
              <p>&copy; 2024 Rizq-Share. All rights reserved.</p>
              <p>Empowering Surplus to End Hunger, Together.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    try {
      if (process.env.SMTP_USER && process.env.SMTP_PASS) {
        await transporter.sendMail(mailOptions);
      }
      res.json({ success: true, message: 'Email sent successfully' });
    } catch (error) {
      console.error('Email error:', error);
      res.status(500).json({ success: false, error: 'Failed to send email' });
    }
  });

  app.post('/api/register-update', async (req, res) => {
    const { name, email, status } = req.body;

    const isApproved = status === 'APPROVED';
    const mailOptions = {
      from: '"Rizq-Share Admin" <rizqshare.pk@gmail.com>',
      to: email,
      subject: `Rizq-Share: Registration ${isApproved ? 'Approved' : 'Update'}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            .email-container { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; }
            .header { background: ${isApproved ? '#059669' : '#1e293b'}; padding: 40px 20px; text-align: center; color: white; }
            .content { padding: 40px 30px; line-height: 1.6; color: #1e293b; }
            .footer { background: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #64748b; }
            .status-badge { display: inline-block; padding: 6px 12px; border-radius: 20px; font-weight: bold; background: ${isApproved ? '#dcfce7' : '#fee2e2'}; color: ${isApproved ? '#166534' : '#991b1b'}; }
            .btn { display: inline-block; padding: 12px 24px; background: #059669; color: white !important; text-decoration: none; border-radius: 6px; font-weight: bold; margin-top: 25px; }
          </style>
        </head>
        <body>
          <div class="email-container">
            <div class="header">
              <h1 style="margin:0; font-size: 28px;">Rizq-Share</h1>
              <p style="margin:10px 0 0; opacity: 0.9;">Membership Decision</p>
            </div>
            <div class="content">
              <h2 style="margin-top: 0;">Hello ${name},</h2>
              <p>We have completed the review of your registration application for the Rizq-Share community platform.</p>
              
              <div style="margin: 20px 0;">
                <strong>Current Status:</strong> <span class="status-badge">${isApproved ? 'APPROVED' : 'REJECTED'}</span>
              </div>

              ${isApproved 
                ? `<p><strong>Congratulations!</strong> Your account is now fully verified. You can now access the full suite of food rescue tools, manage listings, and coordinate deliveries.</p>
                   <a href="${process.env.APP_URL || '#'}" class="btn">Get Started Now</a>` 
                : `<p>After careful consideration, we are unable to approve your application at this time as it does not meet our current verification benchmarks.</p>
                   <p>If you have additional documentation or believe there has been a misunderstanding, please reach out via our Help Center.</p>`}

              <p style="margin-top: 30px;">Thank you for your interest in our mission.</p>
              <p>Best regards,<br>The Rizq-Share Compliance Team</p>
            </div>
            <div class="footer">
              <p>This is an automated administrative notification.</p>
              <p>&copy; 2024 Rizq-Share Impact Initiative</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    try {
      if (process.env.SMTP_USER && process.env.SMTP_PASS) {
        await transporter.sendMail(mailOptions);
      }
      res.json({ success: true });
    } catch (error) {
      console.error('Email error:', error);
      res.status(500).json({ success: false });
    }
  });

  app.post('/api/forgot-password', async (req, res) => {
    const { email, password } = req.body;

    const mailOptions = {
      from: '"Rizq-Share Security" <rizqshare.pk@gmail.com>',
      to: email,
      subject: 'Rizq-Share: Your Forgotten Password',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            .email-container { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; }
            .header { background: #1e293b; padding: 40px 20px; text-align: center; color: white; }
            .content { padding: 40px 30px; line-height: 1.6; color: #1e293b; }
            .footer { background: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #64748b; }
            .password-box { background: #f1f5f9; padding: 25px; border-radius: 12px; margin: 25px 0; text-align: center; border: 2px dashed #cbd5e1; }
            .password-text { font-family: 'Courier New', Courier, monospace; font-size: 24px; font-weight: bold; color: #059669; letter-spacing: 2px; }
            .btn { display: inline-block; padding: 12px 24px; background: #059669; color: white !important; text-decoration: none; border-radius: 6px; font-weight: bold; margin-top: 10px; }
          </style>
        </head>
        <body>
          <div class="email-container">
            <div class="header">
              <h1 style="margin:0; font-size: 28px;">Rizq-Share</h1>
              <p style="margin:10px 0 0; opacity: 0.9;">Account Recovery</p>
            </div>
            <div class="content">
              <h2 style="margin-top: 0;">Password Recovery Request</h2>
              <p>We received a request to retrieve the password for your Rizq-Share account. If you did not make this request, please secure your account immediately.</p>
              
              <div class="password-box">
                <p style="margin-top:0; font-size: 10px; text-transform: uppercase; letter-spacing: 0.1em; color: #64748b;">Your Current Password</p>
                <div class="password-text">${password}</div>
              </div>

              <p>For security reasons, we recommend updating your password once you log back in via the dashboard profile settings.</p>
              
              <a href="${process.env.APP_URL || '#'}/#/auth" class="btn">Log In Now</a>

              <p style="margin-top: 30px; font-size: 12px; color: #94a3b8;">Helpful Tip: Never share your account credentials with anyone. Rizq-Share staff will never ask for your password via email or phone.</p>
            </div>
            <div class="footer">
              <p>This is a security-related notification.</p>
              <p>&copy; 2024 Rizq-Share Security Team</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    try {
      if (process.env.SMTP_USER && process.env.SMTP_PASS) {
        await transporter.sendMail(mailOptions);
        console.log(`Password reset email sent to ${email}`);
        res.json({ success: true });
      } else {
        console.warn('SMTP credentials missing. Email not sent.');
        res.status(503).json({ success: false, error: 'Email service unconfigured' });
      }
    } catch (error) {
      console.error('Email error:', error);
      res.status(500).json({ success: false });
    }
  });

  app.post('/api/notify-listing-status', async (req, res) => {
    const { donorEmail, donorName, dishName, quantity, status } = req.body;

    if (!donorEmail) {
      return res.status(400).json({ success: false, error: 'Donor email is required' });
    }

    const mailOptions = {
      from: '"Rizq-Share Operations" <rizqshare.pk@gmail.com>',
      to: donorEmail,
      subject: `Rizq-Share: Your Food Donation is Collected & Verified!`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            .email-container { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; }
            .header { background: #059669; padding: 45px 20px; text-align: center; color: white; }
            .content { padding: 40px 30px; line-height: 1.6; color: #1e293b; }
            .footer { background: #f8fafc; padding: 25px; text-align: center; font-size: 11px; color: #64748b; border-top: 1px solid #f1f5f9; }
            .status-badge { display: inline-block; padding: 6px 12px; border-radius: 20px; font-weight: bold; background: #dcfce7; color: #166534; font-size: 11px; letter-spacing: 0.5px; }
            .info-box { background: #f8fafc; padding: 20px; border-radius: 12px; margin: 25px 0; border: 1px solid #e2e8f0; }
            .btn { display: inline-block; padding: 12px 28px; background: #059669; color: white !important; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 15px; }
          </style>
        </head>
        <body>
          <div class="email-container">
            <div class="header">
              <h1 style="margin:0; font-size: 30px; font-weight: 800; letter-spacing: -0.5px;">Rizq-Share</h1>
              <p style="margin:8px 0 0; opacity: 0.9; font-size: 14px;">Surplus Food Match Initiative</p>
            </div>
            <div class="content">
              <h2 style="margin-top: 0; color: #059669; font-weight: 700;">Assalam-o-Alaikum ${donorName || 'Donor'},</h2>
              <p>We are thrilled to notify you that your generous food donation listing has been successfully <strong>collected, verified, and released</strong> on-site by our designated partner NGO team!</p>
              
              <div class="info-box">
                <p style="margin: 0 0 10px 0; font-size: 13px; color: #64748b; text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px;">Donation Specifications</p>
                <div style="font-size: 15px; line-height: 1.8;">
                  <p style="margin: 0;"><strong>Dish/Item:</strong> ${dishName}</p>
                  <p style="margin: 0;"><strong>Quantity:</strong> ${quantity}</p>
                  <p style="margin: 0; margin-top: 10px;"><strong>Status:</strong> <span class="status-badge">COLLECTED & VERIFIED</span></p>
                </div>
              </div>

              <p>Because of your contribution, high-quality surplus meals have been salvaged and are on their way to feeding those in severe food insecurity. Your support makes all the difference.</p>
              
              <p>You can view your complete listing logs, download certified softcopy reports, or view your overall impact stats at any time on your dashboard.</p>

              <div style="text-align: center; margin: 30px 0 10px;">
                <a href="${process.env.APP_URL || 'http://localhost:3000'}/#/donor" class="btn">View My Donor Dashboard</a>
              </div>

              <p style="margin-top: 35px; font-size: 11px; color: #94a3b8; line-height: 1.5;">This is an automated real-time notification from Rizq-Share PK. Please do not reply directly to this mail.</p>
            </div>
            <div class="footer">
              <p>&copy; 2026 Rizq-Share Pakistan. All rights reserved.</p>
              <p>Eliminating hunger and food wastage in Pakistani urban centers.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    try {
      if (process.env.SMTP_USER && process.env.SMTP_PASS) {
        await transporter.sendMail(mailOptions);
        console.log(`Donation collection status email sent to ${donorEmail}`);
        res.json({ success: true });
      } else {
        console.warn('SMTP credentials missing. Email not sent, doing log instead.');
        console.log(`[SMTP LOG] To: ${donorEmail}\\nSubject: ${mailOptions.subject}`);
        res.json({ success: true, mocked: true });
      }
    } catch (error) {
      console.error('Email error:', error);
      res.status(500).json({ success: false, error: 'Failed to dispatch email' });
    }
  });

  app.post('/api/send-whatsapp', async (req: any, res: any) => {
    const { to, message } = req.body;
    
    if (!sock) {
      return res.status(503).json({ error: 'WhatsApp gateway not initialized' });
    }

    try {
      let cleanPhone = to.replace(/[^0-9]/g, '');
      if (cleanPhone.startsWith('0')) {
        cleanPhone = '92' + cleanPhone.substring(1);
      }
      
      const jid = `${cleanPhone}@s.whatsapp.net`;
      await sock.sendMessage(jid, { text: message });
      console.log(`[Local Gateway] WhatsApp sent to ${cleanPhone}`);
      res.json({ success: true, message: 'Message sent successfully' });
    } catch (err: any) {
      console.error('WhatsApp send error:', err);
      res.status(500).json({ error: err.message || 'Failed to send WhatsApp message' });
    }
  });

  app.post('/api/donation-approved', async (req: any, res: any) => {
    const { donorName, donorEmail, amount, type, method, trxId } = req.body;

    const mailOptions = {
      from: '"Rizq-Share Finance" <rizqshare.pk@gmail.com>',
      to: donorEmail,
      subject: `Rizq-Share: Zakat/Donation Approved Successfully!`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            .email-container { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; }
            .header { background: #059669; padding: 45px 20px; text-align: center; color: white; }
            .content { padding: 40px 30px; line-height: 1.6; color: #1e293b; }
            .footer { background: #f8fafc; padding: 25px; text-align: center; font-size: 11px; color: #64748b; border-top: 1px solid #f1f5f9; }
            .status-badge { display: inline-block; padding: 6px 12px; border-radius: 20px; font-weight: bold; background: #dcfce7; color: #166534; font-size: 11px; letter-spacing: 0.5px; }
            .info-box { background: #f8fafc; padding: 20px; border-radius: 12px; margin: 25px 0; border: 1px solid #e2e8f0; }
          </style>
        </head>
        <body>
          <div class="email-container">
            <div class="header">
              <h1 style="margin:0; font-size: 30px; font-weight: 800; letter-spacing: -0.5px;">Rizq-Share</h1>
              <p style="margin:8px 0 0; opacity: 0.9; font-size: 14px;">Zakat & Sadaqah Hub</p>
            </div>
            <div class="content">
              <h2 style="margin-top: 0; color: #059669; font-weight: 700;">Assalam-o-Alaikum ${donorName || 'Donor'},</h2>
              <p>We are pleased to inform you that your generous donation has been verified and officially **APPROVED** by our compliance team!</p>
              
              <div class="info-box">
                <p style="margin: 0 0 10px 0; font-size: 13px; color: #64748b; text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px;">Transaction Details</p>
                <div style="font-size: 15px; line-height: 1.8;">
                  <p style="margin: 0;"><strong>Donation Type:</strong> ${type}</p>
                  <p style="margin: 0;"><strong>Amount:</strong> PKR ${parseFloat(amount).toLocaleString()}</p>
                  <p style="margin: 0;"><strong>Method:</strong> ${method}</p>
                  <p style="margin: 0;"><strong>Transaction ID:</strong> ${trxId}</p>
                  <p style="margin: 0; margin-top: 10px;"><strong>Status:</strong> <span class="status-badge">APPROVED & CERTIFIED</span></p>
                </div>
              </div>

              <p>Your contribution has been successfully credited and will be deployed immediately to secure nutritious meals for those in need. JazakAllah Khair for your trust and support.</p>
              
              <p>You can log in to your dashboard to download your certified softcopy receipt at any time.</p>
            </div>
            <div class="footer">
              <p>&copy; 2026 Rizq-Share Pakistan. All rights reserved.</p>
              <p>Eliminating hunger and food wastage in Pakistani urban centers.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    try {
      if (process.env.SMTP_USER && process.env.SMTP_PASS) {
        await transporter.sendMail(mailOptions);
        console.log(`Donation approval status email sent to ${donorEmail}`);
        res.json({ success: true });
      } else {
        console.log(`[SMTP MOCK] To: ${donorEmail} | Approved ${type} of PKR ${amount}`);
        res.json({ success: true, mocked: true });
      }
    } catch (error) {
      console.error('Email error:', error);
      res.status(500).json({ success: false, error: 'Failed to dispatch email' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
