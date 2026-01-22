'use client';

import Link from 'next/link';

export default function NominationSuccess() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50 py-12 px-4">
      <div className="max-w-2xl mx-auto text-center card">
        <div className="mb-6">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100">
            <svg
              className="h-8 w-8 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        </div>

        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Thank You!
        </h1>

        <p className="text-xl text-gray-600 mb-8">
          Your nominations have been successfully submitted.
        </p>

        <Link
          href="https://www.demandandexpand.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block btn-primary"
        >
          Visit Demand and Expand
        </Link>
      </div>
    </div>
  );
}
