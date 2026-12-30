// Emerald Night: solid surfaces and emerald accents.
import { Group, Panel, Separator } from "react-resizable-panels";
import * as prettier from "prettier/standalone";
import babel from "prettier/plugins/babel";
import estree from "prettier/plugins/estree";
import html from "prettier/plugins/html";
import postcss from "prettier/plugins/postcss";
import typescript from "prettier/plugins/typescript";
import TerminalOutput from "./TerminalOutput.jsx";
import { useState } from "react";
import { useWebContainer } from "../hooks/useWebContainer.js";
import CodeEditor from "./CodeEditor.jsx";
import ProjectPreview from "./ProjectPreview.jsx";


const ProjectWorkspace = ({ fileTree = {}, onSave, isOwner }) => {
    const [openFiles, setOpenFiles] = useState([]);
    const [currentFile, setCurrentFile] = useState(null);
    const [drafts, setDrafts] = useState({});
    const [newFileName, setNewFileName] = useState("");
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");
    const { runProject, stopProject, isRunning, status, previewUrl, logs, error, clearLogs } = useWebContainer();

    const [formatting, setFormatting] = useState(false);
    const busy = saving || formatting;
    const [deletedFiles, setDeletedFiles] = useState([]);
    const [activeMenu, setActiveMenu] = useState(null);


    // Keep local edits separate from the saved file tree.
    const workspaceTree = { ...fileTree };

    Object.entries(drafts).forEach(([name, contents]) => {
        workspaceTree[name] = {
            file: { contents },
        };
    });

    // Remove deleted files
    deletedFiles.forEach(name => {
        delete workspaceTree[name];
    });


    const files = Object.keys(workspaceTree);


    const changed = Object.keys(drafts).length > 0 || deletedFiles.length > 0;


    const selectedFile = currentFile && workspaceTree[currentFile]?.file;


    const openFile = (name) => {
        setCurrentFile(name);
        setOpenFiles(prev => prev.includes(name) ? prev : [...prev, name]);
    };


    const closeFile = (name) => {
        const remaining = openFiles.filter(file => file !== name);
        setOpenFiles(remaining);

        if (currentFile === name) {
            setCurrentFile(remaining.at(-1) || null);
        }
    };


    const handleCodeChange = (contents) => {
        setDrafts(prev => {
            const next = { ...prev };

            if (fileTree[currentFile]?.file?.contents === contents) {
                delete next[currentFile];
            } else {
                next[currentFile] = contents;
            }

            return next;
        });
    };


    // Format the active file; keep the result as an unsaved draft.
    const handleFormat = async () => {
        if (!selectedFile || busy) return;
        const name = currentFile;
        const parsers = { js: "babel", jsx: "babel", mjs: "babel", cjs: "babel", ts: "typescript", tsx: "typescript", json: "json", html: "html", css: "css" };
        const parser = parsers[name.split(".").pop().toLowerCase()];
        if (!parser) { setSaveError("Formatting is not supported for this file."); return; }
        setFormatting(true);
        setSaveError("");
        try {
            const code = await prettier.format(selectedFile.contents, {
                parser, plugins: [babel, estree, html, postcss, typescript], tabWidth: 4
            });
            setDrafts(prev => ({ ...prev, [name]: code }));
        } catch (error) {
            setSaveError(error.message);
        } finally { setFormatting(false); }
    };

    const isValidFileName = (name) => {
        return /^[a-zA-Z0-9._-]{1,100}$/.test(name) &&
            ![".", "..", "__proto__", "constructor", "prototype"].includes(name);
    };

    const handleAddFile = (e) => {
        e.preventDefault();

        if (busy) return;

        const name = newFileName.trim();

        if (!isValidFileName(name)) {
            setSaveError("Enter a valid filename, such as app.js.");
            return;
        }

        if (Object.hasOwn(workspaceTree, name)) {
            setSaveError("This file already exists.");
            return;
        }

        setDeletedFiles(prev =>
            prev.filter(file => file !== name)
        );

        setDrafts(prev => ({
            ...prev,
            [name]: ""
        }));

        setSaveError("");
        setNewFileName("");

        openFile(name);
    };


    const handleRenameFile = (oldName) => {

        if (!isOwner || busy) return;

        setActiveMenu(null);

        const newName = window.prompt(
            "Enter new filename:",
            oldName
        )?.trim();

        if (!newName || newName === oldName) {
            return;
        }

        if (!isValidFileName(newName)) {
            setSaveError("Invalid filename.");
            return;
        }

        if (Object.hasOwn(workspaceTree, newName)) {
            setSaveError("This file already exists.");
            return;
        }


        // Preserve existing file contents
        const contents = workspaceTree[oldName].file.contents;


        // Rename file in drafts
        setDrafts(prev => {

            const next = { ...prev };

            delete next[oldName];

            next[newName] = contents;

            return next;
        });


        // Remove old filename
        setDeletedFiles(prev => [
            ...prev.filter(name => name !== newName && name !== oldName),
            oldName
        ]);


        // Update open editor tabs
        setOpenFiles(prev =>
            prev.map(name =>
                name === oldName ? newName : name
            )
        );


        // Update currently selected file
        if (currentFile === oldName) {
            setCurrentFile(newName);
        }

        setSaveError("");
    };


    const handleDeleteFile = (name) => {

        if (!isOwner || busy) return;

        setActiveMenu(null);

        const confirmDelete = window.confirm(
            `Are you sure you want to delete ${name}?`
        );

        if (!confirmDelete) {
            return;
        }


        // Remove file from drafts
        setDrafts(prev => {

            const next = { ...prev };

            delete next[name];

            return next;
        });


        // Mark file as deleted
        setDeletedFiles(prev =>
            prev.includes(name) ? prev : [...prev, name]
        );


        // Close the editor tab
        closeFile(name);

        setSaveError("");
    };


    const handleSave = async () => {
        setSaving(true);
        setSaveError("");

        try {
            await onSave(workspaceTree);

            setDrafts({});
            setDeletedFiles([]);
        }
        catch (error) {
            setSaveError(
                error.response?.data?.message ||
                error.message ||
                "Could not save files."
            );
        }
        finally {
            setSaving(false);
        }
    };


    return (
        <section className="flex h-full min-h-0 min-w-0 flex-col bg-base-100 text-slate-100">
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#29443e] p-3">
                <h2 className="font-semibold">Workspace {changed && <span className="text-xs text-amber-400">• Unsaved changes</span>}</h2>

                <div className="flex items-center gap-2">
                    <span className="text-xs capitalize text-slate-400">{status}</span>
                    <button onClick={handleFormat} disabled={!selectedFile || busy} className="btn btn-outline btn-sm">{formatting ? "Formatting..." : "Format Code"}</button>
                    <button
                        onClick={handleSave}
                        disabled={!changed || busy}
                        className="btn btn-outline btn-sm"
                    >
                        {saving ? "Saving..." : "Save"}
                    </button>

                    {isRunning ? (
                        <button onClick={stopProject} className="btn btn-error btn-sm">Stop</button>
                    ) : (
                        <button
                            onClick={() => runProject(workspaceTree)}
                            disabled={!files.length || busy}
                            className="btn btn-primary btn-sm"
                        >
                            Run
                        </button>
                    )}
                </div>
            </header>

            {(saveError || error) && <p className="border-b border-red-800 bg-red-950 p-2 text-sm text-red-300">{saveError || error}</p>}

            {/* Vertical split: editor area and terminal. */}
            <div className="min-h-0 flex-1">
            <Group orientation="vertical">
            <Panel id="work-area" defaultSize="75%" minSize="25%">
            <Group orientation="horizontal">
                <Panel id="files" defaultSize="20%" minSize="10%">
                <aside className="h-full overflow-auto bg-[#0b1716] p-2">
                    <h3 className="px-2 py-2 text-sm font-semibold">Files</h3>
                    <form onSubmit={handleAddFile} className="mb-2 flex gap-1">
                        <input
                            value={newFileName}
                            onChange={e => setNewFileName(e.target.value)}
                            placeholder="New file"
                            aria-label="New filename"
                            disabled={busy}
                            className="input input-bordered input-sm min-w-0 flex-1"
                        />
                        <button disabled={busy} className="btn btn-primary btn-sm" type="submit" aria-label="Add file">+</button>
                    </form>

                    {files.map(name => (

                        <div key={name} className="relative">

                            {/* File Row */}
                            <div
                                className={`flex items-center rounded
                                    ${currentFile === name ? "bg-emerald-900 text-emerald-200" : "hover:bg-neutral"}
                                `}
                            >

                                {/* Open File */}
                                <button
                                    onClick={() => {
                                        openFile(name);
                                        setActiveMenu(null);
                                    }}
                                    className="min-w-0 flex-1 truncate px-2 py-2 text-left text-sm cursor-pointer"
                                >
                                    {name}
                                    {Object.hasOwn(drafts, name) ? " •" : ""}
                                </button>


                                {/* Three Dot Button */}
                                {isOwner && (

                                    <button
                                        onClick={() =>
                                            setActiveMenu(
                                                activeMenu === name ? null : name
                                            )
                                        }
                                        disabled={busy}
                                        aria-label={`Manage ${name}`}
                                        className="shrink-0 rounded px-2 py-1 text-lg cursor-pointer hover:bg-slate-950 disabled:opacity-50"
                                    >
                                        ⋮
                                    </button>

                                )}

                            </div>


                            {/* File Options */}
                            {isOwner && activeMenu === name && (

                                <div className="absolute right-1 z-20 mt-1 w-32 rounded-md border border-[#29443e] bg-base-100 p-1 shadow-md">

                                    <button
                                        onClick={() => handleRenameFile(name)}
                                        disabled={busy}
                                        className="btn btn-neutral   w-full"
                                    >
                                        Rename
                                    </button>


                                    <button
                                        onClick={() => handleDeleteFile(name)}
                                        disabled={busy}
                                        className="block w-full rounded px-3 py-2 text-left text-sm text-red-400 cursor-pointer hover:bg-red-950"
                                    >
                                        Delete
                                    </button>

                                </div>

                            )}

                        </div>

                    ))}
                    {!files.length && <p className="px-2 text-xs text-slate-400">No files yet. Add one or ask AI to generate a project.</p>}
                </aside>
                </Panel>
                <Separator className="w-1 bg-[#29443e] hover:bg-emerald-500" />
                <Panel id="editor" minSize="20%">
                <div className="flex h-full min-h-0 min-w-0 flex-col">
                    <div className="flex min-h-10 shrink-0 overflow-x-auto border-b border-[#29443e]">
                        {openFiles.filter(name => Object.hasOwn(workspaceTree, name)).map(name => (
                            <div key={name} className={`flex shrink-0 items-center gap-2 border-r border-[#29443e] px-3 text-sm ${currentFile === name ? "bg-emerald-950 text-emerald-200" : ""}`}>
                                <button onClick={() => openFile(name)}>{name}{Object.hasOwn(drafts, name) ? " •" : ""}</button>
                                <button onClick={() => closeFile(name)} aria-label={`Close ${name}`} className="text-slate-400 hover:text-red-400">×</button>
                            </div>
                        ))}
                    </div>

                    {selectedFile ? (
                        <CodeEditor
                            key={currentFile}
                            fileName={currentFile}
                            code={selectedFile.contents}
                            onChange={handleCodeChange}
                            disabled={busy}
                        />
                    ) : (
                        <div className="flex flex-1 items-center justify-center text-sm text-slate-400">
                            Select a file to edit
                        </div>
                    )}
                </div>

                </Panel>
                <Separator className="w-1 bg-[#29443e] hover:bg-emerald-500" />
                <Panel id="browser" defaultSize="30%" minSize="10%" collapsible collapsedSize="0%">
                    {previewUrl ? <ProjectPreview key={previewUrl} previewUrl={previewUrl} /> :
                        <div className="flex h-full items-center justify-center text-sm text-slate-400">Run project to preview</div>}
                </Panel>
            </Group>
            </Panel>
            <Separator className="h-1 bg-[#29443e] hover:bg-emerald-500" />
            <Panel id="terminal" defaultSize="25%" minSize="10%" collapsible collapsedSize="0%">
                <div className="flex h-full min-h-0 flex-col bg-slate-950 text-white">
                    <div className="flex shrink-0 justify-between px-3 py-2 text-sm">
                        <span className="text-xs font-medium uppercase tracking-wide">Terminal</span><button className="btn btn-ghost btn-xs" onClick={clearLogs}>Clear</button>
                    </div>
                    <TerminalOutput logs={logs} />
                </div>
            </Panel>
            </Group>
            </div>
            {/* Workspace status bar — reflects actual local save and run state. */}
            <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-[#29443e] bg-[#064e3b] px-3 py-1 text-[11px] text-emerald-100">
                <span>{changed ? "Unsaved changes" : "No unsaved changes"}</span>
                <span className="truncate">{currentFile || "No file selected"} · UTF-8 · {status}</span>
            </footer>
        </section>
    );
};

export default ProjectWorkspace;