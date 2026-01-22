'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { validateWorkEmail } from '@/lib/email-validation';

export default function Nominate() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [step, setStep] = useState<'email' | 'form'>('email');

  const handleEmailSubmit = (e: React.FormEvent) => {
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
              D&E Awards Nominations
            </h1>
            <p className="text-lg text-gray-600">
              Submit your nominations for the best in B2B marketing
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
              Continue to Nominations
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <NominationForm email={email} />;
}

function NominationForm({ email }: { email: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showReview, setShowReview] = useState(false);

  const CATEGORIES = [
    'Best Demand Generation Campaign',
    'Best Lifecycle Marketing Campaign',
    'Best Customer Marketing or Advocacy Program',
    'Best Marketing Ops or Automation Workflow',
    'Best Product-Led Growth Experiment or Motion',
    'Best Use of AI in Marketing/ Innovation awards',
    'Best B2B Marketing Leader (CMO of the Year)',
    'Best B2B Marketing Tech',
  ];

  const [entries, setEntries] = useState<{
    [key: string]: Array<{ details: string; driveLink: string }>;
  }>({});

  const addEntry = (category: string) => {
    setEntries((prev) => ({
      ...prev,
      [category]: [...(prev[category] || []), { details: '', driveLink: '' }],
    }));
  };

  const updateEntry = (
    category: string,
    index: number,
    field: 'details' | 'driveLink',
    value: string
  ) => {
    setEntries((prev) => ({
      ...prev,
      [category]: prev[category].map((entry, i) =>
        i === index ? { ...entry, [field]: value } : entry
      ),
    }));
  };

  const removeEntry = (category: string, index: number) => {
    setEntries((prev) => ({
      ...prev,
      [category]: prev[category].filter((_, i) => i !== index),
    }));
  };

  const wordCount = (text: string) => {
    return text.trim().split(/\s+/).filter(Boolean).length;
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    // Validate word count
    for (const [category, categoryEntries] of Object.entries(entries)) {
      for (const entry of categoryEntries) {
        if (wordCount(entry.details) > 500) {
          setError(`Entry in "${category}" exceeds 500 word limit`);
          setLoading(false);
          return;
        }
      }
    }

    try {
      const response = await fetch('/api/nominations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          entries,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to submit nominations');
        setLoading(false);
        return;
      }

      router.push('/nominate/success');
    } catch (error) {
      setError('Failed to submit nominations');
      setLoading(false);
    }
  };

  if (showReview) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">Review Your Nominations</h1>

          <div className="card mb-6">
            <p className="text-sm font-medium text-gray-700">Email:</p>
            <p className="text-lg text-gray-900">{email}</p>
          </div>

          {Object.entries(entries).map(([category, categoryEntries]) =>
            categoryEntries.length > 0 ? (
              <div key={category} className="card mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">{category}</h3>
                {categoryEntries.map((entry, index) => (
                  <div key={index} className="mb-4 p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm font-medium text-gray-700 mb-2">Entry {index + 1}</p>
                    <p className="text-gray-900 whitespace-pre-wrap mb-2">{entry.details}</p>
                    {entry.driveLink && (
                      <p className="text-sm text-primary-600">
                        Drive Link: <a href={entry.driveLink} target="_blank" rel="noopener noreferrer" className="underline">{entry.driveLink}</a>
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : null
          )}

          {error && (
            <div className="rounded-md bg-red-50 p-4 mb-6">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <div className="flex gap-4">
            <button
              onClick={() => setShowReview(false)}
              className="btn-secondary"
              disabled={loading}
            >
              Back to Edit
            </button>
            <button
              onClick={handleSubmit}
              className="btn-primary flex-1"
              disabled={loading}
            >
              {loading ? 'Submitting...' : 'Submit Nominations'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Submit Your Nominations</h1>
          <p className="text-lg text-gray-600">Nominating as: {email}</p>
        </div>

        <div className="space-y-8">
          {CATEGORIES.map((category) => (
            <div key={category} className="card">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{category}</h2>

              {entries[category]?.map((entry, index) => (
                <div key={index} className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="text-lg font-semibold text-gray-700">Entry {index + 1}</h3>
                    <button
                      onClick={() => removeEntry(category, index)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Details (max 500 words)
                      </label>
                      <textarea
                        className="input-field min-h-[150px]"
                        placeholder="Describe the nomination..."
                        value={entry.details}
                        onChange={(e) =>
                          updateEntry(category, index, 'details', e.target.value)
                        }
                      />
                      <p className="mt-1 text-sm text-gray-500">
                        Word count: {wordCount(entry.details)} / 500
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Google Drive Link (optional)
                      </label>
                      <input
                        type="url"
                        className="input-field"
                        placeholder="https://drive.google.com/..."
                        value={entry.driveLink}
                        onChange={(e) =>
                          updateEntry(category, index, 'driveLink', e.target.value)
                        }
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                onClick={() => addEntry(category)}
                className="w-full py-3 px-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-primary-500 hover:text-primary-600 font-medium transition-colors"
              >
                + Add Entry for {category}
              </button>
            </div>
          ))}
        </div>

        <div className="mt-8 card">
          <button
            onClick={() => setShowReview(true)}
            className="w-full btn-primary"
            disabled={Object.keys(entries).length === 0}
          >
            Review Nominations
          </button>
        </div>
      </div>
    </div>
  );
}
