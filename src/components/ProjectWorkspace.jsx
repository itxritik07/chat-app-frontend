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
    const { runProject, stopProject, isRunning, status, previewUrl, logs, error } = useWebContainer();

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


    const isValidFileName = (name) => {
        return /^[a-zA-Z0-9._-]{1,100}$/.test(name) &&
            ![".", "..", "__proto__", "constructor", "prototype"].includes(name);
    };

    const handleAddFile = (e) => {
        e.preventDefault();

        if (saving) return;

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

        if (!isOwner || saving) return;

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

        if (!isOwner || saving) return;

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
        <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-white text-slate-900">
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 p-3">
                <h2 className="font-semibold">Workspace {changed && <span className="text-xs text-amber-600">• Unsaved changes</span>}</h2>

                <div className="flex items-center gap-2">
                    <span className="text-xs capitalize text-slate-500">{status}</span>
                    <button
                        onClick={handleSave}
                        disabled={!changed || saving}
                        className="rounded-md border border-slate-300 px-3 py-1.5 text-sm disabled:opacity-50"
                    >
                        {saving ? "Saving..." : "Save"}
                    </button>

                    {isRunning ? (
                        <button onClick={stopProject} className="rounded-md bg-red-600 px-3 py-1.5 text-sm text-white">Stop</button>
                    ) : (
                        <button
                            onClick={() => runProject(workspaceTree)}
                            disabled={!files.length || saving}
                            className="rounded-md bg-slate-900 px-3 py-1.5 text-sm text-white disabled:opacity-50"
                        >
                            Run
                        </button>
                    )}
                </div>
            </header>

            {(saveError || error) && <p className="border-b border-red-100 bg-red-50 p-2 text-sm text-red-700">{saveError || error}</p>}

            <div className="flex min-h-0 flex-1">
                <aside className="w-44 shrink-0 overflow-auto border-r border-slate-200 bg-slate-50 p-2">
                    <h3 className="px-2 py-2 text-sm font-semibold">Files</h3>
                    <form onSubmit={handleAddFile} className="mb-2 flex gap-1">
                        <input
                            value={newFileName}
                            onChange={e => setNewFileName(e.target.value)}
                            placeholder="New file"
                            aria-label="New filename"
                            disabled={saving}
                            className="min-w-0 flex-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                        />
                        <button disabled={saving} className="rounded bg-slate-200 px-2" type="submit" aria-label="Add file">+</button>
                    </form>

                    {files.map(name => (

                        <div key={name} className="relative">

                            {/* File Row */}
                            <div
                                className={`flex items-center rounded
                                    ${currentFile === name ? "bg-slate-200" : "hover:bg-slate-100"}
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
                                        disabled={saving}
                                        aria-label={`Manage ${name}`}
                                        className="shrink-0 rounded px-2 py-1 text-lg cursor-pointer hover:bg-slate-300 disabled:opacity-50"
                                    >
                                        ⋮
                                    </button>

                                )}

                            </div>


                            {/* File Options */}
                            {isOwner && activeMenu === name && (

                                <div className="absolute right-1 z-20 mt-1 w-32 rounded-md border border-slate-200 bg-white p-1 shadow-md">

                                    <button
                                        onClick={() => handleRenameFile(name)}
                                        disabled={saving}
                                        className="block w-full rounded px-3 py-2 text-left text-sm cursor-pointer hover:bg-slate-100"
                                    >
                                        Rename
                                    </button>


                                    <button
                                        onClick={() => handleDeleteFile(name)}
                                        disabled={saving}
                                        className="block w-full rounded px-3 py-2 text-left text-sm text-red-600 cursor-pointer hover:bg-red-50"
                                    >
                                        Delete
                                    </button>

                                </div>

                            )}

                        </div>

                    ))}
                    {!files.length && <p className="px-2 text-xs text-slate-500">No files yet. Add one or ask AI to generate a project.</p>}
                </aside>

                <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                    <div className="flex min-h-10 shrink-0 overflow-x-auto border-b border-slate-200">
                        {openFiles.filter(name => Object.hasOwn(workspaceTree, name)).map(name => (
                            <div key={name} className={`flex shrink-0 items-center gap-2 border-r border-slate-200 px-3 text-sm ${currentFile === name ? "bg-slate-100" : ""}`}>
                                <button onClick={() => openFile(name)}>{name}{Object.hasOwn(drafts, name) ? " •" : ""}</button>
                                <button onClick={() => closeFile(name)} aria-label={`Close ${name}`} className="text-slate-500 hover:text-red-600">×</button>
                            </div>
                        ))}
                    </div>

                    {selectedFile ? (
                        <CodeEditor
                            key={currentFile}
                            fileName={currentFile}
                            code={selectedFile.contents}
                            onChange={handleCodeChange}
                            disabled={saving}
                        />
                    ) : (
                        <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
                            Select a file to edit
                        </div>
                    )}
                </div>

                {previewUrl && <ProjectPreview key={previewUrl} previewUrl={previewUrl} />}
            </div>

            <details open={isRunning || undefined} className="shrink-0 border-t border-slate-200 bg-slate-950 text-slate-100">
                <summary className="cursor-pointer px-3 py-2 text-sm">Terminal output</summary>
                <pre className="h-36 overflow-auto whitespace-pre-wrap wrap-break-word p-3 text-xs">{logs || "No output yet."}</pre>
            </details>
        </section>
    );
};

export default ProjectWorkspace;