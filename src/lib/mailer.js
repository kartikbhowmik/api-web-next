import nodemailer from "nodemailer";
import { getEnv } from "./env";

const globalForMailer = globalThis;

globalForMailer.__smtpTransporter = globalForMailer.__smtpTransporter || null;

function getTransporter() {
  if (globalForMailer.__smtpTransporter) {
    return globalForMailer.__smtpTransporter;
  }

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = getEnv();

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  globalForMailer.__smtpTransporter = transporter;
  return transporter;
}

export async function sendRegisterOtpEmail({ to, fullname, otp }) {
  const { SMTP_FROM } = getEnv();
  const transporter = getTransporter();

  await transporter.sendMail({
    from: SMTP_FROM,
    to,
    subject: "Your registration OTP",
    text: `Hi ${fullname}, your OTP is ${otp}. It expires in 10 minutes.`,
    html: `<p>Hi ${fullname},</p><p>Your OTP is <b>${otp}</b>.</p><p>This OTP expires in 10 minutes.</p>`,
  });
}

export async function sendForgotPasswordOtpEmail({ to, fullname, otp }) {
  const { SMTP_FROM } = getEnv();
  const transporter = getTransporter();

  await transporter.sendMail({
    from: SMTP_FROM,
    to,
    subject: "Your password reset OTP",
    text: `Hi ${fullname}, your password reset OTP is ${otp}. It expires in 10 minutes.`,
    html: `<p>Hi ${fullname},</p><p>Your password reset OTP is <b>${otp}</b>.</p><p>This OTP expires in 10 minutes.</p>`,
  });
}

export async function sendWelcomeEmail({ to, fullname}) {
  const { SMTP_FROM } = getEnv();
  const transporter = getTransporter();

  await transporter.sendMail({
    from: SMTP_FROM,
    to,
    subject: "Welcome to Solved PYQs",
    text: `Hi ${fullname}, welcome to Solved PYQs`,
    html: `<p>Hi ${fullname} <br> welcome to Solved PYQs you are now a register user of our platform.</p>`
  })
}
