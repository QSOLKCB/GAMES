// Optional local arcade tour. Nothing in the simulation reads these values.
(function (root) {
  "use strict";
  const cards = {
    BLACKSTAR_AGA: [["Defeat 3 enemies",3],["Recover an archive",1],["Clear a mission",1]],
    VECTOR_ZERO: [["Collect a core",1],["Defeat 4 custodians",4],["Escape a mine",1]],
    CARTRIDGE_ZERO: [["Score 100",100],["Score 500",500],["Score 1,500",1500]],
    PIXELWARFRONT: [["Mine 100",100],["Build 2 structures",2],["Win a mission",1]],
    SEEDSTORM: [["Destroy 10 craft",10],["Graze 15 shots",15],["Clear a stage",1]],
    SUBSPACE: [["Defeat a rival",1],["Score 1,000",1000],["Clear a sector",1]],
    SOVEREIGN_LATTICE: [["Chart 6 systems",6],["Research 2 advances",2],["Hold 3 colonies",3]],
    LATTICE_CORSAIR: [["Make 2 trades",2],["Jump 3 times",3],["Finish a contract",1]],
    SIGNAL_BREACH: [["Capture one relay",1],["Secure the network",1],["Extract alive",1]],
    TERNARYDRIFT: [["Carry 2 units",2],["Jump to another system",1],["Deliver a contract",1]],
  };
  const prefix = "qsol.games.tour.v1.";
  const read = key => {
    try { return localStorage.getItem(prefix + key); } catch { return null; }
  };
  const write = (key, value) => {
    try { localStorage.setItem(prefix + key, String(value)); } catch { /* session only */ }
  };
  const id = document.body.dataset.cabinet;
  const count = bits => (bits & 1) + ((bits >> 1) & 1) + ((bits >> 2) & 1);
  const date = new URLSearchParams(location.search).get("daily");
  const day = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "";
  const daily = day ? "QSOL-"+day : "";
  if (!id) {
    const button = document.getElementById("daily");
    function selectDay(value) {
      button.setAttribute("aria-pressed",String(!!value));
      button.textContent = value ? "Daily · "+value : "Daily seed";
      for (const card of document.querySelectorAll(".game")) {
        const path = card.getAttribute("href").split("?")[0];
        card.setAttribute("href",path+(value ? "?daily="+value : ""));
      }
    }
    button.addEventListener("click",()=>{
      selectDay(button.getAttribute("aria-pressed")==="true" ? "" : new Date().toISOString().slice(0,10));
    });
    selectDay(day);
    const refresh = () => {
      let total = 0;
      for (const card of document.querySelectorAll(".game")) {
        const key = card.getAttribute("href").split("/")[1];
        const earned = count(Number(read(key)));
        total += earned;
        const stars = card.querySelector(".stars") || document.createElement("span");
        stars.className = "stars";
        stars.textContent = "★".repeat(earned) + "☆".repeat(3-earned);
        stars.setAttribute("aria-label", earned+" of 3 stars");
        card.querySelector(".cover").append(stars);
      }
      document.getElementById("progress").textContent = total+" / 30 stars";
    };
    refresh();
    root.addEventListener("pageshow",refresh);
    root.addEventListener("storage",refresh);
    return;
  }

  if (daily) document.addEventListener("DOMContentLoaded",()=>{
    const seed=document.querySelector("#seedInput, #seed-input");
    if (seed) {
      seed.value=daily;
      seed.dispatchEvent(new Event("input",{bubbles:true}));
    }
  },{once:true});
  const bar = document.createElement("div"), dir = document.currentScript.src;
  bar.id = "tour";
  bar.innerHTML = '<a>‹ Arcade</a><button class="mission" type="button" title="Cycle challenge"></button>'+
    '<span class="rank"></span><button class="guide" type="button">Guide</button>'+
    '<button class="full" type="button" aria-label="Toggle fullscreen">⛶</button>';
  document.body.prepend(bar);
  bar.querySelector("a").href = new URL("../index.html"+(day?"?daily="+day:""),dir);
  const mission = bar.querySelector(".mission"), rank = bar.querySelector(".rank");
  const tips = {
    BLACKSTAR_AGA:"Follow the floor arrows. Use doors as you reach them.",
    VECTOR_ZERO:"Follow the diamonds. Check the HUD for vertical turns.",
    CARTRIDGE_ZERO:"Dotted serve and return path in Prism Break · T auto-fire",
    PIXELWARFRONT:"H assigns idle miners · Q selects combat units",
    SEEDSTORM:"T auto-fire · Shift reveals the graze radius",
    SOVEREIGN_LATTICE:"N cycles uncharted neighbours",
    LATTICE_CORSAIR:"N cycles local ports · J autopilot",
    SIGNAL_BREACH:"Gold arc points to a relay or extraction",
    SUBSPACE:"Hold B to brake · Red ring warns of a collision",
    TERNARYDRIFT:"Check the next sale price at dock · Follow the gold arc in flight",
  };
  const guide = bar.querySelector(".guide"), full = bar.querySelector(".full");
  guide.title=tips[id];
  const card = cards[id];
  let bits = Number(read(id)) & 7, focus = Math.max(0,card.findIndex((_,i)=>!(bits & 1<<i)));
  let values = [0,0,0], messageUntil = 0, last = "", active = read("guide."+id) !== "off";
  function draw() {
    rank.textContent = "★ "+count(bits)+"/3";
    guide.setAttribute("aria-pressed",String(active));
    guide.textContent = active ? "Guide on" : "Guide off";
    const [label,target] = card[focus];
    const done = bits & 1<<focus;
    const text = (done ? "★ " : "")+label+(done || target===1 ? "" : " · "+Math.min(target,values[focus])+"/"+target)+" ›";
    if (last !== text) mission.textContent = last = text;
  }
  bar.addEventListener("click",e => {
    if(e.target === guide) {
      active = !active; write("guide."+id,active ? "on":"off");
    } else if(e.target === mission) {
      focus=(focus+1)%3; messageUntil=0;
    } else if(e.target === full) {
      if (document.fullscreenElement) document.exitFullscreen().catch(()=>{});
      else document.documentElement.requestFullscreen().catch(()=>{});
    }
    draw();
    if (e.target.tagName === "BUTTON") e.target.blur();
  });
  full.hidden = !document.fullscreenEnabled;
  draw();
  function track(a,b,c) {
    const now = performance.now();
    if (messageUntil && now>=messageUntil) {
      messageUntil = 0;
      if (bits!==7) focus=card.findIndex((_,i)=>!(bits & 1<<i));
    } else if (values[0]===a && values[1]===b && values[2]===c) return;
    values=[a,b,c];
    for (let i=0;i<3;i++) {
      if (!(bits & 1<<i) && values[i]>=card[i][1]) {
        bits |= 1<<i;
        write(id,bits | (Number(read(id)) & 7));
        focus = i;
        messageUntil = now + 3000;
      }
    }
    draw();
  }
  root.Tour = {daily,track, get enabled(){return active;}};
})(window);
