"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const { data: session, status } = useSession();
  const [unread, setUnread] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const authed = status === "authenticated";
  const isAdmin = session?.user?.isAdmin;

  useEffect(() => {
    setMenuOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (status !== "authenticated") {
      setUnread(0);
      return;
    }
    let active = true;
    const load = async () => {
      try {
        const res = await fetch("/api/messages/unread-count");
        if (!res.ok) return;
        const data = await res.json();
        if (active) setUnread(data.count ?? 0);
      } catch {
        /* ignore */
      }
    };
    load();
    const interval = setInterval(load, 30000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [status, pathname]);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-600/30">
            S
          </span>
          Sublease<span className="text-indigo-600">Hub</span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link href="/listings" className="hidden text-sm font-medium text-slate-600 hover:text-slate-900 sm:block">
            Browse
          </Link>

          {authed ? (
            <>
              <Link href="/listings/new" className="btn-primary hidden sm:inline-flex">
                Post a sublease
              </Link>
              <Link
                href="/dashboard/messages"
                className="relative grid h-10 w-10 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
                aria-label="Messages"
              >
                <MailIcon />
                {unread > 0 && (
                  <span className="absolute right-1 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-xs font-bold text-white">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </Link>

              {/* Desktop avatar dropdown */}
              <div className="relative hidden sm:block">
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 px-2 py-1.5 hover:bg-slate-50"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                    {session.user?.name?.[0]?.toUpperCase() ?? "U"}
                  </span>
                  <span className="hidden text-sm font-medium text-slate-700 sm:block">
                    {session.user?.name?.split(" ")[0]}
                  </span>
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                    <MenuLink href="/dashboard">Dashboard</MenuLink>
                    <MenuLink href="/dashboard/listings">My listings</MenuLink>
                    <MenuLink href="/dashboard/favorites">Favorites</MenuLink>
                    <MenuLink href="/dashboard/messages">Messages</MenuLink>
                    <MenuLink href="/dashboard/profile">Profile</MenuLink>
                    <MenuLink href="/dashboard/settings">Settings</MenuLink>
                    {isAdmin && (
                      <Link
                        href="/admin"
                        className="flex items-center gap-2 border-t border-slate-100 px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
                      >
                        <SparkIcon />
                        Admin analytics
                      </Link>
                    )}
                    <button
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="block w-full border-t border-slate-100 px-4 py-2 text-left text-sm text-rose-600 hover:bg-slate-50"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : status === "loading" ? (
            <div className="hidden h-8 w-20 animate-pulse rounded-lg bg-slate-200 sm:block" />
          ) : (
            <>
              <Link href="/login" className="btn-secondary hidden sm:inline-flex">
                Log in
              </Link>
              <Link href="/signup" className="btn-primary hidden sm:inline-flex">
                Sign up
              </Link>
            </>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="grid h-10 w-10 place-items-center rounded-lg text-slate-700 hover:bg-slate-100 sm:hidden"
            aria-label="Menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      {/* Mobile menu panel */}
      {mobileOpen && (
        <div className="space-y-1 border-t border-slate-200 bg-white px-4 py-3 sm:hidden">
          <MobileLink href="/listings">Browse listings</MobileLink>
          {authed ? (
            <>
              <MobileLink href="/listings/new">Post a sublease</MobileLink>
              <div className="my-1 border-t border-slate-100" />
              <MobileLink href="/dashboard">Dashboard</MobileLink>
              <MobileLink href="/dashboard/listings">My listings</MobileLink>
              <MobileLink href="/dashboard/favorites">Favorites</MobileLink>
              <MobileLink href="/dashboard/messages">Messages</MobileLink>
              <MobileLink href="/dashboard/profile">Profile</MobileLink>
              <MobileLink href="/dashboard/settings">Settings</MobileLink>
              {isAdmin && <MobileLink href="/admin">Admin analytics</MobileLink>}
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="flex min-h-12 w-full items-center rounded-lg px-3 text-left text-sm font-medium text-rose-600 hover:bg-rose-50"
              >
                Sign out
              </button>
            </>
          ) : (
            <div className="flex gap-2 pt-1">
              <Link href="/login" className="btn-secondary flex-1 py-3">
                Log in
              </Link>
              <Link href="/signup" className="btn-primary flex-1 py-3">
                Sign up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

function MenuLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
      {children}
    </Link>
  );
}

function MobileLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="flex min-h-12 items-center rounded-lg px-3 text-sm font-medium text-slate-700 hover:bg-slate-100"
    >
      {children}
    </Link>
  );
}

function MailIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 5L2 7" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v3m0 12v3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1M3 12h3m12 0h3M5.6 18.4l2.1-2.1m8.6-8.6 2.1-2.1" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}
