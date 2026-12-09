import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { AuthScreen } from "@/components/auth-screen";
import { CloudDashboard, type AccentName } from "@/components/cloud-dashboard";
import { Brand } from "@/components/brand";
import { GlowingCursor } from "@/components/glowing-cursor";
import { resolveSessionUser, type SavedProfiles, type SessionUser } from "@/lib/demo-profile";

function readSavedProfiles(): SavedProfiles {
  try {
    return JSON.parse(localStorage.getItem("eziocc-profiles") ?? "{}") as SavedProfiles;
  } catch {
    return {};
  }
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EzioCC — Your infinite cloud" },
      {
        name: "description",
        content:
          "A beautifully simple, liquid-glass cloud workspace for your files, transfers, and ideas.",
      },
      { property: "og:title", content: "EzioCC — Your infinite cloud" },
      {
        property: "og:description",
        content:
          "Step into an animated personal cloud with unlimited room and a design that feels like you.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [accent, setAccent] = useState<AccentName>("blue");
  const [cursorEnabled, setCursorEnabled] = useState(true);
  const [motionEnabled, setMotionEnabled] = useState(true);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("eziocc-session");
      if (savedUser) setUser(JSON.parse(savedUser) as SessionUser);
      const savedAccent = localStorage.getItem("eziocc-accent") as AccentName | null;
      if (savedAccent && ["blue", "cyan", "violet", "emerald", "amber"].includes(savedAccent)) {
        setAccent(savedAccent);
        document.documentElement.dataset["accent"] = savedAccent;
      }
      setCursorEnabled(localStorage.getItem("eziocc-cursor") !== "false");
      setMotionEnabled(localStorage.getItem("eziocc-motion") !== "false");
    } catch {
      localStorage.removeItem("eziocc-session");
    } finally {
      setReady(true);
    }
  }, []);

  const updateAccent = (nextAccent: AccentName) => {
    setAccent(nextAccent);
    document.documentElement.dataset["accent"] = nextAccent;
    localStorage.setItem("eziocc-accent", nextAccent);
  };

  const updateCursor = (enabled: boolean) => {
    setCursorEnabled(enabled);
    localStorage.setItem("eziocc-cursor", String(enabled));
  };

  const updateMotion = (enabled: boolean) => {
    setMotionEnabled(enabled);
    localStorage.setItem("eziocc-motion", String(enabled));
  };

  if (!ready) {
    return (
      <main className="app-loading">
        <Brand />
        <span className="loading-orbit" aria-label="Loading EzioCC" />
      </main>
    );
  }

  return (
    <>
      <GlowingCursor enabled={cursorEnabled} />
      {user ? (
        <CloudDashboard
          user={user}
          accent={accent}
          cursorEnabled={cursorEnabled}
          motionEnabled={motionEnabled}
          onAccentChange={updateAccent}
          onCursorChange={updateCursor}
          onMotionChange={updateMotion}
          onProfileSave={(profile) => {
            const updatedUser = { ...user, ...profile };
            const profiles = readSavedProfiles();
            profiles[user.username.toLowerCase()] = profile;
            localStorage.setItem("eziocc-profiles", JSON.stringify(profiles));
            setUser(updatedUser);
            localStorage.setItem("eziocc-session", JSON.stringify(updatedUser));
          }}
          onSignOut={() => {
            localStorage.removeItem("eziocc-session");
            setUser(null);
            window.scrollTo({ top: 0, behavior: "instant" });
          }}
        />
      ) : (
        <AuthScreen
          onAuthenticated={({ username, email }) => {
            const nextUser = resolveSessionUser(username, email, readSavedProfiles());
            localStorage.setItem("eziocc-session", JSON.stringify(nextUser));
            setUser(nextUser);
            window.scrollTo({ top: 0, behavior: "instant" });
          }}
        />
      )}
    </>
  );
}
