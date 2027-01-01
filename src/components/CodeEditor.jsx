import SimpleCodeEditor from "react-simple-code-editor";
import hljs from "highlight.js";
import "highlight.js/styles/nord.css";

const Editor = SimpleCodeEditor.default || SimpleCodeEditor;

const languages = {
    js: "javascript",
    jsx: "javascript",
    mjs: "javascript",
    cjs: "javascript",
    ts: "typescript",
    tsx: "typescript",
    json: "json",
    html: "xml",
    css: "css",
    md: "markdown",
    sh: "bash",
    py: "python",
    yml: "yaml",
    yaml: "yaml"
};


const CodeEditor = ({ fileName, code, onChange, disabled }) => {
    const extension = fileName.split(".").pop().toLowerCase();
    const language = languages[extension] || "plaintext";

    // One number for each logical line, including empty lines.
    const lines = code.split("\n");


    return (
        <div className="min-h-0 min-w-0 flex-1 overflow-auto bg-[#2e3440] nord-scrollbar">
            {/* Share the same scroll area so numbers stay aligned with code. */}
            <div
                className="flex min-h-full min-w-full w-max"
                style={{
                    fontFamily: "JetBrains Mono, Consolas, monospace",
                    fontSize: 13,
                    lineHeight: 1.6
                }}
            >
                {/* Line number gutter */}
                <div
                    className="sticky left-0 z-10 shrink-0 select-none border-r border-[#434c5e] bg-[#292f3b] px-3 py-4 text-right text-[#8a96aa]"
                    aria-hidden="true"
                    style={{ minWidth: 44 }}
                >
                    {lines.map((_, index) => (
                        <div key={index}>{index + 1}</div>
                    ))}
                </div>
                {/* Editable code with Nord syntax highlighting */}
                <Editor
                    className="chatapp-code-editor flex-1"
                    value={code}
                    onValueChange={onChange}
                    highlight={(value) => hljs.highlight(value, {
                        language,
                        ignoreIllegals: true
                    }).value}
                    padding={16}
                    disabled={disabled}
                    textareaClassName="outline-none"
                    style={{
                        fontFamily: "JetBrains Mono, Consolas, monospace",
                        fontSize: 12,
                        lineHeight: 1.6,
                        backgroundColor: "#2e3440",
                        color: "#eceff4"
                    }}
                />
            </div>
            <style>
                {`
                    /* Disable wrapping so each code line matches one number. */
                    .chatapp-code-editor pre,
                    .chatapp-code-editor textarea {
                        white-space: pre !important;
                        overflow-wrap: normal !important;
                        word-break: normal !important;
                        tab-size: 4;
                    }

                    /* Keep highlighted text aligned with the editable text. */
                    .chatapp-code-editor pre * {
                        font-weight: inherit !important;
                        font-style: normal !important;
                    }
                `}
            </style>
        </div>
    );
};

export default CodeEditor;
