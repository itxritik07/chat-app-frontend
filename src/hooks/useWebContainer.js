import { useEffect, useRef, useState } from "react";
import { createWebContainerSession } from "../services/webcontainer.js";


// Serve flat HTML/CSS/JS projects without installing npm packages.
const staticServer = `
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const types = { ".html": "text/html", ".css": "text/css", ".js": "application/javascript", ".mjs": "application/javascript", ".json": "application/json", ".svg": "image/svg+xml" };
http.createServer((req, res) => {
    try {
        const name = decodeURIComponent(new URL(req.url, "http://localhost").pathname).slice(1) || "index.html";
        if (!/^[a-zA-Z0-9_-][a-zA-Z0-9._-]*$/.test(name)) throw new Error("Invalid path");
        const data = fs.readFileSync(name);
        res.writeHead(200, { "Content-Type": types[path.extname(name)] || "application/octet-stream" });
        res.end(data);
    } catch { res.writeHead(404); res.end("File not found"); }
}).listen(3000, "0.0.0.0", () => console.log("Static server running on port 3000"));
`;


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

            const isStatic = !Object.hasOwn(fileTree, "package.json") && Object.hasOwn(fileTree, "index.html");

            let script;
            if (!isStatic) {
                const packageFile = fileTree["package.json"]?.file?.contents;
                if (!packageFile) throw new Error("Add index.html or package.json before running.");
                const { scripts } = JSON.parse(packageFile);
                script = scripts?.start ? "start" : scripts?.dev ? "dev" : null;
                if (!script) throw new Error("package.json needs a start or dev script.");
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
                })).catch(() => { });
            };

            const container = await session.ready;
            if (!isActive()) return;

            await container.mount(fileTree);
            if (!isActive()) return;

            // Static websites do not need npm install.
            if (!isStatic) {
                setStatus("installing");
                const installProcess = await container.spawn("npm", ["install"]);
                if (!isActive()) return;

                showOutput(installProcess);

                const installExitCode = await installProcess.exit;
                if (!isActive()) return;

                if (installExitCode !== 0) {
                    throw new Error("npm install failed. Check the logs.");
                }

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

            const serverProcess = isStatic
                ? await container.spawn("node", ["-e", staticServer])
                : await container.spawn("npm", ["run", script]);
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

    
    return { runProject, stopProject, status, isRunning, previewUrl, logs, error, clearLogs: () => setLogs("") };
};
