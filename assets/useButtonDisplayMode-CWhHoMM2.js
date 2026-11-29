import{c as s,r as a}from"./index-BgF-Qr-a.js";/**
 * @license lucide-react v0.546.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d=[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2",key:"17jyea"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",key:"zix9uf"}]],g=s("copy",d);/**
 * @license lucide-react v0.546.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2",key:"1m3agn"}],["circle",{cx:"9",cy:"9",r:"2",key:"af1f0g"}],["path",{d:"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21",key:"1xmnt7"}]],M=s("image",y);/**
 * @license lucide-react v0.546.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u=[["path",{d:"M10 8h4",key:"1sr2af"}],["path",{d:"M12 21v-9",key:"17s77i"}],["path",{d:"M12 8V3",key:"13r4qs"}],["path",{d:"M17 16h4",key:"h1uq16"}],["path",{d:"M19 12V3",key:"o1uvq1"}],["path",{d:"M19 21v-5",key:"qua636"}],["path",{d:"M3 14h4",key:"bcjad9"}],["path",{d:"M5 10V3",key:"cb8scm"}],["path",{d:"M5 21v-7",key:"1w1uti"}]],b=s("sliders-vertical",u),l="smart";function c(){try{const t=localStorage.getItem("cbtSettings");if(t){const e=JSON.parse(t);if(e.buttonDisplayMode==="smart"||e.buttonDisplayMode==="icon-only"||e.buttonDisplayMode==="icon-text")return e.buttonDisplayMode}}catch{}return l}function h(t){try{const e=localStorage.getItem("cbtSettings"),o=e?JSON.parse(e):{};o.buttonDisplayMode=t,localStorage.setItem("cbtSettings",JSON.stringify(o)),window.dispatchEvent(new CustomEvent("cbt_settings_changed",{detail:{buttonDisplayMode:t}}))}catch{}}function w(){const[t,e]=a.useState(()=>c());a.useEffect(()=>{const n=()=>{e(c())};return window.addEventListener("cbt_settings_changed",n),window.addEventListener("storage",n),()=>{window.removeEventListener("cbt_settings_changed",n),window.removeEventListener("storage",n)}},[]);const o=a.useCallback(n=>{h(n),e(n)},[]),i=a.useCallback((n,r=!0)=>t==="icon-text"?!0:t==="icon-only"?!1:r&&n,[t]);return{mode:t,setMode:o,buttonDisplayMode:t,setButtonDisplayMode:o,shouldShowLabel:i}}export{g as C,M as I,b as S,w as u};
