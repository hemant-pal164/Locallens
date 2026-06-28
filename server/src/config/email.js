const sgMail = require('@sendgrid/mail');

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

/**
 * Send password reset email
 * @param {string} toEmail - recipient email
 * @param {string} resetUrl - full reset link
 * @param {string} userName - user's first name
 */
const sendPasswordResetEmail = async (toEmail, resetUrl, userName) => {
  const msg = {
    to: toEmail,
    from: {
      email: process.env.EMAIL_FROM,
      name: process.env.EMAIL_FROM_NAME || 'LocalLens',
    },
    subject: 'Reset Your LocalLens Password',
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: 'Inter', sans-serif; background: #f8fafc; padding: 40px 20px;">
          <div style="max-width: 560px; margin: 0 auto; background: #fff; border-radius: 16px; padding: 40px; box-shadow: 0 4px 24px rgba(0,0,0,0.06);">
            <h1 style="color: #0F172A; font-size: 24px; margin-bottom: 8px;">Reset Your Password</h1>
            <p style="color: #64748b; font-size: 15px;">Hi ${userName},</p>
            <p style="color: #64748b; font-size: 15px;">We received a request to reset your LocalLens password. Click the button below to set a new password:</p>
            <a href="${resetUrl}" style="display: inline-block; background: #F97316; color: #fff; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-weight: 600; font-size: 15px; margin: 24px 0;">Reset Password</a>
            <p style="color: #94a3b8; font-size: 13px; margin-top: 24px;">This link expires in 60 minutes. If you didn't request a password reset, you can safely ignore this email.</p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
            <p style="color: #94a3b8; font-size: 12px;">© ${new Date().getFullYear()} LocalLens. All rights reserved.</p>
          </div>
        </body>
      </html>
    `,
  };

  await sgMail.send(msg);
};

module.exports = { sendPasswordResetEmail };
