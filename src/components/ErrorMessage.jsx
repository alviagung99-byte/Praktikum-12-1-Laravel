export default function ErrorMessage({ error }) {
  if (!error) return null
  const fields = error.errors ? Object.values(error.errors).flat() : []
  return (
    <div role="alert" className="mb-4 rounded-md border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger">
      <p className="font-medium">
        {error.message || String(error)}
        {error.status ? ` (${error.status})` : ''}
      </p>
      {fields.length > 0 && (
        <ul className="mt-1 list-disc pl-5">
          {fields.map((m, i) => <li key={i}>{m}</li>)}
        </ul>
      )}
    </div>
  )
}
