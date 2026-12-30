// Emerald Night: solid surfaces and emerald accents.
import { useEffect, useRef } from "react";
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import "@xterm/xterm/css/xterm.css";

const TerminalOutput = ({ logs }) => {
    const host = useRef(null);
    const terminalRef = useRef(null);
    const previous = useRef("");

    // Create the terminal once and fit it whenever the panel changes size.
    useEffect(() => {
        const terminal = new Terminal({ convertEol: true, disableStdin: true, fontSize: 13, fontFamily: "JetBrains Mono, Consolas, monospace", theme: { background: "#080f14", foreground: "#e2e8f0", cursor: "#34d399", selectionBackground: "#065f46" } });
        const fit = new FitAddon();
        terminal.loadAddon(fit);
        terminal.open(host.current);
        terminalRef.current = terminal;
        const resize = () => { if (host.current?.clientWidth && host.current?.clientHeight) fit.fit(); };
        const observer = new ResizeObserver(resize);
        observer.observe(host.current);
        resize();
        return () => { observer.disconnect(); terminal.dispose(); terminalRef.current = null; previous.current = ""; };
    }, []);

    // Append new output; replay the buffer if it was cleared or truncated.
    useEffect(() => {
        const terminal = terminalRef.current;
        if (!terminal) return;
        if (logs.startsWith(previous.current)) terminal.write(logs.slice(previous.current.length));
        else { terminal.reset(); terminal.write(logs); }
        previous.current = logs;
    }, [logs]);

    return <div ref={host} className="min-h-0 min-w-0 flex-1 overflow-hidden" />;
};
export default TerminalOutput;
