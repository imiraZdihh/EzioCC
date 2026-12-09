import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Eye,
  EyeOff,
  FileImage,
  Folder,
  Infinity as InfinityIcon,
  LockKeyhole,
  Mail,
  Sparkles,
  UserRound,
} from "lucide-react";

import { AmbientBackground } from "./ambient-background";
import { Brand } from "./brand";
import {
  authenticateDemo,
  DEMO_CREDENTIALS,
  validateNewAccount,
  type DemoAccount,
} from "@/lib/demo-auth";

const WEBSITE_URL = "https://github.com/imiraZdihh/EzioCC";

type AuthScreenProps = {
  onAuthenticated: (user: { username: string; email: string }) => void;
};

function readAccounts(): DemoAccount[] {
  try {
    return JSON.parse(localStorage.getItem("eziocc-accounts") ?? "[]") as DemoAccount[];
  } catch {
    return [];
  }
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<"signin" | "create">("signin");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const useDemo = () => {
    setUsername(DEMO_CREDENTIALS.username);
    setPassword(DEMO_CREDENTIALS.password);
    setEmail("demo@eziocc.app");
    setError("");
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    window.setTimeout(() => {
      const accounts = readAccounts();
      const isDemoCreate =
        mode === "create" &&
        username.trim().toLowerCase() === DEMO_CREDENTIALS.username &&
        password === DEMO_CREDENTIALS.password;

      if (isDemoCreate) {
        onAuthenticated({ username: DEMO_CREDENTIALS.username, email: "demo@eziocc.app" });
        return;
      }

      const result =
        mode === "signin"
          ? authenticateDemo(username, password, accounts)
          : validateNewAccount(username, email, password, accounts);

      if (!result.ok) {
        setError(result.message);
        setIsLoading(false);
        return;
      }

      if (mode === "create") {
        const account = { username: result.username, email: result.email, password };
        localStorage.setItem("eziocc-accounts", JSON.stringify([...accounts, account]));
      }

      onAuthenticated({ username: result.username, email: result.email });
    }, 650);
  };

  return (
    <main className="auth-page">
      <AmbientBackground />
      <header className="auth-header animate-enter">
        <Brand />
        <a className="website-link" href={WEBSITE_URL} target="_blank" rel="noreferrer">
          Visit our website <ArrowUpRight size={15} />
        </a>
      </header>

      <div className="auth-layout">
        <section className="auth-story" aria-labelledby="hero-title">
          <div className="hero-copy animate-enter delay-1">
            <div className="eyebrow-pill">
              <Sparkles size={13} /> Your cloud, reimagined
            </div>
            <h1 id="hero-title">
              Everything you love.
              <span>In one infinite space.</span>
            </h1>
            <p>A beautifully simple home for your files, your ideas, and everything in between.</p>
            <div className="hero-features">
              <span>
                <Check size={14} /> Effortless uploads
              </span>
              <span>
                <Check size={14} /> Thoughtfully organized
              </span>
            </div>
          </div>

          <div className="cloud-visual animate-enter delay-2" aria-hidden="true">
            <div className="visual-orbit visual-orbit-one" />
            <div className="visual-orbit visual-orbit-two" />
            <div className="floating-file floating-file-one">
              <span className="floating-file-icon">
                <FileImage size={19} />
              </span>
              <span>
                <strong>Untitled moments</strong>
                <small>24 photos</small>
              </span>
            </div>
            <div className="floating-file floating-file-two">
              <span className="floating-file-icon">
                <Folder size={19} />
              </span>
              <span>
                <strong>Creative space</strong>
                <small>Everything in its place</small>
              </span>
            </div>
            <div className="infinity-emblem">
              <div className="infinity-emblem-glow" />
              <InfinityIcon strokeWidth={1.15} />
              <span>Room for everything</span>
            </div>
            <div className="visual-caption">
              <span className="live-dot" /> Your world, beautifully in sync
            </div>
          </div>
        </section>

        <section
          className="auth-panel glass-panel animate-enter delay-3"
          aria-label="Account access"
        >
          <div className="auth-panel-shine" aria-hidden="true" />
          <div className="auth-panel-heading">
            <span className="auth-kicker">YOUR SPACE AWAITS</span>
            <h2>{mode === "signin" ? "Welcome back" : "Make space for more"}</h2>
            <p>
              {mode === "signin"
                ? "Sign in to continue to your cloud."
                : "Create your personal cloud in seconds."}
            </p>
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Authentication options">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signin"}
              className={mode === "signin" ? "is-active" : ""}
              onClick={() => {
                setMode("signin");
                setError("");
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "create"}
              className={mode === "create" ? "is-active" : ""}
              onClick={() => {
                setMode("create");
                setError("");
              }}
            >
              Create account
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="field-group animate-enter delay-1">
              <span>Username</span>
              <span className="input-shell">
                <UserRound size={17} />
                <input
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Enter your username"
                  autoComplete="username"
                  required
                />
              </span>
            </label>

            {mode === "create" && (
              <label className="field-group field-reveal">
                <span>Email address</span>
                <span className="input-shell">
                  <Mail size={17} />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                </span>
              </label>
            )}

            <label className="field-group animate-enter delay-2">
              <span>Password</span>
              <span className="input-shell">
                <LockKeyhole size={17} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  required
                />
                <button
                  className="password-toggle"
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <button className="primary-button auth-submit" type="submit" disabled={isLoading}>
              <span>
                {isLoading
                  ? "Opening your cloud…"
                  : mode === "signin"
                    ? "Enter your cloud"
                    : "Create my cloud"}
              </span>
              {isLoading ? <span className="button-spinner" /> : <ArrowRight size={18} />}
            </button>
          </form>

          <button className="demo-credentials" type="button" onClick={useDemo}>
            <span className="demo-icon">
              <Sparkles size={16} />
            </span>
            <span>
              <small>ONE-CLICK DEMO DETAILS</small>
              <strong>
                demo <i>/</i> ezio2026
              </strong>
            </span>
            <ArrowRight size={16} />
          </button>

          <p className="demo-note">Interactive demo · No real files leave your device</p>
        </section>
      </div>

      <footer className="auth-footer animate-enter delay-4">
        <span>© 2026 EzioCC</span>
        <span>Infinite room. Zero clutter.</span>
      </footer>
    </main>
  );
}
