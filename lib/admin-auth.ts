import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

const ADMIN_FILE = path.join(process.cwd(), 'data', 'admins.json');

export interface Admin {
  email: string;
  passwordHash: string;
  createdAt: string;
}

function ensureDataDir() {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

export function getAdmins(): Admin[] {
  ensureDataDir();

  if (!fs.existsSync(ADMIN_FILE)) {
    return [];
  }

  const data = fs.readFileSync(ADMIN_FILE, 'utf-8');
  return JSON.parse(data);
}

export function addAdmin(email: string, password: string): void {
  ensureDataDir();

  const admins = getAdmins();

  // Check if admin already exists
  if (admins.some(admin => admin.email === email)) {
    throw new Error('Admin already exists');
  }

  const passwordHash = bcrypt.hashSync(password, 10);

  admins.push({
    email,
    passwordHash,
    createdAt: new Date().toISOString(),
  });

  fs.writeFileSync(ADMIN_FILE, JSON.stringify(admins, null, 2));
}

export function verifyAdmin(email: string, password: string): boolean {
  const admins = getAdmins();
  const admin = admins.find(a => a.email === email);

  if (!admin) {
    return false;
  }

  return bcrypt.compareSync(password, admin.passwordHash);
}

export function isAdminSetupComplete(): boolean {
  return getAdmins().length > 0;
}
