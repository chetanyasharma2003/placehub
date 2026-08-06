import nodemailer from 'nodemailer';
import config from '../config/env.js';

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  }

  async sendWelcomeEmail(user) {
    const mailOptions = {
      from: process.env.SMTP_FROM || 'noreply@placehub.local',
      to: user.email,
      subject: '🎓 Welcome to PlaceHub!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #2563eb;">Welcome to PlaceHub!</h1>
          <p>Hi ${user.name},</p>
          <p>Thank you for signing up. PlaceHub is your complete placement preparation platform.</p>

          <div style="background: #f3f4f6; padding: 20px; margin: 20px 0; border-radius: 8px;">
            <h2 style="color: #1f2937; margin-top: 0;">Get Started:</h2>
            <ul>
              <li>📊 <strong>View Dashboard</strong> - See your personalized placement journey</li>
              <li>🏢 <strong>Browse Companies</strong> - Explore company hiring info and statistics</li>
              <li>📝 <strong>Read Experiences</strong> - Learn from others' interview experiences</li>
              <li>💡 <strong>Share Your Experience</strong> - Help others prepare better</li>
            </ul>
          </div>

          <p>You're part of a community of ${Math.floor(Math.random() * 5000 + 1000)} students preparing for their placements!</p>

          <p style="color: #6b7280; font-size: 12px; margin-top: 30px;">
            If you have any questions, reply to this email or visit our help center.
          </p>
        </div>
      `,
    };

    return this.sendEmail(mailOptions);
  }

  async sendExperienceApprovedEmail(user, experience, companyName) {
    const mailOptions = {
      from: process.env.SMTP_FROM || 'noreply@placehub.local',
      to: user.email,
      subject: '✅ Your Interview Experience Was Approved!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #059669;">Your Experience is Live!</h1>
          <p>Hi ${user.name},</p>
          <p>Great news! Your interview experience for <strong>${companyName}</strong> has been approved and published on PlaceHub.</p>

          <div style="background: #f0fdf4; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #059669;">
            <p style="margin: 0;"><strong>Your contribution is now helping students prepare for:</strong></p>
            <p style="margin: 5px 0;">Role: ${experience.role}</p>
            <p style="margin: 5px 0;">Year: ${experience.year}</p>
            <p style="margin: 0;">Outcome: ${experience.outcome}</p>
          </div>

          <p>Your experience will help other students understand what to expect and how to prepare better.</p>

          <a href="${config.CLIENT_URL}/experiences/${experience._id}" style="display: inline-block; background: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin: 20px 0;">View Your Experience</a>

          <p style="color: #6b7280; font-size: 12px; margin-top: 30px;">
            Thank you for contributing to the PlaceHub community!
          </p>
        </div>
      `,
    };

    return this.sendEmail(mailOptions);
  }

  async sendDeadlineReminderEmail(user, drive) {
    const daysLeft = Math.ceil(
      (new Date(drive.registrationDeadline) - new Date()) / (1000 * 60 * 60 * 24)
    );

    const mailOptions = {
      from: process.env.SMTP_FROM || 'noreply@placehub.local',
      to: user.email,
      subject: `⏰ Deadline Reminder: ${drive.companyId?.name || 'Company'} in ${daysLeft} days!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #dc2626;">Registration Deadline Reminder</h1>
          <p>Hi ${user.name},</p>
          <p>Don't miss out! Registration closes in <strong>${daysLeft} days</strong>.</p>

          <div style="background: #fef2f2; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #dc2626;">
            <h3 style="margin-top: 0; color: #991b1b;">${drive.companyId?.name}</h3>
            <p><strong>Role:</strong> ${drive.role}</p>
            <p><strong>Package:</strong> ${drive.package?.totalLPA} LPA</p>
            <p><strong>Deadline:</strong> ${new Date(drive.registrationDeadline).toLocaleDateString()}</p>
          </div>

          <p><strong>Eligibility:</strong></p>
          <ul>
            ${drive.eligibility?.minCGPA ? `<li>Min CGPA: ${drive.eligibility.minCGPA}</li>` : ''}
            ${drive.eligibility?.allowedBranches?.length > 0 ? `<li>Branches: ${drive.eligibility.allowedBranches.join(', ')}</li>` : ''}
          </ul>

          <a href="${config.CLIENT_URL}/companies/${drive.companyId?.slug}" style="display: inline-block; background: #dc2626; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin: 20px 0;">View & Register Now</a>

          <p style="color: #6b7280; font-size: 12px; margin-top: 30px;">
            Don't wait until the last minute!
          </p>
        </div>
      `,
    };

    return this.sendEmail(mailOptions);
  }

  async sendCommentReplyEmail(user, experience, commenter) {
    const mailOptions = {
      from: process.env.SMTP_FROM || 'noreply@placehub.local',
      to: user.email,
      subject: `💬 New Comment on Your Interview Experience`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #2563eb;">New Comment on Your Experience</h1>
          <p>Hi ${user.name},</p>
          <p><strong>${commenter}</strong> commented on your interview experience!</p>

          <a href="${config.CLIENT_URL}/experiences/${experience._id}" style="display: inline-block; background: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin: 20px 0;">View Comment</a>

          <p style="color: #6b7280; font-size: 12px; margin-top: 30px;">
            Keep the conversation going!
          </p>
        </div>
      `,
    };

    return this.sendEmail(mailOptions);
  }

  async sendEmail(mailOptions) {
    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log('Email sent:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('Error sending email:', error);
      return { success: false, error: error.message };
    }
  }
}

export default new EmailService();
