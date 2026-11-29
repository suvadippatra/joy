import{c as W,r as g,j as e,F as R,X as O,O as X,D as H}from"./index-BgF-Qr-a.js";import{d as G,a as V}from"./cbtMaker-B4Qm1NIv.js";import{t as _,c as Y,f as D}from"./cbtCompiler-E10JFDat.js";import{s as F}from"./svgSanitizer-CvvYr7HF.js";import{warmUpKatexFontCache as Z,getOfflineKatexFontCss as J}from"./katexFontBridge-8oBR7OKe.js";import{L as Q}from"./loader-circle-BKuxpGdb.js";/**
 * @license lucide-react v0.546.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ee=[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4",key:"1pf5j1"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4",key:"tnqrlb"}],["path",{d:"m5 12-3 3 3 3",key:"oke12k"}],["path",{d:"m9 18 3-3-3-3",key:"112psh"}]],te=W("file-code-2",ee);function m(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function K(s){return!s||!s.trim()?"":s.replace(/\r\n/g,`
`).split(/\n{2,}/).map(n=>n.trim()).filter(Boolean).map(n=>`<p class="qp-para">${n.split(`
`).map(l=>D(l.trim())).join("<br/>")}</p>`).join("")}let j=null;async function se(){if(j!==null)return j;try{await Z().catch(()=>{});const s=await fetch("/libs/katex.min.css");if(s.ok){const t=await s.text();if(!t.trim().startsWith("<!DOCTYPE")){const n=t.replace(/@font-face\s*\{[^}]*\}/gi,""),r=typeof window<"u"?new URL("/joy/",window.location.origin).href:"/";return j=`${J(r)}
${n}`,j}}}catch{}return j="",j}async function ae(s,t){var k;const n=await se(),r=s.reduce((a,u)=>a+(Number(u.marksAllotted)>0?Number(u.marksAllotted):t.correctMarks),0),l=((k=t.instructions)==null?void 0:k.trim())||`1. This question paper contains ${s.length} questions in English.
2. For Multiple Choice Questions (MCQ), each correct answer carries +${t.correctMarks} marks and each wrong answer carries -${t.wrongMarks} mark.
3. For Numerical Answer Type (NAT) questions, enter the correct numerical value; there is no negative marking for NAT questions.`,x=s.map((a,u)=>{const w=Number(a.marksAllotted)>0?Number(a.marksAllotted):t.correctMarks,f=a.type==="NAT"?0:t.wrongMarks,$=K(a.questionText);let v="";if(a.diagramImageUrl&&(v+=`<div class="qp-diagram"><img src="${m(a.diagramImageUrl)}" alt="Diagram for Q${u+1}" /></div>`),a.diagramSvg){const N=F(a.diagramSvg);N&&(v+=`<div class="qp-diagram qp-svg">${N}</div>`)}let q="";if(a.type==="MCQ"&&a.options.length>0){const C=a.options.some(b=>(b.text||"").length>48||!!b.imageUrl)?"qp-options-grid-1":"qp-options-grid-2",T=a.options.map((b,A)=>{const M=b.label||String.fromCharCode(65+A),S=D(b.text||""),I=b.imageUrl?`<div class="qp-opt-img"><img src="${m(b.imageUrl)}" alt="Option ${m(M)}" /></div>`:"";return`<div class="qp-option-item">
              <span class="qp-opt-label">(${m(M.toLowerCase())})</span>
              <div class="qp-opt-body">${S}${I}</div>
            </div>`}).join("");q=`<div class="qp-options ${C}">${T}</div>`}else a.type==="NAT"&&(q='<div class="qp-nat-box">Answer (Numerical Value): ________________________</div>');return`<article class="qp-question-block">
        <div class="qp-q-header">
          <span class="qp-q-num">Q.${u+1}</span>
          <span class="qp-q-meta">[${m(a.type)} &middot; +${w}${f>0?`, -${f}`:""} Marks${a.exam?` &middot; ${m(a.exam)}${a.year?` ${a.year}`:""}`:""}]</span>
        </div>
        <div class="qp-q-content">${$}</div>
        ${v}
        ${q}
      </article>`}).join(`
`),i=s.map((a,u)=>`<div class="qp-ans-cell">
        <span class="qp-ans-q">Q.${u+1}</span>
        <span class="qp-ans-val">${m(a.answerKeyRaw||a.answerKey||"N/A")}</span>
      </div>`).join(""),c=s.map((a,u)=>{var f;const w=(f=a.solutionText)!=null&&f.trim()?K(a.solutionText):'<p class="qp-para"><em>No detailed text solution provided.</em></p>';return`<div class="qp-sol-block">
        <div class="qp-sol-head">
          <strong>Q.${u+1}</strong> &mdash; Correct Answer: <span class="qp-sol-ans">${m(a.answerKeyRaw||a.answerKey||"N/A")}</span>
          <span class="qp-sol-id">(${m(a.uniqueId)})</span>
        </div>
        <div class="qp-sol-body">${w}</div>
      </div>`}).join(`
`),p=`${(t.examTitle||"Advanced_Physics_Question_Paper").replace(/[^a-zA-Z0-9_-]+/g,"_").replace(/^_+|_+$/g,"")||"Question_Paper"}_QP.html`;return{html:`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${m(t.examTitle||"Question Paper")}</title>
  <style>
    ${n}
    @page {
      size: A4 portrait;
      margin: 12mm 12mm 14mm 12mm;
    }
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      padding: 0;
      background: #f1f5f9;
      color: #0f172a;
      font-family: "Times New Roman", Times, Georgia, serif;
      font-size: 11pt;
      line-height: 1.48;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .qp-toolbar {
      position: sticky;
      top: 0;
      z-index: 100;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 18px;
      background: #0f172a;
      color: #f8fafc;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      box-shadow: 0 2px 10px rgba(0,0,0,0.18);
    }
    .qp-toolbar-title {
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.01em;
    }
    .qp-toolbar-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .qp-btn {
      cursor: pointer;
      border: 1px solid #334155;
      background: #1e293b;
      color: #f8fafc;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      transition: background 0.15s;
    }
    .qp-btn:hover {
      background: #334155;
    }
    .qp-btn-primary {
      background: #2563eb;
      border-color: #2563eb;
    }
    .qp-btn-primary:hover {
      background: #1d4ed8;
    }
    .qp-sheet {
      max-width: 210mm;
      margin: 18px auto;
      background: #ffffff;
      padding: 14mm 14mm;
      box-shadow: 0 4px 20px rgba(15, 23, 42, 0.08);
      border: 1px solid #cbd5e1;
    }
    .qp-header-box {
      border-bottom: 2px solid #000000;
      padding-bottom: 8px;
      margin-bottom: 12px;
      text-align: center;
    }
    .qp-inst {
      font-size: 11pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin: 0 0 3px 0;
    }
    .qp-title {
      font-size: 16pt;
      font-weight: 700;
      margin: 0 0 3px 0;
    }
    .qp-subtitle {
      font-size: 11pt;
      font-style: italic;
      margin: 0 0 8px 0;
    }
    .qp-meta-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 10.5pt;
      font-weight: 700;
      border-top: 1px solid #000000;
      padding-top: 5px;
    }
    .qp-instructions {
      border: 1px solid #334155;
      background: #f8fafc;
      padding: 7px 10px;
      font-size: 9.5pt;
      margin-bottom: 14px;
      white-space: pre-line;
    }
    .qp-instructions-title {
      font-weight: 700;
      text-transform: uppercase;
      font-size: 9pt;
      margin-bottom: 2px;
    }
    .qp-questions-container.cols-2 {
      column-count: 2;
      column-gap: 7mm;
      column-rule: 0.5px solid #94a3b8;
    }
    .qp-questions-container.cols-1 {
      column-count: 1;
    }
    .qp-question-block {
      break-inside: avoid;
      page-break-inside: avoid;
      margin-bottom: 12px;
      padding-bottom: 9px;
      border-bottom: 0.5px dashed #cbd5e1;
    }
    .qp-q-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 3px;
    }
    .qp-q-num {
      font-weight: 700;
      font-size: 11pt;
    }
    .qp-q-meta {
      font-size: 8.5pt;
      color: #334155;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .qp-q-content {
      text-align: justify;
    }
    .qp-para {
      margin: 0 0 5px 0;
    }
    .qp-para:last-child {
      margin-bottom: 0;
    }
    .qp-diagram {
      margin: 6px auto;
      text-align: center;
      max-width: 100%;
    }
    .qp-diagram img, .qp-diagram svg {
      max-width: 100%;
      max-height: 190px;
      height: auto;
      display: inline-block;
    }
    .qp-options {
      margin-top: 6px;
      display: grid;
      gap: 4px 12px;
    }
    .qp-options-grid-2 {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .qp-options-grid-1 {
      grid-template-columns: 1fr;
    }
    .qp-option-item {
      display: flex;
      align-items: flex-start;
      gap: 5px;
      font-size: 10.5pt;
    }
    .qp-opt-label {
      font-weight: 700;
      flex-shrink: 0;
    }
    .qp-opt-body {
      flex: 1;
      min-width: 0;
    }
    .qp-opt-img img {
      max-width: 100%;
      max-height: 110px;
      margin-top: 3px;
    }
    .qp-nat-box {
      margin-top: 6px;
      font-size: 10pt;
      font-weight: 700;
      color: #1e293b;
    }
    .qp-appendix {
      margin-top: 20px;
      padding-top: 12px;
      border-top: 2px solid #000000;
      page-break-before: always;
    }
    .qp-appendix-title {
      font-size: 13pt;
      font-weight: 700;
      text-transform: uppercase;
      margin: 0 0 10px 0;
      text-align: center;
    }
    .qp-ans-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(95px, 1fr));
      gap: 6px;
      margin-bottom: 18px;
    }
    .qp-ans-cell {
      border: 1px solid #64748b;
      padding: 4px 7px;
      display: flex;
      justify-content: space-between;
      font-size: 9.5pt;
    }
    .qp-ans-q {
      font-weight: 700;
    }
    .qp-ans-val {
      font-weight: 700;
      color: #0f172a;
    }
    .qp-sol-block {
      break-inside: avoid;
      page-break-inside: avoid;
      margin-bottom: 10px;
      padding-bottom: 8px;
      border-bottom: 0.5px solid #cbd5e1;
      font-size: 10pt;
    }
    .qp-sol-head {
      margin-bottom: 3px;
    }
    .qp-sol-ans {
      font-weight: 700;
    }
    .qp-sol-id {
      font-size: 8.5pt;
      color: #64748b;
      margin-left: 6px;
      font-family: monospace;
    }
    .hidden-section {
      display: none !important;
    }
    @media print {
      body {
        background: #ffffff;
      }
      .no-print {
        display: none !important;
      }
      .qp-sheet {
        margin: 0;
        padding: 0;
        border: none;
        box-shadow: none;
        max-width: 100%;
      }
    }
  </style>
</head>
<body>
  <div class="qp-toolbar no-print">
    <div class="qp-toolbar-title">${m(t.examTitle)} &mdash; Printable Question Paper (${s.length} Questions)</div>
    <div class="qp-toolbar-actions">
      <button type="button" class="qp-btn" onclick="toggleColumns()">Toggle 1 / 2 Columns</button>
      <button type="button" class="qp-btn" onclick="toggleAppendix()">Toggle Answer Key &amp; Solutions</button>
      <button type="button" class="qp-btn qp-btn-primary" onclick="window.print()">Print / Save as PDF</button>
    </div>
  </div>

  <main class="qp-sheet">
    <header class="qp-header-box">
      ${t.institutionHeading?`<p class="qp-inst">${m(t.institutionHeading)}</p>`:""}
      <h1 class="qp-title">${m(t.examTitle||"Question Paper")}</h1>
      ${t.subtitle?`<p class="qp-subtitle">${m(t.subtitle)}</p>`:""}
      <div class="qp-meta-bar">
        <span>Time Allowed: ${t.durationMinutes} Minutes</span>
        <span>Total Questions: ${s.length}</span>
        <span>Maximum Marks: ${r}</span>
      </div>
    </header>

    <section class="qp-instructions">
      <div class="qp-instructions-title">General Instructions:</div>
      <div>${m(l)}</div>
    </section>

    <section id="qp-questions" class="qp-questions-container cols-${t.columns}">
      ${x}
    </section>

    <section id="qp-appendix-section" class="qp-appendix ${t.includeAnswerKey||t.includeSolutions?"":"hidden-section"}">
      <h2 class="qp-appendix-title">Answer Key${t.includeSolutions?" & Detailed Solutions":""}</h2>
      <div id="qp-ans-key-wrap" class="${t.includeAnswerKey?"":"hidden-section"}">
        <div class="qp-ans-grid">${i}</div>
      </div>
      <div id="qp-solutions-wrap" class="${t.includeSolutions?"":"hidden-section"}">
        ${c}
      </div>
    </section>
  </main>

  <script>
    function toggleColumns() {
      var el = document.getElementById('qp-questions');
      if (!el) return;
      if (el.classList.contains('cols-2')) {
        el.classList.remove('cols-2');
        el.classList.add('cols-1');
      } else {
        el.classList.remove('cols-1');
        el.classList.add('cols-2');
      }
    }
    function toggleAppendix() {
      var sec = document.getElementById('qp-appendix-section');
      var keyWrap = document.getElementById('qp-ans-key-wrap');
      var solWrap = document.getElementById('qp-solutions-wrap');
      if (!sec) return;
      if (sec.classList.contains('hidden-section')) {
        sec.classList.remove('hidden-section');
        if (keyWrap) keyWrap.classList.remove('hidden-section');
        if (solWrap) solWrap.classList.remove('hidden-section');
      } else {
        sec.classList.add('hidden-section');
      }
    }
  <\/script>
</body>
</html>`,filename:p}}async function ne(s,t,n){var x;const{html:r,filename:l}=await ae(s,t);if(n==="download-html"){_(l,r);return}try{const i=document.createElement("iframe");i.style.position="fixed",i.style.right="0",i.style.bottom="0",i.style.width="0",i.style.height="0",i.style.border="0",document.body.appendChild(i);const c=(x=i.contentWindow)==null?void 0:x.document;c?(c.open(),c.write(r),c.close(),setTimeout(()=>{var d,p;(d=i.contentWindow)==null||d.focus(),(p=i.contentWindow)==null||p.print(),setTimeout(()=>{i.parentNode&&i.parentNode.removeChild(i)},4e3)},350)):_(l,r)}catch{_(l,r)}}function ie(s,t,n,r){const l=s.type==="NAT"?"NAT":"MCQ",x=l==="MCQ"?[0,1,2,3].map(d=>{const p=s.options[d];if(!p)return`Option ${String.fromCharCode(65+d)}`;let h=p.text||"";return p.imageUrl&&(h=`${h} ||IMG:${p.imageUrl}||`),h}):[];let i=0;if(l==="MCQ"){const d=(s.answerKey||"").trim().toUpperCase(),p=s.options.findIndex(h=>h.label.trim().toUpperCase()===d);p>=0&&p<4?i=p:["A","B","C","D"].includes(d)?i=d.charCodeAt(0)-65:["1","2","3","4"].includes(d)&&(i=Number(d)-1)}let c=s.diagramImageUrl||"";if(!c&&s.diagramSvg){const d=F(s.diagramSvg)||s.diagramSvg;c=`data:image/svg+xml;utf8,${encodeURIComponent(d)}`}return{id:t+1,type:l,text:s.questionText,options:x,correct:i,correctNat:l==="NAT"?(s.answerKey||"").trim():"",image:c,table:"",marksCorrect:Number(s.marksAllotted)>0?Number(s.marksAllotted):n,marksWrong:l==="NAT"?0:r,explanation:s.solutionText||""}}async function oe(s,t){const n=t.sectionTitle||"Advanced Physics",r=s.map((c,d)=>ie(c,d,t.correctMarks,t.wrongMarks)),l={agencyName:t.agencyHeading||"National Testing Agency",examTitle:t.examTitle||"Advanced Physics CBT Exam",examSubtitle:n,duration:Math.max(1,Number(t.durationMinutes)||60),timerMode:"COUNTDOWN",fontName:"'KaTeX_Main', serif",mathMode:"LATEX",renderEngine:"KATEX_LOCAL",rules:[...G],audio:{bg:"",start:"",submit:""},constants:[...V],sections:[{name:n,marks:t.correctMarks,negative:t.wrongMarks,maxAttempts:s.length}],questionsBySection:{[n]:r}},{html:x,filename:i}=await Y(l);_(i,x)}function ue({isOpen:s,onClose:t,mode:n,questions:r,defaultTitle:l,defaultSubtitle:x="Advanced Physics",defaultDurationMinutes:i=60,defaultCorrectMarks:c=4,defaultWrongMarks:d=1}){const[p,h]=g.useState(n==="qp"?"Department of Physics":"National Testing Agency"),[k,a]=g.useState(l),[u,w]=g.useState(x),[f,$]=g.useState(String(i)),[v,q]=g.useState(String(c)),[N,C]=g.useState(String(d)),[T,b]=g.useState(2),[A,M]=g.useState(!0),[S,I]=g.useState(!0),[y,P]=g.useState(null);if(g.useEffect(()=>{s&&(h(n==="qp"?"Department of Physics":"National Testing Agency"),a(l||"Advanced Physics Test"),w(x||"Advanced Physics"),$(String(i||60)),q(String(c||4)),C(String(d??1)))},[s,n,l,x,i,c,d]),!s)return null;const L=Math.max(1,parseInt(f,10)||60),E=Math.max(1,parseFloat(v)||4),z=Math.max(0,parseFloat(N)||0),B=async o=>{if(!(r.length===0||y)){P(o);try{await ne(r,{institutionHeading:p.trim(),examTitle:k.trim()||"Advanced Physics Question Paper",subtitle:u.trim(),durationMinutes:L,correctMarks:E,wrongMarks:z,columns:T,includeAnswerKey:A,includeSolutions:S},o),o==="download-html"&&t()}finally{P(null)}}},U=async()=>{if(!(r.length===0||y)){P("cbt-html");try{await oe(r,{agencyHeading:p.trim()||"National Testing Agency",examTitle:k.trim()||"Advanced Physics CBT Exam",sectionTitle:u.trim()||"Advanced Physics",durationMinutes:L,correctMarks:E,wrongMarks:z}),t()}finally{P(null)}}};return e.jsx("div",{className:"fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-4",onClick:t,children:e.jsxs("div",{className:"w-full max-w-md max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden",onClick:o=>o.stopPropagation(),children:[e.jsxs("div",{className:"shrink-0 flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800",children:[e.jsxs("div",{className:"flex items-center gap-2",children:[n==="qp"?e.jsx(R,{className:"w-4 h-4 text-blue-600 dark:text-blue-400"}):e.jsx(te,{className:"w-4 h-4 text-indigo-600 dark:text-indigo-400"}),e.jsx("h3",{className:"text-sm font-bold text-slate-900 dark:text-slate-100",children:n==="qp"?`Export Printable QP (${r.length} Questions)`:`Export Standalone CBT HTML (${r.length} Questions)`})]}),e.jsx("button",{type:"button",onClick:t,className:"p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800",children:e.jsx(O,{className:"w-4 h-4"})})]}),e.jsxs("div",{className:"flex-1 overflow-y-auto p-5 space-y-3.5 text-xs",children:[e.jsxs("div",{children:[e.jsx("label",{className:"block font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1",children:n==="qp"?"Heading / Institution Name":"Header / Conducting Agency"}),e.jsx("input",{type:"text",value:p,onChange:o=>h(o.target.value),placeholder:n==="qp"?"Department of Physics":"National Testing Agency",className:"w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"})]}),e.jsxs("div",{children:[e.jsx("label",{className:"block font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1",children:"Exam Title"}),e.jsx("input",{type:"text",value:k,onChange:o=>a(o.target.value),placeholder:"Advanced Physics Mock Exam",className:"w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"})]}),e.jsxs("div",{children:[e.jsx("label",{className:"block font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1",children:n==="qp"?"Subtitle / Paper Name":"Section Name"}),e.jsx("input",{type:"text",value:u,onChange:o=>w(o.target.value),placeholder:"Advanced Physics",className:"w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"})]}),e.jsxs("div",{className:"grid grid-cols-3 gap-2.5",children:[e.jsxs("div",{children:[e.jsx("label",{className:"block font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1",children:"Time (Min)"}),e.jsx("input",{type:"number",min:1,max:600,value:f,onChange:o=>$(o.target.value),className:"w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"})]}),e.jsxs("div",{children:[e.jsx("label",{className:"block font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1",children:"Correct (+)"}),e.jsx("input",{type:"number",min:1,step:"0.5",value:v,onChange:o=>q(o.target.value),className:"w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"})]}),e.jsxs("div",{children:[e.jsx("label",{className:"block font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1",children:"Wrong (-)"}),e.jsx("input",{type:"number",min:0,step:"0.25",value:N,onChange:o=>C(o.target.value),className:"w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"})]})]}),n==="qp"&&e.jsxs("div",{className:"pt-1 space-y-2.5 border-t border-slate-100 dark:border-slate-800",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400",children:"Page Layout (Pure English)"}),e.jsxs("div",{className:"inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5",children:[e.jsx("button",{type:"button",onClick:()=>b(1),className:`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${T===1?"bg-blue-600 text-white":"text-slate-600 dark:text-slate-300"}`,children:"1-Column A4"}),e.jsx("button",{type:"button",onClick:()=>b(2),className:`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${T===2?"bg-blue-600 text-white":"text-slate-600 dark:text-slate-300"}`,children:"2-Column Compact"})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-4 pt-1",children:[e.jsxs("label",{className:"inline-flex items-center gap-2 cursor-pointer select-none text-slate-700 dark:text-slate-200 font-medium",children:[e.jsx("input",{type:"checkbox",checked:A,onChange:o=>M(o.target.checked),className:"rounded border-slate-300 text-blue-600 focus:ring-blue-500"}),e.jsx("span",{children:"Include Answer Key"})]}),e.jsxs("label",{className:"inline-flex items-center gap-2 cursor-pointer select-none text-slate-700 dark:text-slate-200 font-medium",children:[e.jsx("input",{type:"checkbox",checked:S,onChange:o=>I(o.target.checked),className:"rounded border-slate-300 text-blue-600 focus:ring-blue-500"}),e.jsx("span",{children:"Include Solutions"})]})]})]})]}),e.jsx("div",{className:"shrink-0 px-5 py-3.5 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-end gap-2",children:n==="qp"?e.jsxs(e.Fragment,{children:[e.jsxs("button",{type:"button",disabled:!!y,onClick:()=>B("print-pdf"),className:"inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-500 text-slate-800 dark:text-slate-100 text-xs font-bold transition-colors",children:[y==="print-pdf"?e.jsx(Q,{className:"w-3.5 h-3.5 animate-spin"}):e.jsx(X,{className:"w-3.5 h-3.5 text-blue-600 dark:text-blue-400"}),e.jsx("span",{children:"Print / Save PDF"})]}),e.jsxs("button",{type:"button",disabled:!!y,onClick:()=>B("download-html"),className:"inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors shadow-xs",children:[y==="download-html"?e.jsx(Q,{className:"w-3.5 h-3.5 animate-spin"}):e.jsx(H,{className:"w-3.5 h-3.5"}),e.jsx("span",{children:"Download Printable Page"})]})]}):e.jsxs("button",{type:"button",disabled:!!y,onClick:U,className:"w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors shadow-xs",children:[y==="cbt-html"?e.jsx(Q,{className:"w-3.5 h-3.5 animate-spin"}):e.jsx(H,{className:"w-3.5 h-3.5"}),e.jsx("span",{children:"Download CBT HTML Exam"})]})})]})})}export{ue as D,te as F};
