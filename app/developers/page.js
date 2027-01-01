"use client";

import { useEffect, useMemo, useState } from "react";

const starterFiles = [
  {
    name: "plugin.json",
    language: "json",
    content: `{
  "name": "my-spider-plugin",
  "platform": "SPIDER-MD",
  "version": "1.0.0",
  "description": "A new SPIDER-MD extension",
  "entry": "index.js",
  "permissions": []
}`,
  },
  {
    name: "index.js",
    language: "javascript",
    content: `// Your SPIDER-MD plugin starts here.

System({
  pattern: "hello",
  desc: "A simple example command",
  type: "GENERAL"
}, async (message) => {
  await message.reply("Hello from SPIDER-MD!");
});
`,
  },
  {
    name: "README.md",
    language: "markdown",
    content: `# My SPIDER-MD Plugin

A starter project for building extensions compatible with SPIDER-MD.

## Getting started

1. Read the SDK documentation.
2. Add your command handlers in index.js.
3. Validate your project before submitting it.
`,
  },
];

const navItems = [
  { id: "workspace", label: "Workspace", icon: "▦" },
  { id: "sdk", label: "SDK reference", icon: "⌘" },
  { id: "guides", label: "Guides", icon: "▤" },
  { id: "validator", label: "Code validator", icon: "✓" },
];

