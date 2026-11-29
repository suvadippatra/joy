import{b as Xe,r as K,j as e,_ as Je}from"./index-D6TPLhuB.js";import{g as Le,s as Ge,R as Ze,m as Ke}from"./RecycleBinModal-DDkL80Bt.js";import"./trash-2-BujAYcOi.js";import"./rotate-ccw-DU1ec5lQ.js";const et={0:"₀",1:"₁",2:"₂",3:"₃",4:"₄",5:"₅",6:"₆",7:"₇",8:"₈",9:"₉","০":"₀","১":"₁","২":"₂","৩":"₃","৪":"₄","৫":"₅","৬":"₆","৭":"₇","৮":"₈","৯":"₉","+":"₊","-":"₋","=":"₌","(":"₍",")":"₎"},tt={0:"⁰",1:"¹",2:"²",3:"³",4:"⁴",5:"⁵",6:"⁶",7:"⁷",8:"⁸",9:"⁹","০":"⁰","১":"¹","২":"²","৩":"³","৪":"⁴","৫":"⁵","৬":"⁶","৭":"⁷","৮":"⁸","৯":"⁹","+":"⁺","-":"⁻","=":"⁼","(":"⁽",")":"⁾",n:"ⁿ"},at={alpha:"α",beta:"β",gamma:"γ",delta:"δ",Delta:"Δ",theta:"θ",lambda:"λ",mu:"μ",pi:"π",sigma:"σ",Sigma:"Σ",omega:"ω",Omega:"Ω",phi:"φ",psi:"ψ",rho:"ρ",tau:"τ",epsilon:"ε",deg:"°",degree:"°",pm:"±",mp:"∓",times:"×",div:"÷",cdot:"·",neq:"≠",leq:"≤",geq:"≥",approx:"≈",equiv:"≡",prop:"∝",inf:"∞",infty:"∞",sqrt:"√",cbrt:"∛",int:"∫",sum:"∑",prod:"∏",partial:"∂",nabla:"∇",forall:"∀",exists:"∃",in:"∈",notin:"∉",subset:"⊂",union:"∪",cap:"∩",and:"∧",or:"∨",not:"¬",implies:"⇒",iff:"⇔",to:"→",gets:"←",up:"↑",down:"↓",lr:"↔",rev:"⇌",hbar:"ℏ",angstrom:"Å",micro:"μ",ohm:"Ω",celsius:"°C",fahrenheit:"°F",kelvin:"K"};function ee(H){return String(H??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function ot(H){let E=H.trim();return E=E.replace(/<->|<=>/g," ⇌ ").replace(/->/g," → ").replace(/\^(\d*[+-]|\+|\-)/g,(A,S)=>S.split("").map(C=>tt[C]||C).join("")),E=E.replace(/([A-Za-z\)\]])(\d+)/g,(A,S,C)=>S+C.split("").map(Q=>et[Q]||Q).join("")),`<span class="tok-chem">${ee(E)}</span>`}function it(H){let E=H.trim();if(!E)return"";E=E.replace(/÷/g," \\div ").replace(/×/g," \\times ").replace(/±/g," \\pm ").replace(/≠/g," \\neq ").replace(/≤/g," \\leq ").replace(/≥/g," \\geq ").replace(/≈/g," \\approx ").replace(/∞/g," \\infty "),E=E.replace(/(^|[^\\a-zA-Z0-9\u0980-\u09FF\/])([\u0980-\u09FFa-zA-Z0-9]+)\s*\/\s*([\u0980-\u09FFa-zA-Z0-9]+)(?=$|[^\/a-zA-Z0-9\u0980-\u09FF])/g,(S,C,Q,O)=>`${C}\\frac{${Q}}{${O}}`);const A=[];return E=E.replace(/\\(?:text|mathrm|textbf|textit)\s*\{[^{}]*\}/g,S=>(A.push(S),`@@PROTECTED_TEXT_${A.length-1}@@`)),E=E.replace(/[\u0980-\u09FF]+(?:\s+[\u0980-\u09FF]+)*/g,S=>`\\text{${S}}`),E=E.replace(/@@PROTECTED_TEXT_(\d+)@@/g,(S,C)=>A[Number(C)]||""),E}function re(H,E=!1){const A=it(H),S=window.katex;if(S&&typeof S.renderToString=="function")try{const Q=S.renderToString(A,{throwOnError:!1,displayMode:E,strict:!1,trust:!0});return`<span class="tok-eq${E?" tok-eq-block":""}">${Q}</span>`}catch{}let C=ee(H.trim());return C=C.replace(/\\frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g,'<span class="qp-inline-frac"><span class="qp-frac-num">$1</span><span class="qp-frac-den">$2</span></span>'),C=C.replace(/([\u0980-\u09FFa-zA-Z0-9]+)\s*\/\s*([\u0980-\u09FFa-zA-Z0-9]+)/g,'<span class="qp-inline-frac"><span class="qp-frac-num">$1</span><span class="qp-frac-den">$2</span></span>'),C=C.replace(/\\div\b/g,"÷").replace(/\\times\b/g,"×").replace(/\\pm\b/g,"±").replace(/\\sqrt\s*\{([^{}]+)\}/g,"√($1)"),`<span class="tok-eq">${C}</span>`}function rt(H){if(!H)return"";const E=String(H),A=/\[(EQ|FRAC|CHEM|SYM|SUB|SUP):([\s\S]*?)\]|\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\$([^$\n]+?)\$|\\\(([\s\S]+?)\\\)|(\\frac\s*\{[^{}]+\}\s*\{[^{}]+\}|\\sqrt\s*(?:\[[^\]]+\])?\s*\{[^{}]+\})|((?:[\u09E6-\u09EF]+|[\u0980-\u09FF]{1,12})\s*\/\s*(?:[\u09E6-\u09EF]+|[\u0980-\u09FF]{1,12}))/g;let S="",C=0,Q;for(;(Q=A.exec(E))!==null;){Q.index>C&&(S+=ee(E.slice(C,Q.index)));const[,O,pe,ae,_,se,q,W,B]=Q;if(O){const R=pe.trim();if(O==="EQ"||O==="FRAC")S+=re(R,!1);else if(O==="CHEM")S+=ot(R);else if(O==="SYM"){const oe=at[R]||R;S+=`<span class="tok-sym">${ee(oe)}</span>`}else O==="SUB"?S+=`<sub>${ee(R)}</sub>`:O==="SUP"&&(S+=`<sup>${ee(R)}</sup>`)}else if(ae!==void 0||_!==void 0){const R=(ae??_).trim();S+=re(R,!0)}else if(se!==void 0||q!==void 0){const R=(se??q).trim();S+=re(R,!1)}else W!==void 0?S+=re(W.trim(),!1):B!==void 0&&(S+=re(B.trim(),!1));C=A.lastIndex}return C<E.length&&(S+=ee(E.slice(C))),S}const st=`
.qp-maker-root {
  --bg: #0f1117; --surface: #181c27; --surface2: #1f2435; --surface3: #252b3d;
  --border: #2a3047; --border2: #343d58;
  --accent: #4f8ef7; --accent2: #7c5cfc; --accent-glow: rgba(79,142,247,0.16);
  --green: #2dd4a0; --red: #f75f5f; --orange: #f79b4f;
  --text: #e2e6f3; --text2: #8b93b0; --text3: #555f7d;
  --radius: 8px; --sidebar-w: 440px;
  font-family: var(--font-sans, 'Plus Jakarta Sans', 'Inter', sans-serif);
  background: var(--bg); color: var(--text);
  height: 100vh; width: 100vw; display: flex; flex-direction: column; overflow: hidden;
  user-select: none;
}
.qp-maker-root.light-mode {
  --bg: #f0f2f7; --surface: #ffffff; --surface2: #e8ecf4; --surface3: #dde2ef;
  --border: #ccd3e8; --border2: #b8c2dc;
  --accent: #2563eb; --accent2: #6d28d9; --accent-glow: rgba(37,99,235,0.12);
  --green: #059669; --red: #dc2626; --orange: #d97706;
  --text: #1a2035; --text2: #4a5578; --text3: #8892b0;
}
.qp-maker-root * { box-sizing: border-box; }
.qp-maker-root input, .qp-maker-root textarea, .qp-maker-root select, .qp-maker-root #preview-vp { user-select: text; }

/* TOPBAR */
.qp-maker-root #topbar {
  height: 50px; background: var(--surface); border-bottom: 1px solid var(--border);
  display: flex; align-items: center; padding: 0 14px; gap: 10px; flex-shrink: 0; z-index: 30;
}
.qp-maker-root .brand { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 0.95rem; letter-spacing: -0.02em; white-space: nowrap; }
.qp-maker-root .brand-dot { width: 8px; height: 8px; border-radius: 50%; background: linear-gradient(135deg, var(--accent), var(--accent2)); box-shadow: 0 0 8px var(--accent); }
.qp-maker-root .brand em { font-style: normal; color: var(--accent); }
.qp-maker-root .vdiv { width: 1px; height: 22px; background: var(--border); flex-shrink: 0; }
.qp-maker-root #paper-badge {
  font-size: 0.78rem; color: var(--text2); background: var(--surface2);
  border: 1px solid var(--border); border-radius: 5px; padding: 3px 10px;
  max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.qp-maker-root .spacer { flex: 1; }
.qp-maker-root .tbtn {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 5px 11px; border-radius: 6px; font-size: 0.78rem; font-weight: 600;
  cursor: pointer; border: 1px solid var(--border); background: var(--surface2);
  color: var(--text2); transition: all 0.14s; white-space: nowrap; font-family: inherit;
}
.qp-maker-root .tbtn:hover { background: var(--surface3); color: var(--text); border-color: var(--border2); }
.qp-maker-root .tbtn.active { background: var(--accent-glow); border-color: var(--accent); color: var(--accent); }
.qp-maker-root .tbtn.primary { background: var(--accent); border-color: var(--accent); color: #fff; }
.qp-maker-root .tbtn.primary:hover { background: #3a7be8; }

/* WORKSPACE */
.qp-maker-root #workspace { display: flex; flex: 1; overflow: hidden; position: relative; }

/* SIDEBAR */
.qp-maker-root #sidebar {
  width: var(--sidebar-w); flex-shrink: 0;
  display: flex; flex-direction: column;
  background: var(--surface); border-right: 1px solid var(--border); overflow: hidden;
  min-width: 280px; max-width: 72vw;
}
.qp-maker-root #resize-handle {
  width: 5px; flex-shrink: 0; cursor: col-resize;
  background: transparent; position: relative; z-index: 20;
  transition: background 0.15s;
}
.qp-maker-root #resize-handle:hover, .qp-maker-root #resize-handle.dragging { background: var(--accent); }

.qp-maker-root #import-strip {
  padding: 8px 12px; background: var(--surface2); border-bottom: 1px solid var(--border);
  display: flex; align-items: center; gap: 7px; flex-shrink: 0; flex-wrap: wrap;
}
.qp-maker-root #import-strip .strip-label { font-size: 0.7rem; font-weight: 700; color: var(--text3); text-transform: uppercase; letter-spacing: 0.06em; margin-right: 2px; }
.qp-maker-root .sbtn {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 4px 10px; border-radius: 5px; font-size: 0.74rem; font-weight: 600;
  cursor: pointer; border: 1px solid var(--border); background: var(--surface3);
  color: var(--text2); transition: all 0.13s; font-family: inherit;
}
.qp-maker-root .sbtn:hover { color: var(--text); border-color: var(--accent); }
.qp-maker-root .sbtn.accent { background: var(--accent-glow); border-color: var(--accent); color: var(--accent); }
.qp-maker-root .sbtn.green { background: rgba(45,212,160,0.12); border-color: rgba(45,212,160,0.35); color: var(--green); }

/* Import Drawer */
.qp-maker-root #import-drawer {
  background: var(--surface2); border-bottom: 1px solid var(--border);
  overflow: hidden; max-height: 0; transition: max-height 0.25s ease; flex-shrink: 0;
}
.qp-maker-root #import-drawer.open { max-height: 360px; overflow-y: auto; }
.qp-maker-root .drawer-inner { padding: 12px; }
.qp-maker-root .drawer-tabs { display: flex; gap: 4px; margin-bottom: 10px; }
.qp-maker-root .dtab {
  padding: 4px 12px; border-radius: 5px; font-size: 0.74rem; font-weight: 600;
  cursor: pointer; border: 1px solid var(--border); background: var(--surface3);
  color: var(--text2); font-family: inherit; transition: all 0.13s;
}
.qp-maker-root .dtab.active { background: var(--accent); border-color: var(--accent); color: #fff; }
.qp-maker-root .dtab-pane { display: none; }
.qp-maker-root .dtab-pane.active { display: block; }
.qp-maker-root #qpf-paste {
  width: 100%; height: 110px; background: var(--bg); border: 1px solid var(--border);
  border-radius: 6px; color: var(--text); font-family: 'JetBrains Mono', monospace;
  font-size: 0.72rem; padding: 8px; resize: none; outline: none; line-height: 1.5;
}
.qp-maker-root #qpf-paste:focus { border-color: var(--accent); }
.qp-maker-root .drop-zone {
  border: 2px dashed var(--border2); border-radius: 7px; padding: 20px;
  text-align: center; cursor: pointer; transition: all 0.15s; color: var(--text2); font-size: 0.8rem;
}
.qp-maker-root .drop-zone:hover, .qp-maker-root .drop-zone.drag { border-color: var(--accent); background: var(--accent-glow); color: var(--accent); }
.qp-maker-root .drawer-actions { display: flex; gap: 6px; margin-top: 8px; align-items: center; }

/* SIDEBAR SCROLL */
.qp-maker-root #sidebar-scroll { flex: 1; overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
.qp-maker-root #sidebar-scroll::-webkit-scrollbar { width: 4px; }
.qp-maker-root #sidebar-scroll::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 4px; }

/* Accordion Cards */
.qp-maker-root .acard { background: var(--surface2); border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; flex-shrink: 0; }
.qp-maker-root .acard-head {
  display: flex; align-items: center; gap: 7px; padding: 9px 12px;
  cursor: pointer; user-select: none; border-bottom: 1px solid transparent; transition: background 0.13s;
}
.qp-maker-root .acard-head:hover { background: var(--surface3); }
.qp-maker-root .acard.open .acard-head { border-bottom-color: var(--border); }
.qp-maker-root .acard-icon { font-size: 0.85rem; flex-shrink: 0; }
.qp-maker-root .acard-title { font-size: 0.8rem; font-weight: 700; flex: 1; }
.qp-maker-root .acard-meta { font-size: 0.7rem; color: var(--text3); font-family: 'JetBrains Mono', monospace; }
.qp-maker-root .acard-chev { font-size: 0.65rem; color: var(--text3); transition: transform 0.18s; }
.qp-maker-root .acard.open .acard-chev { transform: rotate(180deg); }
.qp-maker-root .acard-body { display: none; padding: 11px 12px; }
.qp-maker-root .acard.open .acard-body { display: block; }

/* Form grid */
.qp-maker-root .fg { display: grid; gap: 7px; margin-bottom: 7px; }
.qp-maker-root .fg.c2 { grid-template-columns: 1fr 1fr; }
.qp-maker-root .fg.c3 { grid-template-columns: 1fr 1fr 1fr; }
.qp-maker-root .fg.c4 { grid-template-columns: 1fr 1fr 1fr 1fr; }
.qp-maker-root .fl { display: flex; flex-direction: column; gap: 3px; }
.qp-maker-root .fl label { font-size: 0.67rem; font-weight: 700; color: var(--text3); text-transform: uppercase; letter-spacing: 0.05em; }
.qp-maker-root input[type=text], .qp-maker-root input[type=number], .qp-maker-root select, .qp-maker-root textarea {
  background: var(--bg); border: 1px solid var(--border); border-radius: 5px;
  color: var(--text); font-family: inherit; font-size: 0.8rem; padding: 5px 8px;
  outline: none; transition: border-color 0.13s; width: 100%;
}
.qp-maker-root input:focus, .qp-maker-root select:focus, .qp-maker-root textarea:focus { border-color: var(--accent); }
.qp-maker-root textarea { resize: vertical; min-height: 46px; line-height: 1.45; }
.qp-maker-root select option { background: #1f2435; color: #e2e6f3; }

/* Section badge */
.qp-maker-root .sec-badge {
  font-size: 0.68rem; font-weight: 700; padding: 2px 7px; border-radius: 4px;
  background: var(--accent-glow); color: var(--accent); border: 1px solid rgba(79,142,247,0.3);
  font-family: 'JetBrains Mono', monospace; flex-shrink: 0;
}

/* Question cards */
.qp-maker-root .qlist { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; }
.qp-maker-root .qcard {
  background: var(--bg); border: 1px solid var(--border); border-radius: 6px;
  padding: 8px 10px; position: relative; transition: border-color 0.13s;
}
.qp-maker-root .qcard:hover { border-color: var(--border2); }
.qp-maker-root .qcard.or-linked { border-left: 3px solid var(--accent2); }
.qp-maker-root .qcard.or-selecting { border-color: var(--orange) !important; background: rgba(247,155,79,0.06); cursor: pointer; }
.qp-maker-root .qcard-top { display: flex; align-items: center; gap: 5px; margin-bottom: 6px; }
.qp-maker-root .qnum { font-size: 0.7rem; font-weight: 700; color: var(--accent); font-family: 'JetBrains Mono', monospace; flex-shrink: 0; }
.qp-maker-root .qcard-actions { display: flex; gap: 3px; margin-left: auto; }
.qp-maker-root .ibtn {
  padding: 2px 6px; border-radius: 4px; font-size: 0.67rem; font-weight: 600;
  cursor: pointer; border: 1px solid var(--border); background: var(--surface2);
  color: var(--text3); font-family: inherit; transition: all 0.12s; line-height: 1.4;
}
.qp-maker-root .ibtn:hover { color: var(--text); border-color: var(--border2); }
.qp-maker-root .ibtn.del:hover { background: rgba(247,95,95,0.12); border-color: var(--red); color: var(--red); }
.qp-maker-root .ibtn.or-on { background: rgba(124,92,252,0.18); border-color: var(--accent2); color: #b9a4ff; }

/* Options grid */
.qp-maker-root .opts-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; margin-top: 5px; }
.qp-maker-root .opt-row { display: flex; align-items: center; gap: 4px; }
.qp-maker-root .opt-lbl { font-size: 0.7rem; color: var(--accent); font-weight: 700; min-width: 18px; flex-shrink: 0; }
.qp-maker-root .or-pill {
  display: flex; align-items: center; gap: 6px; padding: 3px 10px;
  background: rgba(124,92,252,0.1); border: 1px dashed rgba(124,92,252,0.4);
  border-radius: 4px; font-size: 0.7rem; color: #b9a4ff; font-weight: 700; margin: 2px 0;
}
.qp-maker-root .add-row { display: flex; gap: 5px; margin-top: 8px; flex-wrap: wrap; }
.qp-maker-root .abtn {
  flex: 1; padding: 6px 8px; border-radius: 5px; font-size: 0.74rem; font-weight: 600;
  cursor: pointer; border: 1px dashed var(--border2); background: transparent;
  color: var(--text2); font-family: inherit; transition: all 0.13s; text-align: center; white-space: nowrap;
}
.qp-maker-root .abtn:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-glow); }
.qp-maker-root .abtn.or-mode { border-color: var(--orange); color: var(--orange); background: rgba(247,155,79,0.08); }

/* Extra items on non-MCQ questions */
.qp-maker-root .qextra-bar { display: flex; gap: 4px; margin-top: 6px; flex-wrap: wrap; }
.qp-maker-root .xbtn {
  padding: 2px 8px; border-radius: 4px; font-size: 0.67rem; font-weight: 600;
  cursor: pointer; border: 1px solid var(--border); background: var(--surface3);
  color: var(--text2); font-family: inherit; transition: all 0.12s;
}
.qp-maker-root .xbtn:hover { border-color: var(--accent); color: var(--accent); }
.qp-maker-root .xbtn.active { background: var(--accent-glow); border-color: var(--accent); color: var(--accent); }
.qp-maker-root .qextra-box { margin-top: 6px; padding: 8px; background: var(--surface2); border: 1px solid var(--border); border-radius: 5px; }
.qp-maker-root .qextra-box-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; font-size: 0.7rem; font-weight: 700; color: var(--text2); }

/* Table builder */
.qp-maker-root .tbl-wrap { overflow-x: auto; margin-top: 4px; }
.qp-maker-root .tbl-edit { border-collapse: collapse; width: 100%; font-size: 0.75rem; }
.qp-maker-root .tbl-edit td, .qp-maker-root .tbl-edit th { border: 1px solid var(--border2); padding: 2px; }
.qp-maker-root .tbl-edit input { border: none; background: transparent; padding: 3px 5px; font-size: 0.74rem; width: 100%; min-width: 55px; color: var(--text); }
.qp-maker-root .tbl-edit th input { font-weight: 700; color: var(--accent); }
.qp-maker-root .tbl-controls { display: flex; gap: 4px; margin-top: 5px; flex-wrap: wrap; }

/* Diagram canvas modal */
.qp-maker-root #dia-modal { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.75); z-index: 200; align-items: center; justify-content: center; }
.qp-maker-root #dia-modal.open { display: flex; }
.qp-maker-root #dia-box { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 16px; display: flex; flex-direction: column; gap: 10px; width: 580px; max-width: 96vw; }
.qp-maker-root #dia-toolbar { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
.qp-maker-root .dtool { padding: 4px 10px; border-radius: 5px; font-size: 0.74rem; font-weight: 600; cursor: pointer; border: 1px solid var(--border); background: var(--surface2); color: var(--text2); font-family: inherit; }
.qp-maker-root .dtool.active { background: var(--accent); border-color: var(--accent); color: #fff; }
.qp-maker-root #dia-canvas { border: 1px solid var(--border2); border-radius: 6px; background: #fff; cursor: crosshair; touch-action: none; display: block; max-width: 100%; }

/* Export bar */
.qp-maker-root #export-bar {
  padding: 8px 12px; background: var(--surface); border-top: 1px solid var(--border);
  display: flex; gap: 6px; flex-shrink: 0;
}
.qp-maker-root .ebtn {
  flex: 1; padding: 7px 6px; border-radius: 6px; font-size: 0.74rem; font-weight: 700;
  cursor: pointer; border: 1px solid var(--border); background: var(--surface2);
  color: var(--text2); font-family: inherit; transition: all 0.13s; text-align: center;
}
.qp-maker-root .ebtn:hover { color: var(--text); border-color: var(--border2); }
.qp-maker-root .ebtn.odt { background: rgba(45,212,160,0.1); border-color: rgba(45,212,160,0.35); color: var(--green); }
.qp-maker-root .ebtn.pdf { background: var(--accent); border-color: var(--accent); color: #fff; }
.qp-maker-root .ebtn.qpf { background: rgba(124,92,252,0.12); border-color: rgba(124,92,252,0.35); color: #b9a4ff; }

/* SETTINGS PANEL */
.qp-maker-root #settings-panel {
  background: var(--surface); border-bottom: 1px solid var(--border);
  overflow: hidden; max-height: 0; transition: max-height 0.25s ease; flex-shrink: 0;
}
.qp-maker-root #settings-panel.open { max-height: 290px; overflow-y: auto; }
.qp-maker-root .sp-inner { padding: 12px 16px; display: grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr)); gap: 10px 16px; align-items: end; }
.qp-maker-root .sp-group { display: flex; flex-direction: column; gap: 4px; }
.qp-maker-root .sp-label { font-size: 0.67rem; font-weight: 700; color: var(--text3); text-transform: uppercase; letter-spacing: 0.05em; display: flex; justify-content: space-between; }
.qp-maker-root .sp-label span { color: var(--accent); font-family: 'JetBrains Mono', monospace; }
.qp-maker-root input[type=range] { width: 100%; accent-color: var(--accent); cursor: pointer; padding: 0; border: none; background: transparent; }
.qp-maker-root .seg { display: flex; border: 1px solid var(--border); border-radius: 5px; overflow: hidden; }
.qp-maker-root .seg-btn {
  flex: 1; padding: 4px 5px; font-size: 0.7rem; font-weight: 600; text-align: center;
  cursor: pointer; background: var(--bg); color: var(--text2); border: none;
  border-right: 1px solid var(--border); font-family: inherit; transition: all 0.12s; white-space: nowrap;
}
.qp-maker-root .seg-btn:last-child { border-right: none; }
.qp-maker-root .seg-btn.active { background: var(--accent); color: #fff; }

/* PREVIEW AREA */
.qp-maker-root #right-col { flex: 1; display: flex; flex-direction: column; overflow: hidden; min-width: 260px; }
.qp-maker-root #preview { flex: 1; display: flex; flex-direction: column; overflow: hidden; background: #141720; }
.qp-maker-root #preview-bar {
  height: 38px; background: var(--surface); border-bottom: 1px solid var(--border);
  display: flex; align-items: center; padding: 0 14px; gap: 8px; flex-shrink: 0;
}
.qp-maker-root .pbar-label { font-size: 0.7rem; font-weight: 700; color: var(--text3); text-transform: uppercase; letter-spacing: 0.06em; }
.qp-maker-root .lchip {
  padding: 3px 9px; border-radius: 4px; font-size: 0.72rem; font-weight: 600;
  cursor: pointer; border: 1px solid var(--border); background: var(--surface2);
  color: var(--text2); transition: all 0.12s; font-family: inherit;
}
.qp-maker-root .lchip.active { background: var(--accent); border-color: var(--accent); color: #fff; }
.qp-maker-root .zbtn {
  width: 24px; height: 24px; border-radius: 4px; border: 1px solid var(--border);
  background: var(--surface2); color: var(--text); cursor: pointer; font-size: 0.85rem;
  display: flex; align-items: center; justify-content: center; font-family: inherit;
}
.qp-maker-root .zbtn:hover { border-color: var(--accent); color: var(--accent); }
.qp-maker-root #zlabel { font-size: 0.7rem; color: var(--text2); font-family: 'JetBrains Mono', monospace; min-width: 36px; text-align: center; }

.qp-maker-root #preview-vp {
  flex: 1; overflow: auto; padding: 24px;
  display: flex; flex-direction: column; align-items: center; gap: 20px;
}
.qp-maker-root #preview-vp::-webkit-scrollbar { width: 6px; height: 6px; }
.qp-maker-root #preview-vp::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 4px; }

/* A4 SHEET */
.qp-maker-root .a4-sheet {
  background: #fff; color: #000;
  box-shadow: 0 6px 32px rgba(0,0,0,0.55);
  position: relative; flex-shrink: 0; overflow: hidden;
  transform-origin: top center;
}
.qp-maker-root .a4-sheet.portrait  { width: 210mm; height: 297mm; }
.qp-maker-root .a4-sheet.landscape { width: 297mm; height: 210mm; }
.qp-maker-root .a4-sheet.flow-mode { height: auto; min-height: 297mm; overflow: visible; }
.qp-maker-root .sheet-grid { width: 100%; height: 100%; display: grid; }
.qp-maker-root .sheet-grid.g1 { grid-template-columns: 1fr; grid-template-rows: 1fr; }
.qp-maker-root .sheet-grid.g2.portrait  { grid-template-columns: 1fr; grid-template-rows: 1fr 1fr; }
.qp-maker-root .sheet-grid.g2.landscape { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr; }
.qp-maker-root .sheet-grid.g4 { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; }
.qp-maker-root .qp-cell { overflow: hidden; position: relative; box-sizing: border-box; }
.qp-maker-root .a4-sheet.flow-mode .qp-cell { overflow: visible; }

/* Cut lines */
.qp-maker-root .sheet-grid.g2.portrait  .qp-cell:first-child { border-bottom: var(--cut-w,1px) var(--cut-s,dashed) #888; }
.qp-maker-root .sheet-grid.g2.landscape .qp-cell:first-child { border-right:  var(--cut-w,1px) var(--cut-s,dashed) #888; }
.qp-maker-root .sheet-grid.g4 .qp-cell:nth-child(1) { border-right: var(--cut-w,1px) var(--cut-s,dashed) #888; border-bottom: var(--cut-w,1px) var(--cut-s,dashed) #888; }
.qp-maker-root .sheet-grid.g4 .qp-cell:nth-child(2) { border-bottom: var(--cut-w,1px) var(--cut-s,dashed) #888; }
.qp-maker-root .sheet-grid.g4 .qp-cell:nth-child(3) { border-right: var(--cut-w,1px) var(--cut-s,dashed) #888; }

.qp-maker-root .cut-mark { position: absolute; font-size: 9pt; color: #777; pointer-events: none; z-index: 5; line-height: 1; }

/* Watermark */
.qp-maker-root .cell-wm {
  position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  pointer-events: none; z-index: 2; overflow: hidden;
}
.qp-maker-root .cell-wm img {
  width: var(--wm-size, 55%); height: auto; max-height: 80%;
  object-fit: contain; opacity: var(--wm-opacity, 0.08);
  filter: grayscale(20%); user-select: none; -webkit-print-color-adjust: exact; print-color-adjust: exact;
}

/* PAPER TYPOGRAPHY & BENGALI + ENGLISH MATH */
.qp-maker-root .qp-paper {
  font-family: 'Noto Serif Bengali', 'Tiro Bangla', 'Times New Roman', serif;
  color: #000; width: 100%; height: 100%; box-sizing: border-box; position: relative; z-index: 1;
}
.qp-maker-root .qp-hdr { text-align: center; margin-bottom: 5px; padding-bottom: 4px; }
.qp-maker-root .qp-hdr.b-single  { border: 1.5px solid #000; padding: 5px 8px; }
.qp-maker-root .qp-hdr.b-double  { border: 3px double #000; padding: 5px 8px; }
.qp-maker-root .qp-hdr.b-rounded { border: 1.5px solid #000; border-radius: 5px; padding: 5px 8px; }
.qp-maker-root .qp-hdr.b-bottom  { border-bottom: 2px solid #000; }
.qp-maker-root .qp-hdr.b-none    { border: none; }
.qp-maker-root .qp-school { font-weight: 700; line-height: 1.2; }
.qp-maker-root .qp-sub    { font-weight: 600; margin-top: 1px; }
.qp-maker-root .qp-meta   { display: flex; justify-content: space-between; margin-top: 3px; font-weight: 600; }
.qp-maker-root .qp-Meta-center { text-align: center; margin-top: 2px; font-weight: 600; }
.qp-maker-root .qp-instr  { font-style: italic; margin-top: 2px; }
.qp-maker-root .qp-div    { margin: 3px 0; }
.qp-maker-root .qp-div.d-solid  { border-top: 1.5px solid #000; }
.qp-maker-root .qp-div.d-double { border-top: 3px double #000; }
.qp-maker-root .qp-div.d-dashed { border-top: 1px dashed #000; }
.qp-maker-root .qp-div.d-none   { display: none; }
.qp-maker-root .qp-sec-hdr {
  font-weight: 700; text-align: center; background: #ebebeb;
  border: 1px solid #bbb; padding: 1.5px 6px; margin: 5px 0 3px;
  -webkit-print-color-adjust: exact; print-color-adjust: exact;
}
.qp-maker-root .qp-sec-info { text-align: center; font-style: italic; margin-bottom: 3px; }
.qp-maker-root .qp-q { margin-bottom: 3px; text-align: justify; }
.qp-maker-root .qp-q-row { display: flex; gap: 4px; align-items: baseline; }
.qp-maker-root .qp-qn { font-weight: 700; flex-shrink: 0; }
.qp-maker-root .qp-qt { flex: 1; }
.qp-maker-root .qp-qm { font-weight: 600; flex-shrink: 0; margin-left: 3px; white-space: nowrap; }
.qp-maker-root .qp-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 1px 10px; margin-top: 2px; padding-left: 12px; }
.qp-maker-root .qp-or { text-align: center; font-weight: 700; font-style: italic; margin: 2px 0; position: relative; }
.qp-maker-root .qp-or::before, .qp-maker-root .qp-or::after { content: ''; position: absolute; top: 50%; width: 36%; border-top: 1px dotted #555; }
.qp-maker-root .qp-or::before { left: 0; }
.qp-maker-root .qp-or::after  { right: 0; }

/* Scientific & Bilingual Math tokens */
.qp-maker-root .tok-chem { font-family: 'Noto Serif Bengali', 'Times New Roman', serif; white-space: nowrap; }
.qp-maker-root .tok-sym  { font-family: 'Times New Roman', 'Noto Serif Bengali', serif; }
.qp-maker-root .tok-eq   { display: inline-block; vertical-align: middle; margin: 0 1px; }
.qp-maker-root .tok-eq-block { display: block; text-align: center; margin: 4px 0; }
.qp-maker-root .tok-eq .katex { font-size: 1.02em; }
.qp-maker-root .tok-eq .katex .text,
.qp-maker-root .tok-eq .katex .mord.text {
  font-family: 'Noto Serif Bengali', 'Tiro Bangla', 'Times New Roman', serif !important;
}
.qp-maker-root .qp-inline-frac {
  display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle;
  margin: 0 2px; font-size: 0.9em; line-height: 1.1;
}
.qp-maker-root .qp-inline-frac .qp-frac-num { border-bottom: 1px solid #000; padding: 0 2px; }
.qp-maker-root .qp-inline-frac .qp-frac-den { padding: 0 2px; }

/* Answer space */
.qp-maker-root .qp-ans-space { width: 100%; box-sizing: border-box; border-bottom: 1px dotted #bbb; margin-top: 2px; }

/* Extra rendered elements on paper */
.qp-maker-root .qp-img-wrap { margin: 4px 0; }
.qp-maker-root .qp-img-wrap img { max-width: 100%; height: auto; display: block; }
.qp-maker-root .qp-tbl { border-collapse: collapse; width: 100%; margin: 4px 0; font-size: inherit; }
.qp-maker-root .qp-tbl th, .qp-maker-root .qp-tbl td { border: 1px solid #000; padding: 2px 5px; text-align: left; }
.qp-maker-root .qp-tbl th { font-weight: 700; background: #e8e8e8; -webkit-print-color-adjust: exact; print-color-adjust: exact; }

/* GUIDE & INFO DRAWERS */
.qp-maker-root #guide, .qp-maker-root #info {
  position: fixed; right: 0; top: 50px; bottom: 0; width: 390px; max-width: 92vw;
  background: var(--surface); border-left: 1px solid var(--border);
  z-index: 100; transform: translateX(100%); transition: transform 0.24s ease;
  display: flex; flex-direction: column; overflow: hidden;
}
.qp-maker-root #guide.open, .qp-maker-root #info.open { transform: translateX(0); }
.qp-maker-root .g-head { padding: 12px 16px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
.qp-maker-root .g-head h3 { font-size: 0.88rem; font-weight: 700; margin: 0; }
.qp-maker-root .g-body { flex: 1; overflow-y: auto; padding: 14px 16px; font-size: 0.78rem; line-height: 1.65; color: var(--text2); }
.qp-maker-root .g-body h4 { color: var(--accent); font-size: 0.8rem; margin: 14px 0 5px; }
.qp-maker-root .g-body h4:first-child { margin-top: 0; }
.qp-maker-root .g-body pre {
  background: var(--bg); border: 1px solid var(--border); border-radius: 6px;
  padding: 9px 11px; font-family: 'JetBrains Mono', monospace; font-size: 0.7rem;
  color: #a8d8a8; overflow-x: auto; white-space: pre; line-height: 1.5; margin: 5px 0;
}
.qp-maker-root .g-body code { background: var(--surface2); padding: 1px 5px; border-radius: 3px; font-family: 'JetBrains Mono', monospace; font-size: 0.72rem; color: var(--orange); }

/* TOAST */
.qp-maker-root #toasts { position: fixed; bottom: 16px; right: 16px; z-index: 999; display: flex; flex-direction: column; gap: 6px; }
.qp-maker-root .toast {
  background: var(--surface2); border: 1px solid var(--border); border-left: 3px solid var(--green);
  border-radius: 7px; padding: 9px 14px; font-size: 0.78rem; color: var(--text);
  box-shadow: 0 4px 20px rgba(0,0,0,0.4); animation: qpSlideIn 0.18s ease; max-width: 320px;
}
.qp-maker-root .toast.err  { border-left-color: var(--red); }
.qp-maker-root .toast.warn { border-left-color: var(--orange); }
@keyframes qpSlideIn { from { transform: translateX(110%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }

@media (min-width: 769px) {
  .qp-maker-root .qp-mobile-only { display: none !important; }
}

@media (max-width: 768px) {
  .qp-maker-root #topbar {
    height: 46px;
    padding: 0 8px;
    gap: 6px;
  }
  .qp-maker-root .qp-desktop-only,
  .qp-maker-root #paper-badge,
  .qp-maker-root #topbar .vdiv,
  .qp-maker-root #resize-handle {
    display: none !important;
  }
  .qp-maker-root .brand {
    font-size: 0.82rem;
    gap: 5px;
  }
  .qp-maker-root .tbtn {
    padding: 4px 8px;
    font-size: 0.73rem;
  }
  .qp-maker-root #sidebar {
    width: 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    border-right: none;
  }
  .qp-maker-root #right-col {
    width: 100% !important;
    min-width: 0 !important;
  }
  .qp-maker-root:not(.mobile-preview-mode) #right-col {
    display: none !important;
  }
  .qp-maker-root.mobile-preview-mode #sidebar {
    display: none !important;
  }
  .qp-maker-root #pbar {
    overflow-x: auto;
    padding: 0 8px;
    gap: 6px;
  }
  .qp-maker-root #import-strip {
    flex-wrap: wrap;
    gap: 5px;
    padding: 6px 10px;
  }
}

@media print {
  @page { size: A4; margin: 0; }
  body * { visibility: hidden; }
  .qp-maker-root #preview-vp, .qp-maker-root #preview-vp * { visibility: visible; }
  .qp-maker-root #preview-vp { position: fixed; inset: 0; padding: 0; gap: 0; background: #fff; overflow: visible; }
  .qp-maker-root .a4-sheet { box-shadow: none; page-break-after: always; transform: none !important; margin-bottom: 0 !important; }
  .qp-maker-root .a4-sheet:last-child { page-break-after: avoid; }
}
`,ze=`@EXAM
TITLE: বার্ষিক পরীক্ষা — ২০২৫
SUBJECT: ভৌতবিজ্ঞান ও গণিত (Bilingual Demo)
CLASS: দশম শ্রেণী
TIME: ৩ ঘণ্টা ১৫ মিনিট
MARKS: ৯০
HEADER_LAYOUT: standard
HEADER_BOX: double
DIVIDER: double
INSTRUCTIONS: সমস্ত প্রশ্নের উত্তর দাও। ভগ্নাংশ ও গাণিতিক সমীকরণ বাংলা ও ইংরেজি উভয় ভাষাতেই সমর্থিত।

@SECTION
NAME: বিভাগ 'ক'
TYPE: mcq
MARKS_PER_Q: 1
ANSWER_ANY: 15
OPT_STYLE: bn
INFO: সঠিক উত্তরটি বেছে নিয়ে লেখো:

@Q জলের রাসায়নিক সংকেত কী? [CHEM:H2O] এবং সালফিউরিক অ্যাসিড [CHEM:H2SO4]-এর আণবিক ভর কত?
@OPT [CHEM:H2O] ও ৯৮
@OPT [CHEM:CO2] ও ৪৪
@OPT [CHEM:NaCl] ও ৫৮.৫
@OPT [CHEM:NH3] ও ১৭

@Q যদি কোনো ভগ্নাংশের $\\frac{লব}{হর} = \\frac{৩}{৪}$ হয় এবং তাকে $\\frac{৯}{১৬}$ দিয়ে ভাগ করা হয় ($\\frac{৩}{৪} \\div \\frac{৯}{১৬}$), তবে ভাগফল কত হবে?
@OPT $\\frac{৪}{৩}$
@OPT $\\frac{৩}{৪}$
@OPT $\\frac{২৭}{৬৪}$
@OPT $\\frac{১৬}{৯}$

@Q দ্বিঘাত সমীকরণ [EQ:ax^2 + bx + c = 0]-এর বীজদ্বয় নির্ণয়ের শ্রীধর আচার্যের সূত্রটি হলো:
@OPT [EQ:x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}]
@OPT [EQ:x = \\frac{b \\pm \\sqrt{b^2 + 4ac}}{2a}]
@OPT [EQ:x = \\frac{-b}{2a}]
@OPT [EQ:x = \\sqrt{\\frac{c}{a}}]

@Q ওহমের সূত্র অনুযায়ী রোধের একক কী?
@OPT [SYM:ohm] (ওহম)
@OPT জুল (J)
@OPT ওয়াট (W)
@OPT ভোল্ট (V)

@SECTION
NAME: বিভাগ 'খ'
TYPE: short
MARKS_PER_Q: 2
ANSWER_ANY: 10
INFO: সংক্ষিপ্ত উত্তর দাও:

@Q নিউটনের দ্বিতীয় গতিসূত্রটি লেখো এবং দেখাও যে $F = m \\times a$ বা $\\text{বল} = \\frac{\\text{ভরবেগের পরিবর্তন}}{\\text{সময়}}$।
@Q ফ্যারাডের তড়িৎচুম্বকীয় আবেশের সূত্র দুটি বিবৃত করো। [EQ:\\mathcal{E} = -N\\frac{d\\Phi_B}{dt}]
@OR
@Q লেন্জের সূত্রটি লেখো এবং শক্তির সংরক্ষণ সূত্রের সাথে এর সম্পর্ক ব্যাখ্যা করো।
@Q সালোকসংশ্লেষের রাসায়নিক সমীকরণটি লেখো: [CHEM:6CO2 + 6H2O -> C6H12O6 + 6O2]

@SECTION
NAME: বিভাগ 'গ'
TYPE: descriptive
MARKS_PER_Q: 5
ANSWER_ANY: 5
INFO: যেকোনো পাঁচটি প্রশ্নের উত্তর দাও:

@Q গ্যাসের গতিতত্ত্বের মূল স্বীকার্যগুলি লেখো। আদর্শ গ্যাস সমীকরণ [EQ:PV = nRT] থেকে দেখাও যে স্থির তাপমাত্রায় $\\frac{P_1}{P_2} = \\frac{V_2}{V_1}$। (1+3+1)
@OR
@Q বয়েলের সূত্র ও চার্লসের সূত্রের সমন্বয়ে আদর্শ গ্যাস সমীকরণটি প্রতিষ্ঠা করো। (2+3)
@Q তড়িৎপ্রবাহের তাপীয় ফল সংক্রান্ত জুলের সূত্রগুলি লেখো এবং [EQ:H = \\frac{I^2 R t}{J}] সমীকরণটি ব্যাখ্যা করো। (2+3)
`,Oe=`You are an expert OCR engine for Indian school exam papers (Bengali, English, Hindi, Sanskrit, Science, Math).
Carefully read the attached question paper image(s) and convert EVERY question into QPF v1.1 format below.

CRITICAL RULES FOR SCIENTIFIC & BILINGUAL MATH CONTENT:
1. Chemical formulas → wrap in [CHEM:...] using plain ASCII:
   Water = [CHEM:H2O], Sulfuric acid = [CHEM:H2SO4], Glucose = [CHEM:C6H12O6]
   Ions: [CHEM:SO4^2-], [CHEM:Fe^3+], [CHEM:NH4+]
   Reactions: [CHEM:2H2 + O2 -> 2H2O], reversible: [CHEM:N2 + 3H2 <=> 2NH3]

2. Math / Physics equations & Fractions (English or Bengali) → wrap in [EQ:...] or $...$ using LaTeX:
   Fractions (English): [EQ:\\frac{a}{b}]
   Fractions (Bengali numerals or words): [EQ:\\frac{৩}{৪}] or $\\frac{লব}{হর}$
   Division: [EQ:১২ \\div ৪ = ৩]
   Square root: [EQ:\\sqrt{x^2 + y^2}], Superscript/subscript: [EQ:v = u + at], [EQ:E = mc^2]
   Quadratic: [EQ:x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}]

3. Special symbols → wrap in [SYM:...]:
   Degrees: [SYM:deg] or [SYM:celsius], Ohm: [SYM:ohm], Micro: [SYM:micro]

4. Simple subscript/superscript outside math → [SUB:2], [SUP:3+]
5. Preserve original language (Bengali stays Bengali, English stays English).
6. If two questions have OR / অথবা between them, put @OR on its own line between them.
7. Output ONLY the raw QPF text below — no explanation, no markdown fences.

--- QPF FORMAT ---
@EXAM
TITLE: <exam name>
SUBJECT: <subject>
CLASS: <class>
TIME: <duration>
MARKS: <total marks>
HEADER_LAYOUT: standard
HEADER_BOX: double
DIVIDER: solid
INSTRUCTIONS: <instructions if any>

@SECTION
NAME: <e.g. বিভাগ 'ক' or Section A>
TYPE: <mcq | short | descriptive | long>
MARKS_PER_Q: <number>
ANSWER_ANY: <number>
OPT_STYLE: <bn | en>
INFO: <section instruction>

@Q <question text with [CHEM:...], [EQ:...], $...$, [SYM:...] tags>
@OPT <option A>
@OPT <option B>
@OPT <option C>
@OPT <option D>
--- END FORMAT ---`,nt=`Convert the following raw question paper text into QPF v1.1 format.

RULES:
- Chemical formulas → [CHEM:H2O], [CHEM:H2SO4], [CHEM:CO2], reactions: [CHEM:A + B -> C]
- Math/Physics equations & fractions (Bengali or English) → [EQ:\\frac{a}{b}], [EQ:\\frac{৩}{৪}], $\\frac{লব}{হর}$, [EQ:x^2], [EQ:\\sqrt{x}]
- Symbols → [SYM:deg], [SYM:ohm], [SYM:alpha], [SYM:pi], [SYM:pm], [SYM:times], [SYM:neq], [SYM:leq], [SYM:geq]
- Subscript/superscript → [SUB:n], [SUP:2+]
- OR questions → put @OR on its own line between the two questions
- Keep original language intact. Output ONLY raw QPF text, no markdown fences.

PASTE YOUR RAW QUESTIONS BELOW THIS LINE:
-----------------------------------------
`;function mt(){const H=Xe(),E=K.useRef(null),A=K.useRef(null),[S,C]=K.useState("edit"),[Q,O]=K.useState(!1),[pe,ae]=K.useState(!1),[_,se]=K.useState(()=>Le("qp-maker").length);return K.useEffect(()=>{const q=()=>se(Le("qp-maker").length);return q(),Ge(q)},[]),K.useEffect(()=>{var Me,Pe;const q=E.current;if(!q)return;if(!document.getElementById("qp-katex-css")){const t=document.createElement("link");t.id="qp-katex-css",t.rel="stylesheet",t.href="/joy/libs/katex.min.css",document.head.appendChild(t)}const W=(t,a)=>new Promise(i=>{if(document.getElementById(t)){i();return}const o=document.createElement("script");o.id=t,o.src=a,o.onload=()=>i(),o.onerror=()=>i(),document.head.appendChild(o)}),B=t=>String(t).replace(/[0-9]/g,a=>"০১২৩৪৫৬৭৮৯"[+a]),R=["ক","খ","গ","ঘ","ঙ","চ","ছ","জ","ঝ","ঞ"],oe=["a","b","c","d","e","f","g","h","i","j"],me=["বিভাগ 'ক'","বিভাগ 'খ'","বিভাগ 'গ'","বিভাগ 'ঘ'","বিভাগ 'ঙ'","বিভাগ 'চ'","বিভাগ 'ছ'","বিভাগ 'জ'","বিভাগ 'ঝ'","বিভাগ 'ঞ'"],Ae=["Section 'A'","Section 'B'","Section 'C'","Section 'D'","Section 'E'","Section 'F'","Section 'G'","Section 'H'","Section 'I'","Section 'J'"];let n={exam:{title:"বার্ষিক পরীক্ষা - ২০২৫",subject:"ভৌতবিজ্ঞান",class:"দশম শ্রেণী",time:"৩ ঘণ্টা ১৫ মিনিট",marks:"৯০",instructions:"সমস্ত প্রশ্নের উত্তর দাও। ডানদিকের সংখ্যা পূর্ণমান নির্দেশ করে।",headerLayout:"standard",headerBox:"double",divider:"double"},cfg:{fs:10.5,lh:1.38,pad:.9,orient:"auto",cut:"dashed",layout:1,zoom:.72,wmOpacity:.08,wmSize:55,wmSrc:"none",wmCustomData:"",wmDefaultData:"",wmUnlocked:!1,ansSpace:!1,lang:"mixed"},sections:[]},U=null,Y=null;const r=t=>q.querySelector(`#${t}`),L=t=>ee(t),I=t=>rt(t);function P(t,a=""){const i=r("toasts");if(!i)return;const o=document.createElement("div");o.className="toast"+(a?" "+a:""),o.textContent=t,i.appendChild(o),setTimeout(()=>o.remove(),3400)}function ne(){var t,a,i,o,s,l,p,x,u;n.exam.title=((t=r("ei-title"))==null?void 0:t.value)||"",n.exam.subject=((a=r("ei-sub"))==null?void 0:a.value)||"",n.exam.class=((i=r("ei-cls"))==null?void 0:i.value)||"",n.exam.time=((o=r("ei-time"))==null?void 0:o.value)||"",n.exam.marks=((s=r("ei-marks"))==null?void 0:s.value)||"",n.exam.instructions=((l=r("ei-instr"))==null?void 0:l.value)||"",n.exam.headerLayout=((p=r("ei-hlayout"))==null?void 0:p.value)||"standard",n.exam.headerBox=((x=r("ei-hbox"))==null?void 0:x.value)||"double",n.exam.divider=((u=r("ei-div"))==null?void 0:u.value)||"double",r("paper-badge")&&(r("paper-badge").textContent=n.exam.title||"Untitled"),r("ei-meta")&&(r("ei-meta").textContent=n.exam.subject||"")}function ke(){r("ei-title")&&(r("ei-title").value=n.exam.title),r("ei-sub")&&(r("ei-sub").value=n.exam.subject),r("ei-cls")&&(r("ei-cls").value=n.exam.class),r("ei-time")&&(r("ei-time").value=n.exam.time),r("ei-marks")&&(r("ei-marks").value=n.exam.marks),r("ei-instr")&&(r("ei-instr").value=n.exam.instructions),r("ei-hlayout")&&(r("ei-hlayout").value=n.exam.headerLayout),r("ei-hbox")&&(r("ei-hbox").value=n.exam.headerBox),r("ei-div")&&(r("ei-div").value=n.exam.divider),r("paper-badge")&&(r("paper-badge").textContent=n.exam.title||"Untitled"),r("ei-meta")&&(r("ei-meta").textContent=n.exam.subject||"")}function Re(t){const a=t.split(/\r?\n/),i={...n.exam},o=[];let s=null,l=null,p=!1,x=null;const u=()=>{l&&s&&(s.questions.push(l),l=null)},h=()=>{u(),s&&(o.push(s),s=null)};for(const m of a){const g=m.trim();if(!g||g.startsWith("#")||g.startsWith("//"))continue;if(g==="@EXAM"){h(),x="exam";continue}if(g==="@SECTION"){h(),x="sec",s={id:Date.now()+Math.random(),name:me[o.length]||`Section ${o.length+1}`,type:"short",marksPerQ:2,answerAny:5,optStyle:"bn",info:"",questions:[]};continue}if(g==="@OR"){u(),s&&s.questions.length>0&&(p=!0);continue}if(g.startsWith("@Q ")||g==="@Q"){u(),s||(s={id:Date.now(),name:me[0],type:"short",marksPerQ:2,answerAny:5,optStyle:"bn",info:"",questions:[]}),l={id:Date.now()+Math.random(),text:g.slice(2).trim(),opts:[],orWithPrev:p,marks:""},p=!1,x="q";continue}if(g.startsWith("@OPT ")&&l){l.opts.push(g.slice(5).trim());continue}if(g.startsWith("@MARKS ")&&l){l.marks=g.slice(7).trim();continue}const k=g.match(/^([A-Z_]+)\s*:\s*(.*)$/);if(k){const[,d,c]=k;x==="exam"?d==="TITLE"?i.title=c:d==="SUBJECT"?i.subject=c:d==="CLASS"?i.class=c:d==="TIME"?i.time=c:d==="MARKS"?i.marks=c:d==="INSTRUCTIONS"?i.instructions=c:d==="HEADER_LAYOUT"?i.headerLayout=c.toLowerCase():d==="HEADER_BOX"?i.headerBox=c.toLowerCase():d==="DIVIDER"&&(i.divider=c.toLowerCase()):(x==="sec"||x==="q")&&s&&(d==="NAME"?s.name=c:d==="TYPE"?s.type=c.toLowerCase():d==="MARKS_PER_Q"?s.marksPerQ=parseFloat(c)||1:d==="ANSWER_ANY"?s.answerAny=parseInt(c)||5:d==="OPT_STYLE"?s.optStyle=c.toLowerCase():d==="INFO"&&(s.info=c));continue}x==="q"&&l&&(l.text+=" "+g)}return h(),o.forEach(m=>{m.type==="mcq"&&m.questions.forEach(g=>{for(;g.opts.length<4;)g.opts.push("")})}),{exam:i,sections:o}}function Ie(){ne();let t=`@EXAM
TITLE: ${n.exam.title}
SUBJECT: ${n.exam.subject}
CLASS: ${n.exam.class}
TIME: ${n.exam.time}
MARKS: ${n.exam.marks}
HEADER_LAYOUT: ${n.exam.headerLayout}
HEADER_BOX: ${n.exam.headerBox}
DIVIDER: ${n.exam.divider}
INSTRUCTIONS: ${n.exam.instructions}
`;return n.sections.forEach(a=>{t+=`
@SECTION
NAME: ${a.name}
TYPE: ${a.type}
MARKS_PER_Q: ${a.marksPerQ}
ANSWER_ANY: ${a.answerAny}
OPT_STYLE: ${a.optStyle}
INFO: ${a.info}

`,a.questions.forEach(i=>{i.orWithPrev&&(t+=`@OR
`),t+=`@Q ${i.text}
`,i.marks&&(t+=`@MARKS ${i.marks}
`),a.type==="mcq"&&(i.opts||[]).forEach(o=>t+=`@OPT ${o}
`)})}),t}function le(t){var a,i;if(!t.trim()){P("Nothing to import!","err");return}try{const{exam:o,sections:s}=Re(t);n.exam=o,s.length>0&&(n.sections=s),ke(),w(),y(),(a=r("import-drawer"))==null||a.classList.remove("open"),(i=r("btn-import-toggle"))==null||i.classList.remove("active"),P(`Imported ${s.length} section(s), ${s.reduce((l,p)=>l+p.questions.length,0)} questions!`)}catch(o){P("Parse error: "+o.message,"err")}}function w(){const t=r("secs");if(!t)return;t.innerHTML="",n.sections.forEach((i,o)=>{const s=i.marksPerQ*i.answerAny,l=U&&U.secIdx===o,p=document.createElement("div");p.className="acard open";let x="",u=0;i.questions.forEach((h,m)=>{h.orWithPrev||u++;const g=h.orWithPrev?"↳ OR":`Q${u}`,k=l&&Y!==m;h.orWithPrev&&(x+=`<div class="or-pill"><span>— অথবা / OR —</span>
              <button class="ibtn del" data-act="unlink-or" data-si="${o}" data-qi="${m}" style="margin-left:auto">✕ Unlink</button>
            </div>`);let d="";if(i.type==="mcq"){const b=i.optStyle==="en"?oe:R;d='<div class="opts-grid">'+[0,1,2,3].map(v=>`
              <div class="opt-row">
                <span class="opt-lbl">${b[v]})</span>
                <input type="text" value="${L(h.opts[v]||"")}" placeholder="Option ${b[v]} (supports $...$ / [EQ:...])"
                  data-act="q-opt" data-si="${o}" data-qi="${m}" data-oi="${v}">
              </div>`).join("")+"</div>";const f=h.mcqImg;d+=f?`<div class="qextra-box" style="margin-top:5px">
                  <div class="qextra-box-head"><span>🖼 Image</span>
                    <div style="display:flex;gap:4px;align-items:center">
                      <select data-act="mcqimg-align" data-si="${o}" data-qi="${m}" style="font-size:0.68rem;padding:1px 4px;width:auto">
                        <option value="left" ${f.align==="left"?"selected":""}>Left</option>
                        <option value="center" ${!f.align||f.align==="center"?"selected":""}>Center</option>
                        <option value="right" ${f.align==="right"?"selected":""}>Right</option>
                      </select>
                      <input type="range" min="15" max="100" value="${f.width||50}" style="width:65px"
                        data-act="mcqimg-w" data-si="${o}" data-qi="${m}" title="Size %">
                      <button class="ibtn del" data-act="mcqimg-del" data-si="${o}" data-qi="${m}">✕</button>
                    </div>
                  </div>
                  <img src="${f.src}" style="max-height:70px;max-width:100%;border-radius:4px;display:block" alt="">
                </div>`:`<div style="margin-top:4px"><button class="xbtn" data-act="mcqimg-add" data-si="${o}" data-qi="${m}">🖼 +Image</button></div>`}let c="",$="";if(i.type!=="mcq"){const b=h.extra||{};if(c=`<div class="qextra-bar">
              <button class="xbtn ${b.img?"active":""}" data-act="x-img" data-si="${o}" data-qi="${m}">🖼 Image</button>
              <button class="xbtn ${b.tbl?"active":""}" data-act="x-tbl" data-si="${o}" data-qi="${m}">⊞ Table</button>
              <button class="xbtn ${b.dia?"active":""}" data-act="x-dia" data-si="${o}" data-qi="${m}">✏ Diagram</button>
              <button class="xbtn ${b.ldia?"active":""}" data-act="x-ldia" data-si="${o}" data-qi="${m}">🏷 Labeled Diagram</button>
            </div>`,b.img&&($+=`<div class="qextra-box">
                <div class="qextra-box-head"><span>🖼 Image</span>
                  <div style="display:flex;gap:4px;align-items:center">
                    <select data-act="img-align" data-si="${o}" data-qi="${m}" style="font-size:0.68rem;padding:1px 4px;width:auto">
                      <option value="left" ${b.img.align==="left"?"selected":""}>Left</option>
                      <option value="center" ${!b.img.align||b.img.align==="center"?"selected":""}>Center</option>
                      <option value="right" ${b.img.align==="right"?"selected":""}>Right</option>
                    </select>
                    <input type="range" min="20" max="100" value="${b.img.width||60}" style="width:70px"
                      data-act="img-w" data-si="${o}" data-qi="${m}" title="Width %">
                    <button class="ibtn del" data-act="x-img-del" data-si="${o}" data-qi="${m}">✕</button>
                  </div>
                </div>
                ${b.img.src?`<img src="${b.img.src}" style="max-height:80px;max-width:100%;border-radius:4px;display:block;margin-bottom:4px" alt="">`:""}
                <button class="sbtn" data-act="img-pick" data-si="${o}" data-qi="${m}" style="width:100%;justify-content:center">📂 ${b.img.src?"Change Image":"Upload Image"}</button>
              </div>`),b.tbl){const f=b.tbl;let v="";for(let N=0;N<f.rows;N++){let M="";for(let z=0;z<f.cols;z++){const te=f.data[N]&&f.data[N][z]||"",ce=N===0&&f.hasHeader?"th":"td";M+=`<${ce}><input type="text" value="${L(te)}" placeholder="${N===0&&f.hasHeader?"Header":"Cell"}"
                    data-act="tbl-cell" data-si="${o}" data-qi="${m}" data-r="${N}" data-c="${z}"></${ce}>`}v+=`<tr>${M}</tr>`}$+=`<div class="qextra-box">
                <div class="qextra-box-head"><span>⊞ Table (${f.rows}×${f.cols})</span>
                  <div style="display:flex;gap:4px;align-items:center">
                    <label style="font-size:0.67rem;display:flex;align-items:center;gap:3px;cursor:pointer">
                      <input type="checkbox" ${f.hasHeader?"checked":""} data-act="tbl-hdr" data-si="${o}" data-qi="${m}" style="width:auto"> Header row
                    </label>
                    <button class="ibtn del" data-act="x-tbl-del" data-si="${o}" data-qi="${m}">✕</button>
                  </div>
                </div>
                <div class="tbl-wrap"><table class="tbl-edit">${v}</table></div>
                <div class="tbl-controls">
                  <button class="ibtn" data-act="tbl-r+" data-si="${o}" data-qi="${m}">+ Row</button>
                  <button class="ibtn" data-act="tbl-r-" data-si="${o}" data-qi="${m}">− Row</button>
                  <button class="ibtn" data-act="tbl-c+" data-si="${o}" data-qi="${m}">+ Col</button>
                  <button class="ibtn" data-act="tbl-c-" data-si="${o}" data-qi="${m}">− Col</button>
                </div>
              </div>`}if(b.dia&&($+=`<div class="qextra-box">
                <div class="qextra-box-head"><span>✏ Diagram</span>
                  <div style="display:flex;gap:4px;align-items:center">
                    <select data-act="dia-align" data-si="${o}" data-qi="${m}" style="font-size:0.68rem;padding:1px 4px;width:auto">
                      <option value="left" ${b.dia.align==="left"?"selected":""}>Left</option>
                      <option value="center" ${!b.dia.align||b.dia.align==="center"?"selected":""}>Center</option>
                      <option value="right" ${b.dia.align==="right"?"selected":""}>Right</option>
                    </select>
                    <input type="range" min="20" max="100" value="${b.dia.width||65}" style="width:70px"
                      data-act="dia-w" data-si="${o}" data-qi="${m}" title="Width %">
                    <button class="ibtn del" data-act="x-dia-del" data-si="${o}" data-qi="${m}">✕</button>
                  </div>
                </div>
                ${b.dia.src?`<img src="${b.dia.src}" style="max-height:80px;max-width:100%;border-radius:4px;background:#fff;display:block;margin-bottom:4px" alt="">`:""}
                <button class="sbtn accent" data-act="dia-open" data-si="${o}" data-qi="${m}" style="width:100%;justify-content:center">✏ ${b.dia.src?"Edit Diagram":"Draw Diagram"}</button>
              </div>`),b.ldia){const f=b.ldia,v=(f.labels||[]).map((N,M)=>`
                <div style="display:flex;gap:4px;align-items:center;margin-bottom:3px">
                  <span style="font-size:0.7rem;color:var(--accent);font-weight:700;min-width:22px">${qe(M,f.style)})</span>
                  <input type="text" value="${L(N)}" placeholder="Label ${M+1} (blank = student fills)"
                    data-act="ldia-lbl" data-si="${o}" data-qi="${m}" data-li="${M}" style="flex:1;font-size:0.74rem;padding:3px 6px">
                  <button class="ibtn del" data-act="ldia-lbl-del" data-si="${o}" data-qi="${m}" data-li="${M}">✕</button>
                </div>`).join("");$+=`<div class="qextra-box">
                <div class="qextra-box-head"><span>🏷 Labeled Diagram</span>
                  <div style="display:flex;gap:4px;align-items:center">
                    <select data-act="ldia-style" data-si="${o}" data-qi="${m}" style="font-size:0.68rem;padding:1px 4px;width:auto" title="Numbering style">
                      <option value="num" ${!f.style||f.style==="num"?"selected":""}>1, 2, 3</option>
                      <option value="alpha" ${f.style==="alpha"?"selected":""}>A, B, C</option>
                      <option value="alphal" ${f.style==="alphal"?"selected":""}>a, b, c</option>
                      <option value="roman" ${f.style==="roman"?"selected":""}>i, ii, iii</option>
                      <option value="bn" ${f.style==="bn"?"selected":""}>ক, খ, গ</option>
                    </select>
                    <input type="range" min="20" max="75" value="${f.imgW||45}" style="width:60px"
                      data-act="ldia-w" data-si="${o}" data-qi="${m}" title="Image width %">
                    <button class="ibtn del" data-act="x-ldia-del" data-si="${o}" data-qi="${m}">✕</button>
                  </div>
                </div>
                <div style="display:flex;gap:6px;margin-bottom:6px">
                  <button class="sbtn" data-act="ldia-img" data-si="${o}" data-qi="${m}" style="flex:1;justify-content:center">📂 ${f.src?"Change Image":"Upload Image"}</button>
                  <button class="sbtn accent" data-act="ldia-draw" data-si="${o}" data-qi="${m}" style="flex:1;justify-content:center">✏ Draw</button>
                </div>
                ${f.src?`<img src="${f.src}" style="max-height:70px;max-width:100%;border-radius:4px;background:#fff;display:block;margin-bottom:6px" alt="">`:""}
                <div style="margin-bottom:4px">${v}</div>
                <button class="ibtn" data-act="ldia-lbl-add" data-si="${o}" data-qi="${m}" style="width:100%;text-align:center;padding:4px">+ Add Label Line</button>
              </div>`}}x+=`
            <div class="qcard ${h.orWithPrev?"or-linked":""} ${k?"or-selecting":""}"
                 data-si="${o}" data-qi="${m}" ${l?'data-act="or-pick"':""}>
              <div class="qcard-top">
                <span class="qnum">${g}</span>
                <input type="text" value="${L(h.marks||"")}" placeholder="marks e.g. 2 or 1+2"
                  style="width:82px;font-size:0.7rem;padding:2px 6px"
                  data-act="q-marks" data-si="${o}" data-qi="${m}" title="Custom marks override">
                ${n.cfg.ansSpace&&i.type!=="mcq"?`
                <input type="number" value="${h.ansLines??""}" min="0" max="200" step="2" placeholder="mm"
                  style="width:52px;font-size:0.7rem;padding:2px 5px"
                  data-act="q-lines" data-si="${o}" data-qi="${m}" title="Blank space height in mm">`:""}
                <div class="qcard-actions">
                  ${m>0?`<button class="ibtn ${h.orWithPrev?"or-on":""}" data-act="toggle-or" data-si="${o}" data-qi="${m}" title="Toggle OR with previous">অথবা</button>`:""}
                  <button class="ibtn del" data-act="del-q" data-si="${o}" data-qi="${m}">✕</button>
                </div>
              </div>
              <textarea rows="2" placeholder="প্রশ্ন লিখুন... ফর্মুলা: [EQ:\\frac{৩}{৪}], $\\frac{লব}{হর}$, [CHEM:H2O]"
                data-act="q-text" data-si="${o}" data-qi="${m}">${L(h.text)}</textarea>
              ${d}
              ${c}
              ${$}
            </div>`}),p.innerHTML=`
          <div class="acard-head" data-act="toggle-card">
            <span class="sec-badge">${L(i.name)}</span>
            <span class="acard-title">${i.questions.length} Qs · ${i.type.toUpperCase()}</span>
            <span class="acard-meta">${i.marksPerQ}×${i.answerAny}=${s}M</span>
            <button class="ibtn del" data-act="del-sec" data-si="${o}" style="margin-left:4px">✕</button>
            <span class="acard-chev">▾</span>
          </div>
          <div class="acard-body">
            <div class="fg ${n.cfg.ansSpace&&i.type!=="mcq"?"c4":"c3"}">
              <div class="fl"><label>Section Name</label>
                <input type="text" value="${L(i.name)}" data-act="sec-name" data-si="${o}">
              </div>
              <div class="fl"><label>Type</label>
                <select data-act="sec-type" data-si="${o}">
                  <option value="mcq" ${i.type==="mcq"?"selected":""}>MCQ</option>
                  <option value="short" ${i.type==="short"?"selected":""}>Short</option>
                  <option value="descriptive" ${i.type==="descriptive"?"selected":""}>Descriptive</option>
                  <option value="long" ${i.type==="long"?"selected":""}>Long</option>
                </select>
              </div>
              <div class="fl"><label>Opt Style</label>
                <select data-act="sec-opt" data-si="${o}">
                  <option value="bn" ${i.optStyle==="bn"?"selected":""}>ক খ গ ঘ</option>
                  <option value="en" ${i.optStyle==="en"?"selected":""}>a b c d</option>
                </select>
              </div>
              ${n.cfg.ansSpace&&i.type!=="mcq"?`
              <div class="fl"><label>Gap (mm)</label>
                <input type="number" value="${i.ansLines??(i.type==="short"?15:i.type==="descriptive"?35:55)}" min="0" max="200" step="2"
                  data-act="sec-lines" data-si="${o}" title="Default blank space in mm after each question">
              </div>`:""}
            </div>
            <div class="fg c3">
              <div class="fl"><label>Marks / Q</label>
                <input type="number" value="${i.marksPerQ}" min="0.5" step="0.5" data-act="sec-mpq" data-si="${o}">
              </div>
              <div class="fl"><label>Answer Any</label>
                <input type="number" value="${i.answerAny}" min="1" data-act="sec-any" data-si="${o}">
              </div>
              <div class="fl"><label>Total Marks</label>
                <input type="text" value="${s}" readonly style="opacity:0.55;cursor:default">
              </div>
            </div>
            <div class="fg">
              <div class="fl"><label>Section Instruction</label>
                <input type="text" value="${L(i.info)}" placeholder="e.g. যেকোনো পাঁচটি প্রশ্নের উত্তর দাও" data-act="sec-info" data-si="${o}">
              </div>
            </div>
            <div class="qlist">${x}</div>
            <div class="add-row">
              <button class="abtn" data-act="add-q" data-si="${o}">+ Add Question</button>
              <button class="abtn ${l?"or-mode":""}" data-act="or-mode" data-si="${o}">
                ${l?"⚡ Click 2nd Question (Cancel)":"🔗 Link OR (অথবা)"}
              </button>
            </div>
          </div>`,t.appendChild(p)});const a=document.createElement("button");a.className="abtn",a.style.cssText="padding:9px;font-size:0.78rem;flex-shrink:0",a.textContent="+ Add Section (বিভাগ যোগ করুন)",a.dataset.act="add-sec",t.appendChild(a)}const He=["i","ii","iii","iv","v","vi","vii","viii","ix","x","xi","xii"];function qe(t,a){return a==="alpha"?String.fromCharCode(65+t):a==="alphal"?String.fromCharCode(97+t):a==="roman"?He[t]||String(t+1):a==="bn"&&R[t]||String(t+1)}function Qe(t,a){const i=t.match(/^(.*?)\s*(\((?:\d+\+)+\d+\))\s*$/s);return i?`${I(i[1])}<span style="float:right;font-weight:700;font-size:${a*.92}pt;margin-left:8px;white-space:nowrap">${L(i[2])}</span>`:I(t)}function we(t,a,i,o,s){const l=document.createElement("div"),x=n.cfg.lang==="full-bn"||n.cfg.lang==="mixed"&&t.optStyle==="bn"?B(i):String(i),u=a.marks!==""&&a.marks!==void 0?a.marks:"";let h="";if(t.type==="mcq"&&a.opts&&a.opts.length){const d=t.optStyle==="en"?oe:R;if(h=`<div class="qp-opts" style="font-size:${o*.95}pt">`+a.opts.map((c,$)=>`<div>(${d[$]}) ${I(c)}</div>`).join("")+"</div>",a.mcqImg&&a.mcqImg.src){const c=a.mcqImg.align==="left"?"flex-start":a.mcqImg.align==="right"?"flex-end":"center";h+=`<div class="qp-img-wrap" style="display:flex;justify-content:${c}"><img src="${a.mcqImg.src}" style="width:${a.mcqImg.width||50}%" alt=""></div>`}}let m="";if(t.type!=="mcq"&&a.extra){const d=a.extra;if(d.img&&d.img.src){const c=d.img.align==="left"?"flex-start":d.img.align==="right"?"flex-end":"center";m+=`<div class="qp-img-wrap" style="display:flex;justify-content:${c}"><img src="${d.img.src}" style="width:${d.img.width||60}%" alt=""></div>`}if(d.tbl&&d.tbl.data){const c=d.tbl;let $="";for(let b=0;b<c.rows;b++){const f=b===0&&c.hasHeader?"th":"td",v=Array.from({length:c.cols},(N,M)=>`<${f}>${I(c.data[b]&&c.data[b][M]||"")}</${f}>`).join("");$+=`<tr>${v}</tr>`}m+=`<table class="qp-tbl" style="font-size:${o*.92}pt">${$}</table>`}if(d.dia&&d.dia.src){const c=d.dia.align==="left"?"flex-start":d.dia.align==="right"?"flex-end":"center";m+=`<div class="qp-img-wrap" style="display:flex;justify-content:${c}"><img src="${d.dia.src}" style="width:${d.dia.width||65}%" alt=""></div>`}if(d.ldia&&(d.ldia.src||d.ldia.labels&&d.ldia.labels.length)){const c=d.ldia,$=c.imgW||45,b=100-$-4,f=(c.labels||[]).map((v,N)=>{const M=qe(N,c.style),z=v.trim()?`<span style="border-bottom:1px solid #000;padding:0 4px;min-width:60px;display:inline-block">${I(v)}</span>`:'<span style="border-bottom:1px solid #000;display:inline-block;width:75%">&nbsp;</span>';return`<div style="display:flex;align-items:baseline;gap:5px;margin-bottom:${Math.max(3,o*.35)}px;font-size:${o*.92}pt">
              <span style="font-weight:700;min-width:20px;flex-shrink:0">${M})</span>
              <span style="border-bottom:1px dashed #666;width:18px;flex-shrink:0;display:inline-block;margin-bottom:2px"></span>
              ${z}
            </div>`}).join("");m+=`<div style="display:flex;align-items:center;gap:4%;margin:5px 0">
            ${c.src?`<div style="width:${$}%;flex-shrink:0"><img src="${c.src}" style="width:100%;height:auto;display:block" alt=""></div>`:""}
            <div style="width:${c.src?b:100}%">${f}</div>
          </div>`}}let g="";if(n.cfg.ansSpace&&t.type!=="mcq"){const d=t.type==="short"?15:t.type==="descriptive"?35:55,c=a.ansLines!==void 0&&a.ansLines!==""?+a.ansLines:t.ansLines!==void 0?+t.ansLines:d;c>0&&(g=`<div class="qp-ans-space" style="height:${c}mm"></div>`)}const k=document.createElement("div");return k.className="qp-q",k.style.fontSize=`${o}pt`,k.style.lineHeight=String(s),k.innerHTML=`<div class="qp-q-row">
        <span class="qp-qn">${x}.</span>
        <span class="qp-qt">${Qe(a.text,o)}</span>
        ${u!==""?`<span class="qp-qm">[${L(String(u))}]</span>`:""}
      </div>${h}${m}${g}`,l.appendChild(k),l}function Be(){ne();const{exam:t,cfg:a}=n,i=a.fs,o=a.lang!=="full-en",s=o?"বিষয়":"Subject",l=o?"শ্রেণী":"Class",p=o?"সময়":"Time",x=o?"পূর্ণমান":"Full Marks";let u="";t.headerLayout==="standard"?u=`
          <div class="qp-school" style="font-size:${i*1.32}pt">${I(t.title)}</div>
          <div class="qp-sub" style="font-size:${i*1.08}pt">${I(t.subject)}</div>
          ${t.class?`<div class="qp-Meta-center" style="font-size:${i*.95}pt">${l}: ${L(t.class)}</div>`:""}
          <div class="qp-meta" style="font-size:${i*.93}pt">
            <span>${p}: ${L(t.time)}</span><span>${x}: ${L(t.marks)}</span>
          </div>`:t.headerLayout==="split"?u=`
          <div class="qp-school" style="font-size:${i*1.28}pt">${I(t.title)}</div>
          <div class="qp-meta" style="font-size:${i*.95}pt">
            <span>${s}: ${I(t.subject)}</span><span>${l}: ${L(t.class)}</span>
          </div>
          <div class="qp-meta" style="font-size:${i*.93}pt">
            <span>${p}: ${L(t.time)}</span><span>${x}: ${L(t.marks)}</span>
          </div>`:t.headerLayout==="compact"?u=`
          <div class="qp-school" style="font-size:${i*1.18}pt">${I(t.title)} — ${I(t.subject)}</div>
          <div class="qp-meta" style="font-size:${i*.9}pt">
            <span>${l}: ${L(t.class)}</span><span>${p}: ${L(t.time)}</span><span>${x}: ${L(t.marks)}</span>
          </div>`:u=`
          <div class="qp-school" style="font-size:${i*1.22}pt">${I(t.title)}</div>
          <div class="qp-Meta-center" style="font-size:${i*.93}pt">${I(t.subject)} | ${L(t.class)} | ${p}: ${L(t.time)} | ${x}: ${L(t.marks)}</div>`,t.instructions&&(u+=`<div class="qp-instr" style="font-size:${i*.87}pt">${I(t.instructions)}</div>`);const h=document.createElement("div");return h.innerHTML=`<div class="qp-hdr b-${t.headerBox}">${u}</div><div class="qp-div d-${t.divider}"></div>`,h}function De(t){const{cfg:a}=n,i=a.fs,o=t.marksPerQ*t.answerAny,s=a.lang==="full-bn"||a.lang==="mixed"&&t.optStyle==="bn",l=s?B(t.marksPerQ):t.marksPerQ,p=s?B(t.answerAny):t.answerAny,x=s?B(o):o,u=document.createElement("div");return u.innerHTML=`<div class="qp-sec-hdr" style="font-size:${i*1.03}pt">${L(t.name)}</div>
        <div class="qp-sec-info" style="font-size:${i*.9}pt">
          ${t.info?I(t.info)+" ":""}[ ${l} × ${p} = ${x} ]
        </div>`,u}function $e(){const{cfg:t}=n,a=t.fs,i=t.lh,o=[];return o.push({el:Be()}),n.sections.forEach(s=>{if(!s.questions.length)return;o.push({el:De(s),isSecHdr:!0});let l=0,p=0;for(;p<s.questions.length;){const x=s.questions[p];x.orWithPrev||l++;const u=document.createElement("div");for(u.appendChild(we(s,x,l,a,i));p+1<s.questions.length&&s.questions[p+1].orWithPrev;){p++;const h=s.questions[p],m=t.lang==="full-en"?"OR":t.lang==="full-bn"?"অথবা":s.optStyle==="en"?"OR":"অথবা",g=document.createElement("div");g.className="qp-or",g.style.fontSize=`${a*.9}pt`,g.textContent=m,u.appendChild(g),u.appendChild(we(s,h,l,a,i))}o.push({el:u}),p++}}),o}function Fe(t,a){const i=3.7795275591,o=(t==="landscape"?297:210)*i,s=(t==="landscape"?210:297)*i;let l=1,p=1;return a===2?t==="landscape"?(l=2,p=1):(l=1,p=2):a===4&&(l=2,p=2),{cellW:o/l,cellH:s/p}}function fe(t,a){const o=n.cfg.pad*10*3.7795275591,{cellW:s,cellH:l}=Fe(t,a),p=s-o*2,x=l-o*2,u=16,h=document.createElement("div");h.className="qp-paper",h.style.cssText=`position:fixed;left:-9999px;top:0;width:${p}px;font-size:${n.cfg.fs}pt;line-height:${n.cfg.lh};visibility:hidden;`,q.appendChild(h);const m=$e(),g=[[]];let k=0;for(let d=0;d<m.length;d++){const{el:c,isSecHdr:$}=m[d];h.appendChild(c);const b=c.offsetHeight+3;let f=0;$&&d+1<m.length&&(h.appendChild(m[d+1].el),f=m[d+1].el.offsetHeight+3,h.removeChild(m[d+1].el));const v=x-u;k>0&&k+b+f>v&&(g.push([]),k=0),g[g.length-1].push(c),k+=b}return q.removeChild(h),g}function V(t,a,i,o,s){const l=document.createElement("div");l.className="qp-cell",l.style.cssText=`padding:${a};position:relative;box-sizing:border-box;display:flex;flex-direction:column;`,i&&l.insertAdjacentHTML("beforeend",i);const p=document.createElement("div");if(p.className="qp-paper",p.style.cssText=`font-size:${n.cfg.fs}pt;line-height:${n.cfg.lh};flex:1;`,t.forEach(x=>p.appendChild(x)),l.appendChild(p),s>1){const x=o===s,u=n.cfg.lang==="full-bn",h=u?`পৃষ্ঠা ${B(o)} / ${B(s)}`:`Page ${o} of ${s}`,m=x?u?"— সমাপ্ত —":"— END —":u?"[ পরের পৃষ্ঠা দেখুন / P.T.O. ]":"[ P.T.O. ]",g=document.createElement("div");g.style.cssText=`display:flex;justify-content:space-between;align-items:center;font-family:'Noto Serif Bengali','Times New Roman',serif;font-size:${n.cfg.fs*.78}pt;color:#444;border-top:0.5px solid #bbb;padding-top:2px;margin-top:3px;flex-shrink:0;`,g.innerHTML=`<span>${h}</span><span style="font-style:italic;font-weight:600">${m}</span>`,l.appendChild(g)}return l}function y(){const t=r("preview-vp");if(!t)return;const{cfg:a}=n,i=a.layout;let o=a.orient;o==="auto"&&(o=i===2?"landscape":"portrait");let s="dashed",l="1px";a.cut==="dotted"?s="dotted":a.cut==="solid"?s="solid":a.cut==="scissors"&&(s="dashed",l="1.5px");const p=`${a.pad}cm`,x=o==="landscape"?210:297,u=a.zoom,h=-(x*3.7795275591*(1-u)),m=a.wmSrc==="default"&&a.wmUnlocked&&a.wmDefaultData?a.wmDefaultData:a.wmSrc==="custom"&&a.wmCustomData?a.wmCustomData:"",g=m?`<div class="cell-wm" style="--wm-size:${a.wmSize}%;--wm-opacity:${a.wmOpacity}"><img src="${m}" alt=""></div>`:"";if(t.innerHTML="",i==="flow"){const f=$e(),v=document.createElement("div");v.className=`a4-sheet ${o} flow-mode`,v.style.transform=`scale(${u})`;const N=V(f.map(M=>M.el),p,g,1,1);v.appendChild(N),t.appendChild(v),r("pbar-info")&&(r("pbar-info").textContent=`Flow · ${o}`);try{localStorage.setItem("qp_maker_saved_state_v1",JSON.stringify({exam:n.exam,sections:n.sections}))}catch{}return}try{localStorage.setItem("qp_maker_saved_state_v1",JSON.stringify({exam:n.exam,sections:n.sections}))}catch{}const k=fe(o,i),d=k.length,c=f=>{const v=document.createElement("div");v.className=`a4-sheet ${o}`,v.style.cssText=`--cut-s:${s};--cut-w:${l};transform:scale(${u});margin-bottom:${h}px;`,a.cut==="scissors"&&i>1&&(i===2&&o==="portrait"?v.insertAdjacentHTML("beforeend",'<span class="cut-mark" style="top:calc(50% - 7px);left:3px">✂</span>'):i===2&&o==="landscape"?v.insertAdjacentHTML("beforeend",'<span class="cut-mark" style="left:calc(50% - 7px);top:3px">✂</span>'):i===4&&v.insertAdjacentHTML("beforeend",'<span class="cut-mark" style="top:calc(50% - 7px);left:3px">✂</span><span class="cut-mark" style="left:calc(50% - 7px);top:3px">✂</span>'));const N=document.createElement("div");return N.className=`sheet-grid g${i} ${o}`,f.forEach(M=>N.appendChild(M)),v.appendChild(N),v};let $=0;if(i===1)k.forEach((f,v)=>{const N=V(f,p,g,v+1,d);t.appendChild(c([N])),$++});else if(i===2){let f=k.slice();if(d===1){const v=V(f[0],p,g,1,1),N=V(f[0].map(M=>M.cloneNode(!0)),p,g,1,1);t.appendChild(c([v,N])),$=1}else{for(;f.length%4!==0;)f.push([]);const v=f.length,N=k.length,M=z=>{const te=f[z];return te&&te.length?V(te,p,g,z+1,N):V([],p,g,0,1)};for(let z=0;z<v/4;z++){const te=v-1-2*z,ce=2*z,Ye=2*z+1,Ve=v-2-2*z;t.appendChild(c([M(te),M(ce)])),t.appendChild(c([M(Ye),M(Ve)])),$+=2}}}else if(i===4)if(d===1){const f=Array.from({length:4},()=>V(k[0].map(v=>v.cloneNode(!0)),p,g,1,1));t.appendChild(c(f)),$=1}else{const f=k.slice();for(;f.length%4!==0;)f.push([]);for(let v=0;v<f.length;v+=4){const N=[0,1,2,3].map(M=>{const z=f[v+M];return z&&z.length?V(z,p,g,v+M+1,d):V([],p,g,0,1)});t.appendChild(c(N)),$++}}const b=d===1&&i>1?` (${i} copies)`:` (${d}p → ${$} sheet${$>1?"s":""})`;r("pbar-info")&&(r("pbar-info").textContent=`${i===1?"Mono":i===2?"Double":"Quad"} · ${o}${b}`)}function _e(){const t=n.cfg.layout==="flow"?1:n.cfg.layout;let a=n.cfg.orient;a==="auto"&&(a=t===2?"landscape":"portrait");let i=7,o=1.05,s=.4;e:for(let p=12;p>=7;p-=.5)for(let x=1.4;x>=1.05;x=Math.round((x-.05)*100)/100)for(let u=1;u>=.4;u=Math.round((u-.1)*10)/10)if(n.cfg.fs=p,n.cfg.lh=x,n.cfg.pad=u,fe(a,t).length===1){i=p,o=x,s=u;break e}n.cfg.fs=i,n.cfg.lh=o,n.cfg.pad=s,r("r-fs")&&(r("r-fs").value=i),r("v-fs")&&(r("v-fs").textContent=i+"pt"),r("r-lh")&&(r("r-lh").value=o),r("v-lh")&&(r("v-lh").textContent=o),r("r-pad")&&(r("r-pad").value=s),r("v-pad")&&(r("v-pad").textContent=s+"cm"),y();const l=fe(a,t);P(l.length===1?`Auto-fit: 1 page (${i}pt)`:`Fit into ${l.length} pages at min size (7pt)`,l.length===1?"":"warn")}async function We(){window.JSZip||(P("Loading JSZip library...","warn"),await W("qp-jszip-js","/joy/libs/jszip.min.js"));const a=window.JSZip;if(!a){P("JSZip not loaded.","err");return}ne();const{exam:i,cfg:o}=n,s=k=>String(k||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/\[(CHEM|EQ|SYM|SUB|SUP):([^\]]*)\]/g,"$2");let l="";l+=`<text:p text:style-name="Title">${s(i.title)}</text:p>`,l+=`<text:p text:style-name="Sub">${s(i.subject)} — ${s(i.class)}</text:p>`,l+=`<text:p text:style-name="Meta">সময়: ${s(i.time)}     পূর্ণমান: ${s(i.marks)}</text:p>`,i.instructions&&(l+=`<text:p text:style-name="Instr">${s(i.instructions)}</text:p>`),l+='<text:p text:style-name="HR">────────────────────────────────────────────────</text:p>',n.sections.forEach(k=>{if(!k.questions.length)return;const d=k.marksPerQ*k.answerAny,c=o.lang==="full-bn"||o.lang==="mixed"&&k.optStyle==="bn";l+=`<text:p text:style-name="SecH">${s(k.name)}</text:p>`,l+=`<text:p text:style-name="SecI">${s(k.info)} [${c?B(k.marksPerQ):k.marksPerQ} × ${c?B(k.answerAny):k.answerAny} = ${c?B(d):d}]</text:p>`;let $=0;k.questions.forEach(b=>{b.orWithPrev?l+='<text:p text:style-name="Or">— অথবা / OR —</text:p>':$++;const f=c?B($):$,v=b.marks||k.marksPerQ;if(l+=`<text:p text:style-name="Q">${f}. ${s(b.text)}   [${s(String(v))}]</text:p>`,k.type==="mcq"&&b.opts.length){const N=k.optStyle==="en"?oe:R;l+=`<text:p text:style-name="Opts">${b.opts.map((M,z)=>`(${N[z]}) ${s(M)}`).join("     ")}</text:p>`}})});const p=`<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" office:version="1.2">
  <office:automatic-styles>
    <style:style style:name="Title" style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-bottom="2mm"/><style:text-properties fo:font-size="${o.fs*1.3}pt" fo:font-weight="bold"/></style:style>
    <style:style style:name="Sub"   style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-bottom="1.5mm"/><style:text-properties fo:font-size="${o.fs*1.05}pt" fo:font-weight="bold"/></style:style>
    <style:style style:name="Meta"  style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-bottom="1.5mm"/><style:text-properties fo:font-size="${o.fs}pt" fo:font-weight="bold"/></style:style>
    <style:style style:name="Instr" style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-bottom="2mm"/><style:text-properties fo:font-size="${o.fs*.9}pt" fo:font-style="italic"/></style:style>
    <style:style style:name="HR"    style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-bottom="3mm"/><style:text-properties fo:font-size="8pt"/></style:style>
    <style:style style:name="SecH"  style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-top="4mm" fo:margin-bottom="1mm" fo:background-color="#eeeeee"/><style:text-properties fo:font-size="${o.fs}pt" fo:font-weight="bold"/></style:style>
    <style:style style:name="SecI"  style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-bottom="2mm"/><style:text-properties fo:font-size="${o.fs*.9}pt" fo:font-style="italic"/></style:style>
    <style:style style:name="Q"     style:family="paragraph"><style:paragraph-properties fo:margin-bottom="1.5mm"/><style:text-properties fo:font-size="${o.fs}pt"/></style:style>
    <style:style style:name="Opts"  style:family="paragraph"><style:paragraph-properties fo:margin-left="6mm" fo:margin-bottom="2mm"/><style:text-properties fo:font-size="${o.fs*.93}pt"/></style:style>
    <style:style style:name="Or"    style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-top="1mm" fo:margin-bottom="1mm"/><style:text-properties fo:font-size="${o.fs*.9}pt" fo:font-weight="bold" fo:font-style="italic"/></style:style>
  </office:automatic-styles>
  <office:body><office:text>${l}</office:text></office:body>
</office:document-content>`,x=`<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" office:version="1.2">
  <office:automatic-styles>
    <style:page-layout style:name="pm1">
      <style:page-layout-properties fo:page-width="210mm" fo:page-height="297mm"
        fo:margin-top="${o.pad}cm" fo:margin-bottom="${o.pad}cm"
        fo:margin-left="${o.pad}cm" fo:margin-right="${o.pad}cm"/>
    </style:page-layout>
  </office:automatic-styles>
  <office:master-styles><style:master-page style:name="Standard" style:page-layout-name="pm1"/></office:master-styles>
</office:document-styles>`,u=`<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2">
  <manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.text"/>
  <manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>
  <manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/>
</manifest:manifest>`,h=new a;h.file("mimetype","application/vnd.oasis.opendocument.text",{compression:"STORE"}),h.file("content.xml",p),h.file("styles.xml",x),h.folder("META-INF").file("manifest.xml",u);const m=await h.generateAsync({type:"blob",mimeType:"application/vnd.oasis.opendocument.text"}),g=document.createElement("a");g.href=URL.createObjectURL(m),g.download=`${i.subject||"question_paper"}.odt`,g.click(),URL.revokeObjectURL(g.href),P("ODT downloaded!")}const D=r("secs"),je=t=>{var p,x,u,h,m,g,k;const i=t.target.closest("[data-act]");if(!i)return;const o=i.dataset.act,s=+(i.dataset.si||0),l=+(i.dataset.qi||0);if(o==="toggle-card"){if(t.target.closest('[data-act="del-sec"]'))return;(p=i.closest(".acard"))==null||p.classList.toggle("open")}else if(o==="add-sec"){const d=n.sections.length;n.sections.push({id:Date.now(),name:n.cfg.lang==="full-en"?Ae[d]||`Section ${d+1}`:me[d]||`বিভাগ ${d+1}`,type:"short",marksPerQ:2,answerAny:5,optStyle:n.cfg.lang==="full-en"?"en":"bn",info:n.cfg.lang==="full-en"?"Answer the following questions:":"নিম্নলিখিত প্রশ্নগুলির উত্তর দাও:",questions:[]}),w(),y()}else if(o==="del-sec"){if(t.stopPropagation(),n.sections.length<=1){P("At least 1 section required!","err");return}n.sections.splice(s,1),w(),y()}else if(o==="add-q"){const d=n.sections[s];d.questions.push({id:Date.now()+Math.random(),text:"",opts:d.type==="mcq"?["","","",""]:[],orWithPrev:!1,marks:""}),w(),y(),setTimeout(()=>{var $;const c=($=r("secs"))==null?void 0:$.querySelectorAll(`.qcard[data-si="${s}"] textarea`);c&&c.length&&c[c.length-1].focus()},40)}else if(o==="del-q"){const d=n.sections[s],c=d.questions[l];c&&(c.text&&String(c.text).trim()||c.mcqImg||c.extra||Array.isArray(c.opts)&&c.opts.some(b=>!!(b&&b.trim()))||d.questions.length>1)&&(Ke({source:"qp-maker",sectionName:d.name||`Section ${s+1}`,paperTitle:((x=n.exam)==null?void 0:x.title)||"Question Paper",previewText:c.text||"Question with diagram/options",questionType:String(d.type||"short").toUpperCase(),payload:c}),P("Question moved to Recycle Bin (7d)")),(u=d.questions[l+1])!=null&&u.orWithPrev&&(d.questions[l+1].orWithPrev=!1),d.questions.splice(l,1),w(),y()}else if(o==="toggle-or"){const d=n.sections[s].questions[l];d.orWithPrev=!d.orWithPrev,w(),y(),P(d.orWithPrev?"Linked as OR (অথবা)!":"OR unlinked")}else if(o==="unlink-or")n.sections[s].questions[l].orWithPrev=!1,w(),y();else if(o==="or-mode")U&&U.secIdx===s?(U=null,Y=null):(U={secIdx:s},Y=null,P("Click 1st question, then 2nd question to link as OR","warn")),w();else if(o==="or-pick"&&U&&U.secIdx===s){if(t.target.tagName==="INPUT"||t.target.tagName==="TEXTAREA"||t.target.tagName==="BUTTON")return;if(Y===null)Y=l,P(`Q${l+1} selected — now click the next question to link as OR`),w();else{const d=l;d===Y+1?(n.sections[s].questions[d].orWithPrev=!0,P("Questions linked with অথবা / OR!")):Y===d+1?(n.sections[s].questions[Y].orWithPrev=!0,P("Questions linked with অথবা / OR!")):P("Select two consecutive questions!","err"),U=null,Y=null,w(),y()}}else if(o==="mcqimg-add")ie(d=>{n.sections[s].questions[l].mcqImg={src:d,width:50,align:"center"},w(),y()});else if(o==="mcqimg-del")delete n.sections[s].questions[l].mcqImg,w(),y();else if(o==="x-img"){const d=n.sections[s].questions[l];d.extra=d.extra||{},d.extra.img?w():ie(c=>{d.extra.img={src:c,width:60},w(),y()})}else if(o==="x-img-del")(h=n.sections[s].questions[l].extra)==null||delete h.img,w(),y();else if(o==="img-pick")ie(d=>{var $;const c=n.sections[s].questions[l];c.extra=c.extra||{},c.extra.img={...c.extra.img||{},src:d,width:(($=c.extra.img)==null?void 0:$.width)||60},w(),y()});else if(o==="x-tbl"){const d=n.sections[s].questions[l];d.extra=d.extra||{},d.extra.tbl||(d.extra.tbl={rows:3,cols:3,hasHeader:!0,data:[["","",""],["","",""],["","",""]]}),w(),y()}else if(o==="x-tbl-del")(m=n.sections[s].questions[l].extra)==null||delete m.tbl,w(),y();else if(o==="tbl-r+"){const d=n.sections[s].questions[l].extra.tbl;d.rows++,d.data.push(Array(d.cols).fill("")),w(),y()}else if(o==="tbl-r-"){const d=n.sections[s].questions[l].extra.tbl;d.rows>1&&(d.rows--,d.data.pop(),w(),y())}else if(o==="tbl-c+"){const d=n.sections[s].questions[l].extra.tbl;d.cols++,d.data.forEach(c=>c.push("")),w(),y()}else if(o==="tbl-c-"){const d=n.sections[s].questions[l].extra.tbl;d.cols>1&&(d.cols--,d.data.forEach(c=>c.pop()),w(),y())}else if(o==="x-dia"||o==="dia-open"){const d=n.sections[s].questions[l];d.extra=d.extra||{},d.extra.dia=d.extra.dia||{src:"",width:65},Ee(s,l)}else if(o==="x-dia-del")(g=n.sections[s].questions[l].extra)==null||delete g.dia,w(),y();else if(o==="x-ldia"){const d=n.sections[s].questions[l];d.extra=d.extra||{},d.extra.ldia||(d.extra.ldia={src:"",imgW:45,style:"num",labels:["","","",""]}),w(),y()}else if(o==="x-ldia-del")(k=n.sections[s].questions[l].extra)==null||delete k.ldia,w(),y();else if(o==="ldia-img")ie(d=>{const c=n.sections[s].questions[l].extra.ldia;c.src=d,w(),y()});else if(o==="ldia-draw"){const d=n.sections[s].questions[l];d.extra=d.extra||{},d.extra.ldia=d.extra.ldia||{src:"",imgW:45,style:"num",labels:["","","",""]},Ee(s,l,"ldia")}else if(o==="ldia-lbl-add")n.sections[s].questions[l].extra.ldia.labels.push(""),w(),y();else if(o==="ldia-lbl-del"){const d=+(i.dataset.li||0);n.sections[s].questions[l].extra.ldia.labels.splice(d,1),w(),y()}},Se=t=>{var p;const a=t.target,i=a.dataset.act,o=+(a.dataset.si||0),s=+(a.dataset.qi||0);if(!i)return;const l=n.sections[o];if(i==="sec-name"){l.name=a.value;const x=(p=a.closest(".acard"))==null?void 0:p.querySelector(".sec-badge");x&&(x.textContent=a.value)}else if(i==="sec-type")l.type=a.value,l.type==="mcq"&&l.questions.forEach(x=>{for(;x.opts.length<4;)x.opts.push("")}),w();else if(i==="sec-opt")l.optStyle=a.value,w();else if(i==="sec-mpq")l.marksPerQ=parseFloat(a.value)||1,w();else if(i==="sec-any")l.answerAny=parseInt(a.value)||1,w();else if(i==="sec-info")l.info=a.value;else if(i==="sec-lines")l.ansLines=parseInt(a.value)||0;else if(i==="q-text")l.questions[s].text=a.value;else if(i==="q-marks")l.questions[s].marks=a.value;else if(i==="q-lines")l.questions[s].ansLines=a.value===""?"":parseInt(a.value)||0;else if(i==="q-opt")l.questions[s].opts[+(a.dataset.oi||0)]=a.value;else if(i==="mcqimg-w")l.questions[s].mcqImg.width=+a.value;else if(i==="mcqimg-align")l.questions[s].mcqImg.align=a.value;else if(i==="img-w")l.questions[s].extra.img.width=+a.value;else if(i==="img-align")l.questions[s].extra.img.align=a.value;else if(i==="dia-w")l.questions[s].extra.dia.width=+a.value;else if(i==="dia-align")l.questions[s].extra.dia.align=a.value;else if(i==="tbl-cell"){const x=+(a.dataset.r||0),u=+(a.dataset.c||0);l.questions[s].extra.tbl.data[x][u]=a.value}else i==="tbl-hdr"?(l.questions[s].extra.tbl.hasHeader=a.checked,w()):i==="ldia-lbl"?l.questions[s].extra.ldia.labels[+(a.dataset.li||0)]=a.value:i==="ldia-style"?(l.questions[s].extra.ldia.style=a.value,w()):i==="ldia-w"&&(l.questions[s].extra.ldia.imgW=+a.value);y()};D==null||D.addEventListener("click",je),D==null||D.addEventListener("input",Se);function ie(t){const a=document.createElement("input");a.type="file",a.accept="image/*",a.onchange=()=>{var s;const i=(s=a.files)==null?void 0:s[0];if(!i)return;const o=new FileReader;o.onload=l=>{var p;return t((p=l.target)==null?void 0:p.result)},o.readAsDataURL(i)},a.click()}let xe=null,F="pen",ge=!1,J=0,G=0,ue=null;const T=r("dia-canvas"),j=T==null?void 0:T.getContext("2d");function Ee(t,a,i="dia"){var s,l,p;if(xe={si:t,qi:a,key:i},!j||!T)return;j.fillStyle="#fff",j.fillRect(0,0,T.width,T.height);const o=(l=(s=n.sections[t].questions[a].extra)==null?void 0:s[i])==null?void 0:l.src;if(o){const x=new Image;x.onload=()=>j.drawImage(x,0,0),x.src=o}(p=r("dia-modal"))==null||p.classList.add("open")}const be=t=>{const a=T.getBoundingClientRect(),i=T.width/a.width,o=T.height/a.height;return[(t.clientX-a.left)*i,(t.clientY-a.top)*o]};function Ue(t,a,i,o,s){const p=Math.atan2(s-i,o-a);t.beginPath(),t.moveTo(a,i),t.lineTo(o,s),t.lineTo(o-10*Math.cos(p-Math.PI/6),s-10*Math.sin(p-Math.PI/6)),t.moveTo(o,s),t.lineTo(o-10*Math.cos(p+Math.PI/6),s-10*Math.sin(p+Math.PI/6)),t.stroke()}T&&j&&(T.onpointerdown=t=>{var a,i,o,s,l;if(F==="text"){const[p,x]=be(t),u=prompt("Enter label text:");u&&(j.fillStyle=((a=r("dia-color"))==null?void 0:a.value)||"#000",j.font=`${12+ +((((i=r("dia-size"))==null?void 0:i.value)||2)*2)}px sans-serif`,j.fillText(u,p,x));return}ge=!0,[J,G]=be(t),ue=j.getImageData(0,0,T.width,T.height),j.strokeStyle=F==="eraser"?"#fff":((o=r("dia-color"))==null?void 0:o.value)||"#000",j.lineWidth=F==="eraser"?+(((s=r("dia-size"))==null?void 0:s.value)||2)*6:+(((l=r("dia-size"))==null?void 0:l.value)||2),j.lineCap="round",j.lineJoin="round",(F==="pen"||F==="eraser")&&(j.beginPath(),j.moveTo(J,G))},T.onpointermove=t=>{if(!ge)return;const[a,i]=be(t);if(F==="pen"||F==="eraser")j.lineTo(a,i),j.stroke();else if(ue)if(j.putImageData(ue,0,0),j.beginPath(),F==="line")j.moveTo(J,G),j.lineTo(a,i),j.stroke();else if(F==="rect")j.strokeRect(J,G,a-J,i-G);else if(F==="circle"){const o=Math.abs(a-J)/2,s=Math.abs(i-G)/2;j.ellipse((J+a)/2,(G+i)/2,o,s,0,0,Math.PI*2),j.stroke()}else F==="arrow"&&Ue(j,J,G,a,i)},T.onpointerup=()=>{ge=!1}),(Me=r("dia-toolbar"))==null||Me.addEventListener("click",t=>{const a=t.target.closest("[data-dtool]");a&&(F=a.dataset.dtool||"pen",q.querySelectorAll("[data-dtool]").forEach(i=>i.classList.toggle("active",i===a)))}),r("dia-clear")&&(r("dia-clear").onclick=()=>{!j||!T||(j.fillStyle="#fff",j.fillRect(0,0,T.width,T.height))}),r("dia-img-load")&&(r("dia-img-load").onclick=()=>ie(t=>{const a=new Image;a.onload=()=>{if(!j||!T)return;j.fillStyle="#fff",j.fillRect(0,0,T.width,T.height);const i=Math.min(T.width/a.width,T.height/a.height);j.drawImage(a,(T.width-a.width*i)/2,(T.height-a.height*i)/2,a.width*i,a.height*i)},a.src=t})),r("dia-cancel")&&(r("dia-cancel").onclick=()=>{var t;return(t=r("dia-modal"))==null?void 0:t.classList.remove("open")}),r("dia-save")&&(r("dia-save").onclick=()=>{var s;if(!xe||!T)return;const{si:t,qi:a,key:i}=xe,o=n.sections[t].questions[a];o.extra=o.extra||{},o.extra[i]={...o.extra[i]||{},src:T.toDataURL("image/png")},i==="dia"&&!o.extra.dia.width&&(o.extra.dia.width=65),(s=r("dia-modal"))==null||s.classList.remove("open"),w(),y(),P("Diagram saved!")}),["ei-title","ei-sub","ei-cls","ei-time","ei-marks","ei-instr","ei-hlayout","ei-hbox","ei-div"].forEach(t=>{var a;(a=r(t))==null||a.addEventListener("input",()=>{ne(),y()})}),r("ei-head")&&(r("ei-head").onclick=()=>{var t;return(t=r("ei-card"))==null?void 0:t.classList.toggle("open")}),r("btn-settings")&&(r("btn-settings").onclick=()=>{var t,a;(t=r("settings-panel"))==null||t.classList.toggle("open"),(a=r("btn-settings"))==null||a.classList.toggle("active")}),r("r-fs")&&(r("r-fs").oninput=t=>{n.cfg.fs=+t.target.value,r("v-fs")&&(r("v-fs").textContent=n.cfg.fs+"pt"),y()}),r("r-lh")&&(r("r-lh").oninput=t=>{n.cfg.lh=+t.target.value,r("v-lh")&&(r("v-lh").textContent=n.cfg.lh),y()}),r("r-pad")&&(r("r-pad").oninput=t=>{n.cfg.pad=+t.target.value,r("v-pad")&&(r("v-pad").textContent=n.cfg.pad+"cm"),y()});const he=(t,a,i)=>{var o;(o=r(t))==null||o.addEventListener("click",s=>{const l=s.target.closest(".seg-btn");l&&(r(t).querySelectorAll(".seg-btn").forEach(p=>p.classList.remove("active")),l.classList.add("active"),n.cfg[a]=l.dataset.v,i&&i(),y())})};he("seg-orient","orient"),he("seg-cut","cut"),he("seg-lang","lang",()=>w()),q.querySelectorAll(".lchip").forEach(t=>{t.onclick=()=>{q.querySelectorAll(".lchip").forEach(i=>i.classList.remove("active")),t.classList.add("active");const a=t.dataset.l;n.cfg.layout=a==="flow"?"flow":+(a||1),y()}}),r("z-in")&&(r("z-in").onclick=()=>{n.cfg.zoom=Math.min(1.3,+(n.cfg.zoom+.08).toFixed(2)),r("zlabel")&&(r("zlabel").textContent=Math.round(n.cfg.zoom*100)+"%"),y()}),r("z-out")&&(r("z-out").onclick=()=>{n.cfg.zoom=Math.max(.35,+(n.cfg.zoom-.08).toFixed(2)),r("zlabel")&&(r("zlabel").textContent=Math.round(n.cfg.zoom*100)+"%"),y()}),r("r-wmo")&&(r("r-wmo").oninput=t=>{n.cfg.wmOpacity=+t.target.value/100,r("v-wmo")&&(r("v-wmo").textContent=t.target.value+"%"),y()}),r("r-wms")&&(r("r-wms").oninput=t=>{n.cfg.wmSize=+t.target.value,r("v-wms")&&(r("v-wms").textContent=t.target.value+"%"),y()});function de(t){var a;(a=r("seg-wm"))==null||a.querySelectorAll(".seg-btn").forEach(i=>i.classList.toggle("active",i.dataset.v===t))}(Pe=r("seg-wm"))==null||Pe.addEventListener("click",t=>{var o;const a=t.target.closest(".seg-btn");if(!a)return;const i=a.dataset.v||"none";if(i==="custom"){r("wm-code-wrap")&&(r("wm-code-wrap").style.display="none"),(o=r("wm-file"))==null||o.click();return}if(i==="default"){de("default"),n.cfg.wmUnlocked&&n.cfg.wmDefaultData?(n.cfg.wmSrc="default",r("wm-code-wrap")&&(r("wm-code-wrap").style.display="none"),y()):(r("wm-code-wrap")&&(r("wm-code-wrap").style.display="flex"),setTimeout(()=>{var s;return(s=r("wm-code-inp"))==null?void 0:s.focus()},50));return}r("wm-code-wrap")&&(r("wm-code-wrap").style.display="none"),de("none"),n.cfg.wmSrc="none",y()});async function Ne(){var o;const t=(((o=r("wm-code-inp"))==null?void 0:o.value)||"").trim(),{unlockDefaultWatermark:a}=await Je(async()=>{const{unlockDefaultWatermark:s}=await import("./watermarkVault-BrX-3t0N.js");return{unlockDefaultWatermark:s}},[]),i=await a(t);i?(n.cfg.wmUnlocked=!0,n.cfg.wmDefaultData=i,n.cfg.wmSrc="default",r("wm-code-wrap")&&(r("wm-code-wrap").style.display="none"),r("wm-code-inp")&&(r("wm-code-inp").value=""),de("default"),y(),P("Watermark enabled!")):(P("Wrong code!","err"),r("wm-code-inp")&&(r("wm-code-inp").value="",r("wm-code-inp").focus()))}r("wm-code-ok")&&(r("wm-code-ok").onclick=Ne),r("wm-code-inp")&&(r("wm-code-inp").onkeydown=t=>{t.key==="Enter"&&Ne()}),r("wm-file")&&(r("wm-file").onchange=t=>{var o;const a=(o=t.target.files)==null?void 0:o[0];if(!a)return;const i=new FileReader;i.onload=s=>{var l;n.cfg.wmCustomData=(l=s.target)==null?void 0:l.result,n.cfg.wmSrc="custom",de("custom"),y(),P("Custom watermark loaded!")},i.readAsDataURL(a),t.target.value=""}),r("btn-import-toggle")&&(r("btn-import-toggle").onclick=()=>{var t,a;(t=r("import-drawer"))==null||t.classList.toggle("open"),(a=r("btn-import-toggle"))==null||a.classList.toggle("active")}),r("btn-demo")&&(r("btn-demo").onclick=()=>le(ze)),q.querySelectorAll(".dtab").forEach(t=>{t.onclick=()=>{var a;q.querySelectorAll(".dtab").forEach(i=>i.classList.remove("active")),q.querySelectorAll(".dtab-pane").forEach(i=>i.classList.remove("active")),t.classList.add("active"),(a=r(`dpane-${t.dataset.tab}`))==null||a.classList.add("active")}}),r("btn-parse-paste")&&(r("btn-parse-paste").onclick=()=>{var t;return le(((t=r("qpf-paste"))==null?void 0:t.value)||"")}),r("btn-clear-paste")&&(r("btn-clear-paste").onclick=()=>{r("qpf-paste")&&(r("qpf-paste").value="")});const Z=r("drop-zone"),ve=r("qpf-file");Z&&ve&&(Z.onclick=()=>ve.click(),Z.ondragover=t=>{t.preventDefault(),Z.classList.add("drag")},Z.ondragleave=()=>Z.classList.remove("drag"),Z.ondrop=t=>{var a;t.preventDefault(),Z.classList.remove("drag"),(a=t.dataTransfer)!=null&&a.files[0]&&Ce(t.dataTransfer.files[0])},ve.onchange=t=>{t.target.files[0]&&Ce(t.target.files[0])});function Ce(t){if(!t)return;const a=new FileReader;a.onload=i=>{var o;return le((o=i.target)==null?void 0:o.result)},a.readAsText(t,"UTF-8")}r("btn-prompt-img")&&(r("btn-prompt-img").onclick=()=>navigator.clipboard.writeText(Oe).then(()=>P("Image OCR Prompt copied!"))),r("btn-prompt-txt")&&(r("btn-prompt-txt").onclick=()=>navigator.clipboard.writeText(nt).then(()=>P("Text convert Prompt copied!"))),r("btn-copy-prompt")&&(r("btn-copy-prompt").onclick=()=>navigator.clipboard.writeText(Oe).then(()=>P("AI Prompt copied!"))),r("btn-autofit")&&(r("btn-autofit").onclick=_e),r("btn-ans-space")&&(r("btn-ans-space").onclick=()=>{var t;n.cfg.ansSpace=!n.cfg.ansSpace,(t=r("btn-ans-space"))==null||t.classList.toggle("active",n.cfg.ansSpace),r("btn-ans-space")&&(r("btn-ans-space").textContent=`📝 Ans Space: ${n.cfg.ansSpace?"ON":"OFF"}`),w(),y()});const Te=()=>window.print();r("btn-print")&&(r("btn-print").onclick=Te),r("btn-print2")&&(r("btn-print2").onclick=Te),r("btn-odt")&&(r("btn-odt").onclick=We),r("btn-qpf-dl")&&(r("btn-qpf-dl").onclick=()=>{const t=new Blob([Ie()],{type:"text/plain;charset=utf-8"}),a=document.createElement("a");a.href=URL.createObjectURL(t),a.download=`${n.exam.subject||"paper"}.qpf`,a.click(),URL.revokeObjectURL(a.href),P(".qpf saved!")}),r("btn-guide")&&(r("btn-guide").onclick=()=>{var t,a,i,o;(t=r("info"))==null||t.classList.remove("open"),(a=r("btn-info"))==null||a.classList.remove("active"),(i=r("guide"))==null||i.classList.toggle("open"),(o=r("btn-guide"))==null||o.classList.toggle("active")}),r("btn-guide-close")&&(r("btn-guide-close").onclick=()=>{var t,a;(t=r("guide"))==null||t.classList.remove("open"),(a=r("btn-guide"))==null||a.classList.remove("active")}),r("btn-info")&&(r("btn-info").onclick=()=>{var t,a,i,o;(t=r("guide"))==null||t.classList.remove("open"),(a=r("btn-guide"))==null||a.classList.remove("active"),(i=r("info"))==null||i.classList.toggle("open"),(o=r("btn-info"))==null||o.classList.toggle("active")}),r("btn-info-close")&&(r("btn-info-close").onclick=()=>{var t,a;(t=r("info"))==null||t.classList.remove("open"),(a=r("btn-info"))==null||a.classList.remove("active")}),r("btn-theme")&&(r("btn-theme").onclick=()=>{const t=q.classList.toggle("light-mode");r("btn-theme")&&(r("btn-theme").textContent=t?"🌙 Dark":"☀️ Light")});const X=r("resize-handle"),ye=r("sidebar");if(X&&ye){let t=0,a=0;X.onpointerdown=i=>{t=i.clientX,a=ye.offsetWidth,X.classList.add("dragging"),X.setPointerCapture(i.pointerId),X.onpointermove=o=>{const s=Math.min(Math.max(a+o.clientX-t,280),window.innerWidth*.7);ye.style.width=s+"px"},X.onpointerup=()=>{X.classList.remove("dragging"),X.onpointermove=null,X.onpointerup=null}}}return A.current=t=>{if(!n.sections||n.sections.length===0)return;const a=n.sections.find(o=>o.name===t.sectionName)||n.sections[0],i={...JSON.parse(JSON.stringify(t.payload)),id:Date.now()+Math.random(),orWithPrev:!1};a.questions.push(i),w(),y(),P("Question restored from Recycle Bin!")},Promise.all([W("qp-katex-js","/joy/libs/katex.min.js"),W("qp-jszip-js","/joy/libs/jszip.min.js")]).then(()=>{try{const t=localStorage.getItem("qp_maker_saved_state_v1");if(t){const a=JSON.parse(t);if(a&&a.exam&&Array.isArray(a.sections)&&a.sections.length>0){n.exam={...n.exam,...a.exam},n.sections=a.sections,ke(),w(),y();return}}}catch{}le(ze)}),()=>{D==null||D.removeEventListener("click",je),D==null||D.removeEventListener("input",Se)}},[]),e.jsxs("div",{ref:E,className:`qp-maker-root ${S==="preview"?"mobile-preview-mode":""}`,children:[e.jsx("style",{children:st}),e.jsxs("div",{id:"topbar",children:[e.jsxs("button",{className:"tbtn",onClick:()=>H("/"),title:"Back to Main Homepage",children:["← ",e.jsx("span",{className:"qp-desktop-only",children:"Home"})]}),e.jsx("div",{className:"vdiv"}),e.jsxs("div",{className:"brand",children:[e.jsx("div",{className:"brand-dot"}),e.jsxs("span",{children:["প্রশ্নপত্র ",e.jsx("em",{children:"Maker"})]})]}),e.jsx("div",{className:"vdiv"}),e.jsx("div",{id:"paper-badge",children:"বার্ষিক পরীক্ষা - ২০২৫"}),e.jsx("div",{className:"spacer"}),e.jsxs("div",{className:"qp-mobile-only",style:{display:"inline-flex",background:"var(--surface2)",border:"1px solid var(--border)",borderRadius:"6px",padding:"2px",gap:"2px"},children:[e.jsx("button",{type:"button",onClick:()=>C("edit"),style:{padding:"3px 8px",borderRadius:"4px",fontSize:"0.72rem",fontWeight:700,border:"none",cursor:"pointer",background:S==="edit"?"var(--accent)":"transparent",color:S==="edit"?"#fff":"var(--text2)"},children:"Edit"}),e.jsx("button",{type:"button",onClick:()=>C("preview"),style:{padding:"3px 8px",borderRadius:"4px",fontSize:"0.72rem",fontWeight:700,border:"none",cursor:"pointer",background:S==="preview"?"var(--accent)":"transparent",color:S==="preview"?"#fff":"var(--text2)"},children:"Preview"})]}),e.jsx("button",{className:"tbtn qp-desktop-only",id:"btn-info",children:"ℹ Info"}),e.jsx("button",{className:"tbtn qp-desktop-only",id:"btn-guide",children:"📖 Guide"}),e.jsx("button",{className:"tbtn qp-desktop-only",id:"btn-theme",title:"Toggle dark / light mode",children:"☀️ Light"}),e.jsx("button",{className:"tbtn qp-desktop-only",id:"btn-autofit",title:"Auto-shrink font to fit 1 page",children:"⚡ Auto-fit"}),e.jsx("button",{className:"tbtn qp-desktop-only",id:"btn-ans-space",title:"Toggle blank answer lines after questions",children:"📝 Ans Space: OFF"}),e.jsxs("button",{type:"button",className:"tbtn qp-desktop-only",onClick:()=>ae(!0),title:"Deleted Questions Recycle Bin (7-Day Recovery)",children:["🗑 Bin",_>0?` (${_})`:""]}),e.jsx("button",{className:"tbtn qp-desktop-only",id:"btn-settings",children:"⚙ Settings"}),e.jsxs("button",{className:"tbtn primary",id:"btn-print",children:["🖨 ",e.jsx("span",{className:"qp-desktop-only",children:"Print /"})," PDF"]}),e.jsxs("button",{type:"button",className:"tbtn qp-mobile-only",onClick:()=>O(q=>!q),title:"More Tools",style:{position:"relative",padding:"4px 9px",fontWeight:800},children:["⋮",_>0&&e.jsx("span",{style:{position:"absolute",top:"-4px",right:"-4px",width:"14px",height:"14px",borderRadius:"50%",background:"var(--orange)",color:"#fff",fontSize:"9px",display:"flex",alignItems:"center",justifyContent:"center"},children:_>9?"9+":_})]})]}),Q&&e.jsx("div",{className:"qp-mobile-only",onClick:()=>O(!1),style:{position:"fixed",inset:0,zIndex:9998,background:"rgba(0,0,0,0.6)",display:"flex",flexDirection:"column",justifyContent:"flex-end"},children:e.jsxs("div",{onClick:q=>q.stopPropagation(),style:{background:"var(--surface)",borderTop:"1px solid var(--border)",borderRadius:"18px 18px 0 0",padding:"14px",display:"flex",flexDirection:"column",gap:"8px"},children:[e.jsxs("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",paddingBottom:"8px",borderBottom:"1px solid var(--border)"},children:[e.jsx("span",{style:{fontSize:"0.78rem",fontWeight:800,color:"var(--text)"},children:"QP Studio Quick Tools"}),e.jsx("button",{type:"button",className:"tbtn",onClick:()=>O(!1),children:"✕"})]}),e.jsx("button",{type:"button",className:"tbtn",style:{justifyContent:"flex-start",padding:"9px 12px"},onClick:()=>{var q;O(!1),C("preview"),(q=document.getElementById("btn-autofit"))==null||q.click()},children:"⚡ Auto-fit to 1 Page"}),e.jsx("button",{type:"button",className:"tbtn",style:{justifyContent:"flex-start",padding:"9px 12px"},onClick:()=>{var q;O(!1),(q=document.getElementById("btn-ans-space"))==null||q.click()},children:"📝 Toggle Answer Space Lines"}),e.jsx("button",{type:"button",className:"tbtn",style:{justifyContent:"flex-start",padding:"9px 12px"},onClick:()=>{var q;O(!1),C("preview"),(q=document.getElementById("btn-settings"))==null||q.click()},children:"⚙ Paper & Layout Settings"}),e.jsxs("button",{type:"button",className:"tbtn",style:{justifyContent:"space-between",padding:"9px 12px"},onClick:()=>{O(!1),ae(!0)},children:[e.jsx("span",{children:"🗑 Recycle Bin (7-Day Recovery)"}),e.jsx("span",{style:{background:"var(--orange)",color:"#fff",borderRadius:"999px",padding:"1px 7px",fontSize:"0.7rem",fontWeight:800},children:_})]}),e.jsx("button",{type:"button",className:"tbtn",style:{justifyContent:"flex-start",padding:"9px 12px"},onClick:()=>{var q;O(!1),(q=document.getElementById("btn-theme"))==null||q.click()},children:"☀️ / 🌙 Toggle Light / Dark Theme"}),e.jsxs("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px"},children:[e.jsx("button",{type:"button",className:"tbtn",style:{justifyContent:"center",padding:"9px 10px"},onClick:()=>{var q;O(!1),(q=document.getElementById("btn-guide"))==null||q.click()},children:"📖 Math Guide"}),e.jsx("button",{type:"button",className:"tbtn",style:{justifyContent:"center",padding:"9px 10px"},onClick:()=>{var q;O(!1),(q=document.getElementById("btn-info"))==null||q.click()},children:"ℹ Info"})]})]})}),e.jsxs("div",{id:"workspace",children:[e.jsxs("div",{id:"sidebar",children:[e.jsxs("div",{id:"import-strip",children:[e.jsx("span",{className:"strip-label",children:"QPF"}),e.jsx("button",{className:"sbtn accent",id:"btn-import-toggle",children:"📥 Import QPF"}),e.jsx("button",{className:"sbtn green",id:"btn-demo",children:"✨ Demo"}),e.jsx("button",{className:"sbtn",id:"btn-copy-prompt",style:{marginLeft:"auto"},children:"🤖 AI Prompt"})]}),e.jsx("div",{id:"import-drawer",children:e.jsxs("div",{className:"drawer-inner",children:[e.jsxs("div",{className:"drawer-tabs",children:[e.jsx("button",{className:"dtab active","data-tab":"paste",children:"📋 Paste QPF Text"}),e.jsx("button",{className:"dtab","data-tab":"file",children:"📂 Upload .qpf / .txt"}),e.jsx("button",{className:"dtab","data-tab":"prompt",children:"🤖 Get AI Prompt"})]}),e.jsxs("div",{className:"dtab-pane active",id:"dpane-paste",children:[e.jsx("textarea",{id:"qpf-paste",placeholder:`Paste QPF format text here...

Supports [EQ:\\frac{৩}{৪}], $\\frac{লব}{হর}$, [CHEM:H2O], [SYM:ohm]`}),e.jsxs("div",{className:"drawer-actions",children:[e.jsx("button",{className:"sbtn accent",id:"btn-parse-paste",style:{flex:1,justifyContent:"center",padding:"6px"},children:"⚡ Load into Editor"}),e.jsx("button",{className:"sbtn",id:"btn-clear-paste",children:"Clear"})]})]}),e.jsx("div",{className:"dtab-pane",id:"dpane-file",children:e.jsxs("div",{className:"drop-zone",id:"drop-zone",children:["📂 Drop ",e.jsx("strong",{children:".qpf"})," or ",e.jsx("strong",{children:".txt"})," file here, or click to browse",e.jsx("input",{type:"file",id:"qpf-file",accept:".qpf,.txt",style:{display:"none"}})]})}),e.jsxs("div",{className:"dtab-pane",id:"dpane-prompt",children:[e.jsxs("p",{style:{fontSize:"0.74rem",color:"var(--text2)",marginBottom:"7px",lineHeight:1.5},children:["Copy this prompt → paste into ",e.jsx("strong",{children:"ChatGPT / Gemini / Claude"})," along with an image or text of any question paper → paste the AI output back in the ",e.jsx("em",{children:"Paste QPF"})," tab!"]}),e.jsxs("div",{style:{display:"flex",gap:"6px"},children:[e.jsx("button",{className:"sbtn accent",id:"btn-prompt-img",style:{flex:1,justifyContent:"center",padding:"6px"},children:"📋 Copy Prompt (for Image / Photo)"}),e.jsx("button",{className:"sbtn green",id:"btn-prompt-txt",style:{flex:1,justifyContent:"center",padding:"6px"},children:"📋 Copy Prompt (for Raw Text)"})]})]})]})}),e.jsxs("div",{id:"sidebar-scroll",children:[e.jsxs("div",{className:"acard open",id:"ei-card",children:[e.jsxs("div",{className:"acard-head",id:"ei-head",children:[e.jsx("span",{className:"acard-icon",children:"📋"}),e.jsx("span",{className:"acard-title",children:"Exam Info (পরীক্ষার তথ্য)"}),e.jsx("span",{className:"acard-meta",id:"ei-meta",children:"ভৌতবিজ্ঞান"}),e.jsx("span",{className:"acard-chev",children:"▾"})]}),e.jsxs("div",{className:"acard-body",children:[e.jsx("div",{className:"fg",children:e.jsxs("div",{className:"fl",children:[e.jsx("label",{children:"Exam Title / পরীক্ষার নাম"}),e.jsx("input",{type:"text",id:"ei-title",defaultValue:"বার্ষিক পরীক্ষা - ২০২৫"})]})}),e.jsxs("div",{className:"fg c2",children:[e.jsxs("div",{className:"fl",children:[e.jsx("label",{children:"Subject / বিষয়"}),e.jsx("input",{type:"text",id:"ei-sub",defaultValue:"ভৌতবিজ্ঞান"})]}),e.jsxs("div",{className:"fl",children:[e.jsx("label",{children:"Class / শ্রেণী"}),e.jsx("input",{type:"text",id:"ei-cls",defaultValue:"দশম শ্রেণী"})]})]}),e.jsxs("div",{className:"fg c2",children:[e.jsxs("div",{className:"fl",children:[e.jsx("label",{children:"Time / সময়"}),e.jsx("input",{type:"text",id:"ei-time",defaultValue:"৩ ঘণ্টা ১৫ মিনিট"})]}),e.jsxs("div",{className:"fl",children:[e.jsx("label",{children:"Full Marks / পূর্ণমান"}),e.jsx("input",{type:"text",id:"ei-marks",defaultValue:"৯০"})]})]}),e.jsx("div",{className:"fg",children:e.jsxs("div",{className:"fl",children:[e.jsx("label",{children:"Instructions / নির্দেশিকা"}),e.jsx("textarea",{id:"ei-instr",rows:2,defaultValue:"সমস্ত প্রশ্নের উত্তর দাও। ডানদিকের সংখ্যা পূর্ণমান নির্দেশ করে।"})]})}),e.jsxs("div",{className:"fg c3",children:[e.jsxs("div",{className:"fl",children:[e.jsx("label",{children:"Header Layout"}),e.jsxs("select",{id:"ei-hlayout",defaultValue:"standard",children:[e.jsx("option",{value:"standard",children:"Standard"}),e.jsx("option",{value:"split",children:"Split"}),e.jsx("option",{value:"compact",children:"Compact"}),e.jsx("option",{value:"minimal",children:"Minimal"})]})]}),e.jsxs("div",{className:"fl",children:[e.jsx("label",{children:"Header Box"}),e.jsxs("select",{id:"ei-hbox",defaultValue:"double",children:[e.jsx("option",{value:"none",children:"None"}),e.jsx("option",{value:"single",children:"Single"}),e.jsx("option",{value:"double",children:"Double"}),e.jsx("option",{value:"rounded",children:"Rounded"}),e.jsx("option",{value:"bottom",children:"Bottom Line"})]})]}),e.jsxs("div",{className:"fl",children:[e.jsx("label",{children:"Divider"}),e.jsxs("select",{id:"ei-div",defaultValue:"double",children:[e.jsx("option",{value:"solid",children:"Solid"}),e.jsx("option",{value:"double",children:"Double"}),e.jsx("option",{value:"dashed",children:"Dashed"}),e.jsx("option",{value:"none",children:"None"})]})]})]})]})]}),e.jsx("div",{id:"secs"})]}),e.jsxs("div",{id:"export-bar",children:[e.jsx("button",{className:"ebtn odt",id:"btn-odt",children:"📄 .odt (LibreOffice)"}),e.jsx("button",{className:"ebtn qpf",id:"btn-qpf-dl",children:"💾 Save .qpf"}),e.jsx("button",{className:"ebtn pdf",id:"btn-print2",children:"🖨 Print / PDF"})]})]}),e.jsx("div",{id:"resize-handle",title:"Drag to resize sidebar"}),e.jsxs("div",{id:"right-col",children:[e.jsx("div",{id:"settings-panel",children:e.jsxs("div",{className:"sp-inner",children:[e.jsxs("div",{className:"sp-group",children:[e.jsxs("div",{className:"sp-label",children:["Font Size ",e.jsx("span",{id:"v-fs",children:"10.5pt"})]}),e.jsx("input",{type:"range",id:"r-fs",min:"7",max:"15",step:"0.5",defaultValue:"10.5"})]}),e.jsxs("div",{className:"sp-group",children:[e.jsxs("div",{className:"sp-label",children:["Line Spacing ",e.jsx("span",{id:"v-lh",children:"1.38"})]}),e.jsx("input",{type:"range",id:"r-lh",min:"0.8",max:"1.75",step:"0.02",defaultValue:"1.38"})]}),e.jsxs("div",{className:"sp-group",children:[e.jsxs("div",{className:"sp-label",children:["Page Margin ",e.jsx("span",{id:"v-pad",children:"0.9cm"})]}),e.jsx("input",{type:"range",id:"r-pad",min:"0",max:"2.5",step:"0.05",defaultValue:"0.9"})]}),e.jsxs("div",{className:"sp-group",children:[e.jsx("div",{className:"sp-label",children:"Orientation"}),e.jsxs("div",{className:"seg",id:"seg-orient",children:[e.jsx("button",{className:"seg-btn active","data-v":"auto",children:"Auto"}),e.jsx("button",{className:"seg-btn","data-v":"portrait",children:"Portrait"}),e.jsx("button",{className:"seg-btn","data-v":"landscape",children:"Landscape"})]})]}),e.jsxs("div",{className:"sp-group",children:[e.jsx("div",{className:"sp-label",children:"Cut Line Style"}),e.jsxs("div",{className:"seg",id:"seg-cut",children:[e.jsx("button",{className:"seg-btn","data-v":"dotted",children:"···"}),e.jsx("button",{className:"seg-btn active","data-v":"dashed",children:"- -"}),e.jsx("button",{className:"seg-btn","data-v":"solid",children:"───"}),e.jsx("button",{className:"seg-btn","data-v":"scissors",children:"✂"})]})]}),e.jsxs("div",{className:"sp-group",children:[e.jsxs("div",{className:"sp-label",children:["Watermark Opacity ",e.jsx("span",{id:"v-wmo",children:"8%"})]}),e.jsx("input",{type:"range",id:"r-wmo",min:"0",max:"35",step:"1",defaultValue:"8"})]}),e.jsxs("div",{className:"sp-group",children:[e.jsxs("div",{className:"sp-label",children:["Watermark Size ",e.jsx("span",{id:"v-wms",children:"55%"})]}),e.jsx("input",{type:"range",id:"r-wms",min:"20",max:"90",step:"5",defaultValue:"55"})]}),e.jsxs("div",{className:"sp-group",children:[e.jsx("div",{className:"sp-label",children:"Watermark"}),e.jsxs("div",{className:"seg",id:"seg-wm",children:[e.jsx("button",{className:"seg-btn active","data-v":"none",children:"None"}),e.jsx("button",{className:"seg-btn","data-v":"default",children:"🔒 Default"}),e.jsx("button",{className:"seg-btn","data-v":"custom",children:"📂 Custom"})]}),e.jsxs("div",{id:"wm-code-wrap",style:{display:"none",marginTop:"5px",gap:"4px",alignItems:"center"},children:[e.jsx("input",{type:"password",id:"wm-code-inp",placeholder:"Enter secret code…",style:{fontSize:"0.73rem",padding:"3px 7px",flex:1}}),e.jsx("button",{className:"sbtn accent",id:"wm-code-ok",style:{padding:"3px 9px"},children:"Unlock"})]}),e.jsx("input",{type:"file",id:"wm-file",accept:".svg,.png,.jpg,.jpeg,.webp",style:{display:"none"}})]}),e.jsxs("div",{className:"sp-group",children:[e.jsx("div",{className:"sp-label",children:"Paper Language"}),e.jsxs("div",{className:"seg",id:"seg-lang",children:[e.jsx("button",{className:"seg-btn","data-v":"full-bn",title:"সব সংখ্যা বাংলায় (১, ২, ৩)",children:"পূর্ণ বাংলা"}),e.jsx("button",{className:"seg-btn active","data-v":"mixed",title:"বাংলা ও ইংরেজি মিশ্রিত",children:"Mixed"}),e.jsx("button",{className:"seg-btn","data-v":"full-en",title:"All numbers & labels in English",children:"Full English"})]})]})]})}),e.jsxs("div",{id:"preview",children:[e.jsxs("div",{id:"preview-bar",children:[e.jsx("span",{className:"pbar-label",children:"Copies / Sheet:"}),e.jsx("button",{className:"lchip active","data-l":"1",children:"Mono (1/pg)"}),e.jsx("button",{className:"lchip","data-l":"2",children:"Double (2/pg)"}),e.jsx("button",{className:"lchip","data-l":"4",children:"Quad (4/pg)"}),e.jsx("button",{className:"lchip","data-l":"flow",children:"Flow"}),e.jsx("div",{className:"spacer"}),e.jsx("span",{id:"pbar-info",style:{fontSize:"0.7rem",color:"var(--text3)"}}),e.jsx("div",{className:"vdiv"}),e.jsx("button",{className:"zbtn",id:"z-out",children:"−"}),e.jsx("span",{id:"zlabel",children:"72%"}),e.jsx("button",{className:"zbtn",id:"z-in",children:"+"})]}),e.jsx("div",{id:"preview-vp"})]})]})]}),e.jsx("div",{id:"dia-modal",children:e.jsxs("div",{id:"dia-box",children:[e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"},children:[e.jsx("strong",{style:{fontSize:"0.88rem"},children:"✏ Draw / Upload Diagram"}),e.jsx("button",{className:"ibtn del",id:"dia-cancel",children:"✕ Close"})]}),e.jsxs("div",{id:"dia-toolbar",children:[e.jsx("button",{className:"dtool active","data-dtool":"pen",children:"✏ Free"}),e.jsx("button",{className:"dtool","data-dtool":"line",children:"╱ Line"}),e.jsx("button",{className:"dtool","data-dtool":"rect",children:"▭ Rect"}),e.jsx("button",{className:"dtool","data-dtool":"circle",children:"◯ Circle"}),e.jsx("button",{className:"dtool","data-dtool":"arrow",children:"→ Arrow"}),e.jsx("button",{className:"dtool","data-dtool":"text",children:"T Text"}),e.jsx("button",{className:"dtool","data-dtool":"eraser",children:"⌫ Erase"}),e.jsx("input",{type:"color",id:"dia-color",defaultValue:"#000000",title:"Stroke color",style:{width:"28px",height:"26px",padding:"1px",borderRadius:"4px",cursor:"pointer"}}),e.jsxs("select",{id:"dia-size",defaultValue:"2",style:{width:"auto",fontSize:"0.72rem",padding:"3px 6px"},children:[e.jsx("option",{value:"1.5",children:"Thin"}),e.jsx("option",{value:"2",children:"Normal"}),e.jsx("option",{value:"3.5",children:"Thick"})]}),e.jsx("button",{className:"dtool",id:"dia-clear",style:{marginLeft:"auto",color:"var(--red)"},children:"🗑 Clear"}),e.jsx("button",{className:"dtool",id:"dia-img-load",children:"📂 Load Image"})]}),e.jsx("canvas",{id:"dia-canvas",width:548,height:320}),e.jsx("div",{style:{display:"flex",gap:"8px",justifyContent:"flex-end"},children:e.jsx("button",{className:"sbtn accent",id:"dia-save",style:{padding:"6px 18px"},children:"✓ Insert Diagram"})})]})}),e.jsxs("div",{id:"info",children:[e.jsxs("div",{className:"g-head",children:[e.jsx("h3",{children:"ℹ সম্পূর্ণ ব্যবহার নির্দেশিকা"}),e.jsx("button",{className:"ibtn",id:"btn-info-close",children:"✕"})]}),e.jsxs("div",{className:"g-body",children:[e.jsx("h4",{children:"১. প্রশ্নপত্র তৈরি করার দুটি উপায়"}),e.jsxs("p",{children:[e.jsx("strong",{children:"উপায় ক — সরাসরি টাইপ করুন:"})," বামদিকের প্যানেলে ",e.jsx("em",{children:"Exam Info"})," কার্ডে পরীক্ষার নাম, বিষয়, শ্রেণী, সময় ও পূর্ণমান লিখুন। তারপর প্রতিটি ",e.jsx("em",{children:"Section"}),"-এ ",e.jsx("code",{children:"+ Add Question"})," বোতামে ক্লিক করে প্রশ্ন যোগ করুন।"]}),e.jsxs("p",{style:{marginTop:"5px"},children:[e.jsx("strong",{children:"উপায় খ — AI দিয়ে ছবি/টেক্সট থেকে অটো-ইম্পোর্ট:"}),e.jsx("br",{}),"১. উপরে ",e.jsx("code",{children:"📥 Import QPF"})," → ",e.jsx("code",{children:"🤖 Get AI Prompt"})," ট্যাবে যান।",e.jsx("br",{}),"২. প্রম্পট কপি করে ChatGPT / Gemini-তে প্রশ্নপত্রের ছবি সহ পেস্ট করুন।",e.jsx("br",{}),"৩. AI যে QPF টেক্সট দেবে সেটি কপি করে ",e.jsx("code",{children:"📋 Paste QPF Text"})," বক্সে পেস্ট করে ",e.jsx("code",{children:"⚡ Load into Editor"})," চাপুন।"]}),e.jsx("h4",{children:"২. বাংলা ও ইংরেজি ভগ্নাংশ এবং গণিত (Bilingual Math & LaTeX)"}),e.jsx("p",{children:"প্রশ্ন বা অপশনে বাংলা ও ইংরেজি উভয় ভাষাতেই ভগ্নাংশ, ভাগ ও সমীকরণ লেখা যায়:"}),e.jsx("pre",{children:`বাংলা ভগ্নাংশ (LaTeX):  $\\frac{লব}{হর}$ বা [EQ:\\frac{৩}{৪}]
সহজ ভগ্নাংশ (Auto):    ৩/৪ বা লব/হর বা [EQ:১২/৫]
ভাগ ও গুণ:             [EQ:১২ \\div ৪ = ৩] বা $\\frac{৩}{৪} \\div \\frac{৯}{১৬}$
দ্বিঘাত সমীকরণ:       [EQ:x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}]
রাসায়নিক সংকেত:     [CHEM:H2SO4], [CHEM:6CO2 + 6H2O -> C6H12O6 + 6O2]`}),e.jsx("h4",{children:"৩. অথবা (OR) প্রশ্ন যুক্ত করার নিয়ম"}),e.jsxs("p",{children:["যেকোনো প্রশ্নের ডানদিকে ",e.jsx("code",{children:"অথবা"})," বোতামে ক্লিক করলেই প্রশ্নটি আগের প্রশ্নের সাথে ",e.jsx("em",{children:"— অথবা / OR —"})," হিসেবে যুক্ত হয়ে যাবে।"]}),e.jsx("h4",{children:"৪. প্রশ্নের ভেতরে ভাগ নম্বর (Sub-part Marks)"}),e.jsxs("p",{children:["প্রশ্নের শেষে বন্ধনীর মধ্যে যোগ আকারে নম্বর লিখলে যেমন ",e.jsx("code",{children:"(1+3+1)"})," বা ",e.jsx("code",{children:"(2+3)"})," — সেটি স্বয়ংক্রিয়ভাবে প্রশ্নের ডানদিকে চলে যাবে।"]})]})]}),e.jsxs("div",{id:"guide",children:[e.jsxs("div",{className:"g-head",children:[e.jsx("h3",{children:"📖 QPF Format & Bilingual Math Reference"}),e.jsx("button",{className:"ibtn",id:"btn-guide-close",children:"✕"})]}),e.jsxs("div",{className:"g-body",children:[e.jsx("h4",{children:"1. Bilingual Math & Fractions (বাংলা ও ইংরেজি গণিত)"}),e.jsxs("p",{children:["Write equations using either ",e.jsx("code",{children:"[EQ:...]"})," or standard ",e.jsx("code",{children:"$...$"})," / ",e.jsx("code",{children:"$$...$$"})," LaTeX. Bengali numerals (",e.jsx("code",{children:"০-৯"}),") and Bengali words (",e.jsx("code",{children:"লব/হর"}),") inside fractions and roots are automatically preserved without breaking Bengali conjuncts (যুক্তাক্ষর):"]}),e.jsx("pre",{children:`[EQ:\\frac{৩}{৪}]         →  ৩/৪ (stacked fraction)
$\\frac{লব}{হর}$          →  লব/হর (stacked fraction)
[EQ:১২ \\div ৪ = ৩]      →  ১২ ÷ ৪ = ৩
$\\sqrt{২৫} = ৫$          →  √২৫ = ৫
[EQ:E = mc^2]            →  E = mc²
[EQ:\\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}]`}),e.jsx("h4",{children:"2. Chemistry Formulas — [CHEM:...]"}),e.jsx("pre",{children:`[CHEM:H2O]          →  H₂O
[CHEM:H2SO4]        →  H₂SO₄
[CHEM:Ca(OH)2]      →  Ca(OH)₂
[CHEM:SO4^2-]       →  SO₄²⁻
[CHEM:2H2 + O2 -> 2H2O]   →  2H₂ + O₂ → 2H₂O`}),e.jsx("h4",{children:"3. Symbols — [SYM:...]"}),e.jsxs("p",{children:[e.jsx("code",{children:"[SYM:deg]"})," °   ",e.jsx("code",{children:"[SYM:celsius]"})," °C   ",e.jsx("code",{children:"[SYM:ohm]"})," Ω   ",e.jsx("code",{children:"[SYM:micro]"})," μ  "," ",e.jsx("code",{children:"[SYM:alpha]"})," α   ",e.jsx("code",{children:"[SYM:beta]"})," β   ",e.jsx("code",{children:"[SYM:pi]"})," π   ",e.jsx("code",{children:"[SYM:pm]"})," ±  "," ",e.jsx("code",{children:"[SYM:times]"})," ×   ",e.jsx("code",{children:"[SYM:div]"})," ÷"]}),e.jsx("h4",{children:"4. Subscript & Superscript"}),e.jsxs("p",{children:[e.jsx("code",{children:"x[SUP:2]"})," → x²  |  ",e.jsx("code",{children:"H[SUB:2]O"})," → H₂O"]})]})]}),e.jsx("div",{id:"toasts"}),e.jsx(Ze,{isOpen:pe,onClose:()=>ae(!1),source:"qp-maker",studioLabel:"প্রশ্নপত্র Maker (QP Studio)",onRestoreItem:q=>{var W;return(W=A.current)==null?void 0:W.call(A,q)}})]})}export{mt as default};
