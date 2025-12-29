{\rtf1\ansi\ansicpg1252\cocoartf2821
\cocoatextscaling0\cocoaplatform0{\fonttbl\f0\fswiss\fcharset0 Helvetica;}
{\colortbl;\red255\green255\blue255;}
{\*\expandedcolortbl;;}
\paperw11900\paperh16840\margl1440\margr1440\vieww11520\viewh8400\viewkind0
\pard\tx566\tx1133\tx1700\tx2267\tx2834\tx3401\tx3968\tx4535\tx5102\tx5669\tx6236\tx6803\pardirnatural\partightenfactor0

\f0\fs24 \cf0 let DATA = null;\
let selected = null;\
\
const $ = (id) => document.getElementById(id);\
\
function formatPrice(n)\{\
  const sym = DATA.settings.currencySymbol || "\'80";\
  return `$\{n\}$\{sym\}`;\
\}\
\
function totalStock(item)\{\
  return item.variants.reduce((s,v)=> s + (Number(v.stock)||0), 0);\
\}\
\
function matchesSearch(item, q)\{\
  if(!q) return true;\
  const s = q.toLowerCase();\
  if((item.name||"").toLowerCase().includes(s)) return true;\
  if((item.subtitle||"").toLowerCase().includes(s)) return true;\
  return item.variants.some(v => (v.name||"").toLowerCase().includes(s));\
\}\
\
function render()\{\
  $("brand").textContent = DATA.settings.brandName || "Catalogue (prototype)";\
  $("contactNote").textContent = DATA.settings.contactNote || "Rendez-vous : me contacter";\
\
  const q = $("search").value.trim();\
  const f = $("filter").value;\
\
  const grid = $("grid");\
  grid.innerHTML = "";\
\
  const items = DATA.items\
    .filter(it => matchesSearch(it, q))\
    .filter(it => \{\
      const t = totalStock(it);\
      if(f === "in") return t > 0;\
      if(f === "out") return t <= 0;\
      return true;\
    \});\
\
  if(items.length === 0)\{\
    grid.innerHTML = `<div class="card"><div class="card__body">\
      <h3 class="title">Aucun r\'e9sultat</h3>\
      <div class="muted">Change ta recherche ou le filtre.</div>\
    </div></div>`;\
    return;\
  \}\
\
  for(const it of items)\{\
    const t = totalStock(it);\
    const badge = t > 0 ? `En stock ($\{t\})` : `Rupture`;\
    const disabled = t <= 0 ? "disabled" : "";\
\
    const card = document.createElement("div");\
    card.className = "card";\
    card.innerHTML = `\
      <div class="card__img">\
        <img src="$\{it.image\}" alt="$\{it.name\}" loading="lazy" onerror="this.style.display='none'"/>\
      </div>\
      <div class="card__body">\
        <h3 class="title">$\{it.name\}</h3>\
        <div class="sub">$\{it.subtitle || ""\}</div>\
        <div class="badge">$\{badge\}</div>\
        <p class="price">$\{formatPrice(DATA.settings.price)\}</p>\
        <button class="btn" $\{disabled\} type="button">R\'e9server</button>\
      </div>\
    `;\
    card.querySelector("button").addEventListener("click", ()=> openModal(it));\
    grid.appendChild(card);\
  \}\
\}\
\
function openModal(item)\{\
  selected = item;\
\
  $("mTitle").textContent = `R\'e9server \'97 $\{item.name\}`;\
\
  const sel = $("variant");\
  sel.innerHTML = "";\
  item.variants.forEach((v,i)=>\{\
    const opt = document.createElement("option");\
    opt.value = String(i);\
    opt.textContent = `$\{v.name\} \'97 stock: $\{v.stock\}`;\
    opt.disabled = (Number(v.stock)||0) <= 0;\
    sel.appendChild(opt);\
  \});\
\
  $("qty").value = 1;\
  $("name").value = "";\
  $("phone").value = "";\
\
  updateHint();\
  updateMsg();\
\
  $("modal").showModal();\
\}\
\
function updateHint()\{\
  const idx = Number($("variant").value || 0);\
  const v = selected.variants[idx];\
  const stock = Number(v?.stock) || 0;\
  const qty = Number($("qty").value || 1);\
  $("hint").textContent = qty > stock ? `\uc0\u9888 \u65039  Quantit\'e9 > stock ($\{stock\})` : `Stock: $\{stock\}`;\
\}\
\
function buildMsg()\{\
  const idx = Number($("variant").value || 0);\
  const v = selected.variants[idx];\
\
  const qty = Number($("qty").value || 1);\
  const who = $("name").value.trim() || "\'97";\
  const phone = $("phone").value.trim() || "\'97";\
  const price = Number(DATA.settings.price);\
\
  return [\
    `R\'e9servation`,\
    `Nom: $\{who\}`,\
    `T\'e9l\'e9phone: $\{phone\}`,\
    `Article: $\{selected.name\}`,\
    `Variante: $\{v?.name || "\'97"\}`,\
    `Quantit\'e9: $\{qty\}`,\
    `Prix: $\{formatPrice(price)\} / unit\'e9`,\
    `Total: $\{formatPrice(qty * price)\}`,\
    `$\{DATA.settings.contactNote || ""\}`\
  ].filter(Boolean).join("\\n");\
\}\
\
function updateMsg()\{\
  const msg = buildMsg();\
  $("msg").textContent = msg;\
\
  // OPTION A : ouvre WhatsApp avec TON num\'e9ro + message pr\'e9-rempli\
  const wa = (DATA.settings.whatsapp || "").replace(/\\s+/g, "");\
  const cleaned = wa.replace("+", "");\
  $("wa").href = `https://wa.me/$\{cleaned\}?text=$\{encodeURIComponent(msg)\}`;\
\}\
\
async function init()\{\
  const res = await fetch("products.json", \{ cache: "no-store" \});\
  DATA = await res.json();\
\
  $("search").addEventListener("input", render);\
  $("filter").addEventListener("change", render);\
\
  $("close").addEventListener("click", ()=> $("modal").close());\
  $("close2").addEventListener("click", ()=> $("modal").close());\
\
  $("variant").addEventListener("change", ()=>\{ updateHint(); updateMsg(); \});\
  $("qty").addEventListener("input", ()=>\{ updateHint(); updateMsg(); \});\
  $("name").addEventListener("input", updateMsg);\
  $("phone").addEventListener("input", updateMsg);\
\
  $("copy").addEventListener("click", async ()=>\{\
    try\{\
      await navigator.clipboard.writeText($("msg").textContent);\
      $("copy").textContent = "Copi\'e9 \uc0\u9989 ";\
      setTimeout(()=> $("copy").textContent = "Copier", 1200);\
    \} catch \{\
      alert("Copie impossible. Copie manuellement.");\
    \}\
  \});\
\
  render();\
\}\
\
init();\
}