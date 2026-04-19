const nodemailer = require('nodemailer');
const env = require('../config/env');

// Create transporter based on environment config
const createTransporter = () => {
  // Using Gmail with app-specific password (recommended for development)
  // For production, use SendGrid, AWS SES, or other professional email services
  if (env.EMAIL_SERVICE === 'gmail') {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: env.EMAIL_USER,
        pass: env.EMAIL_PASSWORD,
      },
    });
  }

  // Using custom SMTP server
  if (env.EMAIL_HOST) {
    return nodemailer.createTransport({
      host: env.EMAIL_HOST,
      port: env.EMAIL_PORT || 587,
      secure: env.EMAIL_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: env.EMAIL_USER,
        pass: env.EMAIL_PASSWORD,
      },
    });
  }

  // Fallback: development mode (doesn't actually send emails)
  return nodemailer.createTransport({
    host: 'localhost',
    port: 1025,
    ignoreTLS: true,
  });
};

const transporter = createTransporter();

// Email templates
const otpTemplate = (recipientName, otp, expiresInMinutes = 5) => ({
  subject: 'GovConnect - Password Reset OTP',
  html: `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f9fafb; padding: 20px;">
      <div style="background-color: white; border-radius: 8px; padding: 32px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
        
        <!-- Header -->
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="color: #0f172a; margin: 0; font-size: 28px;">GovConnect</h1>
          <p style="color: #64748b; margin: 8px 0 0 0; font-size: 14px;">Citizen Services Portal</p>
        </div>

        <!-- Main content -->
        <div style="margin-bottom: 32px;">
          <p style="color: #0f172a; font-size: 16px; margin-top: 0;">
            Hello <strong>${recipientName}</strong>,
          </p>
          
          <p style="color: #475569; font-size: 15px; line-height: 1.6; margin: 16px 0;">
            We received a request to reset the password for your GovConnect account. Use the OTP below to proceed with resetting your password.
          </p>

          <!-- OTP Box -->
          <div style="background-color: #f0f9ff; border: 2px solid #0ea5e9; border-radius: 8px; padding: 24px; text-align: center; margin: 24px 0;">
            <p style="color: #64748b; font-size: 13px; margin: 0 0 12px 0; text-transform: uppercase; letter-spacing: 1px;">
              Your One-Time Password
            </p>
            <h2 style="color: #0369a1; font-size: 36px; letter-spacing: 8px; margin: 0; font-family: 'Courier New', monospace; font-weight: bold;">
              ${otp}
            </h2>
            <p style="color: #0ea5e9; font-size: 13px; margin: 12px 0 0 0;">
              Valid for ${expiresInMinutes} minutes
            </p>
          </div>

          <!-- Instructions -->
          <div style="background-color: #f8fafc; border-left: 4px solid #3b82f6; padding: 16px; border-radius: 4px; margin: 24px 0;">
            <h3 style="color: #1e293b; font-size: 14px; margin: 0 0 8px 0;">Important:</h3>
            <ul style="color: #475569; font-size: 14px; padding-left: 20px; margin: 0;">
              <li>Never share this OTP with anyone</li>
              <li>GovConnect staff will never ask for your OTP</li>
              <li>If you didn't request this, please ignore this email</li>
            </ul>
          </div>

          <p style="color: #64748b; font-size: 15px; line-height: 1.6; margin: 24px 0;">
            If you didn't request a password reset, you can safely ignore this email. Your account security hasn't been compromised.
          </p>
        </div>

        <!-- Footer -->
        <div style="border-top: 1px solid #e2e8f0; padding-top: 24px; text-align: center;">
          <p style="color: #94a3b8; font-size: 12px; margin: 0 0 8px 0;">
            This is an automated message, please do not reply to this email.
          </p>
          <p style="color: #94a3b8; font-size: 12px; margin: 0;">
            © ${new Date().getFullYear()} GovConnect. All rights reserved.
          </p>
        </div>

      </div>
    </div>
  `,
});

const sendOtpEmail = async (email, name, otp) => {
  try {
    const { subject, html } = otpTemplate(name || email.split('@')[0], otp);

    const mailOptions = {
      from: `"GovConnect" <${env.EMAIL_FROM || env.EMAIL_USER}>`,
      to: email,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    
    console.log(`✓ OTP email sent to ${email} (Message ID: ${info.messageId})`);
    
    return {
      success: true,
      messageId: info.messageId,
      email,
    };
  } catch (error) {
    console.error(`✗ Failed to send OTP email to ${email}:`, error.message);
    throw new Error(`Failed to send OTP to ${email}`);
  }
};

const sendVerificationEmail = async (email, name, verificationLink) => {
  try {
    const mailOptions = {
      from: `"GovConnect" <${env.EMAIL_FROM || env.EMAIL_USER}>`,
      to: email,
      subject: 'GovConnect - Verify Your Email',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Email Verification</h2>
          <p>Click the link below to verify your email address:</p>
          <a href="${verificationLink}" style="display: inline-block; background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0;">
            Verify Email
          </a>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    return {
      success: true,
      messageId: info.messageId,
      email,
    };
  } catch (error) {
    console.error(`Failed to send verification email to ${email}:`, error.message);
    throw new Error(`Failed to send verification email`);
  }
};

// Test email configuration
const testEmailConfig = async () => {
  try {
    await transporter.verify();
    console.log('✓ Email service is configured correctly');
    return true;
  } catch (error) {
    console.warn('⚠ Email service not configured properly:', error.message);
    console.warn('  Password reset emails will not be sent.');
    return false;
  }
};

module.exports = {
  sendOtpEmail,
  sendVerificationEmail,
  testEmailConfig,
};
