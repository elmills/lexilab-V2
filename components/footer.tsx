'use client';

import Link from 'next/link';

export function Footer() {
  const buildId = process.env.NEXT_PUBLIC_BUILD_ID || process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || 'dev';
  const version = process.env.NEXT_PUBLIC_VERSION || '1.0.0';
  const deploymentUrl = process.env.NEXT_PUBLIC_VERCEL_URL;

  return (
    <footer className="bg-white border-t border-gray-200 py-4 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 text-sm text-gray-500">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <span>© 2025 LexiLab</span>
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                href="/terms"
                className="text-gray-600 hover:text-blue-600 transition-colors underline"
              >
                Terms of Service
              </Link>
              <span className="hidden sm:inline">•</span>
              <Link
                href="/privacy"
                className="text-gray-600 hover:text-blue-600 transition-colors underline"
              >
                Privacy Policy
              </Link>
            </div>
            <span className="hidden sm:inline">•</span>
            <span className="font-mono text-xs">
              v{version} • {buildId}
            </span>
          </div>
          {deploymentUrl && (
            <div className="font-mono text-xs text-gray-400">
              {deploymentUrl}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
