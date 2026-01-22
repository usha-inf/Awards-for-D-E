import { NextResponse } from 'next/server';
import { saveNomination, getNominations, initializeSpreadsheet } from '@/lib/sheets';
import { validateWorkEmail } from '@/lib/email-validation';
import { getSettings } from '@/lib/settings';
import type { Nomination } from '@/lib/categories';

export async function POST(request: Request) {
  try {
    const settings = getSettings();

    if (settings.phase !== 'nominations') {
      return NextResponse.json(
        { error: 'Nominations are not currently open' },
        { status: 400 }
      );
    }

    const data = await request.json();

    // Validate email
    const emailValidation = validateWorkEmail(data.email);
    if (!emailValidation.valid) {
      return NextResponse.json(
        { error: emailValidation.error },
        { status: 400 }
      );
    }

    const nomination: Nomination = {
      email: data.email,
      timestamp: new Date().toISOString(),
      entries: data.entries,
    };

    // Save to Google Sheets
    await saveNomination(nomination);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error saving nomination:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to save nomination' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const nominations = await getNominations();
    return NextResponse.json({ nominations });
  } catch (error: any) {
    console.error('Error getting nominations:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to get nominations' },
      { status: 500 }
    );
  }
}
