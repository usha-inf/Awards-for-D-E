'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { validateWorkEmail } from '@/lib/email-validation';
import { CATEGORIES } from '@/lib/categories';

export default function Vote() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [step, setStep] = useState<'email' | 'form'>('email');

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError('');

    const validation = validateWorkEmail(email);

    if (!validation.valid) {
      setEmailError(validation.error || '');
      return;
    }

    setStep('form');
  };

  if (step === 'email') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              D&E Awards Voting
            </h1>
            <p className="text-lg text-gray-600">
              Cast your votes for the best in B2B marketing
            </p>
          </div>

          <form className="card space-y-6" onSubmit={handleEmailSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Work Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="input-field"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <p className="mt-2 text-sm text-gray-500">
                Please use your work email address
              </p>
            </div>

            {emailError && (
              <div className="rounded-md bg-red-50 p-4">
                <p className="text-sm text-red-800">{emailError}</p>
              </div>
            )}

            <button type="submit" className="w-full btn-primary">
              Proceed to Voting
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <VotingForm email={email} />;
}

function VotingForm({ email }: { email: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [votes, setVotes] = useState<{ [key: string]: string }>({});
  const [nominations, setNominations] = useState<{ [key: string]: string[] }>({});

  useEffect(() => {
    async function loadNominations() {
      try {
        const response = await fetch('/api/nominations');
        const data = await response.json();

        // Group nominations by category
        const grouped: { [key: string]: Set<string> } = {};

        data.nominations.forEach((row: any[]) => {
          if (row.length >= 4) {
            const category = row[2];
            const details = row[3];

            if (!grouped[category]) {
              grouped[category] = new Set();
            }

            // Add a shortened version of the details
            const preview = details.substring(0, 100) + (details.length > 100 ? '...' : '');
            grouped[category].add(preview);
          }
        });

        // Convert Sets to Arrays
        const nominationsData: { [key: string]: string[] } = {};
        Object.entries(grouped).forEach(([category, options]) => {
          nominationsData[category] = Array.from(options);
        });

        setNominations(nominationsData);
        setLoading(false);
      } catch (error) {
        console.error('Failed to load nominations:', error);
        setError('Failed to load nominations');
        setLoading(false);
      }
    }

    loadNominations();
  }, []);

  const handleVote = (category: string, option: string) => {
    setVotes((prev) => ({
      ...prev,
      [category]: option,
    }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/votes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          votes,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to submit votes');
        setSubmitting(false);
        return;
      }

      router.push('/vote/success');
    } catch (error) {
      setError('Failed to submit votes');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading voting options...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Cast Your Votes</h1>
          <p className="text-lg text-gray-600">Voting as: {email}</p>
          <p className="mt-2 text-sm text-gray-500">
            You can vote for one nominee per category
          </p>
        </div>

        {error && (
          <div className="rounded-md bg-red-50 p-4 mb-6">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <div className="space-y-8">
          {CATEGORIES.map((category) => {
            const options = nominations[category] || [];

            if (options.length === 0) {
              return (
                <div key={category} className="card">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">{category}</h2>
                  <p className="text-gray-500">No nominations available for this category</p>
                </div>
              );
            }

            return (
              <div key={category} className="card">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">{category}</h2>

                <div className="space-y-3">
                  {options.map((option, index) => (
                    <label
                      key={index}
                      className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        votes[category] === option
                          ? 'border-primary-600 bg-primary-50'
                          : 'border-gray-200 hover:border-primary-300'
                      }`}
                    >
                      <div className="flex items-start">
                        <input
                          type="radio"
                          name={category}
                          value={option}
                          checked={votes[category] === option}
                          onChange={() => handleVote(category, option)}
                          className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500"
                        />
                        <div className="ml-3 flex-1">
                          <p className="text-gray-900">{option}</p>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 card">
          <button
            onClick={handleSubmit}
            className="w-full btn-primary"
            disabled={submitting || Object.keys(votes).length === 0}
          >
            {submitting ? 'Submitting...' : 'Submit Votes'}
          </button>
          {Object.keys(votes).length === 0 && (
            <p className="mt-2 text-sm text-gray-500 text-center">
              Please select at least one vote to submit
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
