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
        } catch (err) {
            setError(err.message);
        }
    };


    return (
        <section className="flex h-full min-h-0 min-w-0 flex-col bg-white">
            <form onSubmit={handleNavigate} className="flex gap-2 border-b border-gray-200 p-2">
                <input
                    className="rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-900 outline-none focus:border-gray-500 disabled:opacity-50 min-w-0 flex-1"
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    aria-label="Preview address"
                />
                <button
                    className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-200 disabled:opacity-50"
                    type="submit"
                >
                    Go
                </button>
                <button
                    className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-200 disabled:opacity-50"
                    type="button"
                    onClick={() => setReload(prev => prev + 1)}
                >
                    Refresh
                </button>
            </form>
            {error && <p className="px-3 py-2 text-sm text-red-700">{error}</p>}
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
