import { NextResponse } from 'next/server';
import { saveVote, checkIfUserVoted } from '@/lib/sheets';
import { validateWorkEmail } from '@/lib/email-validation';
import { getSettings } from '@/lib/settings';
import type { Vote } from '@/lib/categories';

export async function POST(request: Request) {
  try {
    const settings = getSettings();

    if (settings.phase !== 'voting') {
      return NextResponse.json(
        { error: 'Voting is not currently open' },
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

    // Check if user already voted
    const alreadyVoted = await checkIfUserVoted(data.email);
    if (alreadyVoted) {
      return NextResponse.json(
        { error: 'You have already voted' },
        { status: 400 }
      );
    }

    const vote: Vote = {
      email: data.email,
      timestamp: new Date().toISOString(),
      votes: data.votes,
    };

    // Save to Google Sheets
    await saveVote(vote);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error saving vote:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to save vote' },
      { status: 500 }
    );
  }
}
