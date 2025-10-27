"use client";

import { useEffect, useMemo, useState } from "react";
import {
  SandpackProvider,
  SandpackLayout,
  SandpackCodeEditor,
  SandpackPreview,
  useSandpack,
} from "@codesandbox/sandpack-react";
import { defaultFiles } from "@/lib/defaultFiles";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

export function IDE() {
  const [files, setFiles] = useState<Record<string, string>>(defaultFiles);
  const [activeFile, setActiveFile] = useState<string>("/App.js");
  const [projectId, setProjectId] = useState<string>("cipher-demo");
  const [name, setName] = useState<string>("MyReactApp");
  const [dark, setDark] = useState<boolean>(false);
  const [editorSnapshot, setEditorSnapshot] = useState<Record<string, string>>(files);

  useEffect(() => {
    if (dark) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [dark]);

  const template = "react" as const;

  // Snapshot from Sandpack editor (source of truth for latest code while editing)
  const handleSnapshot = (snapshot: Record<string, string>) => {
    setEditorSnapshot(snapshot);
  };

  const addFile = () => {
    const base = "/newFile";
    let idx = 1;
    let candidate = `${base}${idx}.js`;
    const existing = Object.keys(files);
    while (existing.includes(candidate)) {
      idx += 1;
      candidate = `${base}${idx}.js`;
    }
    setFiles(prev => ({ ...prev, [candidate]: "// new file" }));
    setActiveFile(candidate);
  };

  const deleteFile = (path: string) => {
    if (!files[path]) return;
    const { [path]: _removed, ...rest } = files;
    setFiles(rest);
    if (activeFile === path) setActiveFile("/App.js");
  };

  const saveLocal = () => {
    const latest = editorSnapshot;
    localStorage.setItem(`cipherstudio:${projectId}`, JSON.stringify({ name, files: latest }));
  };

  const loadLocal = () => {
    const raw = localStorage.getItem(`cipherstudio:${projectId}`);
    if (!raw) return;
    try {
      const data = JSON.parse(raw);
      if (data?.files) setFiles(data.files);
      if (data?.name) setName(data.name);
    } catch {}
  };

  const saveBackend = async () => {
    try {
      const latest = editorSnapshot;
      const res = await fetch(`${BACKEND_URL}/api/projects/save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, name, files: latest }),
      });
      if (!res.ok) throw new Error(await res.text());
      alert("Saved to backend");
    } catch (e: any) {
      alert(`Save failed: ${e?.message || e}`);
    }
  };

  const loadBackend = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/projects/load/${projectId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Load failed");
      setFiles(data.project.files);
      setName(data.project.name);
    } catch (e: any) {
      alert(`Load failed: ${e?.message || e}`);
    }
  };

  const fileList = useMemo(() => Object.keys(files), [files]);

  return (
    <div className="flex h-screen w-full flex-col dark:bg-black">
      <header className="flex items-center gap-2 border-b p-3 dark:border-zinc-800">
        <input
          className="w-40 rounded border px-2 py-1 text-sm dark:bg-zinc-900 dark:text-zinc-100 dark:border-zinc-800"
          placeholder="Project ID"
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
        />
        <input
          className="w-56 rounded border px-2 py-1 text-sm dark:bg-zinc-900 dark:text-zinc-100 dark:border-zinc-800"
          placeholder="Project Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="rounded bg-zinc-900 px-3 py-1 text-white text-sm dark:bg-zinc-100 dark:text-black" onClick={saveBackend}>Save</button>
        <button className="rounded border px-3 py-1 text-sm dark:border-zinc-700 dark:text-zinc-100" onClick={loadBackend}>Load</button>
        <button className="rounded border px-3 py-1 text-sm dark:border-zinc-700 dark:text-zinc-100" onClick={saveLocal}>Save Local</button>
        <button className="rounded border px-3 py-1 text-sm dark:border-zinc-700 dark:text-zinc-100" onClick={loadLocal}>Load Local</button>
        <div className="ml-auto flex items-center gap-2">
          <label className="text-sm dark:text-zinc-200">Dark</label>
          <input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} />
        </div>
      </header>
      <div className="flex min-h-0 flex-1">
        <aside className="w-60 shrink-0 border-r p-2 dark:border-zinc-800">
          <div className="mb-2 flex items-center justify-between">
            <div className="text-xs font-semibold uppercase text-zinc-600 dark:text-zinc-300">Files</div>
            <button className="rounded border px-2 py-0.5 text-xs dark:border-zinc-700 dark:text-zinc-100" onClick={addFile}>+ File</button>
          </div>
          <ul className="space-y-1">
            {fileList.map((path) => (
              <li key={path} className="group flex items-center justify-between rounded px-2 py-1 text-sm cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-900">
                <span
                  className={`${activeFile === path ? "font-semibold" : ""}`}
                  onClick={() => setActiveFile(path)}
                >
                  {path.replace("/", "")}
                </span>
                {!(path === "/App.js" || path === "/index.js" || path === "/package.json" || path === "/index.html") && (
                  <button className="invisible text-xs text-red-500 group-hover:visible" onClick={() => deleteFile(path)}>del</button>
                )}
              </li>
            ))}
          </ul>
        </aside>
        <main className="flex min-h-0 flex-1 flex-col">
          <SandpackProvider
            template={template}
            files={files}
            theme={dark ? "dark" : "light"}
            options={{ activeFile }}
          >
            <EditorAndPreview onSnapshot={handleSnapshot} />
          </SandpackProvider>
        </main>
      </div>
    </div>
  );
}

function EditorAndPreview({ onSnapshot }: { onSnapshot: (snapshot: Record<string, string>) => void }) {
  const { sandpack } = useSandpack();

  useEffect(() => {
    const snapshot: Record<string, string> = {};
    for (const [path, file] of Object.entries(sandpack.files)) {
      const anyFile = file as any;
      snapshot[path] = anyFile?.code ?? "";
    }
    onSnapshot(snapshot);
  }, [sandpack.files, onSnapshot]);

  return (
    <SandpackLayout style={{ height: "100%", minHeight: 0 }}>
      <div className="min-h-0 flex-1">
        <SandpackCodeEditor showTabs showLineNumbers style={{ height: "50vh" }} />
      </div>
      <SandpackPreview style={{ height: "50vh" }} />
    </SandpackLayout>
  );
}
