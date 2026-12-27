import { Link } from 'react-router-dom';
export default function NotFound() {
  return <main className="max-w-3xl mx-auto text-center py-24 px-6">
    <h1 className="text-4xl font-bold">Page not found</h1>
    <p className="mt-4 text-slate-600">The page may have moved or no longer be available.</p>
    <Link to="/" className="inline-block mt-6 text-blue-700 underline">Return to the home page</Link>
  </main>;
}
