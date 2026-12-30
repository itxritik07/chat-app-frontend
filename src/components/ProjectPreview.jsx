import { useState } from "react";


const ProjectPreview = ({ previewUrl }) => {
    const [address, setAddress] = useState(previewUrl);
    const [url, setUrl] = useState(previewUrl);
    const [reload, setReload] = useState(0);
    const [error, setError] = useState("");

    const handleNavigate = (e) => {
        e.preventDefault();

        try {
            const next = new URL(address, previewUrl);
            if (next.origin !== new URL(previewUrl).origin ||
                !["http:", "https:"].includes(next.protocol)) {
                throw new Error("Enter a path or URL within this preview.");
            }

            setAddress(next.href);
            setUrl(next.href);
            setReload(prev => prev + 1);
            setError("");
        }
        catch (err) {
            setError(err.message);
        }
    };


    return (
        <section className="flex h-full min-h-0 min-w-0 flex-col bg-white">
            <form onSubmit={handleNavigate} className="flex gap-2 border-b border-slate-200 p-2">
                <input
                    className="min-w-0 flex-1 rounded-md border border-slate-300 px-2 py-1 text-sm"
                    value={address}
                    aria-label="Preview address"
                    onChange={e => setAddress(e.target.value)}
                />
                <button
                    className="rounded-md bg-slate-100 px-3 text-sm"
                    type="submit"
                >
                    Go
                </button>
                <button
                    className="rounded-md bg-slate-100 px-3 text-sm"
                    type="button"
                    onClick={() => setReload(prev => prev + 1)}
                >
                    Refresh
                </button>
            </form>

            {error && <p className="px-3 py-2 text-sm text-red-600">{error}</p>}

            <iframe
                className="min-h-0 w-full flex-1 border-0 bg-white"
                key={reload}
                src={url}
                title="Project preview"
                sandbox="allow-scripts allow-same-origin allow-forms"
            />
        </section>
    );
};

export default ProjectPreview;
