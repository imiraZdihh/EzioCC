import { useEffect, useMemo, useRef, useState, type CSSProperties, type DragEvent } from "react";
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  Bell,
  Check,
  CheckCircle2,
  ChevronRight,
  Cloud,
  CloudUpload,
  Download,
  FileClock,
  Files,
  FolderUp,
  Gauge,
  HardDrive,
  Infinity as InfinityIcon,
  LayoutGrid,
  LogOut,
  Menu,
  MoreHorizontal,
  Palette,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserRound,
  WandSparkles,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

import { AmbientBackground } from "./ambient-background";
import { Brand } from "./brand";
import { StorageMeter } from "./storage-meter";
import {
  fileIcons,
  fileKindFromName,
  formatBytes,
  initialFiles,
  initialTransfers,
  type CloudFile,
  type Transfer,
} from "@/lib/demo-data";

export type AccentName = "blue" | "cyan" | "violet" | "emerald" | "amber";
type TabName = "cloud" | "transfers" | "profile" | "settings";

type DashboardUser = {
  username: string;
  email: string;
  displayName: string;
};

type CloudDashboardProps = {
  user: DashboardUser;
  accent: AccentName;
  cursorEnabled: boolean;
  motionEnabled: boolean;
  onAccentChange: (accent: AccentName) => void;
  onCursorChange: (enabled: boolean) => void;
  onMotionChange: (enabled: boolean) => void;
  onProfileSave: (profile: { displayName: string; email: string }) => void;
  onSignOut: () => void;
};

const navigation: { id: TabName; label: string; icon: typeof Cloud }[] = [
  { id: "cloud", label: "My cloud", icon: Cloud },
  { id: "transfers", label: "Transfers", icon: ArrowDownToLine },
  { id: "profile", label: "User profile", icon: UserRound },
  { id: "settings", label: "Settings", icon: Settings },
];

const accents: { id: AccentName; label: string }[] = [
  { id: "blue", label: "Electric blue" },
  { id: "cyan", label: "Glacier cyan" },
  { id: "violet", label: "Ultraviolet" },
  { id: "emerald", label: "Neo mint" },
  { id: "amber", label: "Solar amber" },
];

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      className={`toggle-control ${checked ? "is-on" : ""}`}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
    >
      <span />
    </button>
  );
}

