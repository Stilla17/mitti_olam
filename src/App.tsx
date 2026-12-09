import { FaReact } from 'react-icons/fa'
import { SiTailwindcss, SiTypescript } from 'react-icons/si'

function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-950 text-white">
      <h1 className="text-4xl font-bold">Mitti Olam</h1>
      <p className="text-slate-400">React + TypeScript + Tailwind CSS + React Icons</p>
      <div className="flex gap-6 text-5xl">
        <FaReact className="text-sky-400" />
        <SiTypescript className="text-blue-500" />
        <SiTailwindcss className="text-cyan-400" />
      </div>
    </main>
  )
}

export default App
