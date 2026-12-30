import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useProject } from "../hooks/useProject.js";
import { useAuth } from "../hooks/useAuth.js";
import api from "../services/axios.js";

const Home = () => {
    const navigate = useNavigate();
    const { user, handleLogout } = useAuth();
    const { projects, loading, fetchProjects, handleCreateProject } = useProject();
    const [search, setSearch] = useState("");
    const [modal, setModal] = useState(null);
    const [projectName, setProjectName] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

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
                await api.put(`/api/projects/rename/${modal.project._id}`, { name: projectName.trim() });
                await fetchProjects();
            } else {
                await api.delete(`/api/projects/delete/${modal.project._id}`);
                await fetchProjects();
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

    return (
        <main className="min-h-screen text-slate-100">
            {/* Application header */}
            <header className="border-b border-[#29443e] bg-[#0b1716]">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
                    <h1 className="text-xl font-bold tracking-tight text-emerald-400">ChatApp</h1>
                    <div className="flex items-center gap-3">
                        <span className="hidden text-sm text-slate-400 sm:block">{user?.username}</span>
                        <button className="btn btn-outline btn-error btn-sm" onClick={logout} disabled={busy}>Logout</button>
                    </div>
                </div>
            </header>

            <section className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
                {/* Dashboard heading and search */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-semibold">My Projects</h2>
                        <p className="mt-1 text-sm text-slate-400">Manage your collaborative workspaces.</p>
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={() => openModal("create")} disabled={busy}>+ New Project</button>
                </div>
                <input className="input input-bordered mb-6 w-full sm:max-w-sm" placeholder="Search projects..." aria-label="Search projects" value={search} onChange={e => setSearch(e.target.value)} />
                {!modal && error && <div role="alert" className="alert alert-error mb-4">{error}</div>}

                {/* Responsive project cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {visibleProjects.map(project => (
                        <article key={project._id} className="flex min-w-0 flex-col rounded-xl border border-[#29443e] bg-[#0d1c21] p-5 transition-colors hover:border-emerald-700">
                            <div className="mb-4 flex items-center justify-between gap-2">
                                <div className="rounded-lg bg-emerald-950 p-2.5 text-emerald-400">
                                    <svg aria-hidden="true" className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 7V5a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" /></svg>
                                </div>
                                {/* Native select keeps the owner menu simple and keyboard accessible. */}
                                {isOwner(project) && (
                                    <select className="select select-bordered select-xs w-24" aria-label={`Manage ${project.name}`} value="" disabled={busy} onChange={e => { if (e.target.value) openModal(e.target.value, project); }}>
                                        <option value="">Options</option>
                                        <option value="rename">Rename</option>
                                        <option value="delete">Delete</option>
                                    </select>
                                )}
                            </div>
                            <h3 className="break-all text-lg font-semibold">{project.name}</h3>
                            <p className="mt-2 text-sm text-slate-400">{project.users?.length || 0} members</p>
                            <p className={`mt-1 text-xs ${isOwner(project) ? "text-emerald-400" : "text-slate-400"}`}>{isOwner(project) ? "Project owner" : "Collaborator"}</p>
                            <div className="mt-auto pt-5">
                                <button className="btn btn-outline btn-primary btn-sm w-full" onClick={() => navigate(`/project/${project._id}`)}>Open Project →</button>
                            </div>
                        </article>
                    ))}
                </div>
                {loading && <div className="mt-8 text-center"><span className="loading loading-spinner text-emerald-400" /></div>}
                {!loading && visibleProjects.length === 0 && <p className="mt-8 text-center text-sm text-slate-400">{search.trim() ? "No matching projects." : "No projects yet. Create your first project."}</p>}
            </section>

            {/* Shared create, rename and delete confirmation dialog */}
            {modal && (
                <div className="modal modal-open" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title">
                    <div className="modal-box border border-[#29443e] bg-[#0d1c21]">
                        <h2 id="project-dialog-title" className="text-xl font-semibold">{modal.type === "create" ? "Create Project" : modal.type === "rename" ? "Rename Project" : "Delete Project"}</h2>
                        <form className="mt-5" onSubmit={handleSubmit}>
                            {error && <div className="alert alert-error mb-4" role="alert">{error}</div>}
                            {modal.type === "delete" ? <p className="text-sm text-slate-300">Permanently delete <strong>{modal.project.name}</strong>? This cannot be undone.</p> : (
                                <label className="block text-sm text-slate-300">Project name
                                    <input className="input input-bordered mt-2 w-full" value={projectName} onChange={e => setProjectName(e.target.value)} autoFocus required disabled={busy} />
                                </label>
                            )}
                            <div className="modal-action">
                                <button type="button" className="btn btn-outline btn-sm" onClick={closeModal} disabled={busy}>Cancel</button>
                                <button type="submit" className={`btn btn-sm ${modal.type === "delete" ? "btn-error" : "btn-primary"}`} disabled={busy || (modal.type !== "delete" && !projectName.trim())}>{busy ? "Please wait..." : modal.type === "delete" ? "Delete" : modal.type === "rename" ? "Rename" : "Create"}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </main>
    );
};

export default Home;
