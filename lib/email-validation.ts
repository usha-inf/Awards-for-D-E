// List of common personal email domains to block
const PERSONAL_EMAIL_DOMAINS = [
  'gmail.com',
  'yahoo.com',
  'hotmail.com',
  'outlook.com',
  'aol.com',
  'icloud.com',
  'mail.com',
  'protonmail.com',
  'zoho.com',
  'yandex.com',
  'gmx.com',
  'live.com',
  'msn.com',
  'me.com',
];

export function validateWorkEmail(email: string): { valid: boolean; error?: string } {
  // Basic email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email) {
    return { valid: false, error: 'Email is required' };
  }

  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Please enter a valid email address' };
  }

  // Extract domain from email
  const domain = email.split('@')[1].toLowerCase();

  // Check if it's a personal email domain
  if (PERSONAL_EMAIL_DOMAINS.includes(domain)) {
    return { valid: false, error: 'Please use your work email address, not a personal email' };
  }

  return { valid: true };
}
