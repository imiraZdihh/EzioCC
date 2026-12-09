import {
  FileArchive,
  FileImage,
  FileText,
  Film,
  Folder,
  Music,
  type LucideIcon,
} from "lucide-react";

export type FileKind = "image" | "document" | "video" | "audio" | "archive" | "folder";

export type CloudFile = {
  id: string;
  name: string;
  kind: FileKind;
  size: number;
  modified: string;
};

export type Transfer = {
  id: string;
  name: string;
  size: number;
  progress: number;
  status: "uploading" | "complete";
};

export const initialFiles: CloudFile[] = [
  {
    id: "folder-1",
    name: "Brand assets",
    kind: "folder",
    size: 2_400_000_000,
    modified: "Today, 14:32",
  },
  {
    id: "image-1",
    name: "Aurora-campaign.png",
    kind: "image",
    size: 18_400_000,
    modified: "Today, 13:18",
  },
  {
    id: "video-1",
    name: "Product-film.mp4",
    kind: "video",
    size: 1_280_000_000,
    modified: "Yesterday",
  },
  {
    id: "document-1",
    name: "Launch-notes.pdf",
    kind: "document",
    size: 4_200_000,
    modified: "Dec 6",
  },
  { id: "audio-1", name: "Soundscape-04.wav", kind: "audio", size: 86_000_000, modified: "Dec 4" },
  {
    id: "archive-1",
    name: "Archive-2026.zip",
    kind: "archive",
    size: 3_600_000_000,
    modified: "Dec 1",
  },
];

export const initialTransfers: Transfer[] = [
  {
    id: "transfer-1",
    name: "Aurora-campaign.png",
    size: 18_400_000,
    progress: 100,
    status: "complete",
  },
  {
    id: "transfer-2",
    name: "Product-film.mp4",
    size: 1_280_000_000,
    progress: 100,
    status: "complete",
  },
  {
    id: "transfer-3",
    name: "Launch-notes.pdf",
    size: 4_200_000,
    progress: 100,
    status: "complete",
  },
];

export const fileIcons: Record<FileKind, LucideIcon> = {
  image: FileImage,
  document: FileText,
  video: Film,
  audio: Music,
  archive: FileArchive,
  folder: Folder,
};

export function formatBytes(bytes: number) {
  if (bytes >= 1_000_000_000) return `${(bytes / 1_000_000_000).toFixed(1)} GB`;
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  if (bytes >= 1_000) return `${(bytes / 1_000).toFixed(1)} KB`;
  return `${bytes} B`;
}

export function fileKindFromName(name: string): FileKind {
  const extension = name.split(".").pop()?.toLowerCase() ?? "";
  if (["png", "jpg", "jpeg", "gif", "webp", "svg"].includes(extension)) return "image";
  if (["mp4", "mov", "mkv", "webm"].includes(extension)) return "video";
  if (["mp3", "wav", "aac", "flac"].includes(extension)) return "audio";
  if (["zip", "rar", "7z", "tar"].includes(extension)) return "archive";
  return "document";
}
