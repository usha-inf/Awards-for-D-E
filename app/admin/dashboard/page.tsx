'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';

type Phase = 'nominations' | 'voting' | 'closed';

export default function AdminDashboard() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [phase, setPhase] = useState<Phase>('nominations');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/admin/login');
    }
  }, [status, router]);

  useEffect(() => {
    async function loadSettings() {
      try {
        const response = await fetch('/api/admin/settings');
        const data = await response.json();
        setPhase(data.phase);
      } catch (error) {
        console.error('Failed to load settings:', error);
      }
    }

    if (status === 'authenticated') {
      loadSettings();
    }
  }, [status]);

  const handlePhaseChange = async (newPhase: Phase) => {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phase: newPhase }),
      });

      if (!response.ok) {
        throw new Error('Failed to update phase');
      }

      setPhase(newPhase);
      setMessage(`Successfully changed to ${newPhase} phase`);
    } catch (error) {
      setError('Failed to update phase');
    } finally {
      setLoading(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch('/api/admin/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: newAdminEmail,
          password: newAdminPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add admin');
      }

      setMessage('Admin added successfully');
      setNewAdminEmail('');
      setNewAdminPassword('');
    } catch (error: any) {
      setError(error.message || 'Failed to add admin');
    } finally {
      setLoading(false);
    }
  };

  const viewSpreadsheet = () => {
    const spreadsheetId = process.env.NEXT_PUBLIC_SPREADSHEET_ID;
    if (spreadsheetId) {
      window.open(`https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`, '_blank');
    } else {
      setError('Spreadsheet ID not configured');
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="mt-2 text-sm text-gray-600">
              Logged in as: {session?.user?.email}
            </p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/admin/login' })}
            className="btn-secondary"
          >
            Sign Out
          </button>
        </div>

        {message && (
          <div className="mb-6 rounded-md bg-green-50 p-4">
            <p className="text-sm text-green-800">{message}</p>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-md bg-red-50 p-4">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Phase Management */}
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Phase Management</h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">
                  Current Phase: <span className="font-bold text-primary-600">{phase}</span>
                </p>
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => handlePhaseChange('nominations')}
                  disabled={loading || phase === 'nominations'}
                  className={`w-full py-3 px-4 rounded-lg font-semibold transition-colors ${
                    phase === 'nominations'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Open Nominations
                </button>

                <button
                  onClick={() => handlePhaseChange('voting')}
                  disabled={loading || phase === 'voting'}
                  className={`w-full py-3 px-4 rounded-lg font-semibold transition-colors ${
                    phase === 'voting'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Open Voting
                </button>

                <button
                  onClick={() => handlePhaseChange('closed')}
                  disabled={loading || phase === 'closed'}
                  className={`w-full py-3 px-4 rounded-lg font-semibold transition-colors ${
                    phase === 'closed'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Close All
                </button>
              </div>
            </div>
          </div>

          {/* Data Access */}
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Data Access</h2>
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                View and edit all nominations and votes in Google Sheets
              </p>
              <button
                onClick={viewSpreadsheet}
                className="w-full btn-primary"
              >
                Open Google Spreadsheet
              </button>
            </div>
          </div>

          {/* Add Admin */}
          <div className="card lg:col-span-2">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Add Admin</h2>
            <form onSubmit={handleAddAdmin} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="admin-email" className="block text-sm font-medium text-gray-700">
                    Email address
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    className="input-field mt-1"
                    placeholder="admin@example.com"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="admin-password" className="block text-sm font-medium text-gray-700">
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    className="input-field mt-1"
                    placeholder="At least 8 characters"
                    value={newAdminPassword}
                    onChange={(e) => setNewAdminPassword(e.target.value)}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
              >
                {loading ? 'Adding...' : 'Add Admin'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
