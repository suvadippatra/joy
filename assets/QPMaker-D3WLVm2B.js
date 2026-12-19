import{b as tt,r as _,j as e}from"./index-C7jaMI1o.js";import{g as Re,s as at,R as ot,m as rt}from"./RecycleBinModal-DlyPHoBf.js";import{W as it}from"./WatermarkPasswordModal-BmWVoLtb.js";import{h as st,l as nt,d as lt,s as dt,a as ct}from"./watermarkTemplateCache-Ci8gzLKU.js";import"./trash-2-BZ7AEHoP.js";import"./rotate-ccw-B5wjI7Jz.js";import"./eye-off-DVpjD6ke.js";import"./eye-BUpQacLp.js";const pt={0:"₀",1:"₁",2:"₂",3:"₃",4:"₄",5:"₅",6:"₆",7:"₇",8:"₈",9:"₉","০":"₀","১":"₁","২":"₂","৩":"₃","৪":"₄","৫":"₅","৬":"₆","৭":"₇","৮":"₈","৯":"₉","+":"₊","-":"₋","=":"₌","(":"₍",")":"₎"},mt={0:"⁰",1:"¹",2:"²",3:"³",4:"⁴",5:"⁵",6:"⁶",7:"⁷",8:"⁸",9:"⁹","০":"⁰","১":"¹","২":"²","৩":"³","৪":"⁴","৫":"⁵","৬":"⁶","৭":"⁷","৮":"⁸","৯":"⁹","+":"⁺","-":"⁻","=":"⁼","(":"⁽",")":"⁾",n:"ⁿ"},ft={alpha:"α",beta:"β",gamma:"γ",delta:"δ",Delta:"Δ",theta:"θ",lambda:"λ",mu:"μ",pi:"π",sigma:"σ",Sigma:"Σ",omega:"ω",Omega:"Ω",phi:"φ",psi:"ψ",rho:"ρ",tau:"τ",epsilon:"ε",deg:"°",degree:"°",pm:"±",mp:"∓",times:"×",div:"÷",cdot:"·",neq:"≠",leq:"≤",geq:"≥",approx:"≈",equiv:"≡",prop:"∝",inf:"∞",infty:"∞",sqrt:"√",cbrt:"∛",int:"∫",sum:"∑",prod:"∏",partial:"∂",nabla:"∇",forall:"∀",exists:"∃",in:"∈",notin:"∉",subset:"⊂",union:"∪",cap:"∩",and:"∧",or:"∨",not:"¬",implies:"⇒",iff:"⇔",to:"→",gets:"←",up:"↑",down:"↓",lr:"↔",rev:"⇌",hbar:"ℏ",angstrom:"Å",micro:"μ",ohm:"Ω",celsius:"°C",fahrenheit:"°F",kelvin:"K"};function te(I){return String(I??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function xt(I){let E=I.trim();return E=E.replace(/<->|<=>/g," ⇌ ").replace(/->/g," → ").replace(/\^(\d*[+-]|\+|\-)/g,(A,S)=>S.split("").map(C=>mt[C]||C).join("")),E=E.replace(/([A-Za-z\)\]])(\d+)/g,(A,S,C)=>S+C.split("").map(z=>pt[z]||z).join("")),`<span class="tok-chem">${te(E)}</span>`}function ut(I){let E=I.trim();if(!E)return"";E=E.replace(/÷/g," \\div ").replace(/×/g," \\times ").replace(/±/g," \\pm ").replace(/≠/g," \\neq ").replace(/≤/g," \\leq ").replace(/≥/g," \\geq ").replace(/≈/g," \\approx ").replace(/∞/g," \\infty "),E=E.replace(/(^|[^\\a-zA-Z0-9\u0980-\u09FF\/])([\u0980-\u09FFa-zA-Z0-9]+)\s*\/\s*([\u0980-\u09FFa-zA-Z0-9]+)(?=$|[^\/a-zA-Z0-9\u0980-\u09FF])/g,(S,C,z,B)=>`${C}\\frac{${z}}{${B}}`);const A=[];return E=E.replace(/\\(?:text|mathrm|textbf|textit)\s*\{[^{}]*\}/g,S=>(A.push(S),`@@PROTECTED_TEXT_${A.length-1}@@`)),E=E.replace(/[\u0980-\u09FF]+(?:\s+[\u0980-\u09FF]+)*/g,S=>`\\text{${S}}`),E=E.replace(/@@PROTECTED_TEXT_(\d+)@@/g,(S,C)=>A[Number(C)]||""),E}function ne(I,E=!1){const A=ut(I),S=window.katex;if(S&&typeof S.renderToString=="function")try{const z=S.renderToString(A,{throwOnError:!1,displayMode:E,strict:!1,trust:!0});return`<span class="tok-eq${E?" tok-eq-block":""}">${z}</span>`}catch{}let C=te(I.trim());return C=C.replace(/\\frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g,'<span class="qp-inline-frac"><span class="qp-frac-num">$1</span><span class="qp-frac-den">$2</span></span>'),C=C.replace(/([\u0980-\u09FFa-zA-Z0-9]+)\s*\/\s*([\u0980-\u09FFa-zA-Z0-9]+)/g,'<span class="qp-inline-frac"><span class="qp-frac-num">$1</span><span class="qp-frac-den">$2</span></span>'),C=C.replace(/\\div\b/g,"÷").replace(/\\times\b/g,"×").replace(/\\pm\b/g,"±").replace(/\\sqrt\s*\{([^{}]+)\}/g,"√($1)"),`<span class="tok-eq">${C}</span>`}function gt(I){if(!I)return"";const E=String(I),A=/\[(EQ|FRAC|CHEM|SYM|SUB|SUP):([\s\S]*?)\]|\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\$([^$\n]+?)\$|\\\(([\s\S]+?)\\\)|(\\frac\s*\{[^{}]+\}\s*\{[^{}]+\}|\\sqrt\s*(?:\[[^\]]+\])?\s*\{[^{}]+\})|((?:[\u09E6-\u09EF]+|[\u0980-\u09FF]{1,12})\s*\/\s*(?:[\u09E6-\u09EF]+|[\u0980-\u09FF]{1,12}))/g;let S="",C=0,z;for(;(z=A.exec(E))!==null;){z.index>C&&(S+=te(E.slice(C,z.index)));const[,B,H,le,oe,de,re,Y,ce]=z;if(B){const b=H.trim();if(B==="EQ"||B==="FRAC")S+=ne(b,!1);else if(B==="CHEM")S+=xt(b);else if(B==="SYM"){const F=ft[b]||b;S+=`<span class="tok-sym">${te(F)}</span>`}else B==="SUB"?S+=`<sub>${te(b)}</sub>`:B==="SUP"&&(S+=`<sup>${te(b)}</sup>`)}else if(le!==void 0||oe!==void 0){const b=(le??oe).trim();S+=ne(b,!0)}else if(de!==void 0||re!==void 0){const b=(de??re).trim();S+=ne(b,!1)}else Y!==void 0?S+=ne(Y.trim(),!1):ce!==void 0&&(S+=ne(ce.trim(),!1));C=A.lastIndex}return C<E.length&&(S+=te(E.slice(C))),S}const bt=`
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
.qp-maker-root #settings-panel.open { max-height: 460px; overflow-y: auto; }
.qp-maker-root .sp-inner { padding: 12px 16px; display: grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr)); gap: 10px 16px; align-items: end; }
.qp-maker-root .sp-group { display: flex; flex-direction: column; gap: 4px; }
.qp-maker-root #wm-source-group { grid-column: 1 / -1; }
@media (min-width: 760px) {
  .qp-maker-root #wm-source-group { grid-column: span 2; }
}
.qp-maker-root .sp-label { font-size: 0.67rem; font-weight: 700; color: var(--text3); text-transform: uppercase; letter-spacing: 0.05em; display: flex; justify-content: space-between; }
.qp-maker-root .sp-label span { color: var(--accent); font-family: 'JetBrains Mono', monospace; }
.qp-maker-root input[type=range] { width: 100%; accent-color: var(--accent); cursor: pointer; padding: 0; border: none; background: transparent; }
.qp-maker-root .seg { display: flex; border: 1px solid var(--border); border-radius: 5px; overflow: hidden; flex-wrap: wrap; }
.qp-maker-root .seg-btn {
  flex: 1 1 auto; padding: 5px 6px; font-size: 0.7rem; font-weight: 600; text-align: center;
  cursor: pointer; background: var(--bg); color: var(--text2); border: none;
  border-right: 1px solid var(--border); font-family: inherit; transition: all 0.12s; white-space: nowrap;
}
.qp-maker-root .seg-btn:last-child { border-right: none; }
.qp-maker-root .seg-btn.active { background: var(--accent); color: #fff; }
.qp-maker-root #wm-actions-row {
  display: none; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 6px;
}
.qp-maker-root .wm-action-btn {
  padding: 4px 9px; border-radius: 5px; font-size: 0.7rem; font-weight: 600;
  cursor: pointer; border: 1px solid var(--border2); background: var(--surface2);
  color: var(--text); font-family: inherit; transition: all 0.13s; white-space: nowrap;
}
.qp-maker-root .wm-action-btn:hover { border-color: var(--accent); color: var(--accent); }
.qp-maker-root .wm-action-btn.save { background: rgba(45,212,160,0.12); border-color: rgba(45,212,160,0.4); color: var(--green); }
.qp-maker-root .wm-action-btn.danger { background: rgba(247,95,95,0.1); border-color: rgba(247,95,95,0.35); color: var(--red); }
.qp-maker-root .wm-status-note { font-size: 0.69rem; color: var(--text2); }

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
`,Ie=`@EXAM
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
`,He=`You are an expert OCR engine for Indian school exam papers (Bengali, English, Hindi, Sanskrit, Science, Math).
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
--- END FORMAT ---`,ht=`Convert the following raw question paper text into QPF v1.1 format.

RULES:
- Chemical formulas → [CHEM:H2O], [CHEM:H2SO4], [CHEM:CO2], reactions: [CHEM:A + B -> C]
- Math/Physics equations & fractions (Bengali or English) → [EQ:\\frac{a}{b}], [EQ:\\frac{৩}{৪}], $\\frac{লব}{হর}$, [EQ:x^2], [EQ:\\sqrt{x}]
- Symbols → [SYM:deg], [SYM:ohm], [SYM:alpha], [SYM:pi], [SYM:pm], [SYM:times], [SYM:neq], [SYM:leq], [SYM:geq]
- Subscript/superscript → [SUB:n], [SUP:2+]
- OR questions → put @OR on its own line between the two questions
- Keep original language intact. Output ONLY raw QPF text, no markdown fences.

PASTE YOUR RAW QUESTIONS BELOW THIS LINE:
-----------------------------------------
`;function Et(){const I=tt(),E=_.useRef(null),A=_.useRef(null),S=_.useRef(null),[C,z]=_.useState("edit"),[B,H]=_.useState(!1),[le,oe]=_.useState(!1),[de,re]=_.useState(!1),[Y,ce]=_.useState(()=>Re("qp-maker").length);return _.useEffect(()=>{const b=()=>ce(Re("qp-maker").length);return b(),at(b)},[]),_.useEffect(()=>{var ze,Ae;const b=E.current;if(!b)return;if(!document.getElementById("qp-katex-css")){const a=document.createElement("link");a.id="qp-katex-css",a.rel="stylesheet",a.href="/joy/libs/katex.min.css",document.head.appendChild(a)}const F=(a,t)=>new Promise(o=>{if(document.getElementById(a)){o();return}const r=document.createElement("script");r.id=a,r.src=t,r.onload=()=>o(),r.onerror=()=>o(),document.head.appendChild(r)}),U=a=>String(a).replace(/[0-9]/g,t=>"০১২৩৪৫৬৭৮৯"[+t]),pe=["ক","খ","গ","ঘ","ঙ","চ","ছ","জ","ঝ","ঞ"],ue=["a","b","c","d","e","f","g","h","i","j"],ge=["বিভাগ 'ক'","বিভাগ 'খ'","বিভাগ 'গ'","বিভাগ 'ঘ'","বিভাগ 'ঙ'","বিভাগ 'চ'","বিভাগ 'ছ'","বিভাগ 'জ'","বিভাগ 'ঝ'","বিভাগ 'ঞ'"],Qe=["Section 'A'","Section 'B'","Section 'C'","Section 'D'","Section 'E'","Section 'F'","Section 'G'","Section 'H'","Section 'I'","Section 'J'"];let s={exam:{title:"বার্ষিক পরীক্ষা - ২০২৫",subject:"ভৌতবিজ্ঞান",class:"দশম শ্রেণী",time:"৩ ঘণ্টা ১৫ মিনিট",marks:"৯০",instructions:"সমস্ত প্রশ্নের উত্তর দাও। ডানদিকের সংখ্যা পূর্ণমান নির্দেশ করে।",headerLayout:"standard",headerBox:"double",divider:"double"},cfg:{fs:10.5,lh:1.38,pad:.9,orient:"auto",cut:"dashed",layout:1,zoom:.72,wmOpacity:.08,wmSize:55,wmSrc:"none",wmCustomData:"",wmCustomName:"",wmSavedData:"",wmSavedName:"",wmDefaultData:"",wmUnlocked:!1,ansSpace:!1,lang:"mixed"},sections:[]},V=null,X=null;const i=a=>b.querySelector(`#${a}`),L=a=>te(a),R=a=>gt(a);function N(a,t=""){const o=i("toasts");if(!o)return;const r=document.createElement("div");r.className="toast"+(t?" "+t:""),r.textContent=a,o.appendChild(r),setTimeout(()=>r.remove(),3400)}function me(){var a,t,o,r,n,l,c,f,g;s.exam.title=((a=i("ei-title"))==null?void 0:a.value)||"",s.exam.subject=((t=i("ei-sub"))==null?void 0:t.value)||"",s.exam.class=((o=i("ei-cls"))==null?void 0:o.value)||"",s.exam.time=((r=i("ei-time"))==null?void 0:r.value)||"",s.exam.marks=((n=i("ei-marks"))==null?void 0:n.value)||"",s.exam.instructions=((l=i("ei-instr"))==null?void 0:l.value)||"",s.exam.headerLayout=((c=i("ei-hlayout"))==null?void 0:c.value)||"standard",s.exam.headerBox=((f=i("ei-hbox"))==null?void 0:f.value)||"double",s.exam.divider=((g=i("ei-div"))==null?void 0:g.value)||"double",i("paper-badge")&&(i("paper-badge").textContent=s.exam.title||"Untitled"),i("ei-meta")&&(i("ei-meta").textContent=s.exam.subject||"")}function je(){i("ei-title")&&(i("ei-title").value=s.exam.title),i("ei-sub")&&(i("ei-sub").value=s.exam.subject),i("ei-cls")&&(i("ei-cls").value=s.exam.class),i("ei-time")&&(i("ei-time").value=s.exam.time),i("ei-marks")&&(i("ei-marks").value=s.exam.marks),i("ei-instr")&&(i("ei-instr").value=s.exam.instructions),i("ei-hlayout")&&(i("ei-hlayout").value=s.exam.headerLayout),i("ei-hbox")&&(i("ei-hbox").value=s.exam.headerBox),i("ei-div")&&(i("ei-div").value=s.exam.divider),i("paper-badge")&&(i("paper-badge").textContent=s.exam.title||"Untitled"),i("ei-meta")&&(i("ei-meta").textContent=s.exam.subject||"")}function De(a){const t=a.split(/\r?\n/),o={...s.exam},r=[];let n=null,l=null,c=!1,f=null;const g=()=>{l&&n&&(n.questions.push(l),l=null)},y=()=>{g(),n&&(r.push(n),n=null)};for(const m of t){const u=m.trim();if(!u||u.startsWith("#")||u.startsWith("//"))continue;if(u==="@EXAM"){y(),f="exam";continue}if(u==="@SECTION"){y(),f="sec",n={id:Date.now()+Math.random(),name:ge[r.length]||`Section ${r.length+1}`,type:"short",marksPerQ:2,answerAny:5,optStyle:"bn",info:"",questions:[]};continue}if(u==="@OR"){g(),n&&n.questions.length>0&&(c=!0);continue}if(u.startsWith("@Q ")||u==="@Q"){g(),n||(n={id:Date.now(),name:ge[0],type:"short",marksPerQ:2,answerAny:5,optStyle:"bn",info:"",questions:[]}),l={id:Date.now()+Math.random(),text:u.slice(2).trim(),opts:[],orWithPrev:c,marks:""},c=!1,f="q";continue}if(u.startsWith("@OPT ")&&l){l.opts.push(u.slice(5).trim());continue}if(u.startsWith("@MARKS ")&&l){l.marks=u.slice(7).trim();continue}const w=u.match(/^([A-Z_]+)\s*:\s*(.*)$/);if(w){const[,d,p]=w;f==="exam"?d==="TITLE"?o.title=p:d==="SUBJECT"?o.subject=p:d==="CLASS"?o.class=p:d==="TIME"?o.time=p:d==="MARKS"?o.marks=p:d==="INSTRUCTIONS"?o.instructions=p:d==="HEADER_LAYOUT"?o.headerLayout=p.toLowerCase():d==="HEADER_BOX"?o.headerBox=p.toLowerCase():d==="DIVIDER"&&(o.divider=p.toLowerCase()):(f==="sec"||f==="q")&&n&&(d==="NAME"?n.name=p:d==="TYPE"?n.type=p.toLowerCase():d==="MARKS_PER_Q"?n.marksPerQ=parseFloat(p)||1:d==="ANSWER_ANY"?n.answerAny=parseInt(p)||5:d==="OPT_STYLE"?n.optStyle=p.toLowerCase():d==="INFO"&&(n.info=p));continue}f==="q"&&l&&(l.text+=" "+u)}return y(),r.forEach(m=>{m.type==="mcq"&&m.questions.forEach(u=>{for(;u.opts.length<4;)u.opts.push("")})}),{exam:o,sections:r}}function Be(){me();let a=`@EXAM
TITLE: ${s.exam.title}
SUBJECT: ${s.exam.subject}
CLASS: ${s.exam.class}
TIME: ${s.exam.time}
MARKS: ${s.exam.marks}
HEADER_LAYOUT: ${s.exam.headerLayout}
HEADER_BOX: ${s.exam.headerBox}
DIVIDER: ${s.exam.divider}
INSTRUCTIONS: ${s.exam.instructions}
`;return s.sections.forEach(t=>{a+=`
@SECTION
NAME: ${t.name}
TYPE: ${t.type}
MARKS_PER_Q: ${t.marksPerQ}
ANSWER_ANY: ${t.answerAny}
OPT_STYLE: ${t.optStyle}
INFO: ${t.info}

`,t.questions.forEach(o=>{o.orWithPrev&&(a+=`@OR
`),a+=`@Q ${o.text}
`,o.marks&&(a+=`@MARKS ${o.marks}
`),t.type==="mcq"&&(o.opts||[]).forEach(r=>a+=`@OPT ${r}
`)})}),a}function fe(a){var t,o;if(!a.trim()){N("Nothing to import!","err");return}try{const{exam:r,sections:n}=De(a);s.exam=r,n.length>0&&(s.sections=n),je(),q(),v(),(t=i("import-drawer"))==null||t.classList.remove("open"),(o=i("btn-import-toggle"))==null||o.classList.remove("active"),N(`Imported ${n.length} section(s), ${n.reduce((l,c)=>l+c.questions.length,0)} questions!`)}catch(r){N("Parse error: "+r.message,"err")}}function q(){const a=i("secs");if(!a)return;a.innerHTML="",s.sections.forEach((o,r)=>{const n=o.marksPerQ*o.answerAny,l=V&&V.secIdx===r,c=document.createElement("div");c.className="acard open";let f="",g=0;o.questions.forEach((y,m)=>{y.orWithPrev||g++;const u=y.orWithPrev?"↳ OR":`Q${g}`,w=l&&X!==m;y.orWithPrev&&(f+=`<div class="or-pill"><span>— অথবা / OR —</span>
              <button class="ibtn del" data-act="unlink-or" data-si="${r}" data-qi="${m}" style="margin-left:auto">✕ Unlink</button>
            </div>`);let d="";if(o.type==="mcq"){const h=o.optStyle==="en"?ue:pe;d='<div class="opts-grid">'+[0,1,2,3].map(k=>`
              <div class="opt-row">
                <span class="opt-lbl">${h[k]})</span>
                <input type="text" value="${L(y.opts[k]||"")}" placeholder="Option ${h[k]} (supports $...$ / [EQ:...])"
                  data-act="q-opt" data-si="${r}" data-qi="${m}" data-oi="${k}">
              </div>`).join("")+"</div>";const x=y.mcqImg;d+=x?`<div class="qextra-box" style="margin-top:5px">
                  <div class="qextra-box-head"><span>🖼 Image</span>
                    <div style="display:flex;gap:4px;align-items:center">
                      <select data-act="mcqimg-align" data-si="${r}" data-qi="${m}" style="font-size:0.68rem;padding:1px 4px;width:auto">
                        <option value="left" ${x.align==="left"?"selected":""}>Left</option>
                        <option value="center" ${!x.align||x.align==="center"?"selected":""}>Center</option>
                        <option value="right" ${x.align==="right"?"selected":""}>Right</option>
                      </select>
                      <input type="range" min="15" max="100" value="${x.width||50}" style="width:65px"
                        data-act="mcqimg-w" data-si="${r}" data-qi="${m}" title="Size %">
                      <button class="ibtn del" data-act="mcqimg-del" data-si="${r}" data-qi="${m}">✕</button>
                    </div>
                  </div>
                  <img src="${x.src}" style="max-height:70px;max-width:100%;border-radius:4px;display:block" alt="">
                </div>`:`<div style="margin-top:4px"><button class="xbtn" data-act="mcqimg-add" data-si="${r}" data-qi="${m}">🖼 +Image</button></div>`}let p="",$="";if(o.type!=="mcq"){const h=y.extra||{};if(p=`<div class="qextra-bar">
              <button class="xbtn ${h.img?"active":""}" data-act="x-img" data-si="${r}" data-qi="${m}">🖼 Image</button>
              <button class="xbtn ${h.tbl?"active":""}" data-act="x-tbl" data-si="${r}" data-qi="${m}">⊞ Table</button>
              <button class="xbtn ${h.dia?"active":""}" data-act="x-dia" data-si="${r}" data-qi="${m}">✏ Diagram</button>
              <button class="xbtn ${h.ldia?"active":""}" data-act="x-ldia" data-si="${r}" data-qi="${m}">🏷 Labeled Diagram</button>
            </div>`,h.img&&($+=`<div class="qextra-box">
                <div class="qextra-box-head"><span>🖼 Image</span>
                  <div style="display:flex;gap:4px;align-items:center">
                    <select data-act="img-align" data-si="${r}" data-qi="${m}" style="font-size:0.68rem;padding:1px 4px;width:auto">
                      <option value="left" ${h.img.align==="left"?"selected":""}>Left</option>
                      <option value="center" ${!h.img.align||h.img.align==="center"?"selected":""}>Center</option>
                      <option value="right" ${h.img.align==="right"?"selected":""}>Right</option>
                    </select>
                    <input type="range" min="20" max="100" value="${h.img.width||60}" style="width:70px"
                      data-act="img-w" data-si="${r}" data-qi="${m}" title="Width %">
                    <button class="ibtn del" data-act="x-img-del" data-si="${r}" data-qi="${m}">✕</button>
                  </div>
                </div>
                ${h.img.src?`<img src="${h.img.src}" style="max-height:80px;max-width:100%;border-radius:4px;display:block;margin-bottom:4px" alt="">`:""}
                <button class="sbtn" data-act="img-pick" data-si="${r}" data-qi="${m}" style="width:100%;justify-content:center">📂 ${h.img.src?"Change Image":"Upload Image"}</button>
              </div>`),h.tbl){const x=h.tbl;let k="";for(let T=0;T<x.rows;T++){let P="";for(let O=0;O<x.cols;O++){const ae=x.data[T]&&x.data[T][O]||"",xe=T===0&&x.hasHeader?"th":"td";P+=`<${xe}><input type="text" value="${L(ae)}" placeholder="${T===0&&x.hasHeader?"Header":"Cell"}"
                    data-act="tbl-cell" data-si="${r}" data-qi="${m}" data-r="${T}" data-c="${O}"></${xe}>`}k+=`<tr>${P}</tr>`}$+=`<div class="qextra-box">
                <div class="qextra-box-head"><span>⊞ Table (${x.rows}×${x.cols})</span>
                  <div style="display:flex;gap:4px;align-items:center">
                    <label style="font-size:0.67rem;display:flex;align-items:center;gap:3px;cursor:pointer">
                      <input type="checkbox" ${x.hasHeader?"checked":""} data-act="tbl-hdr" data-si="${r}" data-qi="${m}" style="width:auto"> Header row
                    </label>
                    <button class="ibtn del" data-act="x-tbl-del" data-si="${r}" data-qi="${m}">✕</button>
                  </div>
                </div>
                <div class="tbl-wrap"><table class="tbl-edit">${k}</table></div>
                <div class="tbl-controls">
                  <button class="ibtn" data-act="tbl-r+" data-si="${r}" data-qi="${m}">+ Row</button>
                  <button class="ibtn" data-act="tbl-r-" data-si="${r}" data-qi="${m}">− Row</button>
                  <button class="ibtn" data-act="tbl-c+" data-si="${r}" data-qi="${m}">+ Col</button>
                  <button class="ibtn" data-act="tbl-c-" data-si="${r}" data-qi="${m}">− Col</button>
                </div>
              </div>`}if(h.dia&&($+=`<div class="qextra-box">
                <div class="qextra-box-head"><span>✏ Diagram</span>
                  <div style="display:flex;gap:4px;align-items:center">
                    <select data-act="dia-align" data-si="${r}" data-qi="${m}" style="font-size:0.68rem;padding:1px 4px;width:auto">
                      <option value="left" ${h.dia.align==="left"?"selected":""}>Left</option>
                      <option value="center" ${!h.dia.align||h.dia.align==="center"?"selected":""}>Center</option>
                      <option value="right" ${h.dia.align==="right"?"selected":""}>Right</option>
                    </select>
                    <input type="range" min="20" max="100" value="${h.dia.width||65}" style="width:70px"
                      data-act="dia-w" data-si="${r}" data-qi="${m}" title="Width %">
                    <button class="ibtn del" data-act="x-dia-del" data-si="${r}" data-qi="${m}">✕</button>
                  </div>
                </div>
                ${h.dia.src?`<img src="${h.dia.src}" style="max-height:80px;max-width:100%;border-radius:4px;background:#fff;display:block;margin-bottom:4px" alt="">`:""}
                <button class="sbtn accent" data-act="dia-open" data-si="${r}" data-qi="${m}" style="width:100%;justify-content:center">✏ ${h.dia.src?"Edit Diagram":"Draw Diagram"}</button>
              </div>`),h.ldia){const x=h.ldia,k=(x.labels||[]).map((T,P)=>`
                <div style="display:flex;gap:4px;align-items:center;margin-bottom:3px">
                  <span style="font-size:0.7rem;color:var(--accent);font-weight:700;min-width:22px">${Se(P,x.style)})</span>
                  <input type="text" value="${L(T)}" placeholder="Label ${P+1} (blank = student fills)"
                    data-act="ldia-lbl" data-si="${r}" data-qi="${m}" data-li="${P}" style="flex:1;font-size:0.74rem;padding:3px 6px">
                  <button class="ibtn del" data-act="ldia-lbl-del" data-si="${r}" data-qi="${m}" data-li="${P}">✕</button>
                </div>`).join("");$+=`<div class="qextra-box">
                <div class="qextra-box-head"><span>🏷 Labeled Diagram</span>
                  <div style="display:flex;gap:4px;align-items:center">
                    <select data-act="ldia-style" data-si="${r}" data-qi="${m}" style="font-size:0.68rem;padding:1px 4px;width:auto" title="Numbering style">
                      <option value="num" ${!x.style||x.style==="num"?"selected":""}>1, 2, 3</option>
                      <option value="alpha" ${x.style==="alpha"?"selected":""}>A, B, C</option>
                      <option value="alphal" ${x.style==="alphal"?"selected":""}>a, b, c</option>
                      <option value="roman" ${x.style==="roman"?"selected":""}>i, ii, iii</option>
                      <option value="bn" ${x.style==="bn"?"selected":""}>ক, খ, গ</option>
                    </select>
                    <input type="range" min="20" max="75" value="${x.imgW||45}" style="width:60px"
                      data-act="ldia-w" data-si="${r}" data-qi="${m}" title="Image width %">
                    <button class="ibtn del" data-act="x-ldia-del" data-si="${r}" data-qi="${m}">✕</button>
                  </div>
                </div>
                <div style="display:flex;gap:6px;margin-bottom:6px">
                  <button class="sbtn" data-act="ldia-img" data-si="${r}" data-qi="${m}" style="flex:1;justify-content:center">📂 ${x.src?"Change Image":"Upload Image"}</button>
                  <button class="sbtn accent" data-act="ldia-draw" data-si="${r}" data-qi="${m}" style="flex:1;justify-content:center">✏ Draw</button>
                </div>
                ${x.src?`<img src="${x.src}" style="max-height:70px;max-width:100%;border-radius:4px;background:#fff;display:block;margin-bottom:6px" alt="">`:""}
                <div style="margin-bottom:4px">${k}</div>
                <button class="ibtn" data-act="ldia-lbl-add" data-si="${r}" data-qi="${m}" style="width:100%;text-align:center;padding:4px">+ Add Label Line</button>
              </div>`}}f+=`
            <div class="qcard ${y.orWithPrev?"or-linked":""} ${w?"or-selecting":""}"
                 data-si="${r}" data-qi="${m}" ${l?'data-act="or-pick"':""}>
              <div class="qcard-top">
                <span class="qnum">${u}</span>
                <input type="text" value="${L(y.marks||"")}" placeholder="marks e.g. 2 or 1+2"
                  style="width:82px;font-size:0.7rem;padding:2px 6px"
                  data-act="q-marks" data-si="${r}" data-qi="${m}" title="Custom marks override">
                ${s.cfg.ansSpace&&o.type!=="mcq"?`
                <input type="number" value="${y.ansLines??""}" min="0" max="200" step="2" placeholder="mm"
                  style="width:52px;font-size:0.7rem;padding:2px 5px"
                  data-act="q-lines" data-si="${r}" data-qi="${m}" title="Blank space height in mm">`:""}
                <div class="qcard-actions">
                  ${m>0?`<button class="ibtn ${y.orWithPrev?"or-on":""}" data-act="toggle-or" data-si="${r}" data-qi="${m}" title="Toggle OR with previous">অথবা</button>`:""}
                  <button class="ibtn del" data-act="del-q" data-si="${r}" data-qi="${m}">✕</button>
                </div>
              </div>
              <textarea rows="2" placeholder="প্রশ্ন লিখুন... ফর্মুলা: [EQ:\\frac{৩}{৪}], $\\frac{লব}{হর}$, [CHEM:H2O]"
                data-act="q-text" data-si="${r}" data-qi="${m}">${L(y.text)}</textarea>
              ${d}
              ${p}
              ${$}
            </div>`}),c.innerHTML=`
          <div class="acard-head" data-act="toggle-card">
            <span class="sec-badge">${L(o.name)}</span>
            <span class="acard-title">${o.questions.length} Qs · ${o.type.toUpperCase()}</span>
            <span class="acard-meta">${o.marksPerQ}×${o.answerAny}=${n}M</span>
            <button class="ibtn del" data-act="del-sec" data-si="${r}" style="margin-left:4px">✕</button>
            <span class="acard-chev">▾</span>
          </div>
          <div class="acard-body">
            <div class="fg ${s.cfg.ansSpace&&o.type!=="mcq"?"c4":"c3"}">
              <div class="fl"><label>Section Name</label>
                <input type="text" value="${L(o.name)}" data-act="sec-name" data-si="${r}">
              </div>
              <div class="fl"><label>Type</label>
                <select data-act="sec-type" data-si="${r}">
                  <option value="mcq" ${o.type==="mcq"?"selected":""}>MCQ</option>
                  <option value="short" ${o.type==="short"?"selected":""}>Short</option>
                  <option value="descriptive" ${o.type==="descriptive"?"selected":""}>Descriptive</option>
                  <option value="long" ${o.type==="long"?"selected":""}>Long</option>
                </select>
              </div>
              <div class="fl"><label>Opt Style</label>
                <select data-act="sec-opt" data-si="${r}">
                  <option value="bn" ${o.optStyle==="bn"?"selected":""}>ক খ গ ঘ</option>
                  <option value="en" ${o.optStyle==="en"?"selected":""}>a b c d</option>
                </select>
              </div>
              ${s.cfg.ansSpace&&o.type!=="mcq"?`
              <div class="fl"><label>Gap (mm)</label>
                <input type="number" value="${o.ansLines??(o.type==="short"?15:o.type==="descriptive"?35:55)}" min="0" max="200" step="2"
                  data-act="sec-lines" data-si="${r}" title="Default blank space in mm after each question">
              </div>`:""}
            </div>
            <div class="fg c3">
              <div class="fl"><label>Marks / Q</label>
                <input type="number" value="${o.marksPerQ}" min="0.5" step="0.5" data-act="sec-mpq" data-si="${r}">
              </div>
              <div class="fl"><label>Answer Any</label>
                <input type="number" value="${o.answerAny}" min="1" data-act="sec-any" data-si="${r}">
              </div>
              <div class="fl"><label>Total Marks</label>
                <input type="text" value="${n}" readonly style="opacity:0.55;cursor:default">
              </div>
            </div>
            <div class="fg">
              <div class="fl"><label>Section Instruction</label>
                <input type="text" value="${L(o.info)}" placeholder="e.g. যেকোনো পাঁচটি প্রশ্নের উত্তর দাও" data-act="sec-info" data-si="${r}">
              </div>
            </div>
            <div class="qlist">${f}</div>
            <div class="add-row">
              <button class="abtn" data-act="add-q" data-si="${r}">+ Add Question</button>
              <button class="abtn ${l?"or-mode":""}" data-act="or-mode" data-si="${r}">
                ${l?"⚡ Click 2nd Question (Cancel)":"🔗 Link OR (অথবা)"}
              </button>
            </div>
          </div>`,a.appendChild(c)});const t=document.createElement("button");t.className="abtn",t.style.cssText="padding:9px;font-size:0.78rem;flex-shrink:0",t.textContent="+ Add Section (বিভাগ যোগ করুন)",t.dataset.act="add-sec",a.appendChild(t)}const Fe=["i","ii","iii","iv","v","vi","vii","viii","ix","x","xi","xii"];function Se(a,t){return t==="alpha"?String.fromCharCode(65+a):t==="alphal"?String.fromCharCode(97+a):t==="roman"?Fe[a]||String(a+1):t==="bn"&&pe[a]||String(a+1)}function We(a,t){const o=a.match(/^(.*?)\s*(\((?:\d+\+)+\d+\))\s*$/s);return o?`${R(o[1])}<span style="float:right;font-weight:700;font-size:${t*.92}pt;margin-left:8px;white-space:nowrap">${L(o[2])}</span>`:R(a)}function Ee(a,t,o,r,n){const l=document.createElement("div"),f=s.cfg.lang==="full-bn"||s.cfg.lang==="mixed"&&a.optStyle==="bn"?U(o):String(o),g=t.marks!==""&&t.marks!==void 0?t.marks:"";let y="";if(a.type==="mcq"&&t.opts&&t.opts.length){const d=a.optStyle==="en"?ue:pe;if(y=`<div class="qp-opts" style="font-size:${r*.95}pt">`+t.opts.map((p,$)=>`<div>(${d[$]}) ${R(p)}</div>`).join("")+"</div>",t.mcqImg&&t.mcqImg.src){const p=t.mcqImg.align==="left"?"flex-start":t.mcqImg.align==="right"?"flex-end":"center";y+=`<div class="qp-img-wrap" style="display:flex;justify-content:${p}"><img src="${t.mcqImg.src}" style="width:${t.mcqImg.width||50}%" alt=""></div>`}}let m="";if(a.type!=="mcq"&&t.extra){const d=t.extra;if(d.img&&d.img.src){const p=d.img.align==="left"?"flex-start":d.img.align==="right"?"flex-end":"center";m+=`<div class="qp-img-wrap" style="display:flex;justify-content:${p}"><img src="${d.img.src}" style="width:${d.img.width||60}%" alt=""></div>`}if(d.tbl&&d.tbl.data){const p=d.tbl;let $="";for(let h=0;h<p.rows;h++){const x=h===0&&p.hasHeader?"th":"td",k=Array.from({length:p.cols},(T,P)=>`<${x}>${R(p.data[h]&&p.data[h][P]||"")}</${x}>`).join("");$+=`<tr>${k}</tr>`}m+=`<table class="qp-tbl" style="font-size:${r*.92}pt">${$}</table>`}if(d.dia&&d.dia.src){const p=d.dia.align==="left"?"flex-start":d.dia.align==="right"?"flex-end":"center";m+=`<div class="qp-img-wrap" style="display:flex;justify-content:${p}"><img src="${d.dia.src}" style="width:${d.dia.width||65}%" alt=""></div>`}if(d.ldia&&(d.ldia.src||d.ldia.labels&&d.ldia.labels.length)){const p=d.ldia,$=p.imgW||45,h=100-$-4,x=(p.labels||[]).map((k,T)=>{const P=Se(T,p.style),O=k.trim()?`<span style="border-bottom:1px solid #000;padding:0 4px;min-width:60px;display:inline-block">${R(k)}</span>`:'<span style="border-bottom:1px solid #000;display:inline-block;width:75%">&nbsp;</span>';return`<div style="display:flex;align-items:baseline;gap:5px;margin-bottom:${Math.max(3,r*.35)}px;font-size:${r*.92}pt">
              <span style="font-weight:700;min-width:20px;flex-shrink:0">${P})</span>
              <span style="border-bottom:1px dashed #666;width:18px;flex-shrink:0;display:inline-block;margin-bottom:2px"></span>
              ${O}
            </div>`}).join("");m+=`<div style="display:flex;align-items:center;gap:4%;margin:5px 0">
            ${p.src?`<div style="width:${$}%;flex-shrink:0"><img src="${p.src}" style="width:100%;height:auto;display:block" alt=""></div>`:""}
            <div style="width:${p.src?h:100}%">${x}</div>
          </div>`}}let u="";if(s.cfg.ansSpace&&a.type!=="mcq"){const d=a.type==="short"?15:a.type==="descriptive"?35:55,p=t.ansLines!==void 0&&t.ansLines!==""?+t.ansLines:a.ansLines!==void 0?+a.ansLines:d;p>0&&(u=`<div class="qp-ans-space" style="height:${p}mm"></div>`)}const w=document.createElement("div");return w.className="qp-q",w.style.fontSize=`${r}pt`,w.style.lineHeight=String(n),w.innerHTML=`<div class="qp-q-row">
        <span class="qp-qn">${f}.</span>
        <span class="qp-qt">${We(t.text,r)}</span>
        ${g!==""?`<span class="qp-qm">[${L(String(g))}]</span>`:""}
      </div>${y}${m}${u}`,l.appendChild(w),l}function Ue(){me();const{exam:a,cfg:t}=s,o=t.fs,r=t.lang!=="full-en",n=r?"বিষয়":"Subject",l=r?"শ্রেণী":"Class",c=r?"সময়":"Time",f=r?"পূর্ণমান":"Full Marks";let g="";a.headerLayout==="standard"?g=`
          <div class="qp-school" style="font-size:${o*1.32}pt">${R(a.title)}</div>
          <div class="qp-sub" style="font-size:${o*1.08}pt">${R(a.subject)}</div>
          ${a.class?`<div class="qp-Meta-center" style="font-size:${o*.95}pt">${l}: ${L(a.class)}</div>`:""}
          <div class="qp-meta" style="font-size:${o*.93}pt">
            <span>${c}: ${L(a.time)}</span><span>${f}: ${L(a.marks)}</span>
          </div>`:a.headerLayout==="split"?g=`
          <div class="qp-school" style="font-size:${o*1.28}pt">${R(a.title)}</div>
          <div class="qp-meta" style="font-size:${o*.95}pt">
            <span>${n}: ${R(a.subject)}</span><span>${l}: ${L(a.class)}</span>
          </div>
          <div class="qp-meta" style="font-size:${o*.93}pt">
            <span>${c}: ${L(a.time)}</span><span>${f}: ${L(a.marks)}</span>
          </div>`:a.headerLayout==="compact"?g=`
          <div class="qp-school" style="font-size:${o*1.18}pt">${R(a.title)} — ${R(a.subject)}</div>
          <div class="qp-meta" style="font-size:${o*.9}pt">
            <span>${l}: ${L(a.class)}</span><span>${c}: ${L(a.time)}</span><span>${f}: ${L(a.marks)}</span>
          </div>`:g=`
          <div class="qp-school" style="font-size:${o*1.22}pt">${R(a.title)}</div>
          <div class="qp-Meta-center" style="font-size:${o*.93}pt">${R(a.subject)} | ${L(a.class)} | ${c}: ${L(a.time)} | ${f}: ${L(a.marks)}</div>`,a.instructions&&(g+=`<div class="qp-instr" style="font-size:${o*.87}pt">${R(a.instructions)}</div>`);const y=document.createElement("div");return y.innerHTML=`<div class="qp-hdr b-${a.headerBox}">${g}</div><div class="qp-div d-${a.divider}"></div>`,y}function _e(a){const{cfg:t}=s,o=t.fs,r=a.marksPerQ*a.answerAny,n=t.lang==="full-bn"||t.lang==="mixed"&&a.optStyle==="bn",l=n?U(a.marksPerQ):a.marksPerQ,c=n?U(a.answerAny):a.answerAny,f=n?U(r):r,g=document.createElement("div");return g.innerHTML=`<div class="qp-sec-hdr" style="font-size:${o*1.03}pt">${L(a.name)}</div>
        <div class="qp-sec-info" style="font-size:${o*.9}pt">
          ${a.info?R(a.info)+" ":""}[ ${l} × ${c} = ${f} ]
        </div>`,g}function Ce(){const{cfg:a}=s,t=a.fs,o=a.lh,r=[];return r.push({el:Ue()}),s.sections.forEach(n=>{if(!n.questions.length)return;r.push({el:_e(n),isSecHdr:!0});let l=0,c=0;for(;c<n.questions.length;){const f=n.questions[c];f.orWithPrev||l++;const g=document.createElement("div");for(g.appendChild(Ee(n,f,l,t,o));c+1<n.questions.length&&n.questions[c+1].orWithPrev;){c++;const y=n.questions[c],m=a.lang==="full-en"?"OR":a.lang==="full-bn"?"অথবা":n.optStyle==="en"?"OR":"অথবা",u=document.createElement("div");u.className="qp-or",u.style.fontSize=`${t*.9}pt`,u.textContent=m,g.appendChild(u),g.appendChild(Ee(n,y,l,t,o))}r.push({el:g}),c++}}),r}function Ye(a,t){const o=3.7795275591,r=(a==="landscape"?297:210)*o,n=(a==="landscape"?210:297)*o;let l=1,c=1;return t===2?a==="landscape"?(l=2,c=1):(l=1,c=2):t===4&&(l=2,c=2),{cellW:r/l,cellH:n/c}}function be(a,t){const r=s.cfg.pad*10*3.7795275591,{cellW:n,cellH:l}=Ye(a,t),c=n-r*2,f=l-r*2,g=16,y=document.createElement("div");y.className="qp-paper",y.style.cssText=`position:fixed;left:-9999px;top:0;width:${c}px;font-size:${s.cfg.fs}pt;line-height:${s.cfg.lh};visibility:hidden;`,b.appendChild(y);const m=Ce(),u=[[]];let w=0;for(let d=0;d<m.length;d++){const{el:p,isSecHdr:$}=m[d];y.appendChild(p);const h=p.offsetHeight+3;let x=0;$&&d+1<m.length&&(y.appendChild(m[d+1].el),x=m[d+1].el.offsetHeight+3,y.removeChild(m[d+1].el));const k=f-g;w>0&&w+h+x>k&&(u.push([]),w=0),u[u.length-1].push(p),w+=h}return b.removeChild(y),u}function J(a,t,o,r,n){const l=document.createElement("div");l.className="qp-cell",l.style.cssText=`padding:${t};position:relative;box-sizing:border-box;display:flex;flex-direction:column;`,o&&l.insertAdjacentHTML("beforeend",o);const c=document.createElement("div");if(c.className="qp-paper",c.style.cssText=`font-size:${s.cfg.fs}pt;line-height:${s.cfg.lh};flex:1;`,a.forEach(f=>c.appendChild(f)),l.appendChild(c),n>1){const f=r===n,g=s.cfg.lang==="full-bn",y=g?`পৃষ্ঠা ${U(r)} / ${U(n)}`:`Page ${r} of ${n}`,m=f?g?"— সমাপ্ত —":"— END —":g?"[ পরের পৃষ্ঠা দেখুন / P.T.O. ]":"[ P.T.O. ]",u=document.createElement("div");u.style.cssText=`display:flex;justify-content:space-between;align-items:center;font-family:'Noto Serif Bengali','Times New Roman',serif;font-size:${s.cfg.fs*.78}pt;color:#444;border-top:0.5px solid #bbb;padding-top:2px;margin-top:3px;flex-shrink:0;`,u.innerHTML=`<span>${y}</span><span style="font-style:italic;font-weight:600">${m}</span>`,l.appendChild(u)}return l}function v(){const a=i("preview-vp");if(!a)return;const{cfg:t}=s,o=t.layout;let r=t.orient;r==="auto"&&(r=o===2?"landscape":"portrait");let n="dashed",l="1px";t.cut==="dotted"?n="dotted":t.cut==="solid"?n="solid":t.cut==="scissors"&&(n="dashed",l="1.5px");const c=`${t.pad}cm`,f=r==="landscape"?210:297,g=t.zoom,y=-(f*3.7795275591*(1-g)),m=t.wmSrc==="default"&&t.wmUnlocked&&t.wmDefaultData?t.wmDefaultData:t.wmSrc==="custom"&&t.wmCustomData?t.wmCustomData:t.wmSrc==="saved"&&t.wmSavedData?t.wmSavedData:"",u=m?`<div class="cell-wm" style="--wm-size:${t.wmSize}%;--wm-opacity:${t.wmOpacity}"><img src="${m}" alt=""></div>`:"";if(a.innerHTML="",o==="flow"){const x=Ce(),k=document.createElement("div");k.className=`a4-sheet ${r} flow-mode`,k.style.transform=`scale(${g})`;const T=J(x.map(P=>P.el),c,u,1,1);k.appendChild(T),a.appendChild(k),i("pbar-info")&&(i("pbar-info").textContent=`Flow · ${r}`);try{localStorage.setItem("qp_maker_saved_state_v1",JSON.stringify({exam:s.exam,sections:s.sections}))}catch{}return}try{localStorage.setItem("qp_maker_saved_state_v1",JSON.stringify({exam:s.exam,sections:s.sections}))}catch{}const w=be(r,o),d=w.length,p=x=>{const k=document.createElement("div");k.className=`a4-sheet ${r}`,k.style.cssText=`--cut-s:${n};--cut-w:${l};transform:scale(${g});margin-bottom:${y}px;`,t.cut==="scissors"&&o>1&&(o===2&&r==="portrait"?k.insertAdjacentHTML("beforeend",'<span class="cut-mark" style="top:calc(50% - 7px);left:3px">✂</span>'):o===2&&r==="landscape"?k.insertAdjacentHTML("beforeend",'<span class="cut-mark" style="left:calc(50% - 7px);top:3px">✂</span>'):o===4&&k.insertAdjacentHTML("beforeend",'<span class="cut-mark" style="top:calc(50% - 7px);left:3px">✂</span><span class="cut-mark" style="left:calc(50% - 7px);top:3px">✂</span>'));const T=document.createElement("div");return T.className=`sheet-grid g${o} ${r}`,x.forEach(P=>T.appendChild(P)),k.appendChild(T),k};let $=0;if(o===1)w.forEach((x,k)=>{const T=J(x,c,u,k+1,d);a.appendChild(p([T])),$++});else if(o===2){let x=w.slice();if(d===1){const k=J(x[0],c,u,1,1),T=J(x[0].map(P=>P.cloneNode(!0)),c,u,1,1);a.appendChild(p([k,T])),$=1}else{for(;x.length%4!==0;)x.push([]);const k=x.length,T=w.length,P=O=>{const ae=x[O];return ae&&ae.length?J(ae,c,u,O+1,T):J([],c,u,0,1)};for(let O=0;O<k/4;O++){const ae=k-1-2*O,xe=2*O,Ke=2*O+1,et=k-2-2*O;a.appendChild(p([P(ae),P(xe)])),a.appendChild(p([P(Ke),P(et)])),$+=2}}}else if(o===4)if(d===1){const x=Array.from({length:4},()=>J(w[0].map(k=>k.cloneNode(!0)),c,u,1,1));a.appendChild(p(x)),$=1}else{const x=w.slice();for(;x.length%4!==0;)x.push([]);for(let k=0;k<x.length;k+=4){const T=[0,1,2,3].map(P=>{const O=x[k+P];return O&&O.length?J(O,c,u,k+P+1,d):J([],c,u,0,1)});a.appendChild(p(T)),$++}}const h=d===1&&o>1?` (${o} copies)`:` (${d}p → ${$} sheet${$>1?"s":""})`;i("pbar-info")&&(i("pbar-info").textContent=`${o===1?"Mono":o===2?"Double":"Quad"} · ${r}${h}`)}function Ve(){const a=s.cfg.layout==="flow"?1:s.cfg.layout;let t=s.cfg.orient;t==="auto"&&(t=a===2?"landscape":"portrait");let o=7,r=1.05,n=.4;e:for(let c=12;c>=7;c-=.5)for(let f=1.4;f>=1.05;f=Math.round((f-.05)*100)/100)for(let g=1;g>=.4;g=Math.round((g-.1)*10)/10)if(s.cfg.fs=c,s.cfg.lh=f,s.cfg.pad=g,be(t,a).length===1){o=c,r=f,n=g;break e}s.cfg.fs=o,s.cfg.lh=r,s.cfg.pad=n,i("r-fs")&&(i("r-fs").value=o),i("v-fs")&&(i("v-fs").textContent=o+"pt"),i("r-lh")&&(i("r-lh").value=r),i("v-lh")&&(i("v-lh").textContent=r),i("r-pad")&&(i("r-pad").value=n),i("v-pad")&&(i("v-pad").textContent=n+"cm"),v();const l=be(t,a);N(l.length===1?`Auto-fit: 1 page (${o}pt)`:`Fit into ${l.length} pages at min size (7pt)`,l.length===1?"":"warn")}async function Xe(){window.JSZip||(N("Loading JSZip library...","warn"),await F("qp-jszip-js","/joy/libs/jszip.min.js"));const t=window.JSZip;if(!t){N("JSZip not loaded.","err");return}me();const{exam:o,cfg:r}=s,n=w=>String(w||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/\[(CHEM|EQ|SYM|SUB|SUP):([^\]]*)\]/g,"$2");let l="";l+=`<text:p text:style-name="Title">${n(o.title)}</text:p>`,l+=`<text:p text:style-name="Sub">${n(o.subject)} — ${n(o.class)}</text:p>`,l+=`<text:p text:style-name="Meta">সময়: ${n(o.time)}     পূর্ণমান: ${n(o.marks)}</text:p>`,o.instructions&&(l+=`<text:p text:style-name="Instr">${n(o.instructions)}</text:p>`),l+='<text:p text:style-name="HR">────────────────────────────────────────────────</text:p>',s.sections.forEach(w=>{if(!w.questions.length)return;const d=w.marksPerQ*w.answerAny,p=r.lang==="full-bn"||r.lang==="mixed"&&w.optStyle==="bn";l+=`<text:p text:style-name="SecH">${n(w.name)}</text:p>`,l+=`<text:p text:style-name="SecI">${n(w.info)} [${p?U(w.marksPerQ):w.marksPerQ} × ${p?U(w.answerAny):w.answerAny} = ${p?U(d):d}]</text:p>`;let $=0;w.questions.forEach(h=>{h.orWithPrev?l+='<text:p text:style-name="Or">— অথবা / OR —</text:p>':$++;const x=p?U($):$,k=h.marks||w.marksPerQ;if(l+=`<text:p text:style-name="Q">${x}. ${n(h.text)}   [${n(String(k))}]</text:p>`,w.type==="mcq"&&h.opts.length){const T=w.optStyle==="en"?ue:pe;l+=`<text:p text:style-name="Opts">${h.opts.map((P,O)=>`(${T[O]}) ${n(P)}`).join("     ")}</text:p>`}})});const c=`<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" office:version="1.2">
  <office:automatic-styles>
    <style:style style:name="Title" style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-bottom="2mm"/><style:text-properties fo:font-size="${r.fs*1.3}pt" fo:font-weight="bold"/></style:style>
    <style:style style:name="Sub"   style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-bottom="1.5mm"/><style:text-properties fo:font-size="${r.fs*1.05}pt" fo:font-weight="bold"/></style:style>
    <style:style style:name="Meta"  style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-bottom="1.5mm"/><style:text-properties fo:font-size="${r.fs}pt" fo:font-weight="bold"/></style:style>
    <style:style style:name="Instr" style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-bottom="2mm"/><style:text-properties fo:font-size="${r.fs*.9}pt" fo:font-style="italic"/></style:style>
    <style:style style:name="HR"    style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-bottom="3mm"/><style:text-properties fo:font-size="8pt"/></style:style>
    <style:style style:name="SecH"  style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-top="4mm" fo:margin-bottom="1mm" fo:background-color="#eeeeee"/><style:text-properties fo:font-size="${r.fs}pt" fo:font-weight="bold"/></style:style>
    <style:style style:name="SecI"  style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-bottom="2mm"/><style:text-properties fo:font-size="${r.fs*.9}pt" fo:font-style="italic"/></style:style>
    <style:style style:name="Q"     style:family="paragraph"><style:paragraph-properties fo:margin-bottom="1.5mm"/><style:text-properties fo:font-size="${r.fs}pt"/></style:style>
    <style:style style:name="Opts"  style:family="paragraph"><style:paragraph-properties fo:margin-left="6mm" fo:margin-bottom="2mm"/><style:text-properties fo:font-size="${r.fs*.93}pt"/></style:style>
    <style:style style:name="Or"    style:family="paragraph"><style:paragraph-properties fo:text-align="center" fo:margin-top="1mm" fo:margin-bottom="1mm"/><style:text-properties fo:font-size="${r.fs*.9}pt" fo:font-weight="bold" fo:font-style="italic"/></style:style>
  </office:automatic-styles>
  <office:body><office:text>${l}</office:text></office:body>
</office:document-content>`,f=`<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" office:version="1.2">
  <office:automatic-styles>
    <style:page-layout style:name="pm1">
      <style:page-layout-properties fo:page-width="210mm" fo:page-height="297mm"
        fo:margin-top="${r.pad}cm" fo:margin-bottom="${r.pad}cm"
        fo:margin-left="${r.pad}cm" fo:margin-right="${r.pad}cm"/>
    </style:page-layout>
  </office:automatic-styles>
  <office:master-styles><style:master-page style:name="Standard" style:page-layout-name="pm1"/></office:master-styles>
</office:document-styles>`,g=`<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2">
  <manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.text"/>
  <manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>
  <manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/>
</manifest:manifest>`,y=new t;y.file("mimetype","application/vnd.oasis.opendocument.text",{compression:"STORE"}),y.file("content.xml",c),y.file("styles.xml",f),y.folder("META-INF").file("manifest.xml",g);const m=await y.generateAsync({type:"blob",mimeType:"application/vnd.oasis.opendocument.text"}),u=document.createElement("a");u.href=URL.createObjectURL(m),u.download=`${o.subject||"question_paper"}.odt`,u.click(),URL.revokeObjectURL(u.href),N("ODT downloaded!")}const Q=i("secs"),Ne=a=>{var c,f,g,y,m,u,w;const o=a.target.closest("[data-act]");if(!o)return;const r=o.dataset.act,n=+(o.dataset.si||0),l=+(o.dataset.qi||0);if(r==="toggle-card"){if(a.target.closest('[data-act="del-sec"]'))return;(c=o.closest(".acard"))==null||c.classList.toggle("open")}else if(r==="add-sec"){const d=s.sections.length;s.sections.push({id:Date.now(),name:s.cfg.lang==="full-en"?Qe[d]||`Section ${d+1}`:ge[d]||`বিভাগ ${d+1}`,type:"short",marksPerQ:2,answerAny:5,optStyle:s.cfg.lang==="full-en"?"en":"bn",info:s.cfg.lang==="full-en"?"Answer the following questions:":"নিম্নলিখিত প্রশ্নগুলির উত্তর দাও:",questions:[]}),q(),v()}else if(r==="del-sec"){if(a.stopPropagation(),s.sections.length<=1){N("At least 1 section required!","err");return}s.sections.splice(n,1),q(),v()}else if(r==="add-q"){const d=s.sections[n];d.questions.push({id:Date.now()+Math.random(),text:"",opts:d.type==="mcq"?["","","",""]:[],orWithPrev:!1,marks:""}),q(),v(),setTimeout(()=>{var $;const p=($=i("secs"))==null?void 0:$.querySelectorAll(`.qcard[data-si="${n}"] textarea`);p&&p.length&&p[p.length-1].focus()},40)}else if(r==="del-q"){const d=s.sections[n],p=d.questions[l];p&&(p.text&&String(p.text).trim()||p.mcqImg||p.extra||Array.isArray(p.opts)&&p.opts.some(h=>!!(h&&h.trim()))||d.questions.length>1)&&(rt({source:"qp-maker",sectionName:d.name||`Section ${n+1}`,paperTitle:((f=s.exam)==null?void 0:f.title)||"Question Paper",previewText:p.text||"Question with diagram/options",questionType:String(d.type||"short").toUpperCase(),payload:p}),N("Question moved to Recycle Bin (7d)")),(g=d.questions[l+1])!=null&&g.orWithPrev&&(d.questions[l+1].orWithPrev=!1),d.questions.splice(l,1),q(),v()}else if(r==="toggle-or"){const d=s.sections[n].questions[l];d.orWithPrev=!d.orWithPrev,q(),v(),N(d.orWithPrev?"Linked as OR (অথবা)!":"OR unlinked")}else if(r==="unlink-or")s.sections[n].questions[l].orWithPrev=!1,q(),v();else if(r==="or-mode")V&&V.secIdx===n?(V=null,X=null):(V={secIdx:n},X=null,N("Click 1st question, then 2nd question to link as OR","warn")),q();else if(r==="or-pick"&&V&&V.secIdx===n){if(a.target.tagName==="INPUT"||a.target.tagName==="TEXTAREA"||a.target.tagName==="BUTTON")return;if(X===null)X=l,N(`Q${l+1} selected — now click the next question to link as OR`),q();else{const d=l;d===X+1?(s.sections[n].questions[d].orWithPrev=!0,N("Questions linked with অথবা / OR!")):X===d+1?(s.sections[n].questions[X].orWithPrev=!0,N("Questions linked with অথবা / OR!")):N("Select two consecutive questions!","err"),V=null,X=null,q(),v()}}else if(r==="mcqimg-add")ie(d=>{s.sections[n].questions[l].mcqImg={src:d,width:50,align:"center"},q(),v()});else if(r==="mcqimg-del")delete s.sections[n].questions[l].mcqImg,q(),v();else if(r==="x-img"){const d=s.sections[n].questions[l];d.extra=d.extra||{},d.extra.img?q():ie(p=>{d.extra.img={src:p,width:60},q(),v()})}else if(r==="x-img-del")(y=s.sections[n].questions[l].extra)==null||delete y.img,q(),v();else if(r==="img-pick")ie(d=>{var $;const p=s.sections[n].questions[l];p.extra=p.extra||{},p.extra.img={...p.extra.img||{},src:d,width:(($=p.extra.img)==null?void 0:$.width)||60},q(),v()});else if(r==="x-tbl"){const d=s.sections[n].questions[l];d.extra=d.extra||{},d.extra.tbl||(d.extra.tbl={rows:3,cols:3,hasHeader:!0,data:[["","",""],["","",""],["","",""]]}),q(),v()}else if(r==="x-tbl-del")(m=s.sections[n].questions[l].extra)==null||delete m.tbl,q(),v();else if(r==="tbl-r+"){const d=s.sections[n].questions[l].extra.tbl;d.rows++,d.data.push(Array(d.cols).fill("")),q(),v()}else if(r==="tbl-r-"){const d=s.sections[n].questions[l].extra.tbl;d.rows>1&&(d.rows--,d.data.pop(),q(),v())}else if(r==="tbl-c+"){const d=s.sections[n].questions[l].extra.tbl;d.cols++,d.data.forEach(p=>p.push("")),q(),v()}else if(r==="tbl-c-"){const d=s.sections[n].questions[l].extra.tbl;d.cols>1&&(d.cols--,d.data.forEach(p=>p.pop()),q(),v())}else if(r==="x-dia"||r==="dia-open"){const d=s.sections[n].questions[l];d.extra=d.extra||{},d.extra.dia=d.extra.dia||{src:"",width:65},Me(n,l)}else if(r==="x-dia-del")(u=s.sections[n].questions[l].extra)==null||delete u.dia,q(),v();else if(r==="x-ldia"){const d=s.sections[n].questions[l];d.extra=d.extra||{},d.extra.ldia||(d.extra.ldia={src:"",imgW:45,style:"num",labels:["","","",""]}),q(),v()}else if(r==="x-ldia-del")(w=s.sections[n].questions[l].extra)==null||delete w.ldia,q(),v();else if(r==="ldia-img")ie(d=>{const p=s.sections[n].questions[l].extra.ldia;p.src=d,q(),v()});else if(r==="ldia-draw"){const d=s.sections[n].questions[l];d.extra=d.extra||{},d.extra.ldia=d.extra.ldia||{src:"",imgW:45,style:"num",labels:["","","",""]},Me(n,l,"ldia")}else if(r==="ldia-lbl-add")s.sections[n].questions[l].extra.ldia.labels.push(""),q(),v();else if(r==="ldia-lbl-del"){const d=+(o.dataset.li||0);s.sections[n].questions[l].extra.ldia.labels.splice(d,1),q(),v()}},Te=a=>{var c;const t=a.target,o=t.dataset.act,r=+(t.dataset.si||0),n=+(t.dataset.qi||0);if(!o)return;const l=s.sections[r];if(o==="sec-name"){l.name=t.value;const f=(c=t.closest(".acard"))==null?void 0:c.querySelector(".sec-badge");f&&(f.textContent=t.value)}else if(o==="sec-type")l.type=t.value,l.type==="mcq"&&l.questions.forEach(f=>{for(;f.opts.length<4;)f.opts.push("")}),q();else if(o==="sec-opt")l.optStyle=t.value,q();else if(o==="sec-mpq")l.marksPerQ=parseFloat(t.value)||1,q();else if(o==="sec-any")l.answerAny=parseInt(t.value)||1,q();else if(o==="sec-info")l.info=t.value;else if(o==="sec-lines")l.ansLines=parseInt(t.value)||0;else if(o==="q-text")l.questions[n].text=t.value;else if(o==="q-marks")l.questions[n].marks=t.value;else if(o==="q-lines")l.questions[n].ansLines=t.value===""?"":parseInt(t.value)||0;else if(o==="q-opt")l.questions[n].opts[+(t.dataset.oi||0)]=t.value;else if(o==="mcqimg-w")l.questions[n].mcqImg.width=+t.value;else if(o==="mcqimg-align")l.questions[n].mcqImg.align=t.value;else if(o==="img-w")l.questions[n].extra.img.width=+t.value;else if(o==="img-align")l.questions[n].extra.img.align=t.value;else if(o==="dia-w")l.questions[n].extra.dia.width=+t.value;else if(o==="dia-align")l.questions[n].extra.dia.align=t.value;else if(o==="tbl-cell"){const f=+(t.dataset.r||0),g=+(t.dataset.c||0);l.questions[n].extra.tbl.data[f][g]=t.value}else o==="tbl-hdr"?(l.questions[n].extra.tbl.hasHeader=t.checked,q()):o==="ldia-lbl"?l.questions[n].extra.ldia.labels[+(t.dataset.li||0)]=t.value:o==="ldia-style"?(l.questions[n].extra.ldia.style=t.value,q()):o==="ldia-w"&&(l.questions[n].extra.ldia.imgW=+t.value);v()};Q==null||Q.addEventListener("click",Ne),Q==null||Q.addEventListener("input",Te);function ie(a){const t=document.createElement("input");t.type="file",t.accept="image/*",t.onchange=()=>{var n;const o=(n=t.files)==null?void 0:n[0];if(!o)return;const r=new FileReader;r.onload=l=>{var c;return a((c=l.target)==null?void 0:c.result)},r.readAsDataURL(o)},t.click()}let he=null,D="pen",ve=!1,Z=0,K=0,ye=null;const M=i("dia-canvas"),j=M==null?void 0:M.getContext("2d");function Me(a,t,o="dia"){var n,l,c;if(he={si:a,qi:t,key:o},!j||!M)return;j.fillStyle="#fff",j.fillRect(0,0,M.width,M.height);const r=(l=(n=s.sections[a].questions[t].extra)==null?void 0:n[o])==null?void 0:l.src;if(r){const f=new Image;f.onload=()=>j.drawImage(f,0,0),f.src=r}(c=i("dia-modal"))==null||c.classList.add("open")}const ke=a=>{const t=M.getBoundingClientRect(),o=M.width/t.width,r=M.height/t.height;return[(a.clientX-t.left)*o,(a.clientY-t.top)*r]};function Je(a,t,o,r,n){const c=Math.atan2(n-o,r-t);a.beginPath(),a.moveTo(t,o),a.lineTo(r,n),a.lineTo(r-10*Math.cos(c-Math.PI/6),n-10*Math.sin(c-Math.PI/6)),a.moveTo(r,n),a.lineTo(r-10*Math.cos(c+Math.PI/6),n-10*Math.sin(c+Math.PI/6)),a.stroke()}M&&j&&(M.onpointerdown=a=>{var t,o,r,n,l;if(D==="text"){const[c,f]=ke(a),g=prompt("Enter label text:");g&&(j.fillStyle=((t=i("dia-color"))==null?void 0:t.value)||"#000",j.font=`${12+ +((((o=i("dia-size"))==null?void 0:o.value)||2)*2)}px sans-serif`,j.fillText(g,c,f));return}ve=!0,[Z,K]=ke(a),ye=j.getImageData(0,0,M.width,M.height),j.strokeStyle=D==="eraser"?"#fff":((r=i("dia-color"))==null?void 0:r.value)||"#000",j.lineWidth=D==="eraser"?+(((n=i("dia-size"))==null?void 0:n.value)||2)*6:+(((l=i("dia-size"))==null?void 0:l.value)||2),j.lineCap="round",j.lineJoin="round",(D==="pen"||D==="eraser")&&(j.beginPath(),j.moveTo(Z,K))},M.onpointermove=a=>{if(!ve)return;const[t,o]=ke(a);if(D==="pen"||D==="eraser")j.lineTo(t,o),j.stroke();else if(ye)if(j.putImageData(ye,0,0),j.beginPath(),D==="line")j.moveTo(Z,K),j.lineTo(t,o),j.stroke();else if(D==="rect")j.strokeRect(Z,K,t-Z,o-K);else if(D==="circle"){const r=Math.abs(t-Z)/2,n=Math.abs(o-K)/2;j.ellipse((Z+t)/2,(K+o)/2,r,n,0,0,Math.PI*2),j.stroke()}else D==="arrow"&&Je(j,Z,K,t,o)},M.onpointerup=()=>{ve=!1}),(ze=i("dia-toolbar"))==null||ze.addEventListener("click",a=>{const t=a.target.closest("[data-dtool]");t&&(D=t.dataset.dtool||"pen",b.querySelectorAll("[data-dtool]").forEach(o=>o.classList.toggle("active",o===t)))}),i("dia-clear")&&(i("dia-clear").onclick=()=>{!j||!M||(j.fillStyle="#fff",j.fillRect(0,0,M.width,M.height))}),i("dia-img-load")&&(i("dia-img-load").onclick=()=>ie(a=>{const t=new Image;t.onload=()=>{if(!j||!M)return;j.fillStyle="#fff",j.fillRect(0,0,M.width,M.height);const o=Math.min(M.width/t.width,M.height/t.height);j.drawImage(t,(M.width-t.width*o)/2,(M.height-t.height*o)/2,t.width*o,t.height*o)},t.src=a})),i("dia-cancel")&&(i("dia-cancel").onclick=()=>{var a;return(a=i("dia-modal"))==null?void 0:a.classList.remove("open")}),i("dia-save")&&(i("dia-save").onclick=()=>{var n;if(!he||!M)return;const{si:a,qi:t,key:o}=he,r=s.sections[a].questions[t];r.extra=r.extra||{},r.extra[o]={...r.extra[o]||{},src:M.toDataURL("image/png")},o==="dia"&&!r.extra.dia.width&&(r.extra.dia.width=65),(n=i("dia-modal"))==null||n.classList.remove("open"),q(),v(),N("Diagram saved!")}),["ei-title","ei-sub","ei-cls","ei-time","ei-marks","ei-instr","ei-hlayout","ei-hbox","ei-div"].forEach(a=>{var t;(t=i(a))==null||t.addEventListener("input",()=>{me(),v()})}),i("ei-head")&&(i("ei-head").onclick=()=>{var a;return(a=i("ei-card"))==null?void 0:a.classList.toggle("open")}),i("btn-settings")&&(i("btn-settings").onclick=()=>{var a,t;(a=i("settings-panel"))==null||a.classList.toggle("open"),(t=i("btn-settings"))==null||t.classList.toggle("active")}),i("r-fs")&&(i("r-fs").oninput=a=>{s.cfg.fs=+a.target.value,i("v-fs")&&(i("v-fs").textContent=s.cfg.fs+"pt"),v()}),i("r-lh")&&(i("r-lh").oninput=a=>{s.cfg.lh=+a.target.value,i("v-lh")&&(i("v-lh").textContent=s.cfg.lh),v()}),i("r-pad")&&(i("r-pad").oninput=a=>{s.cfg.pad=+a.target.value,i("v-pad")&&(i("v-pad").textContent=s.cfg.pad+"cm"),v()});const we=(a,t,o)=>{var r;(r=i(a))==null||r.addEventListener("click",n=>{const l=n.target.closest(".seg-btn");l&&(i(a).querySelectorAll(".seg-btn").forEach(c=>c.classList.remove("active")),l.classList.add("active"),s.cfg[t]=l.dataset.v,o&&o(),v())})};we("seg-orient","orient"),we("seg-cut","cut"),we("seg-lang","lang",()=>q()),b.querySelectorAll(".lchip").forEach(a=>{a.onclick=()=>{b.querySelectorAll(".lchip").forEach(o=>o.classList.remove("active")),a.classList.add("active");const t=a.dataset.l;s.cfg.layout=t==="flow"?"flow":+(t||1),v()}}),i("z-in")&&(i("z-in").onclick=()=>{s.cfg.zoom=Math.min(1.3,+(s.cfg.zoom+.08).toFixed(2)),i("zlabel")&&(i("zlabel").textContent=Math.round(s.cfg.zoom*100)+"%"),v()}),i("z-out")&&(i("z-out").onclick=()=>{s.cfg.zoom=Math.max(.35,+(s.cfg.zoom-.08).toFixed(2)),i("zlabel")&&(i("zlabel").textContent=Math.round(s.cfg.zoom*100)+"%"),v()}),i("r-wmo")&&(i("r-wmo").oninput=a=>{s.cfg.wmOpacity=+a.target.value/100,i("v-wmo")&&(i("v-wmo").textContent=a.target.value+"%"),v()}),i("r-wms")&&(i("r-wms").oninput=a=>{s.cfg.wmSize=+a.target.value,i("v-wms")&&(i("v-wms").textContent=a.target.value+"%"),v()});let Pe=!1;function Ge(a){var t;(t=i("seg-wm"))==null||t.querySelectorAll(".seg-btn").forEach(o=>o.classList.toggle("active",o.dataset.v===a))}function se(a){var o;Pe=a;const t=(o=i("seg-wm"))==null?void 0:o.querySelector('.seg-btn[data-v="saved"]');t&&(t.textContent=a?"★ Saved Template":"Saved Template")}function Ze(){return s.cfg.wmSrc==="custom"?!!s.cfg.wmCustomData:s.cfg.wmSrc==="saved"?!!s.cfg.wmSavedData:s.cfg.wmSrc==="default"?!!(s.cfg.wmUnlocked&&s.cfg.wmDefaultData):!1}function W(){Ge(s.cfg.wmSrc);const a=i("wm-controls-wrap");a&&(a.style.display=Ze()?"contents":"none");const t=i("wm-actions-row");if(t){if(t.innerHTML="",s.cfg.wmSrc==="custom"){if(t.style.display="flex",s.cfg.wmCustomData){const o=document.createElement("span");o.className="wm-status-note",o.textContent=s.cfg.wmCustomName||"Custom image ready",t.appendChild(o);const r=document.createElement("button");r.type="button",r.className="wm-action-btn",r.textContent="Replace",r.onclick=()=>{var c;return(c=i("wm-file"))==null?void 0:c.click()},t.appendChild(r);const n=document.createElement("button");n.type="button",n.className="wm-action-btn save",n.textContent="Save Template (Offline)",n.onclick=async()=>{try{const{bytes:c,mime:f}=lt(s.cfg.wmCustomData);await dt(c,f,s.cfg.wmCustomName||"custom-watermark"),se(!0),N("Saved watermark template for offline reuse!")}catch(c){N((c==null?void 0:c.message)||"Failed to save watermark template","err")}},t.appendChild(n);const l=document.createElement("button");l.type="button",l.className="wm-action-btn danger",l.textContent="Remove",l.onclick=()=>{s.cfg.wmCustomData="",s.cfg.wmCustomName="",s.cfg.wmSrc="none",W(),v(),N("Custom watermark removed")},t.appendChild(l)}else{const o=document.createElement("button");o.type="button",o.className="wm-action-btn",o.textContent="Choose Image File…",o.onclick=()=>{var r;return(r=i("wm-file"))==null?void 0:r.click()},t.appendChild(o)}return}if(s.cfg.wmSrc==="saved"){if(t.style.display="flex",s.cfg.wmSavedData){const o=document.createElement("span");o.className="wm-status-note",o.textContent=`Offline template: ${s.cfg.wmSavedName||"Saved Template"}`,t.appendChild(o);const r=document.createElement("button");r.type="button",r.className="wm-action-btn danger",r.textContent="Delete Saved Template",r.onclick=async()=>{await ct(),s.cfg.wmSavedData="",s.cfg.wmSavedName="",s.cfg.wmSrc="none",se(!1),W(),v(),N("Saved watermark template deleted")},t.appendChild(r)}else{const o=document.createElement("span");o.className="wm-status-note",o.textContent=Pe?"Loading saved template…":"No saved template found. Upload a Custom Image and click Save Template.",t.appendChild(o)}return}if(s.cfg.wmSrc==="default"&&s.cfg.wmUnlocked&&s.cfg.wmDefaultData){t.style.display="flex";const o=document.createElement("span");o.className="wm-status-note",o.textContent="Protected Default logo active",t.appendChild(o);return}t.style.display="none"}}st().then(a=>{se(a)}),W(),S.current=a=>{s.cfg.wmUnlocked=!0,s.cfg.wmDefaultData=a,s.cfg.wmSrc="default",W(),v(),N("Protected Default watermark unlocked!")},(Ae=i("seg-wm"))==null||Ae.addEventListener("click",async a=>{var r;const t=a.target.closest(".seg-btn");if(!t)return;const o=t.dataset.v||"none";if(o==="custom"){s.cfg.wmSrc="custom",W(),v(),s.cfg.wmCustomData||(r=i("wm-file"))==null||r.click();return}if(o==="saved"){s.cfg.wmSrc="saved",W();const n=await nt();n?(s.cfg.wmSavedData=n.dataUrl,s.cfg.wmSavedName=n.name,se(!0),W(),v(),N("Saved watermark template loaded!")):(s.cfg.wmSavedData="",s.cfg.wmSavedName="",se(!1),W(),v());return}if(o==="default"){s.cfg.wmUnlocked&&s.cfg.wmDefaultData?(s.cfg.wmSrc="default",W(),v()):oe(!0);return}s.cfg.wmSrc="none",W(),v()}),i("wm-file")&&(i("wm-file").onchange=a=>{var r;const t=(r=a.target.files)==null?void 0:r[0];if(!t)return;const o=new FileReader;o.onload=n=>{var l;s.cfg.wmCustomData=(l=n.target)==null?void 0:l.result,s.cfg.wmCustomName=t.name||"Custom Image",s.cfg.wmSrc="custom",W(),v(),N("Custom watermark loaded!")},o.readAsDataURL(t),a.target.value=""}),i("btn-import-toggle")&&(i("btn-import-toggle").onclick=()=>{var a,t;(a=i("import-drawer"))==null||a.classList.toggle("open"),(t=i("btn-import-toggle"))==null||t.classList.toggle("active")}),i("btn-demo")&&(i("btn-demo").onclick=()=>fe(Ie)),b.querySelectorAll(".dtab").forEach(a=>{a.onclick=()=>{var t;b.querySelectorAll(".dtab").forEach(o=>o.classList.remove("active")),b.querySelectorAll(".dtab-pane").forEach(o=>o.classList.remove("active")),a.classList.add("active"),(t=i(`dpane-${a.dataset.tab}`))==null||t.classList.add("active")}}),i("btn-parse-paste")&&(i("btn-parse-paste").onclick=()=>{var a;return fe(((a=i("qpf-paste"))==null?void 0:a.value)||"")}),i("btn-clear-paste")&&(i("btn-clear-paste").onclick=()=>{i("qpf-paste")&&(i("qpf-paste").value="")});const ee=i("drop-zone"),qe=i("qpf-file");ee&&qe&&(ee.onclick=()=>qe.click(),ee.ondragover=a=>{a.preventDefault(),ee.classList.add("drag")},ee.ondragleave=()=>ee.classList.remove("drag"),ee.ondrop=a=>{var t;a.preventDefault(),ee.classList.remove("drag"),(t=a.dataTransfer)!=null&&t.files[0]&&Le(a.dataTransfer.files[0])},qe.onchange=a=>{a.target.files[0]&&Le(a.target.files[0])});function Le(a){if(!a)return;const t=new FileReader;t.onload=o=>{var r;return fe((r=o.target)==null?void 0:r.result)},t.readAsText(a,"UTF-8")}i("btn-prompt-img")&&(i("btn-prompt-img").onclick=()=>navigator.clipboard.writeText(He).then(()=>N("Image OCR Prompt copied!"))),i("btn-prompt-txt")&&(i("btn-prompt-txt").onclick=()=>navigator.clipboard.writeText(ht).then(()=>N("Text convert Prompt copied!"))),i("btn-copy-prompt")&&(i("btn-copy-prompt").onclick=()=>navigator.clipboard.writeText(He).then(()=>N("AI Prompt copied!"))),i("btn-autofit")&&(i("btn-autofit").onclick=Ve),i("btn-ans-space")&&(i("btn-ans-space").onclick=()=>{var a;s.cfg.ansSpace=!s.cfg.ansSpace,(a=i("btn-ans-space"))==null||a.classList.toggle("active",s.cfg.ansSpace),i("btn-ans-space")&&(i("btn-ans-space").textContent=`📝 Ans Space: ${s.cfg.ansSpace?"ON":"OFF"}`),q(),v()});const Oe=()=>window.print();i("btn-print")&&(i("btn-print").onclick=Oe),i("btn-print2")&&(i("btn-print2").onclick=Oe),i("btn-odt")&&(i("btn-odt").onclick=Xe),i("btn-qpf-dl")&&(i("btn-qpf-dl").onclick=()=>{const a=new Blob([Be()],{type:"text/plain;charset=utf-8"}),t=document.createElement("a");t.href=URL.createObjectURL(a),t.download=`${s.exam.subject||"paper"}.qpf`,t.click(),URL.revokeObjectURL(t.href),N(".qpf saved!")}),i("btn-guide")&&(i("btn-guide").onclick=()=>{var a,t,o,r;(a=i("info"))==null||a.classList.remove("open"),(t=i("btn-info"))==null||t.classList.remove("active"),(o=i("guide"))==null||o.classList.toggle("open"),(r=i("btn-guide"))==null||r.classList.toggle("active")}),i("btn-guide-close")&&(i("btn-guide-close").onclick=()=>{var a,t;(a=i("guide"))==null||a.classList.remove("open"),(t=i("btn-guide"))==null||t.classList.remove("active")}),i("btn-info")&&(i("btn-info").onclick=()=>{var a,t,o,r;(a=i("guide"))==null||a.classList.remove("open"),(t=i("btn-guide"))==null||t.classList.remove("active"),(o=i("info"))==null||o.classList.toggle("open"),(r=i("btn-info"))==null||r.classList.toggle("active")}),i("btn-info-close")&&(i("btn-info-close").onclick=()=>{var a,t;(a=i("info"))==null||a.classList.remove("open"),(t=i("btn-info"))==null||t.classList.remove("active")}),i("btn-theme")&&(i("btn-theme").onclick=()=>{const a=b.classList.toggle("light-mode");i("btn-theme")&&(i("btn-theme").textContent=a?"🌙 Dark":"☀️ Light")});const G=i("resize-handle"),$e=i("sidebar");if(G&&$e){let a=0,t=0;G.onpointerdown=o=>{a=o.clientX,t=$e.offsetWidth,G.classList.add("dragging"),G.setPointerCapture(o.pointerId),G.onpointermove=r=>{const n=Math.min(Math.max(t+r.clientX-a,280),window.innerWidth*.7);$e.style.width=n+"px"},G.onpointerup=()=>{G.classList.remove("dragging"),G.onpointermove=null,G.onpointerup=null}}}return A.current=a=>{if(!s.sections||s.sections.length===0)return;const t=s.sections.find(r=>r.name===a.sectionName)||s.sections[0],o={...JSON.parse(JSON.stringify(a.payload)),id:Date.now()+Math.random(),orWithPrev:!1};t.questions.push(o),q(),v(),N("Question restored from Recycle Bin!")},Promise.all([F("qp-katex-js","/joy/libs/katex.min.js"),F("qp-jszip-js","/joy/libs/jszip.min.js")]).then(()=>{try{const a=localStorage.getItem("qp_maker_saved_state_v1");if(a){const t=JSON.parse(a);if(t&&t.exam&&Array.isArray(t.sections)&&t.sections.length>0){s.exam={...s.exam,...t.exam},s.sections=t.sections,je(),q(),v();return}}}catch{}fe(Ie)}),()=>{Q==null||Q.removeEventListener("click",Ne),Q==null||Q.removeEventListener("input",Te)}},[]),e.jsxs("div",{ref:E,className:`qp-maker-root ${C==="preview"?"mobile-preview-mode":""}`,children:[e.jsx("style",{children:bt}),e.jsxs("div",{id:"topbar",children:[e.jsxs("button",{className:"tbtn",onClick:()=>I("/"),title:"Back to Main Homepage",children:["← ",e.jsx("span",{className:"qp-desktop-only",children:"Home"})]}),e.jsx("div",{className:"vdiv"}),e.jsxs("div",{className:"brand",children:[e.jsx("div",{className:"brand-dot"}),e.jsxs("span",{children:["প্রশ্নপত্র ",e.jsx("em",{children:"Maker"})]})]}),e.jsx("div",{className:"vdiv"}),e.jsx("div",{id:"paper-badge",children:"বার্ষিক পরীক্ষা - ২০২৫"}),e.jsx("div",{className:"spacer"}),e.jsxs("div",{className:"qp-mobile-only",style:{display:"inline-flex",background:"var(--surface2)",border:"1px solid var(--border)",borderRadius:"6px",padding:"2px",gap:"2px"},children:[e.jsx("button",{type:"button",onClick:()=>z("edit"),style:{padding:"3px 8px",borderRadius:"4px",fontSize:"0.72rem",fontWeight:700,border:"none",cursor:"pointer",background:C==="edit"?"var(--accent)":"transparent",color:C==="edit"?"#fff":"var(--text2)"},children:"Edit"}),e.jsx("button",{type:"button",onClick:()=>z("preview"),style:{padding:"3px 8px",borderRadius:"4px",fontSize:"0.72rem",fontWeight:700,border:"none",cursor:"pointer",background:C==="preview"?"var(--accent)":"transparent",color:C==="preview"?"#fff":"var(--text2)"},children:"Preview"})]}),e.jsx("button",{className:"tbtn qp-desktop-only",id:"btn-info",children:"ℹ Info"}),e.jsx("button",{className:"tbtn qp-desktop-only",id:"btn-guide",children:"📖 Guide"}),e.jsx("button",{className:"tbtn qp-desktop-only",id:"btn-theme",title:"Toggle dark / light mode",children:"☀️ Light"}),e.jsx("button",{className:"tbtn qp-desktop-only",id:"btn-autofit",title:"Auto-shrink font to fit 1 page",children:"⚡ Auto-fit"}),e.jsx("button",{className:"tbtn qp-desktop-only",id:"btn-ans-space",title:"Toggle blank answer lines after questions",children:"📝 Ans Space: OFF"}),e.jsxs("button",{type:"button",className:"tbtn qp-desktop-only",onClick:()=>re(!0),title:"Deleted Questions Recycle Bin (7-Day Recovery)",children:["🗑 Bin",Y>0?` (${Y})`:""]}),e.jsx("button",{className:"tbtn qp-desktop-only",id:"btn-settings",children:"⚙ Settings"}),e.jsxs("button",{className:"tbtn primary",id:"btn-print",children:["🖨 ",e.jsx("span",{className:"qp-desktop-only",children:"Print /"})," PDF"]}),e.jsxs("button",{type:"button",className:"tbtn qp-mobile-only",onClick:()=>H(b=>!b),title:"More Tools",style:{position:"relative",padding:"4px 9px",fontWeight:800},children:["⋮",Y>0&&e.jsx("span",{style:{position:"absolute",top:"-4px",right:"-4px",width:"14px",height:"14px",borderRadius:"50%",background:"var(--orange)",color:"#fff",fontSize:"9px",display:"flex",alignItems:"center",justifyContent:"center"},children:Y>9?"9+":Y})]})]}),B&&e.jsx("div",{className:"qp-mobile-only",onClick:()=>H(!1),style:{position:"fixed",inset:0,zIndex:9998,background:"rgba(0,0,0,0.6)",display:"flex",flexDirection:"column",justifyContent:"flex-end"},children:e.jsxs("div",{onClick:b=>b.stopPropagation(),style:{background:"var(--surface)",borderTop:"1px solid var(--border)",borderRadius:"18px 18px 0 0",padding:"14px",display:"flex",flexDirection:"column",gap:"8px"},children:[e.jsxs("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",paddingBottom:"8px",borderBottom:"1px solid var(--border)"},children:[e.jsx("span",{style:{fontSize:"0.78rem",fontWeight:800,color:"var(--text)"},children:"QP Studio Quick Tools"}),e.jsx("button",{type:"button",className:"tbtn",onClick:()=>H(!1),children:"✕"})]}),e.jsx("button",{type:"button",className:"tbtn",style:{justifyContent:"flex-start",padding:"9px 12px"},onClick:()=>{var b;H(!1),z("preview"),(b=document.getElementById("btn-autofit"))==null||b.click()},children:"⚡ Auto-fit to 1 Page"}),e.jsx("button",{type:"button",className:"tbtn",style:{justifyContent:"flex-start",padding:"9px 12px"},onClick:()=>{var b;H(!1),(b=document.getElementById("btn-ans-space"))==null||b.click()},children:"📝 Toggle Answer Space Lines"}),e.jsx("button",{type:"button",className:"tbtn",style:{justifyContent:"flex-start",padding:"9px 12px"},onClick:()=>{var b;H(!1),z("preview"),(b=document.getElementById("btn-settings"))==null||b.click()},children:"⚙ Paper & Layout Settings"}),e.jsxs("button",{type:"button",className:"tbtn",style:{justifyContent:"space-between",padding:"9px 12px"},onClick:()=>{H(!1),re(!0)},children:[e.jsx("span",{children:"🗑 Recycle Bin (7-Day Recovery)"}),e.jsx("span",{style:{background:"var(--orange)",color:"#fff",borderRadius:"999px",padding:"1px 7px",fontSize:"0.7rem",fontWeight:800},children:Y})]}),e.jsx("button",{type:"button",className:"tbtn",style:{justifyContent:"flex-start",padding:"9px 12px"},onClick:()=>{var b;H(!1),(b=document.getElementById("btn-theme"))==null||b.click()},children:"☀️ / 🌙 Toggle Light / Dark Theme"}),e.jsxs("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px"},children:[e.jsx("button",{type:"button",className:"tbtn",style:{justifyContent:"center",padding:"9px 10px"},onClick:()=>{var b;H(!1),(b=document.getElementById("btn-guide"))==null||b.click()},children:"📖 Math Guide"}),e.jsx("button",{type:"button",className:"tbtn",style:{justifyContent:"center",padding:"9px 10px"},onClick:()=>{var b;H(!1),(b=document.getElementById("btn-info"))==null||b.click()},children:"ℹ Info"})]})]})}),e.jsxs("div",{id:"workspace",children:[e.jsxs("div",{id:"sidebar",children:[e.jsxs("div",{id:"import-strip",children:[e.jsx("span",{className:"strip-label",children:"QPF"}),e.jsx("button",{className:"sbtn accent",id:"btn-import-toggle",children:"📥 Import QPF"}),e.jsx("button",{className:"sbtn green",id:"btn-demo",children:"✨ Demo"}),e.jsx("button",{className:"sbtn",id:"btn-copy-prompt",style:{marginLeft:"auto"},children:"🤖 AI Prompt"})]}),e.jsx("div",{id:"import-drawer",children:e.jsxs("div",{className:"drawer-inner",children:[e.jsxs("div",{className:"drawer-tabs",children:[e.jsx("button",{className:"dtab active","data-tab":"paste",children:"📋 Paste QPF Text"}),e.jsx("button",{className:"dtab","data-tab":"file",children:"📂 Upload .qpf / .txt"}),e.jsx("button",{className:"dtab","data-tab":"prompt",children:"🤖 Get AI Prompt"})]}),e.jsxs("div",{className:"dtab-pane active",id:"dpane-paste",children:[e.jsx("textarea",{id:"qpf-paste",placeholder:`Paste QPF format text here...

Supports [EQ:\\frac{৩}{৪}], $\\frac{লব}{হর}$, [CHEM:H2O], [SYM:ohm]`}),e.jsxs("div",{className:"drawer-actions",children:[e.jsx("button",{className:"sbtn accent",id:"btn-parse-paste",style:{flex:1,justifyContent:"center",padding:"6px"},children:"⚡ Load into Editor"}),e.jsx("button",{className:"sbtn",id:"btn-clear-paste",children:"Clear"})]})]}),e.jsx("div",{className:"dtab-pane",id:"dpane-file",children:e.jsxs("div",{className:"drop-zone",id:"drop-zone",children:["📂 Drop ",e.jsx("strong",{children:".qpf"})," or ",e.jsx("strong",{children:".txt"})," file here, or click to browse",e.jsx("input",{type:"file",id:"qpf-file",accept:".qpf,.txt",style:{display:"none"}})]})}),e.jsxs("div",{className:"dtab-pane",id:"dpane-prompt",children:[e.jsxs("p",{style:{fontSize:"0.74rem",color:"var(--text2)",marginBottom:"7px",lineHeight:1.5},children:["Copy this prompt → paste into ",e.jsx("strong",{children:"ChatGPT / Gemini / Claude"})," along with an image or text of any question paper → paste the AI output back in the ",e.jsx("em",{children:"Paste QPF"})," tab!"]}),e.jsxs("div",{style:{display:"flex",gap:"6px"},children:[e.jsx("button",{className:"sbtn accent",id:"btn-prompt-img",style:{flex:1,justifyContent:"center",padding:"6px"},children:"📋 Copy Prompt (for Image / Photo)"}),e.jsx("button",{className:"sbtn green",id:"btn-prompt-txt",style:{flex:1,justifyContent:"center",padding:"6px"},children:"📋 Copy Prompt (for Raw Text)"})]})]})]})}),e.jsxs("div",{id:"sidebar-scroll",children:[e.jsxs("div",{className:"acard open",id:"ei-card",children:[e.jsxs("div",{className:"acard-head",id:"ei-head",children:[e.jsx("span",{className:"acard-icon",children:"📋"}),e.jsx("span",{className:"acard-title",children:"Exam Info (পরীক্ষার তথ্য)"}),e.jsx("span",{className:"acard-meta",id:"ei-meta",children:"ভৌতবিজ্ঞান"}),e.jsx("span",{className:"acard-chev",children:"▾"})]}),e.jsxs("div",{className:"acard-body",children:[e.jsx("div",{className:"fg",children:e.jsxs("div",{className:"fl",children:[e.jsx("label",{children:"Exam Title / পরীক্ষার নাম"}),e.jsx("input",{type:"text",id:"ei-title",defaultValue:"বার্ষিক পরীক্ষা - ২০২৫"})]})}),e.jsxs("div",{className:"fg c2",children:[e.jsxs("div",{className:"fl",children:[e.jsx("label",{children:"Subject / বিষয়"}),e.jsx("input",{type:"text",id:"ei-sub",defaultValue:"ভৌতবিজ্ঞান"})]}),e.jsxs("div",{className:"fl",children:[e.jsx("label",{children:"Class / শ্রেণী"}),e.jsx("input",{type:"text",id:"ei-cls",defaultValue:"দশম শ্রেণী"})]})]}),e.jsxs("div",{className:"fg c2",children:[e.jsxs("div",{className:"fl",children:[e.jsx("label",{children:"Time / সময়"}),e.jsx("input",{type:"text",id:"ei-time",defaultValue:"৩ ঘণ্টা ১৫ মিনিট"})]}),e.jsxs("div",{className:"fl",children:[e.jsx("label",{children:"Full Marks / পূর্ণমান"}),e.jsx("input",{type:"text",id:"ei-marks",defaultValue:"৯০"})]})]}),e.jsx("div",{className:"fg",children:e.jsxs("div",{className:"fl",children:[e.jsx("label",{children:"Instructions / নির্দেশিকা"}),e.jsx("textarea",{id:"ei-instr",rows:2,defaultValue:"সমস্ত প্রশ্নের উত্তর দাও। ডানদিকের সংখ্যা পূর্ণমান নির্দেশ করে।"})]})}),e.jsxs("div",{className:"fg c3",children:[e.jsxs("div",{className:"fl",children:[e.jsx("label",{children:"Header Layout"}),e.jsxs("select",{id:"ei-hlayout",defaultValue:"standard",children:[e.jsx("option",{value:"standard",children:"Standard"}),e.jsx("option",{value:"split",children:"Split"}),e.jsx("option",{value:"compact",children:"Compact"}),e.jsx("option",{value:"minimal",children:"Minimal"})]})]}),e.jsxs("div",{className:"fl",children:[e.jsx("label",{children:"Header Box"}),e.jsxs("select",{id:"ei-hbox",defaultValue:"double",children:[e.jsx("option",{value:"none",children:"None"}),e.jsx("option",{value:"single",children:"Single"}),e.jsx("option",{value:"double",children:"Double"}),e.jsx("option",{value:"rounded",children:"Rounded"}),e.jsx("option",{value:"bottom",children:"Bottom Line"})]})]}),e.jsxs("div",{className:"fl",children:[e.jsx("label",{children:"Divider"}),e.jsxs("select",{id:"ei-div",defaultValue:"double",children:[e.jsx("option",{value:"solid",children:"Solid"}),e.jsx("option",{value:"double",children:"Double"}),e.jsx("option",{value:"dashed",children:"Dashed"}),e.jsx("option",{value:"none",children:"None"})]})]})]})]})]}),e.jsx("div",{id:"secs"})]}),e.jsxs("div",{id:"export-bar",children:[e.jsx("button",{className:"ebtn odt",id:"btn-odt",children:"📄 .odt (LibreOffice)"}),e.jsx("button",{className:"ebtn qpf",id:"btn-qpf-dl",children:"💾 Save .qpf"}),e.jsx("button",{className:"ebtn pdf",id:"btn-print2",children:"🖨 Print / PDF"})]})]}),e.jsx("div",{id:"resize-handle",title:"Drag to resize sidebar"}),e.jsxs("div",{id:"right-col",children:[e.jsx("div",{id:"settings-panel",children:e.jsxs("div",{className:"sp-inner",children:[e.jsxs("div",{className:"sp-group",children:[e.jsxs("div",{className:"sp-label",children:["Font Size ",e.jsx("span",{id:"v-fs",children:"10.5pt"})]}),e.jsx("input",{type:"range",id:"r-fs",min:"7",max:"15",step:"0.5",defaultValue:"10.5"})]}),e.jsxs("div",{className:"sp-group",children:[e.jsxs("div",{className:"sp-label",children:["Line Spacing ",e.jsx("span",{id:"v-lh",children:"1.38"})]}),e.jsx("input",{type:"range",id:"r-lh",min:"0.8",max:"1.75",step:"0.02",defaultValue:"1.38"})]}),e.jsxs("div",{className:"sp-group",children:[e.jsxs("div",{className:"sp-label",children:["Page Margin ",e.jsx("span",{id:"v-pad",children:"0.9cm"})]}),e.jsx("input",{type:"range",id:"r-pad",min:"0",max:"2.5",step:"0.05",defaultValue:"0.9"})]}),e.jsxs("div",{className:"sp-group",children:[e.jsx("div",{className:"sp-label",children:"Orientation"}),e.jsxs("div",{className:"seg",id:"seg-orient",children:[e.jsx("button",{className:"seg-btn active","data-v":"auto",children:"Auto"}),e.jsx("button",{className:"seg-btn","data-v":"portrait",children:"Portrait"}),e.jsx("button",{className:"seg-btn","data-v":"landscape",children:"Landscape"})]})]}),e.jsxs("div",{className:"sp-group",children:[e.jsx("div",{className:"sp-label",children:"Cut Line Style"}),e.jsxs("div",{className:"seg",id:"seg-cut",children:[e.jsx("button",{className:"seg-btn","data-v":"dotted",children:"···"}),e.jsx("button",{className:"seg-btn active","data-v":"dashed",children:"- -"}),e.jsx("button",{className:"seg-btn","data-v":"solid",children:"───"}),e.jsx("button",{className:"seg-btn","data-v":"scissors",children:"✂"})]})]}),e.jsxs("div",{className:"sp-group",id:"wm-source-group",children:[e.jsx("div",{className:"sp-label",children:"Watermark Source"}),e.jsxs("div",{className:"seg",id:"seg-wm",children:[e.jsx("button",{className:"seg-btn active","data-v":"none",children:"None"}),e.jsx("button",{className:"seg-btn","data-v":"custom",children:"Custom Image"}),e.jsx("button",{className:"seg-btn","data-v":"saved",children:"Saved Template"}),e.jsx("button",{className:"seg-btn","data-v":"default",children:"Protected Default"})]}),e.jsx("div",{id:"wm-actions-row"}),e.jsx("input",{type:"file",id:"wm-file",accept:".svg,.png,.jpg,.jpeg,.webp",style:{display:"none"}})]}),e.jsxs("div",{id:"wm-controls-wrap",style:{display:"none"},children:[e.jsxs("div",{className:"sp-group",children:[e.jsxs("div",{className:"sp-label",children:["Watermark Opacity ",e.jsx("span",{id:"v-wmo",children:"8%"})]}),e.jsx("input",{type:"range",id:"r-wmo",min:"0",max:"35",step:"1",defaultValue:"8"})]}),e.jsxs("div",{className:"sp-group",children:[e.jsxs("div",{className:"sp-label",children:["Watermark Size ",e.jsx("span",{id:"v-wms",children:"55%"})]}),e.jsx("input",{type:"range",id:"r-wms",min:"20",max:"90",step:"5",defaultValue:"55"})]})]}),e.jsxs("div",{className:"sp-group",children:[e.jsx("div",{className:"sp-label",children:"Paper Language"}),e.jsxs("div",{className:"seg",id:"seg-lang",children:[e.jsx("button",{className:"seg-btn","data-v":"full-bn",title:"সব সংখ্যা বাংলায় (১, ২, ৩)",children:"পূর্ণ বাংলা"}),e.jsx("button",{className:"seg-btn active","data-v":"mixed",title:"বাংলা ও ইংরেজি মিশ্রিত",children:"Mixed"}),e.jsx("button",{className:"seg-btn","data-v":"full-en",title:"All numbers & labels in English",children:"Full English"})]})]})]})}),e.jsxs("div",{id:"preview",children:[e.jsxs("div",{id:"preview-bar",children:[e.jsx("span",{className:"pbar-label",children:"Copies / Sheet:"}),e.jsx("button",{className:"lchip active","data-l":"1",children:"Mono (1/pg)"}),e.jsx("button",{className:"lchip","data-l":"2",children:"Double (2/pg)"}),e.jsx("button",{className:"lchip","data-l":"4",children:"Quad (4/pg)"}),e.jsx("button",{className:"lchip","data-l":"flow",children:"Flow"}),e.jsx("div",{className:"spacer"}),e.jsx("span",{id:"pbar-info",style:{fontSize:"0.7rem",color:"var(--text3)"}}),e.jsx("div",{className:"vdiv"}),e.jsx("button",{className:"zbtn",id:"z-out",children:"−"}),e.jsx("span",{id:"zlabel",children:"72%"}),e.jsx("button",{className:"zbtn",id:"z-in",children:"+"})]}),e.jsx("div",{id:"preview-vp"})]})]})]}),e.jsx("div",{id:"dia-modal",children:e.jsxs("div",{id:"dia-box",children:[e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"},children:[e.jsx("strong",{style:{fontSize:"0.88rem"},children:"✏ Draw / Upload Diagram"}),e.jsx("button",{className:"ibtn del",id:"dia-cancel",children:"✕ Close"})]}),e.jsxs("div",{id:"dia-toolbar",children:[e.jsx("button",{className:"dtool active","data-dtool":"pen",children:"✏ Free"}),e.jsx("button",{className:"dtool","data-dtool":"line",children:"╱ Line"}),e.jsx("button",{className:"dtool","data-dtool":"rect",children:"▭ Rect"}),e.jsx("button",{className:"dtool","data-dtool":"circle",children:"◯ Circle"}),e.jsx("button",{className:"dtool","data-dtool":"arrow",children:"→ Arrow"}),e.jsx("button",{className:"dtool","data-dtool":"text",children:"T Text"}),e.jsx("button",{className:"dtool","data-dtool":"eraser",children:"⌫ Erase"}),e.jsx("input",{type:"color",id:"dia-color",defaultValue:"#000000",title:"Stroke color",style:{width:"28px",height:"26px",padding:"1px",borderRadius:"4px",cursor:"pointer"}}),e.jsxs("select",{id:"dia-size",defaultValue:"2",style:{width:"auto",fontSize:"0.72rem",padding:"3px 6px"},children:[e.jsx("option",{value:"1.5",children:"Thin"}),e.jsx("option",{value:"2",children:"Normal"}),e.jsx("option",{value:"3.5",children:"Thick"})]}),e.jsx("button",{className:"dtool",id:"dia-clear",style:{marginLeft:"auto",color:"var(--red)"},children:"🗑 Clear"}),e.jsx("button",{className:"dtool",id:"dia-img-load",children:"📂 Load Image"})]}),e.jsx("canvas",{id:"dia-canvas",width:548,height:320}),e.jsx("div",{style:{display:"flex",gap:"8px",justifyContent:"flex-end"},children:e.jsx("button",{className:"sbtn accent",id:"dia-save",style:{padding:"6px 18px"},children:"✓ Insert Diagram"})})]})}),e.jsxs("div",{id:"info",children:[e.jsxs("div",{className:"g-head",children:[e.jsx("h3",{children:"ℹ সম্পূর্ণ ব্যবহার নির্দেশিকা"}),e.jsx("button",{className:"ibtn",id:"btn-info-close",children:"✕"})]}),e.jsxs("div",{className:"g-body",children:[e.jsx("h4",{children:"১. প্রশ্নপত্র তৈরি করার দুটি উপায়"}),e.jsxs("p",{children:[e.jsx("strong",{children:"উপায় ক — সরাসরি টাইপ করুন:"})," বামদিকের প্যানেলে ",e.jsx("em",{children:"Exam Info"})," কার্ডে পরীক্ষার নাম, বিষয়, শ্রেণী, সময় ও পূর্ণমান লিখুন। তারপর প্রতিটি ",e.jsx("em",{children:"Section"}),"-এ ",e.jsx("code",{children:"+ Add Question"})," বোতামে ক্লিক করে প্রশ্ন যোগ করুন।"]}),e.jsxs("p",{style:{marginTop:"5px"},children:[e.jsx("strong",{children:"উপায় খ — AI দিয়ে ছবি/টেক্সট থেকে অটো-ইম্পোর্ট:"}),e.jsx("br",{}),"১. উপরে ",e.jsx("code",{children:"📥 Import QPF"})," → ",e.jsx("code",{children:"🤖 Get AI Prompt"})," ট্যাবে যান।",e.jsx("br",{}),"২. প্রম্পট কপি করে ChatGPT / Gemini-তে প্রশ্নপত্রের ছবি সহ পেস্ট করুন।",e.jsx("br",{}),"৩. AI যে QPF টেক্সট দেবে সেটি কপি করে ",e.jsx("code",{children:"📋 Paste QPF Text"})," বক্সে পেস্ট করে ",e.jsx("code",{children:"⚡ Load into Editor"})," চাপুন।"]}),e.jsx("h4",{children:"২. বাংলা ও ইংরেজি ভগ্নাংশ এবং গণিত (Bilingual Math & LaTeX)"}),e.jsx("p",{children:"প্রশ্ন বা অপশনে বাংলা ও ইংরেজি উভয় ভাষাতেই ভগ্নাংশ, ভাগ ও সমীকরণ লেখা যায়:"}),e.jsx("pre",{children:`বাংলা ভগ্নাংশ (LaTeX):  $\\frac{লব}{হর}$ বা [EQ:\\frac{৩}{৪}]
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
[CHEM:2H2 + O2 -> 2H2O]   →  2H₂ + O₂ → 2H₂O`}),e.jsx("h4",{children:"3. Symbols — [SYM:...]"}),e.jsxs("p",{children:[e.jsx("code",{children:"[SYM:deg]"})," °   ",e.jsx("code",{children:"[SYM:celsius]"})," °C   ",e.jsx("code",{children:"[SYM:ohm]"})," Ω   ",e.jsx("code",{children:"[SYM:micro]"})," μ  "," ",e.jsx("code",{children:"[SYM:alpha]"})," α   ",e.jsx("code",{children:"[SYM:beta]"})," β   ",e.jsx("code",{children:"[SYM:pi]"})," π   ",e.jsx("code",{children:"[SYM:pm]"})," ±  "," ",e.jsx("code",{children:"[SYM:times]"})," ×   ",e.jsx("code",{children:"[SYM:div]"})," ÷"]}),e.jsx("h4",{children:"4. Subscript & Superscript"}),e.jsxs("p",{children:[e.jsx("code",{children:"x[SUP:2]"})," → x²  |  ",e.jsx("code",{children:"H[SUB:2]O"})," → H₂O"]})]})]}),e.jsx("div",{id:"toasts"}),e.jsx(ot,{isOpen:de,onClose:()=>re(!1),source:"qp-maker",studioLabel:"প্রশ্নপত্র Maker (QP Studio)",onRestoreItem:b=>{var F;return(F=A.current)==null?void 0:F.call(A,b)}}),e.jsx(it,{open:le,onClose:()=>oe(!1),onUnlocked:b=>{var F;oe(!1),(F=S.current)==null||F.call(S,b)}})]})}export{Et as default};
