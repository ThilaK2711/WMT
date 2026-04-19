# GovConnect Backend - Email Setup Guide

This guide explains how to set up email functionality for the forgot password feature.

## Why Email?

When users click "Forgot Password" and enter their email, they will receive a One-Time Password (OTP) directly in their email inbox. This is more secure and user-friendly than displaying the OTP on screen.

## Setup Options

### Option 1: Gmail (Recommended for Development)

**Easiest setup for testing and development!**

1. **Enable 2-Factor Authentication:**
   - Go to myaccount.google.com
   - Click "Security" in the left menu
   - Enable "2-Step Verification"

2. **Generate App Password:**
   - Go to myaccount.google.com
   - Click "Security" in the left menu
   - Find "App passwords" (only appears if 2FA is enabled)
   - Select "Mail" and "Windows Computer"
   - Copy the generated 16-character password

3. **Update .env file:**
   ```
   EMAIL_SERVICE=gmail
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=your-16-char-app-password (NOT your regular password)
   EMAIL_FROM="GovConnect Support <noreply@govconnect.app>"
   ```

4. **Restart the server** - You should see: ✓ Email service is configured correctly

---

### Option 2: Custom SMTP Server

For businesses with their own email server.

1. **Get SMTP Details:** Get these from your email provider:
   - SMTP Host (e.g., smtp.example.com)
   - SMTP Port (usually 587 or 465)
   - Username and Password

2. **Update .env file:**
   ```
   EMAIL_SERVICE=smtp
   EMAIL_HOST=smtp.example.com
   EMAIL_PORT=587
   EMAIL_SECURE=false
   EMAIL_USER=your-username
   EMAIL_PASSWORD=your-password
   EMAIL_FROM="GovConnect Support <noreply@govconnect.app>"
   ```

---

### Option 3: SendGrid (Recommended for Production)

Professional email service with great deliverability.

1. **Create SendGrid Account:**
   - Sign up at sendgrid.com
   - Verify sender domain

2. **Create API Key:**
   - Go to Settings → API Keys
   - Create new API key (Full Access)

3. **Update .env file:**
   ```
   EMAIL_SERVICE=sendgrid
   EMAIL_USER=apikey
   EMAIL_PASSWORD=SG.xxxxxxxxxxx... (your API key)
   EMAIL_FROM="GovConnect Support <noreply@govconnect.app>"
   ```

---

## How It Works

1. User clicks "Forgot Password" on the login screen
2. User enters their email address
3. Backend generates a 6-digit OTP
4. OTP is sent to the user's email with professional formatting
5. User checks their email and enters the OTP in the app
6. User resets their password

## Testing Email

You can test with your own email:

1. Complete the setup for your chosen email provider
2. Start the backend server
3. Look for the status message in the terminal:
   - ✓ Email service is configured correctly
   - ⚠ Email service not configured properly

4. Use the mobile app to test the forgot password flow

## Troubleshooting

**"Email service not configured properly"**
- Check your EMAIL_USER and EMAIL_PASSWORD are correct
- For Gmail: Make sure you're using the 16-character App Password, not your regular password
- Check that 2FA is enabled on your Gmail account

**"Failed to send OTP"**
- Check email configuration in .env
- Verify internet connection
- Check provider's sending limits

**"OTP not received"**
- Check spam/junk folder
- Verify the email address is correct
- Try resending
- Check email provider logs

## Email Content

Users will receive a professional-looking email with:
- Brand logo and name (GovConnect)
- Clear OTP in large, easy-to-read format
- Expiration time (5 minutes)
- Security warnings
- Instructions

## Security Notes

- OTPs expire after 5 minutes
- OTPs are single-use (can't be used twice)
- Email passwords should never be committed to git
- Use environment variables for sensitive data
- In production, use professional email providers like SendGrid

## Environment Variables

Copy `.env.example` to `.env` and fill in your email configuration:

```bash
cp .env.example .env
```

Then edit `.env` with your email provider details.
