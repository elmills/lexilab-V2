import Link from 'next/link';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy - LexiLab',
  description: 'Privacy Policy for LexiLab - AP English 12 Vocabulary Learning',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-sm p-6 sm:p-8">
        <div className="mb-6">
          <Link
            href="/"
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            ← Back to Home
          </Link>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-6">Privacy Policy</h1>

        <div className="prose prose-gray max-w-none">
          <p className="text-sm text-gray-500 mb-6">
            Last Updated: January 2025
          </p>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Introduction</h2>
            <p className="text-gray-700 leading-relaxed">
              LexiLab ("we," "our," or "us") is committed to protecting your privacy and complying with
              FERPA (Family Educational Rights and Privacy Act). This Privacy Policy explains how we collect,
              use, disclose, and safeguard your information when you use our educational application.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">2. Information We Collect</h2>

            <h3 className="text-lg font-semibold text-gray-800 mb-2 mt-4">2.1 Information We DO Collect:</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li><strong>Google User ID:</strong> Unique identifier from your Google account</li>
              <li><strong>Email Address:</strong> From your Google account for authentication</li>
              <li><strong>Optional Nickname:</strong> If you choose to provide one (subject to profanity filter)</li>
              <li><strong>Profile Avatar:</strong> From your Google account</li>
              <li><strong>Learning Progress:</strong> Your vocabulary study progress, quiz scores, and learning streaks</li>
              <li><strong>Usage Data:</strong> Information about how you interact with the app (time spent, features used)</li>
              <li><strong>Device Information:</strong> Browser type, operating system, and screen size for optimization</li>
            </ul>

            <h3 className="text-lg font-semibold text-gray-800 mb-2 mt-4">2.2 Information We DO NOT Collect:</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li><strong>Full Name:</strong> We do not store your full legal name</li>
              <li><strong>School Information:</strong> We do not collect or store your school name or location</li>
              <li><strong>Teacher Information:</strong> We do not collect information about your teachers</li>
              <li><strong>Grade Level:</strong> We do not track your academic grade or class year</li>
              <li><strong>Payment Information:</strong> LexiLab is free and does not process payments</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">3. How We Use Your Information</h2>
            <p className="text-gray-700 leading-relaxed mb-3">We use the collected information to:</p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Authenticate your account and provide access to the service</li>
              <li>Track and display your learning progress</li>
              <li>Personalize your learning experience with adaptive study modes</li>
              <li>Enable optional leaderboard participation (opt-in only)</li>
              <li>Improve our service through analytics and performance monitoring</li>
              <li>Sync your progress across devices</li>
              <li>Provide offline functionality through cached data</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">4. FERPA Compliance</h2>
            <p className="text-gray-700 leading-relaxed">
              We are committed to protecting student educational records in compliance with FERPA. We:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mt-3">
              <li>Minimize data collection to only what is necessary for educational purposes</li>
              <li>Do not share educational records with third parties without consent</li>
              <li>Provide students with control over optional features like leaderboards</li>
              <li>Maintain appropriate technical and organizational security measures</li>
              <li>Allow users to request deletion of their data</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">5. Data Sharing and Disclosure</h2>
            <p className="text-gray-700 leading-relaxed mb-3">
              We do not sell, trade, or rent your personal information. We may share information only in these circumstances:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li><strong>Service Providers:</strong> With trusted third-party services (Supabase for database, Vercel for hosting) that help us operate the application</li>
              <li><strong>Leaderboard (Opt-in):</strong> If you opt into the leaderboard, your nickname and scores may be visible to other users</li>
              <li><strong>Legal Requirements:</strong> If required by law or to protect our rights and safety</li>
              <li><strong>With Your Consent:</strong> When you explicitly authorize us to share information</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">6. Data Security</h2>
            <p className="text-gray-700 leading-relaxed">
              We implement industry-standard security measures to protect your information:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mt-3">
              <li>Encryption of data in transit using HTTPS/SSL</li>
              <li>Secure authentication through Google OAuth</li>
              <li>Row-level security policies in our database</li>
              <li>Regular security audits and updates</li>
              <li>Limited access to personal data by authorized personnel only</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-3">
              However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">7. Your Rights and Choices</h2>
            <p className="text-gray-700 leading-relaxed mb-3">You have the right to:</p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li><strong>Access:</strong> View your personal information and learning data through your profile</li>
              <li><strong>Correction:</strong> Update your nickname and profile information</li>
              <li><strong>Deletion:</strong> Request deletion of your account and associated data</li>
              <li><strong>Opt-out:</strong> Choose not to participate in optional features like leaderboards</li>
              <li><strong>Data Export:</strong> Request a copy of your learning progress data</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-3">
              To exercise these rights, please contact us through the feedback system in the application.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">8. Children's Privacy</h2>
            <p className="text-gray-700 leading-relaxed">
              LexiLab is designed for high school students (typically ages 14+). We comply with applicable
              laws regarding children's privacy, including COPPA where applicable. We do not knowingly
              collect personal information from children under 13 without parental consent. If we become
              aware that we have collected such information, we will take steps to delete it.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">9. Cookies and Local Storage</h2>
            <p className="text-gray-700 leading-relaxed">
              We use browser local storage and cookies to:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mt-3">
              <li>Maintain your authentication session</li>
              <li>Enable offline functionality</li>
              <li>Remember your preferences</li>
              <li>Improve performance and user experience</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-3">
              You can control cookie settings through your browser, but this may affect functionality.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">10. Third-Party Services</h2>
            <p className="text-gray-700 leading-relaxed mb-3">
              LexiLab uses the following third-party services:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li><strong>Google OAuth:</strong> For secure authentication</li>
              <li><strong>Supabase:</strong> For database and backend services</li>
              <li><strong>Vercel:</strong> For hosting and deployment</li>
              <li><strong>Vercel Analytics:</strong> For performance monitoring (anonymized)</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-3">
              These services have their own privacy policies, and we encourage you to review them.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">11. Data Retention</h2>
            <p className="text-gray-700 leading-relaxed">
              We retain your personal information and learning data for as long as your account is active
              or as needed to provide services. If you request account deletion, we will delete or anonymize
              your personal information within 30 days, except where we are legally required to retain it.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">12. Changes to This Privacy Policy</h2>
            <p className="text-gray-700 leading-relaxed">
              We may update this Privacy Policy from time to time. We will notify you of any material changes
              by posting the new Privacy Policy on this page and updating the "Last Updated" date. Your
              continued use of LexiLab after any changes constitutes your acceptance of the updated policy.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">13. Contact Us</h2>
            <p className="text-gray-700 leading-relaxed">
              If you have questions or concerns about this Privacy Policy or our data practices, please
              contact us through the feedback system available in the application.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-3">14. Your California Privacy Rights</h2>
            <p className="text-gray-700 leading-relaxed">
              If you are a California resident, you have additional rights under the California Consumer
              Privacy Act (CCPA), including the right to request information about the categories and
              specific pieces of personal information we have collected about you.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
