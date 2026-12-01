import { ArrowLeftIcon, HouseIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { Link, useNavigate } from 'react-router-dom'

export function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <main className="grid min-h-dvh place-items-center bg-[#FEF3E2] px-4 py-8">
      <section className="w-full max-w-lg text-center">
        <div className="mx-auto mb-6 grid size-20 place-items-center rounded-3xl bg-[#F4AE52] text-[#2A1A0E]">
          <MagnifyingGlassIcon size={38} weight="duotone" />
        </div>
        <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-[#D4621A]">404 · Page not found</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#2A1A0E] sm:text-4xl">Looks like this path wandered off.</h1>
        <p className="mx-auto mt-4 max-w-md leading-relaxed text-[#806f61]">
          That page doesn’t exist, or the link may have changed. Head back to a neighborhood space.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-[#eadbc4] bg-[#fffaf2] px-4 text-sm font-bold text-[#2A1A0E]"
            type="button"
            onClick={() => navigate(-1)}
          >
            <ArrowLeftIcon size={18} /> Go back
          </button>
          <Link className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-[#2A1A0E] px-4 text-sm font-bold text-white" to="/chats">
            <HouseIcon size={18} /> Go to chats
          </Link>
        </div>
      </section>
    </main>
  )
}
