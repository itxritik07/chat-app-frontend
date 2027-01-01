import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useProject } from "../hooks/useProject.js";
import { useAuth } from "../hooks/useAuth.js";
import LogoutButton from "../components/LogoutButton.jsx";
import NewProjectButton from "../components/NewProjectButton.jsx";
import Logo from "../components/Logo.jsx";


const Home = () => {
    const navigate = useNavigate();
    const { user, handleLogout } = useAuth();
    const { projects, loading, fetchProjects, handleCreateProject, handleRenameProject, handleDeleteProject } = useProject();
    const [search, setSearch] = useState("");
    const [modal, setModal] = useState(null);
    const [projectName, setProjectName] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [activeMenu, setActiveMenu] = useState(null);

    // Load the user's projects on mount.
    useEffect(() => { fetchProjects(); }, []);

    const visibleProjects = projects.filter(project =>
        project.name.toLowerCase().includes(search.trim().toLowerCase())
    );

    // Hide management actions from collaborators. The API must also check ownership.
    const isOwner = project => {
        const ownerId = project.owner?._id || project.owner;
        const userId = user?._id || user?.id;
        return Boolean(ownerId && userId && String(ownerId) === String(userId));
    };

    const openModal = (type, project = null) => {
        setError("");
        setProjectName(type === "rename" ? project.name : "");
        setModal({ type, project });
    };

    const closeModal = () => {
        if (busy) return;
        setModal(null);
        setError("");
        setProjectName("");
    };

    // Create, rename or delete using the authenticated project APIs.
    const handleSubmit = async e => {
        e.preventDefault();
        if (busy || !modal) return;
        if (modal.type !== "create" && !isOwner(modal.project)) return;
        if (modal.type !== "delete" && !projectName.trim()) return;
        setBusy(true);
        setError("");
        try {
            if (modal.type === "create") {
                await handleCreateProject({ name: projectName.trim() });
            } else if (modal.type === "rename") {
                await handleRenameProject({ projectId: modal.project._id, name: projectName.trim() });
            } else {
                await handleDeleteProject(modal.project._id);
            }
            setModal(null);
            setProjectName("");
        } catch (err) {
            setError(err.response?.data?.message || "Unable to complete this action.");
        } finally {
            setBusy(false);
        }
    };

    // End the authenticated session before navigating away.
    const logout = async () => {
        if (busy) return;
        setBusy(true);
        setError("");
        try {
            await handleLogout();
            navigate("/login", { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || "Unable to log out.");
        } finally {
            setBusy(false);
        }
    };

    // Close the dropdown when clicking outside or pressing Escape
    useEffect(() => {
        const closeMenu = () => setActiveMenu(null);

        const handleKeyDown = (e) => {
            if (e.key === "Escape") closeMenu();
        };

        window.addEventListener("click", closeMenu);
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("click", closeMenu);
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, []);


    return (
        <main className="min-h-screen text-gray-900">
            {/* Application header */}
            <header className="border-b border-gray-200 bg-white shadow-sm shadow-gray-200/80">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
                    {/* Logo */}
                    <Logo />
                    <div className="flex items-center gap-3">
                        <span className="hidden text-sm text-gray-500 sm:block">{user?.username}</span>
                        <LogoutButton onClick={handleLogout} />
                    </div>
                </div>
            </header>
            <section className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
                {/* Dashboard heading and search */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-semibold">My Projects</h2>
                        <p className="mt-1 text-sm text-gray-500">Manage your collaborative workspaces.</p>
                    </div>
                    <NewProjectButton onClick={() => openModal("create")} />
                </div>
                <input
                    className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500 disabled:opacity-50 mb-6 w-full sm:max-w-sm"
                    placeholder="Search projects..."
                    aria-label="Search projects"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
                {!modal && error &&
                    <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 mb-4">
                        {error}
                    </div>
                }
                {/* Responsive project cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {visibleProjects.map(project => (
                        <article
                            className="flex min-w-0 flex-col rounded-xl border border-gray-200 bg-white p-5  shadow-sm shadow-gray-200/70 hover:shadow-md hover:shadow-gray-300/50 transition-shadow duration-200"
                            key={project._id}
                        >
                            <div className="mb-4 flex items-center justify-between gap-2">
                                <div className="rounded-lg bg-gray-100 p-2.5 text-gray-700">
                                    <svg aria-hidden="true" className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 7V5a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" /></svg>
                                </div>
                                {/* Native select keeps the owner menu simple and keyboard accessible. */}
                                {isOwner(project) && (
                                    <div className="relative" onClick={(e) => e.stopPropagation()}>
                                        {/* Three vertical dots */}
                                        <button
                                            className="flex h-8 w-8 items-center justify-center rounded-md text-xl text-gray-600 hover:bg-gray-100 transition-colors"
                                            type="button"
                                            aria-label="Project options"
                                            aria-expanded={activeMenu === project._id}
                                            onClick={() => setActiveMenu(activeMenu === project._id ? null : project._id)}
                                        >
                                            ⋮
                                        </button>
                                        {/* Project options */}
                                        {activeMenu === project._id && (
                                            <div className="absolute right-0 top-full z-20 mt-1 w-32 rounded-md border border-gray-200 bg-white p-1 shadow-sm">
                                                <button
                                                    className="w-full rounded px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                                                    type="button"
                                                    onClick={() => {
                                                        setActiveMenu(null);
                                                        openModal("rename", project);
                                                    }}
                                                >
                                                    Rename
                                                </button>
                                                <div className="my-1 border-t border-gray-100" />
                                                <button
                                                    className="w-full rounded px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                                                    type="button"
                                                    onClick={() => {
                                                        setActiveMenu(null);
                                                        openModal("delete", project);
                                                    }}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                            <h3 className="break-all text-lg font-semibold">{project.name}</h3>
                            <p className="mt-2 text-sm text-gray-500">{project.users?.length || 0} members</p>
                            <p className={`mt-1 text-xs ${isOwner(project) ? "text-gray-700 font-medium" : "text-gray-500"}`}>{isOwner(project) ? "Project owner" : "Collaborator"}</p>
                            <div className="mt-auto pt-5">
                                <button
                                    type="button"
                                    onClick={() => navigate(`/project/${project._id}`)}
                                    className=" group flex w-full cursor-pointer items-center justify-center gap-1 rounded-md bg-neutral-900
                                        px-4 py-2.5 text-sm font-medium text-white shadow-[0_4px_0_#737373] transition-all duration-150
                                        hover:bg-neutral-700 active:translate-y-1 active:shadow-none motion-reduce:transition-none"
                                >
                                    Open Project
                                    <span className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none">
                                        →
                                    </span>
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
                {loading && <div className="mt-8 text-center"><span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-gray-700" /></div>}
                {!loading && visibleProjects.length === 0 && <p className="mt-8 text-center text-sm text-gray-500">{search.trim() ? "No matching projects." : "No projects yet. Create your first project."}</p>}
            </section>
            {/* Shared create, rename and delete confirmation dialog */}
            {modal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title">
                    <div className="w-full max-w-md rounded-lg p-6 shadow-sm border border-gray-200 bg-white">
                        <h2 id="project-dialog-title" className="text-xl font-semibold">
                            {modal.type === "create" ? "Create Project" : modal.type === "rename" ? "Rename Project" : "Delete Project"}
                        </h2>
                        <form className="mt-5" onSubmit={handleSubmit}>
                            {error &&
                                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 mb-4" role="alert">
                                    {error}
                                </div>
                            }
                            {modal.type === "delete" ?
                                <p className="text-sm text-gray-700">
                                    Permanently delete
                                    <strong>{modal.project.name}
                                    </strong>
                                    ? All saved files and chat history will be removed. This cannot be undone.
                                </p>
                                :
                                (<label className="block text-sm text-gray-700">Project name
                                    <input className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500 disabled:opacity-50 mt-2 w-full" value={projectName} onChange={e => setProjectName(e.target.value)} autoFocus required disabled={busy} />
                                </label>)
                            }
                            <div className="mt-6 flex justify-end gap-2">
                                <button
                                    className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                                    type="button"
                                    onClick={closeModal}
                                    disabled={busy}
                                >
                                    Cancel
                                </button>
                                <button
                                    className={`rounded-md px-3 py-2 text-sm font-medium text-white disabled:opacity-50 
                                        ${modal.type === "delete" ? "bg-red-600 hover:bg-red-700" : "bg-gray-900 hover:bg-gray-700"}
                                    `}
                                    type="submit"
                                    disabled={busy || (modal.type !== "delete" && !projectName.trim())}
                                >
                                    {busy ? "Please wait..." : modal.type === "delete" ? "Delete" : modal.type === "rename" ? "Rename" : "Create"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </main>
    );
};

export default Home;