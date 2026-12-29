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


    return (
        <div className="min-h-0 flex-1 overflow-auto bg-slate-50">

            <Editor
                value={code}
                onValueChange={onChange}
                highlight={(value) => hljs.highlight(value, {
                    language,
                    ignoreIllegals: true
                }).value}
                padding={16}
                disabled={disabled}
                className="chatapp-code-editor min-h-full"
                textareaClassName="outline-none"
                style={{
                    fontFamily: "monospace",
                    fontSize: 14,
                    lineHeight: 1.6,
                    backgroundColor: "#2e3440",
                    color: "#eceff4"
                }}
            />

            <style>
                {`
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