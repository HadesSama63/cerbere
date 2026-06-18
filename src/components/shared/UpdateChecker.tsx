import { useEffect, useState } from "react";
import { check } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";
import { Button } from "@/components/ui/button";
import { Download, X, Loader2, RefreshCw } from "lucide-react";

type UpdateState =
  | { phase: "idle" }
  | { phase: "available"; version: string; body: string }
  | { phase: "downloading"; progress: number }
  | { phase: "ready" }
  | { phase: "error"; message: string };

export function UpdateChecker() {
  const [state, setState] = useState<UpdateState>({ phase: "idle" });
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    checkForUpdate();
  }, []);

  async function checkForUpdate() {
    try {
      const update = await check();
      if (update) {
        setState({
          phase: "available",
          version: update.version,
          body: update.body ?? "",
        });
      }
    } catch {
      // Silently ignore update check failures (offline, no endpoint configured, etc.)
    }
  }

  async function installUpdate() {
    try {
      setState({ phase: "downloading", progress: 0 });
      const update = await check();
      if (!update) return;

      let downloaded = 0;
      let total = 0;

      await update.downloadAndInstall((event) => {
        switch (event.event) {
          case "Started":
            total = event.data.contentLength ?? 0;
            break;
          case "Progress":
            downloaded += event.data.chunkLength;
            setState({
              phase: "downloading",
              progress: total > 0 ? Math.round((downloaded / total) * 100) : 0,
            });
            break;
          case "Finished":
            setState({ phase: "ready" });
            break;
        }
      });

      setState({ phase: "ready" });
    } catch (e) {
      setState({
        phase: "error",
        message: e instanceof Error ? e.message : "Erreur inconnue",
      });
    }
  }

  async function handleRelaunch() {
    await relaunch();
  }

  if (state.phase === "idle" || dismissed) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 w-80 overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900 shadow-2xl shadow-black/40">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-500/10">
            <Download className="h-3.5 w-3.5 text-blue-400" />
          </div>
          <span className="text-sm font-medium text-zinc-200">
            Mise à jour
          </span>
        </div>
        {state.phase !== "downloading" && state.phase !== "ready" && (
          <button
            onClick={() => setDismissed(true)}
            className="rounded-md p-1 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-300"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="px-4 py-3">
        {state.phase === "available" && (
          <>
            <p className="text-sm text-zinc-300">
              La version{" "}
              <span className="font-semibold text-blue-400">
                {state.version}
              </span>{" "}
              est disponible.
            </p>
            {state.body && (
              <p className="mt-1 line-clamp-3 text-xs text-zinc-500">
                {state.body}
              </p>
            )}
            <div className="mt-3 flex gap-2">
              <Button size="sm" onClick={installUpdate} className="flex-1">
                <Download className="mr-1.5 h-3.5 w-3.5" />
                Installer
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="border-zinc-700"
                onClick={() => setDismissed(true)}
              >
                Plus tard
              </Button>
            </div>
          </>
        )}

        {state.phase === "downloading" && (
          <>
            <div className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
              <p className="text-sm text-zinc-300">
                Téléchargement... {state.progress}%
              </p>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-blue-500 transition-all duration-300"
                style={{ width: `${state.progress}%` }}
              />
            </div>
          </>
        )}

        {state.phase === "ready" && (
          <>
            <p className="text-sm text-zinc-300">
              Mise à jour prête. Redémarrez pour appliquer.
            </p>
            <Button size="sm" onClick={handleRelaunch} className="mt-3 w-full">
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Redémarrer maintenant
            </Button>
          </>
        )}

        {state.phase === "error" && (
          <>
            <p className="text-sm text-red-400">
              Erreur lors de la mise à jour.
            </p>
            <p className="mt-1 text-xs text-zinc-500">{state.message}</p>
            <Button
              size="sm"
              variant="outline"
              className="mt-3 border-zinc-700"
              onClick={() => setDismissed(true)}
            >
              Fermer
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