export default function DeveloperStudio() {
  const [activeNav, setActiveNav] = useState("workspace");
  const [files, setFiles] = useState(starterFiles);
  const [activeFile, setActiveFile] = useState("index.js");
  const [newFileName, setNewFileName] = useState("");
  const [showNewFile, setShowNewFile] = useState(false);
  const [assistantInput, setAssistantInput] = useState("");
  const [assistantNotice, setAssistantNotice] = useState("");
  const [savedNotice, setSavedNotice] = useState("");
  const [projectName, setProjectName] = useState("my-spider-plugin");
  const [projectId, setProjectId] = useState(null);
  const [savedProjects, setSavedProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [includeCurrentFile, setIncludeCurrentFile] = useState(false);
  const [assistantMessages, setAssistantMessages] = useState([]);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    fetch("/api/developer/projects", { credentials: "same-origin" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => setSavedProjects(data?.projects || []))
      .catch(() => {});
  }, []);

  const selectedFile = useMemo(
    () => files.find((file) => file.name === activeFile) || files[0],
    [files, activeFile]
  );

  function updateFile(value) {
    setFiles((current) =>
      current.map((file) =>
        file.name === activeFile ? { ...file, content: value } : file
      )
    );
    setSavedNotice("Changes are held in this browser session only.");
  }

  function createFile(event) {
    event.preventDefault();
    const name = newFileName.trim();
    if (!name || files.some((file) => file.name === name)) return;
    const extension = name.split(".").pop().toLowerCase();
    const language =
      extension === "js" || extension === "mjs"
        ? "javascript"
        : extension === "json"
          ? "json"
          : extension === "md"
            ? "markdown"
            : "text";
    setFiles((current) => [...current, { name, language, content: "" }]);
    setActiveFile(name);
    setNewFileName("");
    setShowNewFile(false);
    setSavedNotice("New file created in this browser session.");
  }

  async function askAssistant(event) {
    event.preventDefault();
    const question = assistantInput.trim();
    if (!question || isSending) return;
    const nextMessages = [...assistantMessages, { role: "user", content: question }];
    setAssistantMessages(nextMessages);
    setAssistantInput("");
    setIsSending(true);
    setAssistantNotice("");
    try {
      const messages = nextMessages.slice(-10).map((message) => ({ role: message.role, content: message.content }));
      if (includeCurrentFile && selectedFile) {
        messages[messages.length - 1].content += "\n\nCurrent file context (" + selectedFile.name + "):\n" + selectedFile.content.slice(0, 12000);
      }
      const response = await fetch("/api/developer/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ messages }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Assistant request failed.");
      setAssistantMessages((current) => [...current, { role: "assistant", content: data.answer }].slice(-20));
    } catch (error) {
      setAssistantNotice(error.message || "The assistant request failed.");
    } finally {
      setIsSending(false);
    }
  }

  async function saveProject() {
    if (isSaving) return;
    setIsSaving(true);
    setSavedNotice("");
    try {
      const response = await fetch("/api/developer/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ id: projectId, name: projectName, files }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save project.");
      setProjectId(String(data.project.id));
      setSavedProjects((current) => [data.project, ...current.filter((item) => String(item.id) !== String(data.project.id))]);
      setSelectedProjectId(String(data.project.id));
      setSavedNotice("Project saved to your GitHub-linked account.");
    } catch (error) {
      setSavedNotice(error.message || "Could not save project.");
    } finally {
      setIsSaving(false);
    }
  }

  async function loadProject() {
    if (!selectedProjectId) return;
    try {
      const response = await fetch("/api/developer/projects?id=" + encodeURIComponent(selectedProjectId), { credentials: "same-origin" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load project.");
      setProjectId(String(data.project.id));
      setProjectName(data.project.name);
      setFiles(Array.isArray(data.project.files) ? data.project.files : []);
      setActiveFile(data.project.files?.[0]?.name || "");
      setSavedNotice("Project loaded from your private workspace.");
    } catch (error) {
      setSavedNotice(error.message || "Could not load project.");
    }
  }

  function exportProject() {
    const payload = { format: "spider-md-developer-project", version: 1, name: projectName, exportedAt: new Date().toISOString(), files };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = (projectName || "spider-md-project").replace(/[^a-z0-9-_]/gi, "-") + ".spider-project.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setSavedNotice("Project exported as a portable JSON bundle.");
  }

  function runValidation() {
    if (!selectedFile) return;
    if (selectedFile.language === "json") {
      try {
        JSON.parse(selectedFile.content);
        setSavedNotice("JSON syntax check passed for " + selectedFile.name + ".");
      } catch (error) {
        setSavedNotice("JSON syntax issue: " + error.message);
      }
      return;
    }
    if (selectedFile.language === "javascript") {
      const opens = (selectedFile.content.match(/[({\\[]/g) || []).length;
      const closes = (selectedFile.content.match(/[)}\]]/g) || []).length;
      setSavedNotice(
        opens === closes
          ? "Basic delimiter check passed. This is not a full JavaScript or SDK compatibility test."
          : "Possible unmatched brackets or braces. Review this file before submission."
      );
      return;
    }
    setSavedNotice("No syntax checker is available for this file type yet.");
  }

  return (
    <main className="devstudio">
      <header className="dev-topbar">
        <a href="/home" className="dev-brand">
          <span className="dev-brand-mark">S</span>
          <span>SPIDER<span>-MD</span><small>DEVELOPER STUDIO</small></span>
        </a>
        <div className="topbar-center"><span className="online-dot" /> DEVELOPER WORKSPACE</div>
        <a className="back-link" href="/home">← Ecosystem</a>
      </header>

      <div className="dev-layout">
        <aside className="dev-sidebar">
          <div className="sidebar-caption">DEVELOPMENT</div>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={activeNav === item.id ? "side-link active" : "side-link"}
              onClick={() => setActiveNav(item.id)}
            >
              <span>{item.icon}</span>{item.label}
            </button>
          ))}
          <div className="sidebar-bottom">
            <div className="sidebar-caption">CURRENT PROJECT</div>
            <div className="project-mini"><span className="folder-icon">▰</span><span>{projectName}<small>{projectId ? "Cloud saved" : "Unsaved workspace"}</small></span></div>
            <div className="sidebar-tip">Save projects to your private account or export a portable project bundle. Only you can access your saved projects.</div>
          </div>
        </aside>

        <section className="dev-main">
          <div className="workspace-heading">
            <div>
              <div className="crumb">SPIDER-MD / DEVELOPERS / {activeNav.toUpperCase()}</div>
              <h1>{navItems.find((item) => item.id === activeNav)?.label}</h1>
              <p>Build, understand and validate projects for the SPIDER-MD ecosystem.</p>
            </div>
            <div className="heading-actions">
              <span className="version-pill">SDK PREVIEW</span>
              <button className="outline-button" onClick={saveProject} disabled={isSaving}>{isSaving ? "Saving…" : "Save project"}</button>
              <button className="outline-button" onClick={exportProject}>Export</button>
              <button className="outline-button" onClick={runValidation}>Run check</button>
            </div>
          </div>

          {activeNav === "workspace" && (
            <div className="workspace-grid">
              <section className="editor-panel">
                <div className="panel-toolbar">
                  <div className="panel-title"><span className="tiny-dot" /> PROJECT EXPLORER</div>
                  <button className="icon-button" onClick={() => setShowNewFile((value) => !value)} title="Create file">＋</button>
                </div>
                <div className="project-root"><span>⌄</span><input className="project-name-input" value={projectName} maxLength={80} onChange={(event) => setProjectName(event.target.value)} aria-label="Project name" /></div>
                <div className="saved-project-row">
                  <select value={selectedProjectId} onChange={(event) => setSelectedProjectId(event.target.value)} aria-label="Saved projects">
                    <option value="">Load saved project…</option>
                    {savedProjects.map((project) => <option key={project.id} value={String(project.id)}>{project.name}</option>)}
                  </select>
                  <button onClick={loadProject} disabled={!selectedProjectId}>Load</button>
                </div>
                {showNewFile && (
                  <form className="new-file-form" onSubmit={createFile}>
                    <input value={newFileName} onChange={(event) => setNewFileName(event.target.value)} placeholder="example.js" aria-label="New file name" />
                    <button type="submit">Add</button>
                  </form>
                )}
                <div className="file-list">
                  {files.map((file) => (
                    <button key={file.name} className={activeFile === file.name ? "file-row selected" : "file-row"} onClick={() => setActiveFile(file.name)}>
                      <span className={"file-type " + file.language}>{file.language === "json" ? "{}" : file.language === "javascript" ? "JS" : file.language === "markdown" ? "M" : "·"}</span>
                      {file.name}
                    </button>
                  ))}
                </div>
                <div className="explorer-footer"><span>WORKSPACE FILES</span><b>{files.length}</b></div>
              </section>

              <section className="code-panel">
                <div className="editor-tabs">
                  <div className="active-tab"><span className="file-type javascript">{selectedFile?.language === "javascript" ? "JS" : selectedFile?.language === "json" ? "{}" : "M"}</span>{selectedFile?.name || "Select a file"}<span className="tab-close">×</span></div>
                  <span className="editor-language">{selectedFile?.language || "text"}</span>
                </div>
                <div className="editor-toolbar">
                  <span>PROJECT FILE <b>/ {selectedFile?.name}</b></span>
                  <span>EDITABLE</span>
                </div>
                <textarea
                  className="code-editor"
                  spellCheck="false"
                  value={selectedFile?.content || ""}
                  onChange={(event) => updateFile(event.target.value)}
                  aria-label={"Code editor for " + (selectedFile?.name || "file")}
                />
                <div className="editor-status"><span>● {savedNotice ? "MODIFIED" : "READY"}</span><span>UTF-8</span><span>{selectedFile?.language?.toUpperCase()}</span></div>
                {savedNotice && <div className="status-message">{savedNotice}</div>}
              </section>

              <aside className="assistant-panel">
                <div className="assistant-heading"><div className="assistant-avatar">AI</div><div><b>Developer Assistant</b><small>SPIDER-MD coding support</small></div><span className="beta-tag">PREVIEW</span></div>
                <div className="assistant-welcome">
                  <div className="assistant-label">HOW CAN I HELP?</div>
                  <h2>Build with a little guidance.</h2>
                  <p>Ask about JavaScript, Node.js, APIs, GitHub, project structure, debugging or SPIDER-MD development.</p>
                </div>
                <div className="suggestion-list">
                  {["Explain this code", "Help me debug an error", "How do SPIDER-MD plugins work?", "Review my project structure"].map((prompt) => (
                    <button key={prompt} onClick={() => setAssistantInput(prompt)}>{prompt}<span>↗</span></button>
                  ))}
                </div>
                <div className="assistant-chat" aria-live="polite">
                  {assistantMessages.length === 0 ? <div className="assistant-empty">Ask about programming, debugging, project structure or SPIDER-MD development.</div> : assistantMessages.map((message, index) => (
                    <div className={"chat-message " + message.role} key={index}>
                      <span>{message.role === "user" ? "YOU" : "SPIDER AI"}</span>
                      <p>{message.content}</p>
                    </div>
                  ))}
                  {isSending && <div className="assistant-empty">Thinking…</div>}
                </div>
                {assistantNotice && <div className="assistant-notice">{assistantNotice}</div>}
                <label className="include-file-option"><input type="checkbox" checked={includeCurrentFile} onChange={(event) => setIncludeCurrentFile(event.target.checked)} /> Include current file in my next request</label>
                <form className="assistant-composer" onSubmit={askAssistant}>
                  <textarea value={assistantInput} onChange={(event) => setAssistantInput(event.target.value)} placeholder="Ask a development question..." rows={3} />
                  <button type="submit" disabled={!assistantInput.trim() || isSending}>{isSending ? "Sending…" : "Send request"} <span>↑</span></button>
                </form>
                <div className="assistant-footnote">AI REQUESTS GO TO VERCEL AI GATEWAY. THE FREE MODEL PROVIDER MAY RETAIN PROMPTS. REMOVE SECRETS BEFORE SENDING.</div>
              </aside>
            </div>
          )}

          {activeNav === "sdk" && (
            <div className="info-grid">
              <article className="info-card wide"><span className="info-kicker">OFFICIAL TOOLKIT</span><h2>SPIDER-MD SDK</h2><p>A stable developer interface is being prepared so community projects can use supported SPIDER-MD capabilities without relying on private internal implementation details.</p><div className="notice-line">SDK PACKAGE · SPECIFICATION IN PROGRESS</div></article>
              <article className="info-card"><h3>Command registration</h3><p>Consistent command metadata, patterns, descriptions and categories.</p></article>
              <article className="info-card"><h3>Message events</h3><p>Documented event payloads and supported message helpers.</p></article>
              <article className="info-card"><h3>Permissions</h3><p>Explicit permission declarations and capability boundaries.</p></article>
              <article className="info-card"><h3>Compatibility</h3><p>Version requirements and supported runtime APIs.</p></article>
            </div>
          )}

          {activeNav === "guides" && (
            <div className="info-grid">
              <article className="info-card wide"><span className="info-kicker">LEARNING PATH</span><h2>Start building for SPIDER-MD.</h2><p>Follow a guided path from the basics of JavaScript to a structured, review-ready extension.</p></article>
              {["JavaScript fundamentals", "Node.js project setup", "Understanding plugin structure", "Working with commands and events", "Preparing a marketplace submission"].map((title, index) => <article className="info-card guide-card" key={title}><span className="guide-number">0{index + 1}</span><h3>{title}</h3><p>Learning material is being prepared for this topic.</p><span className="guide-state">COMING SOON</span></article>)}
            </div>
          )}

          {activeNav === "validator" && (
            <div className="validator-card">
              <div className="validator-icon">✓</div><div><h2>Project validation</h2><p>Run a basic check on the currently selected file. Full JavaScript parsing, SDK compatibility checks and security analysis are not connected yet.</p><button className="outline-button" onClick={runValidation}>Check selected file</button>{savedNotice && <div className="status-message">{savedNotice}</div>}</div>
            </div>
          )}
        </section>
      </div>

      <style jsx global>{`
        .devstudio{min-height:100vh;color:#e7edf5;font-family:Arial,Helvetica,sans-serif;background:rgba(7,13,23,.94)}
        .dev-topbar{height:68px;padding:0 28px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #253246;background:#0b1422;position:sticky;top:0;z-index:5}
        .dev-brand{display:flex;align-items:center;gap:10px;font-size:14px;font-weight:800;letter-spacing:1px}
        .dev-brand>span:last-child>span{color:#78b8b0}
        .dev-brand small{display:block;margin-top:4px;font-size:8px;font-weight:500;color:#8392a7;letter-spacing:1.8px}
        .dev-brand-mark{width:34px;height:34px;border:1px solid #537f80;border-radius:8px;display:grid;place-items:center;color:#9bc9c0;font-size:21px}
        .topbar-center,.back-link{font-size:10px;letter-spacing:1.2px;color:#91a0b4}
        .online-dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:#78b8a6;margin-right:8px}
        .back-link:hover{color:#fff}
        .dev-layout{min-height:calc(100vh - 68px);display:grid;grid-template-columns:220px minmax(0,1fr)}
        .dev-sidebar{padding:25px 14px;border-right:1px solid #253246;background:#0a1320;display:flex;flex-direction:column}
        .sidebar-caption{padding:0 12px 12px;color:#718197;font-size:9px;letter-spacing:1.5px;font-weight:700}
        .side-link{height:42px;padding:0 12px;display:flex;align-items:center;gap:12px;border:0;border-radius:6px;background:transparent;color:#98a6b8;text-align:left;font-size:12px;cursor:pointer}
        .side-link>span{width:17px;color:#91aaa8;font-size:16px}
        .side-link.active{background:#1a2b38;color:#e5f0ee}
        .side-link.active>span{color:#9bc9c0}
        .sidebar-bottom{margin-top:auto}
        .project-mini{display:flex;gap:10px;align-items:center;padding:12px;border:1px solid #27384a;border-radius:7px;font-size:11px}
        .folder-icon{color:#a5c4bd;font-size:17px}
        .project-mini small{display:block;margin-top:4px;color:#78899d;font-size:9px}
        .sidebar-tip{padding:12px 4px;color:#718197;font-size:10px;line-height:1.6}
        .dev-main{min-width:0;padding:34px 32px 50px}
        .workspace-heading{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;margin-bottom:25px}
        .crumb{color:#74869c;font-size:9px;letter-spacing:1.4px}
        .workspace-heading h1{font-size:27px;letter-spacing:-.6px;margin:12px 0 7px}
        .workspace-heading p{margin:0;color:#91a0b2;font-size:12px}
        .heading-actions{display:flex;align-items:center;gap:12px}
        .version-pill,.beta-tag{padding:6px 8px;border:1px solid #3b555b;border-radius:4px;color:#9fc3bb;font-size:8px;letter-spacing:1px}
        .outline-button{padding:9px 13px;border:1px solid #536b70;border-radius:5px;background:#172630;color:#d5e4e1;font-size:10px;cursor:pointer}
        .outline-button:hover{background:#213841}
        .workspace-grid{display:grid;grid-template-columns:190px minmax(300px,1fr) 280px;gap:12px;align-items:stretch;min-height:570px}
        .editor-panel,.code-panel,.assistant-panel,.info-card,.validator-card{border:1px solid #27384b;border-radius:8px;background:#0e1928;min-width:0}
        .panel-toolbar,.editor-tabs,.editor-toolbar{height:43px;padding:0 13px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #26364a}
        .panel-title,.editor-toolbar{font-size:8px;letter-spacing:1.1px;color:#8192a8}
        .tiny-dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:#86b5a9;margin-right:7px}
        .icon-button{width:25px;height:25px;border:1px solid #34495a;border-radius:4px;background:#172637;color:#b8cbc8;cursor:pointer}
        .project-root{padding:17px 12px 10px;color:#d5e0e9;font-size:11px;display:flex;align-items:center;gap:7px}
        .project-name-input{width:calc(100% - 22px);min-width:0;border:0;outline:0;background:transparent;color:#d5e0e9;font-size:11px}
        .saved-project-row{display:flex;gap:5px;padding:0 7px 8px}
        .saved-project-row select{min-width:0;flex:1;padding:7px 5px;border:1px solid #34485a;border-radius:4px;background:#091321;color:#aebdca;font-size:9px}
        .saved-project-row button{border:1px solid #536b70;border-radius:4px;background:#172630;color:#d5e4e1;font-size:9px;padding:0 8px}
        .saved-project-row button:disabled,.heading-actions button:disabled{opacity:.4}
        .project-root span{color:#8ca9a3;margin-right:7px}
        .file-list{padding:3px 7px}
        .file-row{width:100%;height:34px;padding:0 8px;display:flex;align-items:center;gap:9px;border:0;border-radius:4px;background:transparent;color:#9eacbd;text-align:left;font-size:11px;cursor:pointer}
        .file-row:hover,.file-row.selected{background:#1a2a39;color:#e4eeef}
        .file-type{width:19px;height:19px;display:inline-grid;place-items:center;border-radius:4px;background:#253746;color:#b5c9c4;font:9px monospace}
        .file-type.json{color:#d8bd86}.file-type.markdown{color:#a8b6d7}
        .explorer-footer{margin-top:15px;padding:12px;border-top:1px solid #26364a;display:flex;justify-content:space-between;color:#77899d;font-size:8px;letter-spacing:1px}
        .explorer-footer b{color:#b6c6d4}
        .new-file-form{display:flex;gap:5px;padding:7px}
        .new-file-form input{min-width:0;width:100%;padding:7px;border:1px solid #34485a;border-radius:4px;background:#091321;color:#e5edf5;font-size:10px}
        .new-file-form button{border:0;border-radius:4px;background:#9bbdb4;color:#0b1718;font-size:10px;padding:0 9px}
        .editor-tabs{justify-content:flex-start;height:44px}
        .active-tab{height:44px;padding:0 12px;display:flex;align-items:center;gap:9px;border-bottom:2px solid #91b8ad;color:#dce7e8;font-size:10px}
        .tab-close{margin-left:12px;color:#72859a}
        .editor-language{margin-left:auto;color:#77899e;font-size:9px}
        .editor-toolbar{height:34px;font-size:8px}
        .editor-toolbar b{color:#b5c6d5;font-weight:500}
        .code-editor{display:block;width:100%;min-height:430px;resize:vertical;padding:20px;border:0;outline:0;background:#0b1421;color:#c4d5d4;font:12px/1.9 'SFMono-Regular',Consolas,monospace;tab-size:2}
        .editor-status{height:28px;padding:0 12px;display:flex;align-items:center;gap:17px;border-top:1px solid #26364a;color:#788da1;font-size:8px;letter-spacing:.7px}
        .editor-status span:first-child{color:#9fc3b7}
        .status-message{padding:9px 12px;border-top:1px solid #26364a;color:#a9c9bf;font-size:10px;line-height:1.5}
        .assistant-panel{display:flex;flex-direction:column;padding:14px}
        .assistant-heading{display:flex;align-items:center;gap:9px;padding-bottom:14px;border-bottom:1px solid #26364a}
        .assistant-avatar{width:29px;height:29px;display:grid;place-items:center;border-radius:7px;background:#20383b;color:#b3d0c9;font-size:9px;font-weight:700}
        .assistant-heading b{display:block;font-size:11px}
        .assistant-heading small{display:block;margin-top:4px;color:#7d90a4;font-size:9px}
        .beta-tag{margin-left:auto;font-size:7px}
        .assistant-welcome{padding:20px 2px 14px}
        .assistant-label,.info-kicker{color:#9fc3b7;font-size:8px;letter-spacing:1.5px}
        .assistant-welcome h2{margin:10px 0 7px;font-size:19px;line-height:1.2;letter-spacing:-.3px}
        .assistant-welcome p,.info-card p,.validator-card p{color:#91a0b2;font-size:10px;line-height:1.7}
        .suggestion-list{display:grid;gap:7px}
        .suggestion-list button{padding:10px;border:1px solid #2c4051;border-radius:5px;background:#132132;color:#aebdca;text-align:left;font-size:9px;cursor:pointer}
        .suggestion-list button:hover{border-color:#718f8b;color:#e3efec}
        .suggestion-list span{float:right;color:#a3c4bb}
        .assistant-chat{flex:1;min-height:110px;max-height:260px;overflow:auto;display:flex;flex-direction:column;gap:9px;padding:9px 0}
        .assistant-empty{padding:10px;border:1px dashed #35495a;border-radius:5px;color:#8295a8;font-size:9px;line-height:1.6}
        .chat-message{padding:10px;border-radius:6px;background:#142435;color:#c7d4df}
        .chat-message.user{background:#1b3036}
        .chat-message>span{color:#91b9ad;font-size:7px;letter-spacing:1px}
        .chat-message p{margin:6px 0 0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:10px;line-height:1.65}
        .include-file-option{display:flex;align-items:flex-start;gap:7px;padding:10px 0;color:#9baabd;font-size:9px;line-height:1.5}
        .include-file-option input{accent-color:#9bbdb4}
        .assistant-notice{margin-top:12px;padding:10px;border:1px solid #695d3b;border-radius:5px;background:#292516;color:#e0d0a3;font-size:9px;line-height:1.6}
        .assistant-composer{margin-top:auto;padding-top:17px}
        .assistant-composer textarea{width:100%;resize:vertical;padding:10px;border:1px solid #34495b;border-radius:5px;outline:0;background:#091321;color:#e3ebf1;font:10px/1.6 Arial,sans-serif}
        .assistant-composer button{width:100%;margin-top:7px;padding:10px;border:0;border-radius:5px;background:#9bbdb4;color:#0c1918;font-size:10px;font-weight:700;cursor:pointer}
        .assistant-composer button:disabled{opacity:.4;cursor:not-allowed}
        .assistant-composer button span{float:right}
        .assistant-footnote{padding-top:12px;color:#718398;font-size:7px;letter-spacing:.7px;text-align:center}
        .info-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
        .info-card{padding:22px}
        .info-card.wide{grid-column:1/-1;padding:27px}
        .info-card h2{margin:12px 0;font-size:25px}
        .info-card h3{margin:0 0 9px;font-size:14px}
        .info-card p{max-width:600px;font-size:11px}
        .notice-line{margin-top:20px;padding-top:14px;border-top:1px solid #29394a;color:#a4c4ba;font-size:8px;letter-spacing:1px}
        .guide-number{color:#9fc3b7;font:11px monospace}
        .guide-card h3{margin-top:17px}
        .guide-state{display:inline-block;margin-top:12px;color:#8196a7;font-size:8px;letter-spacing:1px}
        .validator-card{display:flex;gap:20px;max-width:750px;padding:28px}
        .validator-icon{width:42px;height:42px;flex-shrink:0;display:grid;place-items:center;border:1px solid #567a71;border-radius:9px;color:#a4c8bd;font-size:21px}
        .validator-card h2{margin:2px 0 9px;font-size:20px}
        .validator-card p{font-size:11px}
        @media(max-width:1150px){.workspace-grid{grid-template-columns:170px minmax(280px,1fr)}.assistant-panel{grid-column:1/-1;min-height:350px}.assistant-composer{margin-top:18px}}
        @media(max-width:720px){.dev-topbar{padding:0 14px}.topbar-center{display:none}.dev-layout{grid-template-columns:1fr}.dev-sidebar{padding:10px;display:flex;flex-direction:row;gap:5px;overflow-x:auto;border-right:0;border-bottom:1px solid #253246}.sidebar-caption,.sidebar-bottom{display:none}.side-link{white-space:nowrap;height:36px;font-size:10px}.dev-main{padding:23px 12px 35px}.workspace-heading{align-items:flex-start;flex-direction:column}.heading-actions{width:100%;justify-content:space-between}.workspace-grid{grid-template-columns:1fr}.editor-panel{min-height:180px}.assistant-panel{grid-column:auto}.code-editor{min-height:330px}.info-grid{grid-template-columns:1fr}.info-card.wide{grid-column:auto}.validator-card{padding:18px}.back-link{font-size:9px}}
      `}</style>
    </main>
  );
}
