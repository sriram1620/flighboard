import type { ButtonHTMLAttributes, PropsWithChildren } from 'react'

export const inputStyle =
  'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'

export function Button({
  children,
  className = '',
  type = 'button',
  ...props
}: PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement>>) {
  return (
    <button
      type={type}
      className={`rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function Modal({
  open,
  title,
  onClose,
  children,
}: PropsWithChildren<{ open: boolean; title: string; onClose: () => void }>) {
  if (!open) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={onClose}>
      <div className="w-full max-w-2xl rounded-lg bg-white p-4 shadow-xl" onClick={(event) => event.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <button type="button" className="text-slate-500" onClick={onClose}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function icon(path: string) {
  return function Icon({ className = 'h-4 w-4' }: { className?: string }) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} stroke="currentColor" strokeWidth="2">
        <path d={path} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
}

export const Plus = icon('M12 5v14M5 12h14')
export const Search = icon('m21 21-4.5-4.5M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z')
export const Archive = icon('M3 7h18M5 7l1 12h12l1-12M10 11h4')
export const Calendar = icon('M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z')
export const Bell = icon('M15 17H9m10-1a2 2 0 0 1-2-2v-3.5a5 5 0 1 0-10 0V14a2 2 0 0 1-2 2h14Z')
export const Cloud = icon('M8 18H7a4 4 0 1 1 .3-8A6 6 0 0 1 19 12a3 3 0 0 1-3 3h-1')
export const Grid = icon('M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z')
export const Key = icon('m21 2-9.6 9.6m0 0L8 15l-5 1 1-5 3.4-3.4m3.9 4 2.8 2.8M17 5l2 2')
export const LogOut = icon('M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9')
