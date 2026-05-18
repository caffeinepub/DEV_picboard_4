import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Camera, LogIn, LogOut, Upload } from "lucide-react";
import type { ReactNode } from "react";

function truncatePrincipal(p: string): string {
  if (p.length <= 16) return p;
  return `${p.slice(0, 5)}...${p.slice(-4)}`;
}

export default function Layout({ children }: { children: ReactNode }) {
  const { login, clear, isLoggingIn, loginStatus } = useInternetIdentity();
  const { principal, isAuthenticated, isInitializing } = useCurrentUser();
  const queryClient = useQueryClient();

  const handleAuth = () => {
    if (isAuthenticated) {
      clear();
      queryClient.clear();
    } else {
      login();
    }
  };

  const isDisabled =
    isInitializing || isLoggingIn || loginStatus === "initializing";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 group"
            data-ocid="nav.logo_link"
          >
            <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/40 flex items-center justify-center">
              <Camera className="w-4 h-4 text-primary" />
            </div>
            <span className="font-display text-xl font-semibold tracking-tight text-foreground">
              PicBoard
            </span>
          </Link>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {isAuthenticated && (
              <>
                {principal && (
                  <span className="hidden sm:block text-xs font-mono text-muted-foreground bg-muted/60 px-2.5 py-1 rounded-md border border-border">
                    {truncatePrincipal(principal.toString())}
                  </span>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="border-primary/40 text-primary hover:bg-primary/10 hover:text-primary"
                >
                  <Link to="/upload" data-ocid="nav.upload_link">
                    <Upload className="w-3.5 h-3.5 mr-1.5" />
                    Upload
                  </Link>
                </Button>
              </>
            )}
            <Button
              onClick={handleAuth}
              disabled={isDisabled}
              variant={isAuthenticated ? "ghost" : "default"}
              size="sm"
              className={
                isAuthenticated
                  ? "text-muted-foreground hover:text-foreground"
                  : "bg-primary text-primary-foreground hover:bg-primary/90"
              }
              data-ocid="nav.auth_button"
            >
              {isDisabled ? (
                <span className="opacity-60">
                  {isAuthenticated ? "Signing out..." : "Loading..."}
                </span>
              ) : isAuthenticated ? (
                <>
                  <LogOut className="w-3.5 h-3.5 mr-1.5" />
                  Log Out
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5 mr-1.5" />
                  Sign In with II
                </>
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-center">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
