import { ArrowClockwiseIcon, ChatCircleIcon, WifiSlashIcon } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'

export function NotConnectedPage() {
  const [online, setOnline] = useState(navigator.onLine)

  useEffect(() => {
    const updateConnection = () => setOnline(navigator.onLine)
    window.addEventListener('online', updateConnection)
    window.addEventListener('offline', updateConnection)
    return () => {
      window.removeEventListener('online', updateConnection)
      window.removeEventListener('offline', updateConnection)
    }
  }, [])

  return (
    <main className="grid min-h-dvh place-items-center bg-[#FEF3E2] px-4 py-8">
      <section className="w-full max-w-lg text-center">
        <div className="mx-auto mb-6 grid size-20 place-items-center rounded-3xl bg-[#f7dfb9] text-[#2A1A0E]">
          <WifiSlashIcon size={38} weight="duotone" />
        </div>
        <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-[#D4621A]">Connection problem</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#2A1A0E] sm:text-4xl">
          {online ? 'We can’t reach Remy right now.' : 'You’re offline.'}
        </h1>
        <p className="mx-auto mt-4 max-w-md leading-relaxed text-[#806f61]" role="status">
          {online
            ? 'Your device is online, but Remy could not be reached. Check the service and try again.'
            : 'Check your internet connection. Your neighborhood chats and funds will be here when you reconnect.'}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-[#2A1A0E] px-4 text-sm font-bold text-white"
            type="button"
            onClick={() => window.location.reload()}
          >
            <ArrowClockwiseIcon size={18} /> Try again
          </button>
          <Link className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-[#eadbc4] bg-[#fffaf2] px-4 text-sm font-bold text-[#2A1A0E]" to="/chats">
            <ChatCircleIcon size={18} /> Go to chats
          </Link>
        </div>
      </section>
    </main>
  )
}
