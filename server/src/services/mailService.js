import nodemailer from 'nodemailer';

const hasEmailConfig = () => Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);

const getTransporter = () => nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendContactNotification(contact) {
  if (!hasEmailConfig()) {
    return { sent: false, reason: 'Email credentials are not configured.' };
  }

  const ownerEmail = process.env.OWNER_EMAIL || process.env.ADMIN_EMAIL || process.env.EMAIL_USER;
  const subject = 'New clinic website enquiry';
  const text = 'A new enquiry is available in your secure admin dashboard. Sign in to view it.';
  await getTransporter().sendMail({
    from: `Child Therapy Website <${process.env.EMAIL_USER}>`,
    to: ownerEmail,
    subject,
    text,
  });

  return { sent: true };
}