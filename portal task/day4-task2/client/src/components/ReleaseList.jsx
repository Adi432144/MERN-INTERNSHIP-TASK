const CHANNEL_STYLE = {
  production: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  staging: 'border-amber-200 bg-amber-50 text-amber-700',
  preview: 'border-sky-200 bg-sky-50 text-sky-700',
}

const formatDate = (value) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

export default function ReleaseList({ releases }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="text-sm font-semibold tracking-wide text-slate-900 uppercase">Release history</h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
          {releases.length} {releases.length === 1 ? 'release' : 'releases'}
        </span>
      </div>

      {releases.length === 0 ? (
        <p className="px-5 py-12 text-center text-sm text-slate-500">
          No releases yet. Publish your first release.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {releases.map((release) => (
            <li key={release.id} className="flex gap-4 px-5 py-4">
              <span className="mt-0.5 inline-flex h-9 shrink-0 items-center rounded-lg bg-slate-900 px-2.5 font-mono text-xs font-semibold text-white">
                {release.version}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-slate-900">{release.title}</h3>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize ${
                      CHANNEL_STYLE[release.channel] || CHANNEL_STYLE.preview
                    }`}
                  >
                    {release.channel}
                  </span>
                </div>
                {release.notes && <p className="mt-1 text-sm text-slate-600">{release.notes}</p>}
                <p className="mt-1.5 text-xs text-slate-400">{formatDate(release.createdAt)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
