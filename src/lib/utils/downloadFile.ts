import { apiClient } from "@/lib/api/client";

// Downloads a file from an authenticated API endpoint (the bearer token
// can't ride along on a plain <a href>), then saves it under fileName.
export async function downloadFile(path: string, fileName: string): Promise<void> {
  const blob = await apiClient.get<Blob>(path, { responseType: "blob" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
