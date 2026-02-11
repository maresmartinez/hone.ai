import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { FileText, Clock, Settings, Sun, Moon, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useTheme } from '@/components/ThemeProvider'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', label: 'Tailor', icon: FileText },
  { to: '/history', label: 'History', icon: Clock },
  { to: '/settings', label: 'Settings', icon: Settings },
] as const

function NavLinks({ onClick }: { onClick?: () => void }): React.JSX.Element {
  const { pathname } = useLocation()

  return (
    <nav className="flex flex-col gap-1">
      {navItems.map(({ to, label, icon: Icon }) => {
        const active = to === '/' ? pathname === '/' : pathname.startsWith(to)
        return (
          <Link
            key={to}
            to={to}
            onClick={onClick}
            className={cn(
              'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
              active
                ? 'bg-accent text-accent-foreground'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}

function ThemeToggle(): React.JSX.Element {
  const { theme, setTheme } = useTheme()

  const cycleTheme = (): void => {
    const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light'
    setTheme(next)
  }

  return (
    <Button variant="ghost" size="icon" onClick={cycleTheme} aria-label="Toggle theme">
      {theme === 'dark' ? <Moon className="size-4" /> : <Sun className="size-4" />}
    </Button>
  )
}

export default function Layout(): React.JSX.Element {
  const [sheetOpen, setSheetOpen] = useState(false)

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-60 md:flex-col md:border-r md:bg-sidebar md:text-sidebar-foreground">
        <div className="flex h-full flex-col px-4 py-6">
          <div className="mb-6 text-lg font-bold">Tailor AI</div>
          <NavLinks />
          <div className="mt-auto">
            <Separator className="mb-4" />
            <ThemeToggle />
          </div>
        </div>
      </aside>

      {/* Mobile top bar + sheet */}
      <div className="flex flex-1 flex-col">
        <header className="flex items-center gap-2 border-b px-4 py-3 md:hidden">
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-60 p-0">
              <div className="flex h-full flex-col px-4 py-6">
                <SheetTitle className="mb-6 text-lg font-bold">Tailor AI</SheetTitle>
                <NavLinks onClick={() => setSheetOpen(false)} />
                <div className="mt-auto">
                  <Separator className="mb-4" />
                  <ThemeToggle />
                </div>
              </div>
            </SheetContent>
          </Sheet>
          <span className="text-sm font-semibold">Tailor AI</span>
        </header>

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