export function CloudDashboard({
  user,
  accent,
  cursorEnabled,
  motionEnabled,
  onAccentChange,
  onCursorChange,
  onMotionChange,
  onProfileSave,
  onSignOut,
}: CloudDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabName>("cloud");
  const [files, setFiles] = useState<CloudFile[]>(initialFiles);
  const [transfers, setTransfers] = useState<Transfer[]>(initialTransfers);
  const [uploadedBytes, setUploadedBytes] = useState(0);
  const [search, setSearch] = useState("");
  const [dragging, setDragging] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [displayName, setDisplayName] = useState(user.displayName);
  const [email, setEmail] = useState(user.email);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasActiveTransfers = transfers.some((transfer) => transfer.status === "uploading");
  const activeTransfers = transfers.filter((transfer) => transfer.status === "uploading");
  const completedTransfers = transfers.filter((transfer) => transfer.status === "complete");
  const usedGB = 10 + uploadedBytes / 1_000_000_000;
  const initials = (displayName || user.username).slice(0, 2).toUpperCase();

  useEffect(() => {
    if (!hasActiveTransfers) return;
    const interval = window.setInterval(() => {
      setTransfers((current) =>
        current.map((transfer) => {
          if (transfer.status !== "uploading") return transfer;
          const progress = Math.min(100, transfer.progress + 4 + Math.random() * 9);
          return { ...transfer, progress, status: progress === 100 ? "complete" : "uploading" };
        }),
      );
    }, 520);
    return () => window.clearInterval(interval);
  }, [hasActiveTransfers]);

  const filteredFiles = useMemo(
    () => files.filter((file) => file.name.toLowerCase().includes(search.toLowerCase())),
    [files, search],
  );

  const openFilePicker = () => fileInputRef.current?.click();

  const addFiles = (selectedFiles: File[]) => {
    if (selectedFiles.length === 0) return;
    const now = Date.now();
    const newTransfers: Transfer[] = selectedFiles.map((file, index) => ({
      id: `${now}-${index}-${file.name}`,
      name: file.name,
      size: file.size,
      progress: 0,
      status: "uploading",
    }));
    const newFiles: CloudFile[] = selectedFiles.map((file, index) => ({
      id: `file-${now}-${index}`,
      name: file.name,
      kind: fileKindFromName(file.name),
      size: file.size,
      modified: "Just now",
    }));

    setTransfers((current) => [...newTransfers, ...current]);
    setFiles((current) => [...newFiles, ...current]);
    setUploadedBytes(
      (current) => current + selectedFiles.reduce((total, file) => total + file.size, 0),
    );
    toast.success(`${selectedFiles.length === 1 ? "File" : "Files"} added to your transfer queue`);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    addFiles(Array.from(event.dataTransfer.files));
  };

  const selectTab = (tab: TabName) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const saveProfile = () => {
    if (!displayName.trim() || !email.trim()) {
      toast.error("Add your name and email before saving");
      return;
    }
    onProfileSave({ displayName: displayName.trim(), email: email.trim() });
    toast.success("Your profile has been updated");
  };

  return (
    <main className={`dashboard-page ${motionEnabled ? "motion-enabled" : "motion-paused"}`}>
      <AmbientBackground animated={motionEnabled} />
      <input
        ref={fileInputRef}
        className="visually-hidden"
        type="file"
        multiple
        onChange={(event) => {
          addFiles(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />

      <aside className={`dashboard-sidebar glass-panel ${mobileMenuOpen ? "is-open" : ""}`}>
        <div className="sidebar-brand-row">
          <Brand />
          <button
            className="icon-button mobile-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Cloud navigation">
          <span className="nav-section-label">WORKSPACE</span>
          {navigation.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`sidebar-nav-item ${activeTab === item.id ? "is-active" : ""}`}
                onClick={() => selectTab(item.id)}
                style={{ "--delay": `${index * 55}ms` } as CSSProperties}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{item.label}</span>
                {item.id === "transfers" && activeTransfers.length > 0 && (
                  <span className="nav-count">{activeTransfers.length}</span>
                )}
                {activeTab === item.id && <ChevronRight className="nav-chevron" size={15} />}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-spacer" />
        <div className="sidebar-plan glass-inset">
          <span className="plan-icon">
            <InfinityIcon size={20} />
          </span>
          <div>
            <strong>Infinite plan</strong>
            <span>All the space you need</span>
          </div>
          <span className="plan-status" />
        </div>
        <button className="sidebar-signout" onClick={onSignOut}>
          <LogOut size={17} /> Sign out
        </button>
        <div className="sidebar-profile">
          <span className="avatar avatar-small">{initials}</span>
          <span>
            <strong>{displayName}</strong>
            <small>@{user.username}</small>
          </span>
          <MoreHorizontal size={17} />
        </div>
      </aside>

      {mobileMenuOpen && (
        <button
          className="sidebar-scrim"
          aria-label="Close navigation"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <section className="dashboard-main">
        <header className="dashboard-header">
          <div className="dashboard-header-title">
            <button
              className="icon-button mobile-menu"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div>
              <span className="header-eyebrow">PERSONAL WORKSPACE</span>
              <h1>
                {activeTab === "cloud"
                  ? `Good to see you, ${displayName.split(" ")[0]}`
                  : navigation.find((item) => item.id === activeTab)?.label}
              </h1>
            </div>
          </div>
          <div className="dashboard-actions">
            <label className="search-shell">
              <Search size={17} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search your cloud"
                aria-label="Search files"
              />
              <kbd>⌘ K</kbd>
            </label>
            <button
              className="icon-button notification-button"
              aria-label="Notifications"
              onClick={() => toast.info("You're all caught up")}
            >
              <Bell size={18} />
              <span />
            </button>
            <button className="primary-button upload-button" onClick={openFilePicker}>
              <Upload size={17} /> <span>Upload files</span>
            </button>
          </div>
        </header>

        <div className="dashboard-content">
          {activeTab === "cloud" && (
            <div className="tab-scene" key="cloud">
              <section className="storage-hero glass-panel animate-enter">
                <div className="storage-hero-glow" aria-hidden="true" />
                <div className="storage-hero-copy">
                  <div className="eyebrow-pill">
                    <Sparkles size={13} /> Your infinite workspace
                  </div>
                  <h2>
                    Space for every
                    <br />
                    <span>big idea.</span>
                  </h2>
                  <p>Keep what matters close. There's always room for what's next.</p>
                  <StorageMeter usedGB={usedGB} />
                </div>
                <div
                  className={`drop-zone ${dragging ? "is-dragging" : ""}`}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleDrop}
                >
                  <div className="drop-zone-rings" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="drop-zone-icon">
                    <CloudUpload size={29} strokeWidth={1.5} />
                  </span>
                  <strong>Drop files into your cloud</strong>
                  <p>or choose from your device</p>
                  <button className="secondary-button" onClick={openFilePicker}>
                    <FolderUp size={16} /> Browse files
                  </button>
                  <small>Demo upload · Files stay on this device</small>
                </div>
              </section>

              <section className="quick-stats stagger-group" aria-label="Cloud summary">
                <article
                  className="stat-card glass-panel"
                  style={{ "--delay": "80ms" } as CSSProperties}
                >
                  <span className="stat-icon">
                    <Files size={19} />
                  </span>
                  <div>
                    <small>TOTAL FILES</small>
                    <strong>{files.length}</strong>
                    <span>Across your cloud</span>
                  </div>
                  <span className="stat-trend">
                    +{Math.max(0, files.length - initialFiles.length)} new
                  </span>
                </article>
                <article
                  className="stat-card glass-panel"
                  style={{ "--delay": "140ms" } as CSSProperties}
                >
                  <span className="stat-icon">
                    <Gauge size={19} />
                  </span>
                  <div>
                    <small>TRANSFER SPEED</small>
                    <strong>
                      12.8 <i>MB/s</i>
                    </strong>
                    <span>Demo network speed</span>
                  </div>
                  <span className="signal-bars" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                </article>
                <article
                  className="stat-card glass-panel"
                  style={{ "--delay": "200ms" } as CSSProperties}
                >
                  <span className="stat-icon">
                    <ShieldCheck size={19} />
                  </span>
                  <div>
                    <small>CLOUD STATUS</small>
                    <strong>All clear</strong>
                    <span>Everything looks good</span>
                  </div>
                  <span className="status-check">
                    <Check size={14} />
                  </span>
                </article>
              </section>

              <section className="files-section glass-panel animate-enter delay-2">
                <div className="section-heading">
                  <div>
                    <span className="section-kicker">YOUR LIBRARY</span>
                    <h2>Recent files</h2>
                  </div>
                  <button className="text-button" onClick={() => setSearch("")}>
                    View all <ArrowRight size={15} />
                  </button>
                </div>
                <div className="file-table-header" aria-hidden="true">
                  <span>Name</span>
                  <span>Size</span>
                  <span>Modified</span>
                  <span />
                </div>
                <div className="file-list">
                  {filteredFiles.map((file, index) => {
                    const Icon = fileIcons[file.kind];
                    return (
                      <article
                        className="file-row"
                        key={file.id}
                        style={{ "--delay": `${index * 45}ms` } as CSSProperties}
                      >
                        <div className={`file-type-icon file-type-${file.kind}`}>
                          <Icon size={20} strokeWidth={1.7} />
                        </div>
                        <div className="file-name">
                          <strong>{file.name}</strong>
                          <span>{file.kind === "folder" ? "Folder" : file.kind}</span>
                        </div>
                        <span className="file-meta">{formatBytes(file.size)}</span>
                        <span className="file-meta">{file.modified}</span>
                        <button
                          className="icon-button file-more"
                          aria-label={`Actions for ${file.name}`}
                          onClick={() => toast.info(`${file.name} is ready in your demo cloud`)}
                        >
                          <MoreHorizontal size={18} />
                        </button>
                      </article>
                    );
                  })}
                  {filteredFiles.length === 0 && (
                    <div className="empty-state">
                      <Search size={25} />
                      <strong>No files found</strong>
                      <span>Try a different search term.</span>
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}

          {activeTab === "transfers" && (
            <div className="tab-scene" key="transfers">
              <section className="page-intro animate-enter">
                <div className="eyebrow-pill">
                  <Zap size={13} /> Live activity
                </div>
                <h2>Your files, in motion.</h2>
                <p>Follow every upload from your device to your cloud.</p>
              </section>
              <section className="transfer-summary stagger-group">
                <article className="glass-panel summary-card">
                  <span>
                    <ArrowUpFromLine size={20} />
                  </span>
                  <div>
                    <small>ACTIVE UPLOADS</small>
                    <strong>{activeTransfers.length}</strong>
                  </div>
                </article>
                <article className="glass-panel summary-card">
                  <span>
                    <CheckCircle2 size={20} />
                  </span>
                  <div>
                    <small>COMPLETED</small>
                    <strong>{completedTransfers.length}</strong>
                  </div>
                </article>
                <article className="glass-panel summary-card">
                  <span>
                    <Gauge size={20} />
                  </span>
                  <div>
                    <small>CURRENT SPEED</small>
                    <strong>{activeTransfers.length ? "12.8 MB/s" : "Idle"}</strong>
                  </div>
                </article>
              </section>

              <section className="transfer-panel glass-panel animate-enter delay-1">
                <div className="section-heading">
                  <div>
                    <span className="section-kicker">TRANSFER QUEUE</span>
                    <h2>Recent activity</h2>
                  </div>
                  <div className="transfer-heading-actions">
                    <button className="secondary-button compact-button" onClick={openFilePicker}>
                      <Upload size={15} /> Add files
                    </button>
                    <button
                      className="text-button"
                      onClick={() =>
                        setTransfers((current) =>
                          current.filter((item) => item.status === "uploading"),
                        )
                      }
                    >
                      <Trash2 size={14} /> Clear completed
                    </button>
                  </div>
                </div>
                <div className="transfer-list">
                  {transfers.map((transfer, index) => {
                    const Icon = fileIcons[fileKindFromName(transfer.name)];
                    return (
                      <article
                        className="transfer-row"
                        key={transfer.id}
                        style={{ "--delay": `${index * 50}ms` } as CSSProperties}
                      >
                        <div className="transfer-file-icon">
                          <Icon size={21} />
                        </div>
                        <div className="transfer-details">
                          <div className="transfer-title">
                            <strong>{transfer.name}</strong>
                            <span>
                              {transfer.status === "complete"
                                ? "Complete"
                                : `${Math.round(transfer.progress)}%`}
                            </span>
                          </div>
                          <div
                            className="transfer-progress"
                            aria-label={`${Math.round(transfer.progress)} percent transferred`}
                          >
                            <span
                              className={transfer.status === "complete" ? "is-complete" : ""}
                              style={{ width: `${transfer.progress}%` }}
                            />
                          </div>
                          <div className="transfer-meta">
                            <span>{formatBytes(transfer.size)}</span>
                            <span>
                              {transfer.status === "complete"
                                ? "Safely in your cloud"
                                : "Uploading · 12.8 MB/s"}
                            </span>
                          </div>
                        </div>
                        <span
                          className={`transfer-status-icon ${transfer.status === "complete" ? "is-complete" : ""}`}
                        >
                          {transfer.status === "complete" ? (
                            <Check size={17} />
                          ) : (
                            <span className="mini-spinner" />
                          )}
                        </span>
                      </article>
                    );
                  })}
                  {transfers.length === 0 && (
                    <div className="empty-state">
                      <FileClock size={27} />
                      <strong>No transfers yet</strong>
                      <span>Upload a file to see its progress here.</span>
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="tab-scene profile-layout" key="profile">
              <section className="profile-card glass-panel animate-enter">
                <div className="profile-cover">
                  <div className="profile-cover-orb" />
                </div>
                <div className="profile-avatar-wrap">
                  <span className="avatar avatar-large">{initials}</span>
                  <span className="avatar-online" />
                </div>
                <div className="profile-identity">
                  <h2>{displayName}</h2>
                  <p>@{user.username}</p>
                  <span className="profile-badge">
                    <Sparkles size={12} /> Infinite member
                  </span>
                </div>
                <div className="profile-stats">
                  <div>
                    <strong>{files.length}</strong>
                    <span>Files</span>
                  </div>
                  <div>
                    <strong>{usedGB.toFixed(1)} GB</strong>
                    <span>Used</span>
                  </div>
                  <div>
                    <strong>∞</strong>
                    <span>Storage</span>
                  </div>
                </div>
                <div className="profile-member-since">
                  <Cloud size={16} />
                  <span>
                    Personal cloud
                    <br />
                    <strong>Member since December 2026</strong>
                  </span>
                </div>
              </section>

              <section className="profile-form-panel glass-panel animate-enter delay-1">
                <div className="section-heading">
                  <div>
                    <span className="section-kicker">PERSONAL DETAILS</span>
                    <h2>Make it yours</h2>
                  </div>
                  <span className="profile-edit-icon">
                    <UserRound size={20} />
                  </span>
                </div>
                <p className="panel-description">
                  This is how you'll appear across your EzioCC workspace.
                </p>
                <div className="profile-form-fields">
                  <label className="field-group">
                    <span>Display name</span>
                    <span className="input-shell">
                      <UserRound size={17} />
                      <input
                        value={displayName}
                        onChange={(event) => setDisplayName(event.target.value)}
                      />
                    </span>
                  </label>
                  <label className="field-group">
                    <span>Username</span>
                    <span className="input-shell is-disabled">
                      <Cloud size={17} />
                      <input value={user.username} disabled />
                    </span>
                  </label>
                  <label className="field-group">
                    <span>Email address</span>
                    <span className="input-shell">
                      <Bell size={17} />
                      <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                      />
                    </span>
                  </label>
                </div>
                <div className="profile-form-footer">
                  <span>
                    <CheckCircle2 size={15} /> Changes save to this demo workspace
                  </span>
                  <button className="primary-button" onClick={saveProfile}>
                    Save changes <ArrowRight size={16} />
                  </button>
                </div>
              </section>
            </div>
          )}

          {activeTab === "settings" && (
            <div className="tab-scene" key="settings">
              <section className="page-intro animate-enter">
                <div className="eyebrow-pill">
                  <WandSparkles size={13} /> Make it feel like you
                </div>
                <h2>Your cloud. Your atmosphere.</h2>
                <p>Tune the color, movement, and details of your workspace.</p>
              </section>

              <section className="settings-panel glass-panel animate-enter delay-1">
                <div className="settings-row appearance-row">
                  <div className="settings-row-icon">
                    <Palette size={20} />
                  </div>
                  <div className="settings-copy">
                    <h3>Accent color</h3>
                    <p>Choose the glow that moves through your cloud.</p>
                  </div>
                  <div className="accent-options" role="radiogroup" aria-label="Accent color">
                    {accents.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={accent === option.id}
                        aria-label={option.label}
                        title={option.label}
                        className={`accent-option accent-${option.id} ${accent === option.id ? "is-selected" : ""}`}
                        onClick={() => onAccentChange(option.id)}
                      >
                        <span />
                        {accent === option.id && <Check size={14} />}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="settings-preview">
                  <span className="settings-preview-label">LIVE PREVIEW</span>
                  <div className="preview-card glass-inset">
                    <span className="preview-icon">
                      <HardDrive size={22} />
                    </span>
                    <div>
                      <strong>Infinite storage</strong>
                      <span>
                        10 GB <i>/</i> ∞
                      </span>
                    </div>
                    <div className="preview-meter">
                      <span />
                    </div>
                  </div>
                </div>
              </section>

              <section className="settings-panel glass-panel animate-enter delay-2">
                <div className="settings-section-title">
                  <LayoutGrid size={18} />
                  <div>
                    <h3>Interface</h3>
                    <p>Small details that shape your experience.</p>
                  </div>
                </div>
                <div className="settings-row">
                  <div className="settings-row-icon">
                    <Sparkles size={20} />
                  </div>
                  <div className="settings-copy">
                    <h3>Glowing cursor</h3>
                    <p>A soft light follows your pointer across the app.</p>
                  </div>
                  <Toggle
                    checked={cursorEnabled}
                    onChange={() => onCursorChange(!cursorEnabled)}
                    label="Glowing cursor"
                  />
                </div>
                <div className="settings-row">
                  <div className="settings-row-icon">
                    <Zap size={20} />
                  </div>
                  <div className="settings-copy">
                    <h3>Ambient motion</h3>
                    <p>Let the background and interface gently come alive.</p>
                  </div>
                  <Toggle
                    checked={motionEnabled}
                    onChange={() => onMotionChange(!motionEnabled)}
                    label="Ambient motion"
                  />
                </div>
              </section>

              <section className="settings-panel glass-panel settings-about animate-enter delay-3">
                <div>
                  <Brand />
                  <p>Infinite room. Zero clutter.</p>
                </div>
                <span>Interactive product demo · Version 1.0</span>
              </section>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
