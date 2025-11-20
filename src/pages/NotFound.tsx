import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center gap-6 py-24 text-center">
      <div className="rounded-full bg-indigo-50 px-6 py-2 text-sm font-medium text-indigo-600">
        404 • Page not found
      </div>
      <h1 className="text-4xl font-semibold text-gray-900 sm:text-5xl">We couldn’t find that page</h1>
      <p className="text-base text-gray-500">
        The page you’re looking for may have been moved or no longer exists. Check the URL or go back to the
        dashboard to continue exploring AccountFlow.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
        >
          Back to Dashboard
        </Link>
        <Link
          to="/accounts"
          className="inline-flex items-center rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:border-indigo-500 hover:text-indigo-600"
        >
          View Accounts
        </Link>
      </div>
    </div>
  );
}
