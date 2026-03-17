import { useState, useEffect, useRef } from "react";

const TAGS = ["전체", "일상", "아이디어", "가사", "할일", "기타"];
const FONT_SIZES = [12, 14, 16, 18, 20];

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function formatDate(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,"0")}.${String(d.getDate()).padStart(2,"0")}`;
}

export default function App() {
  const [memos, setMemos] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem("memos_min") || "[]"); }
    catch { return []; }
  });
  const [activeId, setActiveId] = useState(null);
  const [search, setSearch] = useState("");
  const [filterTag, setFilterTag] = useState("전체");
  const [fontSize, setFontSize] = useState(14);
  const [view, setView] = useState("list");
  const textRef = useRef(null);

  useEffect(() => {
    sessionStorage.setItem("memos_min", JSON.stringify(memos));
  }, [memos]);

  useEffect(() => {
    if (view === "edit" && textRef.current) textRef.current.focus();
  }, [view, activeId]);

  const activeMemo = memos.find(m => m.id === activeId);

  const filtered = memos.filter(m => {
    const matchTag = filterTag === "전체" || m.tag === filterTag;
    const matchSearch = m.title.includes(search) || m.body.includes(search);
    return matchTag && matchSearch;
  });

  const newMemo = () => {
    const m = { id: generateId(), title: "", body: "", tag: "일상", createdAt: Date.now(), updatedAt: Date.now() };
    setMemos(p => [m, ...p]);
    setActiveId(m.id);
    setView("edit");
  };

  const update = (field, val) => {
    setMemos(p => p.map(m => m.id === activeId ? { ...m, [field]: val, updatedAt: Date.now() } : m));
  };

  const deleteMemo = (id) => {
    setMemos(p => p.filter(m => m.id !== id));
    if (activeId === id) { setActiveId(null); setView("list"); }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f7f7f5",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
      fontFamily: "'Pretendard', 'Apple SD Gothic Neo', sans-serif",
    }}>
      <style>{`
        @import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        button { cursor: pointer; border: none; background: none; font-family: inherit; }
        input, textarea { font-family: inherit; outline: none; border: none; background: transparent; resize: none; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: #ddd; border-radius: 2px; }
        .memo-row:hover { background: #f0f0ee; }
        .memo-row { transition: background 0.15s; }
        .tag-chip:hover { background: #e8e8e6; }
        .tag-chip { transition: background 0.15s; }
        .icon-btn:hover { color: #111 !important; }
        .icon-btn { transition: color 0.15s; }
      `}</style>

      <div style={{
        width: "100%", maxWidth: 520,
        background: "#ffffff",
        borderRadius: 16,
        boxShadow: "0 2px 20px rgba(0,0,0,0.08)",
        overflow: "hidden",
        border: "1px solid #ebebeb",
      }}>

        {/* ── TOP BAR ── */}
        <div style={{
          padding: "18px 20px 0",
          borderBottom: "1px solid #ebebeb",
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <span style={{ fontWeight: 700, fontSize: 16, color: "#111", letterSpacing: -0.3 }}>메모</span>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {/* Font size */}
              <div style={{ display: "flex", alignItems: "center", gap: 4, background: "#f4f4f2", borderRadius: 8, padding: "4px 8px" }}>
                <button className="icon-btn" onClick={() => setFontSize(s => Math.max(12, s - 2))} style={{ fontSize: 12, color: "#888", lineHeight: 1 }}>A−</button>
                <span style={{ fontSize: 11, color: "#aaa", width: 20, textAlign: "center" }}>{fontSize}</span>
                <button className="icon-btn" onClick={() => setFontSize(s => Math.min(20, s + 2))} style={{ fontSize: 14, color: "#888", lineHeight: 1 }}>A+</button>
              </div>
              <button onClick={newMemo} style={{
                width: 32, height: 32, borderRadius: 8,
                background: "#111", color: "#fff",
                fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center",
                lineHeight: 1,
              }}>+</button>
            </div>
          </div>

          {/* Search */}
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            background: "#f4f4f2", borderRadius: 8,
            padding: "8px 12px", marginBottom: 14,
          }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#aaa" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="검색"
              style={{ flex: 1, fontSize: 13, color: "#333" }}
            />
            {search && <button onClick={() => setSearch("")} style={{ color: "#bbb", fontSize: 16, lineHeight: 1 }}>×</button>}
          </div>

          {/* Tag filter */}
          <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 14 }}>
            {TAGS.map(t => (
              <button key={t} className="tag-chip" onClick={() => setFilterTag(t)} style={{
                fontSize: 12, padding: "4px 10px", borderRadius: 20, whiteSpace: "nowrap",
                background: filterTag === t ? "#111" : "#f4f4f2",
                color: filterTag === t ? "#fff" : "#666",
                fontWeight: filterTag === t ? 600 : 400,
                transition: "all 0.15s",
              }}>{t}</button>
            ))}
          </div>
        </div>

        {/* ── BODY ── */}
        <div style={{ height: 440, overflow: "hidden", position: "relative" }}>

          {/* LIST */}
          <div style={{
            position: "absolute", inset: 0, overflowY: "auto",
            transform: view === "list" ? "translateX(0)" : "translateX(-100%)",
            transition: "transform 0.25s ease",
          }}>
            {filtered.length === 0 ? (
              <div style={{ textAlign: "center", paddingTop: 80, color: "#bbb", fontSize: 13 }}>
                {search || filterTag !== "전체" ? "검색 결과가 없어요" : "새 메모를 작성해 보세요"}
              </div>
            ) : filtered.map((m, i) => (
              <div key={m.id} className="memo-row" onClick={() => { setActiveId(m.id); setView("edit"); }} style={{
                padding: "14px 20px",
                borderBottom: i < filtered.length - 1 ? "1px solid #f0f0ee" : "none",
                cursor: "pointer",
                display: "flex", alignItems: "center", gap: 12,
              }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, fontSize: 14, color: "#111", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {m.title || "제목 없음"}
                    </span>
                    <span style={{
                      fontSize: 10, padding: "1px 6px", borderRadius: 4,
                      background: "#f0f0ee", color: "#888", whiteSpace: "nowrap",
                    }}>{m.tag}</span>
                  </div>
                  <div style={{ fontSize: 12, color: "#aaa", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {m.body || "내용 없음"}
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                  <span style={{ fontSize: 10, color: "#ccc" }}>{formatDate(m.updatedAt)}</span>
                  <button className="icon-btn" onClick={e => { e.stopPropagation(); deleteMemo(m.id); }} style={{ fontSize: 14, color: "#ddd" }}>×</button>
                </div>
              </div>
            ))}
          </div>

          {/* EDIT */}
          <div style={{
            position: "absolute", inset: 0,
            display: "flex", flexDirection: "column",
            transform: view === "edit" ? "translateX(0)" : "translateX(100%)",
            transition: "transform 0.25s ease",
            background: "#fff",
          }}>
            {activeMemo && (
              <>
                {/* Edit top */}
                <div style={{
                  padding: "12px 20px",
                  display: "flex", alignItems: "center", gap: 10,
                  borderBottom: "1px solid #f0f0ee",
                }}>
                  <button className="icon-btn" onClick={() => setView("list")} style={{ color: "#aaa", fontSize: 18 }}>←</button>
                  <div style={{ flex: 1 }} />
                  {/* Tag selector */}
                  <select
                    value={activeMemo.tag}
                    onChange={e => update("tag", e.target.value)}
                    style={{
                      fontSize: 12, color: "#666", padding: "4px 8px",
                      background: "#f4f4f2", borderRadius: 6, border: "none",
                      cursor: "pointer", fontFamily: "inherit",
                    }}
                  >
                    {TAGS.filter(t => t !== "전체").map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  <button className="icon-btn" onClick={() => deleteMemo(activeMemo.id)} style={{ color: "#ccc", fontSize: 14 }}>🗑</button>
                </div>

                {/* Title */}
                <input
                  value={activeMemo.title}
                  onChange={e => update("title", e.target.value)}
                  placeholder="제목"
                  style={{
                    fontSize: 16, fontWeight: 700, color: "#111",
                    padding: "16px 20px 10px",
                    borderBottom: "1px solid #f0f0ee",
                  }}
                />

                {/* Body */}
                <textarea
                  ref={textRef}
                  value={activeMemo.body}
                  onChange={e => update("body", e.target.value)}
                  placeholder="내용을 입력하세요..."
                  style={{
                    flex: 1, fontSize: fontSize, lineHeight: 1.8,
                    color: "#333", padding: "14px 20px",
                    overflowY: "auto",
                  }}
                />

                {/* Edit footer */}
                <div style={{
                  padding: "8px 20px",
                  borderTop: "1px solid #f0f0ee",
                  display: "flex", justifyContent: "space-between",
                  fontSize: 11, color: "#ccc",
                }}>
                  <span>{formatDate(activeMemo.updatedAt)} 수정</span>
                  <span>{activeMemo.body.length}자</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* ── BOTTOM BAR ── */}
        <div style={{
          padding: "10px 20px",
          borderTop: "1px solid #ebebeb",
          fontSize: 11, color: "#ccc",
          display: "flex", justifyContent: "space-between",
        }}>
          <span>메모 {memos.length}개</span>
          <span>글자 크기 {fontSize}px</span>
        </div>
      </div>
    </div>
  );
}
