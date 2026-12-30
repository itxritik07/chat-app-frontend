// Emerald Night: solid surfaces and emerald accents.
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
        <section className="flex h-full min-h-0 min-w-0 flex-col bg-base-100">
            <form onSubmit={handleNavigate} className="flex gap-2 border-b border-[#29443e] p-2">
                <input
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    className="input input-bordered input-sm min-w-0 flex-1"
                    aria-label="Preview address"
                />
                <button type="submit" className="btn btn-neutral btn-sm">Go</button>
                <button
                    type="button"
                    onClick={() => setReload(prev => prev + 1)}
                    className="btn btn-neutral btn-sm"
                >
                    Refresh
                </button>
            </form>
            {error && <p className="px-3 py-2 text-sm text-red-400">{error}</p>}
            <iframe
                key={reload}
                src={url}
                title="Project preview"
                sandbox="allow-scripts allow-same-origin allow-forms"
                className="min-h-0 w-full flex-1 border-0 bg-white"
            />
        </section>
    );
};

export default ProjectPreview;
