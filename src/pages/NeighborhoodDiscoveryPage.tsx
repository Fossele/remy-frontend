import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPinIcon, PlusIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useNeighborhoods } from '../hooks/useNeighborhoods'

export function NeighborhoodDiscoveryPage() {
  const { neighborhoods, membershipStatusByNeighborhood, loading, error, reload } = useNeighborhoods()
  const [query, setQuery] = useState('')
  const filtered = neighborhoods.filter((neighborhood) =>
    `${neighborhood.name} ${neighborhood.location} ${neighborhood.description}`
      .toLocaleLowerCase()
      .includes(query.toLocaleLowerCase()),
  )

  return (
    <main className="min-h-dvh bg-[#FEF3E2] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.14em] text-[#D4621A]">Your neighborhood, together</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#2A1A0E]">Find your community</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#806f61]">Choose a neighborhood to learn about it and request to join.</p>
          </div>
          <Link className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-[#eadbc4] bg-[#fffaf2] px-4 text-sm font-bold text-[#2A1A0E]" to="/neighborhoods/create">
            <PlusIcon size={18} /> Create a neighborhood
          </Link>
        </header>

        <label className="mb-5 flex min-h-12 items-center gap-3 rounded-xl border border-[#eadbc4] bg-[#fffaf2] px-4 text-[#806f61]">
          <MagnifyingGlassIcon size={19} />
          <input
            className="w-full bg-transparent text-sm text-[#2A1A0E] outline-none placeholder:text-[#9a8c7d]"
            aria-label="Search neighborhoods"
            placeholder="Search by name or area"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>

        {loading && <p className="rounded-xl border border-[#eadbc4] bg-[#fffaf2] p-5 text-sm text-[#806f61]" role="status">Loading neighborhoods…</p>}
        {error && (
          <div className="rounded-xl border border-[#eadbc4] bg-[#fffaf2] p-5" role="alert">
            <p className="text-sm text-[#8f321d]">{error}</p>
            <button className="mt-3 min-h-11 font-bold text-[#D4621A]" type="button" onClick={() => void reload()}>Try again</button>
          </div>
        )}
        {!loading && !error && filtered.length === 0 && (
          <div className="rounded-xl border border-[#eadbc4] bg-[#fffaf2] p-8 text-center">
            <h2 className="font-bold text-[#2A1A0E]">{neighborhoods.length === 0 ? 'No neighborhoods yet' : 'No matches found'}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#806f61]">
              {neighborhoods.length === 0
                ? 'Start a community for your area, or check back later.'
                : 'Try another neighborhood name or area.'}
            </p>
            {neighborhoods.length === 0 && (
              <Link className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-[#2A1A0E] px-4 text-sm font-bold text-white" to="/neighborhoods/create">
                <PlusIcon size={17} /> Create a neighborhood
              </Link>
            )}
          </div>
        )}
        {!loading && !error && filtered.length > 0 && (
          <ul className="space-y-3">
            {filtered.map((neighborhood) => (
              <li key={neighborhood.id}>
                <Link
                  className="block rounded-xl border border-[#eadbc4] bg-[#fffaf2] p-5 transition hover:border-[#d9ae70] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4621A]"
                  to={`/neighborhoods/${encodeURIComponent(neighborhood.id)}`}
                  state={{ neighborhood }}
                >
                  <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#f7dfb9] text-[#2A1A0E]"><MapPinIcon size={19} weight="fill" /></span>
                    <span className="min-w-0 flex-1">
                      <strong className="block text-base text-[#2A1A0E]">{neighborhood.name}</strong>
                      <span className="mt-1 block text-sm text-[#806f61]">{neighborhood.location}</span>
                      <span className="mt-2 block text-sm leading-relaxed text-[#675849]">{neighborhood.description}</span>
                      {membershipStatusByNeighborhood[neighborhood.id] === 'VERIFIED' && (
                        <span className="mt-2 inline-block text-xs font-bold text-[#245b3a]">Already a member</span>
                      )}
                      {membershipStatusByNeighborhood[neighborhood.id] === 'PENDING' && (
                        <span className="mt-2 inline-block text-xs font-bold text-[#806f61]">Request pending</span>
                      )}
                    </span>
                    <span className="self-center text-sm font-bold text-[#D4621A]">View</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}
