import { useEffect, useRef, useState } from "react";
import { createWebContainerSession } from "../services/webcontainer.js";

export const useWebContainer = () => {
    const sessionRef = useRef(null);
    const [status, setStatus] = useState("idle");
    const [previewUrl, setPreviewUrl] = useState("");
    const [logs, setLogs] = useState("");
    const [error, setError] = useState("");

    const stopProject = () => {
        const session = sessionRef.current;
        sessionRef.current = null;

        session?.stop().catch(console.error);
        setPreviewUrl("");
        setError("");
        setStatus("idle");
    };

    const runProject = async (fileTree) => {
        if (sessionRef.current) return;

        setError("");
        setLogs("");
        setPreviewUrl("");

        let session;

        try {
            if (!window.crossOriginIsolated) {
                throw new Error("Cross-origin isolation is required. Check the Vite headers.");
            }

            const packageFile = fileTree["package.json"]?.file?.contents;

            if (!packageFile) {
                throw new Error("Create a package.json before running the project.");
            }

            const { scripts } = JSON.parse(packageFile);
            const script = scripts?.start ? "start" : scripts?.dev ? "dev" : null;

            if (!script) {
                throw new Error("package.json needs a start or dev script.");
            }

            setStatus("booting");
            session = createWebContainerSession();
            sessionRef.current = session;

            const isActive = () => sessionRef.current === session;

            const showOutput = (process) => {
                process.output.pipeTo(new WritableStream({
                    write(chunk) {
                        if (isActive()) {
                            setLogs(prev => (prev + chunk).slice(-30000));
                        }
                    }
                })).catch(() => {});
            };

            const container = await session.ready;
            if (!isActive()) return;

            await container.mount(fileTree);
            if (!isActive()) return;

            setStatus("installing");
            const installProcess = await container.spawn("npm", ["install"]);
            if (!isActive()) return;

            showOutput(installProcess);

            const installExitCode = await installProcess.exit;
            if (!isActive()) return;

            if (installExitCode !== 0) {
                throw new Error("npm install failed. Check the logs.");
            }

            setStatus("starting");

            // Listen before starting the server, so we don't miss its URL.
            container.on("server-ready", (port, url) => {
                if (!isActive()) return;

                const preview = new URL(url);

                if (!["http:", "https:"].includes(preview.protocol) ||
                    preview.origin === window.location.origin) return;

                setPreviewUrl(url);
                setStatus("running");
            });

            const serverProcess = await container.spawn("npm", ["run", script]);
            if (!isActive()) return;

            showOutput(serverProcess);

            const exitCode = await serverProcess.exit;
            if (!isActive()) return;

            setPreviewUrl("");

            if (exitCode !== 0) {
                throw new Error("Server exited with code " + exitCode);
            }

            setStatus("idle");
        }
        catch (err) {
            if (!session || sessionRef.current === session) {
                setError(err.message || "Unable to run project.");
                setPreviewUrl("");
                setStatus("error");
            }
        }
        finally {
            if (session) {
                if (sessionRef.current === session) {
                    sessionRef.current = null;
                }
                session.stop().catch(console.error);
            }
        }
    };

    useEffect(() => {
        return () => {
            const session = sessionRef.current;
            sessionRef.current = null;
            session?.stop().catch(console.error);
        };
    }, []);

    const isRunning = ["booting", "installing", "starting", "running"].includes(status);

    return { runProject, stopProject, status, isRunning, previewUrl, logs, error };
};
