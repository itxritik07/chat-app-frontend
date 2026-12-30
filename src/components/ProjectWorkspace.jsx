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
        }
        catch (error) {
            setSaveError(error.message);
        }
        finally {
            setFormatting(false);
        }
    };


    const isValidFileName = (name) => {
        return /^[a-zA-Z0-9._-]{1,100}$/.test(name) && ![".", "..", "__proto__", "constructor", "prototype"].includes(name);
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
        <section className="flex h-full min-h-0 min-w-0 flex-col bg-white text-slate-900">
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 p-3">
                <h2 className="font-semibold">Workspace {changed && <span className="text-xs text-amber-600">• Unsaved changes</span>}</h2>

                <div className="flex items-center gap-2">
                    <span className="text-xs capitalize text-slate-500">{status}</span>
                    <button
                        className="rounded-md border border-slate-300 px-3 Xpy-1.5 text-sm disabled:opacity-50"
                        onClick={handleFormat}
                        disabled={!selectedFile || busy}
                    >
                        {formatting ? "Formatting..." : "Format Code"}
                    </button>

                    <button
                        className="rounded-md border border-slate-300 px-3 py-1.5 text-sm disabled:opacity-50"
                        onClick={handleSave}
                        disabled={!changed || busy}
                    >
                        {saving ? "Saving..." : "Save"}
                    </button>

                    {isRunning ? (
                        <button
                            className="rounded-md bg-red-600 px-3 py-1.5 text-sm text-white"
                            onClick={stopProject}
                        >
                            Stop
                        </button>
                    ) : (
                        <button
                            className="rounded-md bg-slate-900 px-3 py-1.5 text-sm text-white disabled:opacity-50"
                            onClick={() => runProject(workspaceTree)}
                            disabled={!files.length || busy}
                        >
                            Run
                        </button>
                    )}
                </div>
            </header>

            {(saveError || error) && <p className="border-b border-red-100 bg-red-50 p-2 text-sm text-red-700">{saveError || error}</p>}

            {/* Vertical split: editor area and terminal. */}
            <div className="min-h-0 flex-1">
                <Group orientation="vertical">
                    <Panel id="work-area" defaultSize="75%" minSize="25%">
                        <Group orientation="horizontal">
                            <Panel id="files" defaultSize="20%" minSize="10%">
                                <aside className="h-full overflow-auto bg-slate-50 p-2">
                                    <h3 className="px-2 py-2 text-sm font-semibold">Files</h3>
                                    <form onSubmit={handleAddFile} className="mb-2 flex gap-1">
                                        <input
                                            className="min-w-0 flex-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                                            value={newFileName}
                                            onChange={e => setNewFileName(e.target.value)}
                                            placeholder="New file"
                                            aria-label="New filename"
                                            disabled={busy}
                                        />

                                        <button
                                            className="rounded bg-slate-200 px-2"
                                            disabled={busy}
                                            type="submit"
                                            aria-label="Add file"
                                        >
                                            +
                                        </button>
                                    </form>

                                    {files.map(name => (
                                        <div key={name} className="relative">
                                            {/* File Row */}
                                            <div className={`flex items-center rounded ${currentFile === name ? "bg-slate-200" : "hover:bg-slate-100"}`}>
                                                {/* Open File */}
                                                <button
                                                    className="min-w-0 flex-1 truncate px-2 py-2 text-left text-sm cursor-pointer"
                                                    onClick={() => {
                                                        openFile(name);
                                                        setActiveMenu(null);
                                                    }}
                                                >
                                                    {name}
                                                    {Object.hasOwn(drafts, name) ? " •" : ""}
                                                </button>

                                                {/* Three Dot Button */}
                                                {isOwner && (
                                                    <button
                                                        className="shrink-0 rounded px-2 py-1 text-lg cursor-pointer hover:bg-slate-300 disabled:opacity-50"
                                                        disabled={busy}
                                                        aria-label={`Manage ${name}`}
                                                        onClick={() => setActiveMenu(activeMenu === name ? null : name)}
                                                    >
                                                        ⋮
                                                    </button>
                                                )}
                                            </div>
                                            {/* File Options */}
                                            {isOwner && activeMenu === name && (
                                                <div className="absolute right-1 z-20 mt-1 w-32 rounded-md border border-slate-200 bg-white p-1 shadow-md">
                                                    <button
                                                        className="block w-full rounded px-3 py-2 text-left text-sm cursor-pointer hover:bg-slate-100"
                                                        onClick={() => handleRenameFile(name)}
                                                        disabled={busy}
                                                    >
                                                        Rename
                                                    </button>

                                                    <button
                                                        className="block w-full rounded px-3 py-2 text-left text-sm text-red-600 cursor-pointer hover:bg-red-50"
                                                        onClick={() => handleDeleteFile(name)}
                                                        disabled={busy}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                    {!files.length && <p className="px-2 text-xs text-slate-500">
                                        No files yet. Add one or ask AI to generate a project.
                                    </p>}
                                </aside>
                            </Panel>

                            <Separator className="w-1 bg-slate-300 hover:bg-blue-500" />

                            <Panel id="editor" minSize="20%">
                                <div className="flex h-full min-h-0 min-w-0 flex-col">
                                    <div className="flex min-h-10 shrink-0 overflow-x-auto border-b border-slate-200">
                                        {openFiles.filter(name => Object.hasOwn(workspaceTree, name)).map(name => (
                                            <div
                                                key={name}
                                                className={`flex shrink-0 items-center gap-2 border-r border-slate-200 px-3 text-sm 
                                                    ${currentFile === name ? "bg-slate-100" : ""}
                                                `}
                                            >
                                                <button onClick={() => openFile(name)} >
                                                    {name}{Object.hasOwn(drafts, name) ? " •" : ""}
                                                </button>
                                                <button
                                                    className="text-slate-500 hover:text-red-600"
                                                    onClick={() => closeFile(name)}
                                                    aria-label={`Close ${name}`}
                                                >
                                                    ×
                                                </button>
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
                                        <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
                                            Select a file to edit
                                        </div>
                                    )}
                                </div>
                            </Panel>

                            <Separator className="w-1 bg-slate-300 hover:bg-blue-500" />

                            <Panel
                                id="browser"
                                defaultSize="30%"
                                minSize="10%"
                                collapsible
                                collapsedSize="0%"
                            >
                                {previewUrl ?
                                    <ProjectPreview
                                        key={previewUrl}
                                        previewUrl={previewUrl}
                                    /> :
                                    <div className="flex h-full items-center justify-center text-sm text-slate-500">
                                        Run project to preview
                                    </div>}
                            </Panel>
                        </Group>
                    </Panel>

                    <Separator className="h-1 bg-slate-300 hover:bg-blue-500" />

                    <Panel
                        id="terminal"
                        defaultSize="25%"
                        minSize="10%"
                        collapsible
                        collapsedSize="0%"
                    >
                        <div className="flex h-full min-h-0 flex-col bg-slate-950 text-white">
                            <div className="flex shrink-0 justify-between px-3 py-2 text-sm">
                                <span>
                                    Terminal output
                                </span>
                                <button onClick={clearLogs}>
                                    Clear
                                </button>
                            </div>
                            <TerminalOutput logs={logs} />
                        </div>
                    </Panel>
                </Group>
            </div >
        </section >
    );
};

export default ProjectWorkspace;