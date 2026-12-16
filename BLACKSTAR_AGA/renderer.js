(function (root) {
  "use strict";
  const T = root.THREE;
  class BlackstarRenderer {
    constructor(canvas, core) {
      this.core = core;
      this.stage = new root.QsolNative.Stage(canvas, {
        width: 320,
        height: 200,
        perspective: true,
        fov: 43,
        background: "#101719",
      });
      this.stage.scene.fog = new T.Fog("#101719", 7, 24);
      this.lastTick = -1;
      this.lastState = null;
      this.bursts = [];
      this.map = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      this.map.classList.add("native-map");
      canvas.parentElement.appendChild(this.map);
      this.stage.ownedNodes.push(this.map);
      const reticle = document.createElement("span");
      reticle.className = "native-reticle";
      reticle.textContent = "+";
      canvas.parentElement.appendChild(reticle);
      this.stage.ownedNodes.push(reticle);
    }
    render(state, ui = {}) {
      const s = this.stage,
        c = this.core;
      s.begin();
      this.map.style.display = ui.automap && state ? "block" : "none";
      if (!state) {
        s.shakeView(0, 0);
        s.screenFlash("#ffe08e", 0);
        s.text("BLACKSTAR RECOVERY MONITOR // READY");
        s.finish();
        return;
      }
      if (this.lastState !== state) {
        this.lastState = state;
        this.lastTick = -1;
        this.bursts = [];
      }
      if (this.lastTick !== state.tick) {
        this.bursts = this.bursts.filter((e) => state.tick - e.tick < 24);
        for (const e of state.events)
          if (e.type === "enemy-down")
            this.bursts.push({
              x: e.x / c.FP,
              z: e.y / c.FP,
              tick: state.tick,
            });
        this.lastTick = state.tick;
      }
      const palette = ui.palette,
        p = state.player,
        angle = (p.angle / c.ANGLE_MAX) * Math.PI * 2,
        hurt = Math.max(0, Number(ui.hurt) || 0),
        flash = Math.max(0, Number(ui.flash) || 0);
      s.shakeView(ui.shakeX, ui.shakeY);
      s.screenFlash(
        hurt > 0 ? "#961e19" : "#ffe08e",
        hurt > 0 ? Math.max(hurt / 42, flash / 30) : flash / 30,
      );
      s.scene.background.set(palette.sky);
      s.scene.fog.color.set(palette.sky);
      s.camera.position.set(p.x / c.FP, 0.5, p.y / c.FP);
      s.camera.lookAt(
        p.x / c.FP + Math.cos(angle),
        0.5,
        p.y / c.FP + Math.sin(angle),
      );
      // The collision grid is authoritative, including opened doors and breached secrets.
      for (let y = 0; y < state.blueprint.height; y++)
        for (let x = 0; x < state.blueprint.width; x++) {
          const cell = c.cellAt(state, x, y);
          s.item(
            "terrain",
            "box",
            x + 0.5,
            -0.045,
            y + 0.5,
            1,
            0.08,
            1,
            palette.floor,
          );
          if (c.isBlockingCell(state, x, y)) {
            const door = cell === "D" || cell === "K",
              metal = cell === "P",
              barrier = cell === "B";
            const color = door
              ? palette.wall[2]
              : metal
                ? palette.wall[1]
                : barrier
                  ? palette.wall[3]
                  : palette.wall[0];
            s.item(
              door ? "doors" : "terrain",
              "box",
              x + 0.5,
              0.5,
              y + 0.5,
              1,
              1,
              1,
              color,
            );
            s.item(
              "wall-trim",
              "box",
              x + 0.5,
              0.12,
              y + 0.5,
              1.008,
              0.035,
              1.008,
              palette.accent,
            );
            s.item(
              "wall-trim",
              "box",
              x + 0.5,
              0.9,
              y + 0.5,
              1.008,
              0.025,
              1.008,
              palette.wall[3],
            );
            const tint=door ? (cell==="K"?"#ff9a35":"#48feda") : (x+y)%4===0?"#ffa054":"#59b8ff";
            if(door || (x*7+y)%3===0) {
              s.item("wall-trim","box",x+.5,.81,y+.5,1.013,.025,1.013,tint,0,0,0,"glow");
              for(const edge of [.09,.91]) {
                s.item("wall-trim","box",x+edge,.49,y+.5,.055,.58,1.016,"#213045");
                s.item("wall-trim","box",x+.5,.49,y+edge,1.016,.58,.055,"#213045");
              }
            }
          } else {
            s.item("ceiling","box",x+.5,1.086,y+.5,1,.06,1,"#233149");
            if((x+y)%3===0) {
              s.item("ceiling","box",x+.5,1.026,y+.5,.62,.035,.25,"#122337");
              s.item("ceiling","box",x+.5,1.003,y+.5,.52,.015,.12,"#b5f5ff",0,0,0,"glow");
            }
            // Ceiling ribs give real perspective and depth without obscuring the playfield.
            s.item(
              "ceiling",
              "box",
              x + 0.5,
              1.08,
              y + 0.5,
              1,
              0.06,
              0.06,
              palette.wall[3],
            );
          }
        }
      for (const e of state.enemies) {
        const x = e.x / c.FP,
          z = e.y / c.FP;
        const heavy =
          e.kind === "warden" ? 1.4 : e.kind === "bulwark" ? 1.15 : 1;
        const colors = {
          warden: "#893c38",
          bulwark: "#80604b",
          specter: "#567e78",
          drone: "#5b978c",
          trooper: "#9b6542",
        };
        const color = e.pain > 0 ? "#f4d8a1" : colors[e.kind] || "#677c6e";
        const tilt = Math.atan2(p.x/c.FP-x, p.y/c.FP-z);
        const drone = e.kind === "drone";
        const y = drone ? .55 : .45;
        const shell = e.pain > 0 ? "#fff4cf" : color;
        s.stamp("enemies",drone ? "drone" : "sentinel",x,y,z,
          drone ? .023 : .032*Math.min(1.18,heavy),tilt,[shell,"#a8bfd3","#232842","#ff493d"],true);
        s.item("enemies","sphere",x,y,z,.085,.085,.085,shell);
        s.item("shadows","cylinder",x,.002,z,.24*heavy,.008,.17,"#081223",0,tilt,0,"glow");
        if (e.muzzle > 0)
          s.item(
            "effects",
            "diamond",
            x,
            0.47,
            z,
            0.12,
            0.12,
            0.12,
            "#ffcc78",
            0,
            0,
            0,
            "glow",
          );
        if (e.kind === "specter")
          s.item(
            "enemies",
            "box",
            x + 0.23,
            0.58,
            z,
            0.035,
            0.48,
            0.06,
            "#a6c8b4",
          );
        if (e.kind === "bulwark" || e.kind === "warden")
          for (const side of [-1, 1])
            s.item(
              "enemies",
              "bevel",
              x + side * 0.28 * heavy,
              0.48,
              z,
              0.18,
              0.45,
              0.3,
              "#553e32",
            );
        if (e.kind === "warden")
          s.item(
            "indicators",
            "box",
            x,
            0.93,
            z,
            0.6 * Math.max(0, e.health / e.maxHealth),
            0.04,
            0.04,
            "#e6a353",
            0,
            0,
            0,
            "glow",
          );
      }
      const colors = {
        medkit: "#d7d1ad",
        armor: "#4f9b8d",
        cells: "#dd9b4f",
        shells: "#b05942",
        breach: "#8d5b3c",
        vulcan: "#7b897d",
        key: "#f0c764",
        archive: "#d7be83",
      };
      for (const e of state.pickups) {
        const x = e.x / c.FP,
          z = e.y / c.FP,
          a = s.reducedMotion ? 0 : state.tick * 0.015;
        s.item(
          "pickups",
          e.kind === "key" ? "ring" : "diamond",
          x,
          0.24,
          z,
          0.13,
          0.13,
          0.13,
          colors[e.kind] || "#cfba8f",
          0,
          a,
          0,
        );
        if (e.kind === "medkit") {
          s.item("pickups", "box", x, 0.24, z, 0.035, 0.16, 0.15, "#a84d3f");
          s.item("pickups", "box", x, 0.24, z, 0.12, 0.035, 0.15, "#a84d3f");
        }
      }
      const exit = state.blueprint.exit,
        open = !c.missionObjectiveDenial(state);
      s.item(
        "exit",
        "box",
        exit.x + 0.5,
        0.4,
        exit.y + 0.5,
        0.55,
        0.75,
        0.12,
        "#293b35",
      );
      s.item(
        "exit",
        "box",
        exit.x + 0.5,
        0.5,
        exit.y + 0.5,
        0.4,
        0.35,
        0.14,
        open ? "#93d3ac" : "#b85840",
        0,
        0,
        0,
        "glow",
      );
      // Camera-relative weapon is still geometry in the same Three.js scene.
      s.camera.updateMatrixWorld();
      const right = new T.Vector3().setFromMatrixColumn(
        s.camera.matrixWorld,
        0,
      );
      const forward = new T.Vector3(Math.cos(angle), 0, Math.sin(angle));
      const gun = s.camera.position
        .clone()
        .addScaledVector(forward, 0.34)
        .addScaledVector(right, 0.1);
      gun.y -= 0.12;
      for(const side of [-1,1]) {
        s.item("player","box",gun.x+right.x*side*.036,gun.y+.04,gun.z+right.z*side*.036,
          .012,.021,.14,"#173044",0,Math.PI/2-angle);
        s.item("player","box",gun.x+right.x*side*.036,gun.y+.053,gun.z+right.z*side*.036,
          .005,.005,.095,"#58efec",0,Math.PI/2-angle,0,"glow");
      }
      s.item(
        "player",
        "bevel",
        gun.x,
        gun.y,
        gun.z,
        0.09,
        0.09,
        0.19,
        p.weapon === 1 ? "#74523a" : "#52685c",
        0,
        Math.PI / 2 - angle,
      );
      const barrels = p.weapon === 2 ? 3 : p.weapon === 1 ? 2 : 1;
      for (let i = 0; i < barrels; i++) {
        const offset = (i - (barrels - 1) / 2) * 0.029,
          bx = gun.x + right.x * offset + forward.x * 0.075,
          bz = gun.z + right.z * offset + forward.z * 0.075;
        s.item(
          "player",
          "cylinder",
          bx,
          gun.y + 0.02,
          bz,
          0.013,
          0.17,
          0.013,
          "#263d34",
          Math.PI / 2,
          0,
          Math.PI / 2 - angle,
        );
      }
      for (const e of this.bursts) {
        const age = state.tick - e.tick,
          life = 1 - age / 24;
        for (let i = 0; i < (s.reducedMotion ? 1 : 9); i++) {
          const a = i * 2.399,
            r = age * 0.013;
          s.item(
            "effects",
            "diamond",
            e.x + Math.cos(a) * r,
            0.3 + Math.sin(i) * r,
            e.z + Math.sin(a) * r,
            0.06 * life,
            0.06 * life,
            0.06 * life,
            i % 2 ? "#b3a07b" : "#d9864d",
            0,
            age * 0.1,
            a,
          );
        }
      }
      if (state.tick - state.lastShotTick < 3)
        s.item(
          "effects",
          "diamond",
          gun.x + forward.x * 0.13,
          gun.y,
          gun.z + forward.z * 0.13,
          0.035,
          0.035,
          0.035,
          "#ffe8a2",
          0,
          0,
          0,
          "glow",
        );
      const route = root.Tour.enabled ? root.CircuitRoute.corridor(this,state,c) : "";
      const weapon = c.WEAPONS[p.weapon];
      s.text(
        `VITAL ${p.health}  ARMOR ${p.armor}  ${weapon.name} ${weapon.ammo ? p[weapon.ammo] : "∞"}  SCORE ${state.score}\nKEYS ${p.keys}  ARCHIVES ${state.stats.archives}${route ? "  /  "+route : ""}${ui.notice ? " // " + ui.notice : ""}`,
      );
      if (ui.automap) {
        const w = state.blueprint.width,
          h = state.blueprint.height;
        this.map.setAttribute("viewBox", `0 0 ${w} ${h}`);
        let markup = "";
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++)
            if (c.isBlockingCell(state, x, y))
              markup += `<rect x="${x}" y="${y}" width=".9" height=".9" fill="#687c6c"/>`;
        for (const e of state.enemies)
          markup += `<circle cx="${e.x / c.FP}" cy="${e.y / c.FP}" r=".18" fill="#d96f52"/>`;
        if (route && this.route.length) markup += `<polyline fill="none" stroke="#4de8d3" stroke-width=".1" points="${this.route.map(o=>(o.x+.5)+","+(o.y+.5)).join(" ")}"/>`;
        const exit = state.blueprint.exit,
          px = p.x / c.FP,
          py = p.y / c.FP,
          dx = c.cosAngle(p.angle) / c.TRIG_SCALE,
          dy = c.sinAngle(p.angle) / c.TRIG_SCALE;
        markup += `<rect data-marker="exit" x="${exit.x + 0.25}" y="${exit.y + 0.25}" width=".5" height=".5" fill="#65b29c"/>`;
        markup += `<circle data-marker="player" cx="${px}" cy="${py}" r=".23" fill="#f2d286"/>`;
        markup += `<line data-marker="heading" x1="${px}" y1="${py}" x2="${px + dx * 1.2}" y2="${py + dy * 1.2}" stroke="#f2d286" stroke-width=".08"/>`;
        this.map.innerHTML = markup;
      }
      s.finish();
    }
  }
  root.BlackstarRenderer = BlackstarRenderer;
})(window);
