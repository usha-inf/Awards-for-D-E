import { NextResponse } from 'next/server';
import { addAdmin, isAdminSetupComplete } from '@/lib/admin-auth';
import { updateSettings } from '@/lib/settings';

export async function POST(request: Request) {
  try {
    // Check if admin is already set up
    if (isAdminSetupComplete()) {
      return NextResponse.json(
        { error: 'Admin already set up' },
        { status: 400 }
      );
    }

    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters' },
        { status: 400 }
      );
    }

    // Create the first admin
    addAdmin(email, password);

    // Mark admin setup as complete
    updateSettings({ adminSetupComplete: true });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to set up admin' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    setupComplete: isAdminSetupComplete(),
  });
}
