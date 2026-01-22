import { google } from 'googleapis';
import type { Nomination, Vote, Category } from './categories';

const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

function getAuthClient() {
  const privateKey = process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, '\n');
  const clientEmail = process.env.GOOGLE_SHEETS_CLIENT_EMAIL;

  if (!privateKey || !clientEmail) {
    throw new Error('Google Sheets credentials not configured');
  }

  return new google.auth.JWT(clientEmail, undefined, privateKey, SCOPES);
}

function getSheetsClient() {
  const auth = getAuthClient();
  return google.sheets({ version: 'v4', auth });
}

export async function saveNomination(nomination: Nomination) {
  const sheets = getSheetsClient();
  const spreadsheetId = process.env.SPREADSHEET_ID;

  if (!spreadsheetId) {
    throw new Error('Spreadsheet ID not configured');
  }

  // Prepare row data
  const rows: any[] = [];

  Object.entries(nomination.entries).forEach(([category, entries]) => {
    entries?.forEach((entry) => {
      rows.push([
        nomination.email,
        nomination.timestamp,
        category,
        entry.details,
        entry.driveLink || '',
      ]);
    });
  });

  // Append to Nominations sheet
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: 'Nominations!A:E',
    valueInputOption: 'RAW',
    requestBody: {
      values: rows,
    },
  });
}

export async function getNominations(): Promise<any[]> {
  const sheets = getSheetsClient();
  const spreadsheetId = process.env.SPREADSHEET_ID;

  if (!spreadsheetId) {
    throw new Error('Spreadsheet ID not configured');
  }

  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Nominations!A:E',
    });

    return response.data.values || [];
  } catch (error: any) {
    if (error.code === 404) {
      // Sheet doesn't exist, create it
      await createNominationsSheet();
      return [];
    }
    throw error;
  }
}

export async function saveVote(vote: Vote) {
  const sheets = getSheetsClient();
  const spreadsheetId = process.env.SPREADSHEET_ID;

  if (!spreadsheetId) {
    throw new Error('Spreadsheet ID not configured');
  }

  // For each category vote, update the corresponding sheet
  for (const [category, nominee] of Object.entries(vote.votes)) {
    if (!nominee) continue;

    const sheetName = category.replace(/[\/\\?*\[\]]/g, '-');

    // Get current votes
    let values: any[] = [];
    try {
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: `${sheetName}!A:C`,
      });
      values = response.data.values || [];
    } catch (error: any) {
      if (error.code === 404) {
        // Create the sheet if it doesn't exist
        await createVotingSheet(sheetName);
        values = [];
      }
    }

    // Find the row for this nominee
    let rowIndex = values.findIndex(row => row[0] === nominee);

    if (rowIndex === -1) {
      // New nominee, add to end
      rowIndex = values.length;
      values.push([nominee, '0', '']);
    }

    // Update vote count and email list
    const currentCount = parseInt(values[rowIndex][1] || '0');
    const currentEmails = values[rowIndex][2] || '';
    const emailList = currentEmails ? `${currentEmails}, ${vote.email}` : vote.email;

    values[rowIndex] = [nominee, (currentCount + 1).toString(), emailList];

    // Update the sheet
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${sheetName}!A:C`,
      valueInputOption: 'RAW',
      requestBody: {
        values: values,
      },
    });
  }

  // Also save to a master votes log
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: 'VotesLog!A:C',
    valueInputOption: 'RAW',
    requestBody: {
      values: [[vote.email, vote.timestamp, JSON.stringify(vote.votes)]],
    },
  });
}

export async function checkIfUserVoted(email: string): Promise<boolean> {
  const sheets = getSheetsClient();
  const spreadsheetId = process.env.SPREADSHEET_ID;

  if (!spreadsheetId) {
    throw new Error('Spreadsheet ID not configured');
  }

  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'VotesLog!A:A',
    });

    const values = response.data.values || [];
    return values.some(row => row[0] === email);
  } catch (error) {
    return false;
  }
}

export async function getVotingOptions(category: Category): Promise<string[]> {
  const sheets = getSheetsClient();
  const spreadsheetId = process.env.SPREADSHEET_ID;

  if (!spreadsheetId) {
    throw new Error('Spreadsheet ID not configured');
  }

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: 'Nominations!A:E',
  });

  const values = response.data.values || [];
  const options = new Set<string>();

  values.forEach(row => {
    if (row[2] === category && row[3]) {
      // Create a display string for each nomination
      const detail = row[3].substring(0, 100) + (row[3].length > 100 ? '...' : '');
      options.add(detail);
    }
  });

  return Array.from(options);
}

async function createNominationsSheet() {
  const sheets = getSheetsClient();
  const spreadsheetId = process.env.SPREADSHEET_ID;

  if (!spreadsheetId) {
    throw new Error('Spreadsheet ID not configured');
  }

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: [
        {
          addSheet: {
            properties: {
              title: 'Nominations',
            },
          },
        },
      ],
    },
  });

  // Add headers
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: 'Nominations!A1:E1',
    valueInputOption: 'RAW',
    requestBody: {
      values: [['Email', 'Timestamp', 'Category', 'Details', 'Drive Link']],
    },
  });
}

async function createVotingSheet(sheetName: string) {
  const sheets = getSheetsClient();
  const spreadsheetId = process.env.SPREADSHEET_ID;

  if (!spreadsheetId) {
    throw new Error('Spreadsheet ID not configured');
  }

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: [
        {
          addSheet: {
            properties: {
              title: sheetName,
            },
          },
        },
      ],
    },
  });

  // Add headers
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${sheetName}!A1:C1`,
    valueInputOption: 'RAW',
    requestBody: {
      values: [['Nominee', 'Vote Count', 'Voter Emails']],
    },
  });
}

export async function initializeSpreadsheet() {
  const sheets = getSheetsClient();
  const spreadsheetId = process.env.SPREADSHEET_ID;

  if (!spreadsheetId) {
    throw new Error('Spreadsheet ID not configured');
  }

  try {
    // Create Nominations sheet
    await createNominationsSheet();
  } catch (error: any) {
    if (error.message?.includes('already exists')) {
      // Sheet already exists, that's fine
    } else {
      throw error;
    }
  }

  try {
    // Create VotesLog sheet
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [
          {
            addSheet: {
              properties: {
                title: 'VotesLog',
              },
            },
          },
        ],
      },
    });

    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: 'VotesLog!A1:C1',
      valueInputOption: 'RAW',
      requestBody: {
        values: [['Email', 'Timestamp', 'Votes']],
      },
    });
  } catch (error: any) {
    if (error.message?.includes('already exists')) {
      // Sheet already exists, that's fine
    } else {
      throw error;
    }
  }
}
