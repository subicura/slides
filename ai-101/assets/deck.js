(() => {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const br = s => esc(s).replace(/\n/g, "<br>");
  const fmtNum = n => Math.round(n).toLocaleString('ko-KR');

  /* 낱말이 하나씩 올라오는 줄. *낱말* 은 강조색, ~낱말~ 은 보조 강조색 */
  function W(line, s, d0 = 0, x = null, gap = 70) {
    let hot = false, cool = false, d = d0, k = 0;
    return String(line).split(' ').filter(Boolean).map(tok => {
      let inner = '', buf = '';
      const put = () => { if (buf) { inner += (hot || cool) ? `<em class="${hot ? 'h' : 'c'}">${esc(buf)}</em>` : esc(buf); buf = ''; } };
      for (const ch of tok) {
        if (ch === '*') { put(); hot = !hot; }
        else if (ch === '~') { put(); cool = !cool; }
        else buf += ch;
      }
      put();
      const h = `<span class="w" data-s="${s}"${x != null ? ` data-x="${x}"` : ''} style="--d:${d}ms;--gd:${k++ * 35}ms"><i>${inner}</i></span>`;
      d += gap;
      return h;
    }).join(' ');
  }
  const LN = (line, s, d0 = 0, cls = '', style = '', extra = '', x = null) =>
    `<div class="ln fit ${cls}" style="${style}" ${extra}>${W(line, s, d0, x)}</div>`;

  /* 출처: 아래 줄 왼쪽에 작게, 제목(src)과 링크(links). 지어낸 내용이 실제 자료로 보일 수 있으면 ex로 덧붙인다(예: '숫자는 예시') */
  function cite(sl) {
    const links = sl.links || [];
    if (!sl.src && !links.length && !sl.ex) return '';
    return `<span class="cite fade" data-s="${sl.cont ? -1 : 0}" style="--d:600ms">${[sl.src ? esc(sl.src) : '', ...links.map(([l, u]) =>
      `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a>`), sl.ex ? esc(sl.ex) : ''].filter(Boolean).join(' · ')}</span>`;
  }
  /* 화살촉: 선이 다 그려진 뒤에 나타난다 */
  const AH = (x, y, deg, s, d, cls = '') => `<path d="M-14,-10L0,0L-14,10" class="ah fade ${cls}" data-s="${s}" style="--d:${d}ms" transform="translate(${(+x).toFixed(1)} ${(+y).toFixed(1)}) rotate(${deg.toFixed(1)})"/>`;
  /* cont: 앞 장과 제목이 같아 이어지는 장. 제목과 아래 줄은 처음부터 보이고, 내용만 바뀐다 */
  /* AI에 붙이는 부품 아이콘(80×80): parts와 kinds가 같이 쓴다 */
  const PIC = {
    talk: '<path d="M12 14h56a7 7 0 0 1 7 7v30a7 7 0 0 1-7 7H40L25 71V58H12a7 7 0 0 1-7-7V21a7 7 0 0 1 7-7zM26 36h.1M40 36h.1M54 36h.1"/>',
    tool: '<path d="M53 13a17 17 0 0 0-21 21L11 55a9 9 0 0 0 13 13l21-21a17 17 0 0 0 21-21L55 37l-11-2-2-11z"/>',
    note: '<path d="M20 9h40a6 6 0 0 1 6 6v50a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6V15a6 6 0 0 1 6-6zM27 27h26M27 40h26M27 53h15"/>',
    bell: '<circle cx="40" cy="44" r="26"/><path d="M40 29v16l11 6M13 21l11-10M67 21L56 11"/>',
    brain: '<path d="M38 17c-5-7-17-6-19 3-8 1-12 10-7 17-5 6-2 16 6 18 2 10 15 12 20 5zM42 17c5-7 17-6 19 3 8 1 12 10 7 17 5 6 2 16-6 18-2 10-15 12-20 5zM25 32c5-1 8 2 8 7M55 32c-5-1-8 2-8 7M24 50c4-2 7-1 9 2M56 50c-4-2-7-1-9 2"/>',
    key: '<circle cx="25" cy="40" r="15"/><path d="M40 40h33M61 40v12M73 40v10"/>',
    bot: '<rect x="13" y="28" width="54" height="40" rx="11"/><path d="M40 28V15M30 45v6M50 45v6M5 43v11M75 43v11"/><circle cx="40" cy="11" r="4"/>',
    mail: '<rect x="8" y="18" width="64" height="46" rx="7"/><path d="M10 23l30 24 30-24"/>',
    cal: '<rect x="10" y="16" width="60" height="54" rx="7"/><path d="M10 33h60M26 9v13M54 9v13M28 50l9 8 15-14"/>',
    hash: '<path d="M32 13l-6 54M55 13l-6 54M13 30h56M11 51h56"/>'
  };
  const MAN = '<svg class="man" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="25" r="16"/><path d="M10 72c0-18 13-27 30-27s30 9 30 27z"/></svg>';
  const pic = k => `<svg class="pt-i" viewBox="0 0 80 80" aria-hidden="true">${PIC[k]}</svg>`;
  /* 날아가는 조각: 원래 글 위에 겹쳐 둔 복사본이, 단계 x에서 to(선택자) 자리로 날아가며 사라진다. 자리는 aim이 잰다. sc는 도착할 때 크기 */
  const fly = (x, to, d, h, cls = '', sc = .3) => `<span class="fly ${cls}" data-x="${x}" data-fly="${to}" style="--d:${d}ms;--sc:${sc}">${h}</span>`;
  /* 설명용 작은 그림 */
  const DRAW = {
    dusk: '<defs><linearGradient id="dwa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B2A63"/><stop offset=".55" stop-color="#E5704B"/><stop offset="1" stop-color="#FFC46B"/></linearGradient></defs><path fill="url(#dwa)" d="M0 0h528v250H0z"/><circle cx="352" cy="150" r="40" fill="#FFE9B0"/><path fill="#8C4560" d="M0 190l90-70 70 48 96-88 110 104 70-52 92 62v56H0z"/><path fill="#33203F" d="M0 214l120-48 130 50 120-42 158 52v24H0z"/>',
    sea: '<defs><linearGradient id="dwb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1E4A"/><stop offset="1" stop-color="#3C7FC4"/></linearGradient></defs><path fill="url(#dwb)" d="M0 0h528v160H0z"/><circle cx="150" cy="66" r="32" fill="#F6F1D8"/><path fill="#123A66" d="M0 160h528v90H0z"/><path fill="none" stroke="#F6F1D8" stroke-opacity=".55" stroke-width="5" stroke-linecap="round" d="M104 178h92M122 198h56M96 220h108"/><path fill="#F4F6FA" d="M356 72v104h-66zM368 96v80h52z"/><path fill="#8C3B2E" d="M282 184h152l-22 30h-104z"/>',
    chart: '<path fill="#141924" d="M0 0h528v250H0z"/><path fill="none" stroke="#3A4356" stroke-width="3" d="M40 34v178h196"/><path fill="#58A6FF" d="M62 142h34v70H62zM114 106h34v106h-34zM166 66h34v146h-34z"/><g fill="none" stroke="#F4F6FA" stroke-width="3"><rect x="336" y="32" width="104" height="44" rx="10"/><rect x="276" y="162" width="96" height="44" rx="10"/><rect x="404" y="162" width="96" height="44" rx="10"/><path d="M388 76v42M324 162v-44h128v44"/></g>',
  };
  const title2 = (sl, s = 0) => sl.title ? `<div class="ttl2">${[].concat(sl.title).map((l, i) => LN(l, sl.cont ? -1 : s, 150 + i * 150, '', `font-size:${sl.tsize || 64}px`)).join('')}</div>` : '';

  const T = {
    cover: sl => (sl.small ? `<div class="small fade" data-s="0">${esc(sl.small)}</div>` : '') + `<div class="center">${sl.lines.map((l, i) =>
      typeof l === 'object' ? LN(l.x, 0, 100, 'dim', `font-size:${l.size || 60}px;margin-bottom:18px`) : LN(l, 0, 350 + i * 200, '', `font-size:${sl.size || 124}px`)).join('')}</div>` +
      (sl.by ? `<div class="by fade" data-s="0" style="--d:900ms">${esc(sl.by)}</div>` : '') +
      (sl.art ? `<div class="cv-art fade" data-s="0" style="--d:900ms"><canvas></canvas></div>` : ''),

    part: sl => {
      /* ag: 목차 이름. ag가 있는 장을 모아 전체 목차를 만들고, 지난 섹션은 흐리게, 지금은 주황. 목차는 움직임 없이 처음부터 보인다 */
      /* 부록(apx)은 번호 없이 목차 맨 아래에 떼어 놓는다 */
      const ag = SLIDES.filter(s => s.ag), k = ag.indexOf(sl), nn = i => String(i + 1).padStart(2, '0');
      if (k < 0) return `<div class="center">${sl.n ? `<div class="pn fade" data-s="0">${esc(sl.n)}</div>` : ''}${sl.lines.map((l, i) =>
        LN(l, 0, 200 + i * 180, '', `font-size:${sl.size || 168}px`)).join('')}</div>`;
      return `<div class="pa-l"><div class="pa-no fade" data-s="0" style="--d:500ms">${sl.apx ? '부록' : nn(k)}</div>${sl.lines.map((l, i) =>
        LN(l, 0, 600 + i * 180, '', `font-size:${sl.size || 136}px`)).join('')}` +
        `${sl.sub ? `<p class="pa-sub fade" data-s="0" style="--d:1100ms">${esc(sl.sub)}</p>` : ''}</div>` +
        `<div class="pa-r"><div class="pa-ls">${ag.map((s, i) =>
          `<div class="pa-it${i < k ? ' past' : i === k ? ' cur' : ''}${s.apx ? ' apx' : ''}"><b>${s.apx ? '부록' : nn(i)}</b>${esc(s.ag)}</div>`).join('')}</div></div>`;
    },

    say: sl => {
      let html = '', ms = 0;
      sl.lines.forEach((l, i) => {
        const o = typeof l === 'object' ? l : { x: l };
        const st = o.s || 0;
        ms = Math.max(ms, st);
        html += LN(o.x, st, st ? 0 : 150 + i * 170, o.dim ? 'dim' : '', `font-size:${o.size || sl.size || 132}px${o.dim ? ';margin-bottom:14px' : ''}${st && !o.dim ? ';margin-top:32px' : ''}`);
      });
      if (sl.sub) html += `<p class="sub wipe" data-s="${ms + 1}">${br(sl.sub)}</p>`;
      /* bye: 맨 아래 인사와 X 프로필. [인사, [아이디, 주소]] */
      const xi = '<svg viewBox="0 0 24 24" aria-label="X"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>';
      if (sl.bye) html += `<div class="bye fade" data-s="${ms}" style="--d:700ms"><p>${esc(sl.bye[0])}</p><div>${sl.bye.slice(1).map(([l, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${xi}${esc(l)}</a>`).join('')}</div></div>`;
      return `<div class="center">${html}</div>` + (sl.art ? `<div class="cv-art sw fade" data-s="0" style="--d:900ms"><canvas></canvas></div>` : '');
    },

    case: sl => {
      let h = '<div class="flow">';
      h += `<div class="ttl">${sl.title.map((l, i) => LN(l, 0, 200 + i * 150, '', `font-size:${sl.tsize || 100}px`)).join('')}</div>`;
      if (sl.body) h += `<p class="body wipe" data-s="0" style="--d:900ms">${esc(sl.body)}</p>`;
      if (sl.qs) h += `<div class="qs">${sl.qs.map((q, i) => LN(q, i + 1, 0, 'q', '', i < sl.qs.length - 1 ? `data-dim="${i + 2}"` : '')).join('')}</div>`;
      return h + '</div>';
    },

    rows: sl => {
      let h = '<div class="flow">' + title2(sl);
      if (sl.desc) h += `<p class="desc wipe" data-s="0" style="--d:700ms">${esc(sl.desc)}</p>`;
      let s = sl.first ?? 1;
      h += `<div class="rows${sl.small ? ' sm' : ''}">`;
      sl.rows.forEach(r => {
        const st = s;
        let val;
        if (r.q) {
          val = `<span class="rl"><span class="rv" data-s="${st}" data-x="${st + 1}">${esc(r.q)}</span><span class="rv swap" data-s="${st + 1}">${esc(r.v)}</span></span>`;
          s += 2;
        } else if (r.c != null) {
          val = `<span data-count="${r.c}" data-pre="${esc(r.pre || '')}" data-suf="${esc(r.suf || '')}" data-s="${st}">${esc(r.v)}</span>`;
          s += 1;
        } else { val = esc(r.v); s += 1; }
        h += `<div class="r wipe${r.hot ? ' hot' : ''}" data-s="${st}"><span class="val">${val}</span><span class="lab">${esc(r.l)}</span></div>`;
      });
      h += '</div><div class="tail">';
      if (sl.end) { h += LN(sl.end, s, 0, 'end'); s++; }
      if (sl.q) { h += LN(sl.q, s, 0, 'q'); s++; }
      return h + '</div></div>';
    },

    list: sl => {
      const n = sl.items.length;
      const fs = sl.size || (n <= 3 ? 80 : n === 4 ? 72 : n === 5 ? 66 : 58);
      const s0 = sl.all ? 0 : (sl.first ?? 1);
      const last = sl.all ? 0 : s0 + n - 1;
      let h = '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:600ms">${esc(sl.desc)}</p>` : '');
      h += `<div class="items${sl.title ? '' : ' notitle'}" style="font-size:${fs}px;grid-template-columns:repeat(${sl.cols || 1},max-content)">`;
      sl.items.forEach((it, i) => {
        const st = sl.all ? 0 : s0 + i;
        const dim = (!sl.all && sl.focus !== false && i < n - 1) ? `data-dim="${st + 1}-${last + (sl.end && !sl.q ? 1 : 0)}"` : '';
        const o = typeof it === 'object' ? it : { x: it };
        const d = sl.all ? 400 + i * 120 : 0;
        /* joke: 농담 한 줄. 다음 단계에서 줄이 그어진다 */
        if (o.joke) h += `<div class="jk">${LN(o.x, st, d, 'it', '', dim)}<i class="jk-x" data-s="${st + 1}"${st + 2 <= last ? ` data-dim="${st + 2}-${last}"` : ''}></i></div>`;
        else if (o.sub) h += `<div class="itw" ${dim}>${LN(o.x, st, d, 'it')}<div class="isub fade" data-s="${st}" style="--d:${d + 350}ms">${esc(o.sub)}</div></div>`;
        else h += LN(o.x, st, d, 'it', '', dim);
      });
      h += '</div>';
      if (sl.q) h += `<div class="tail">${LN(sl.q, last + 1, 0, 'q')}</div>`;
      else if (sl.end) h += `<div class="tail">${LN(sl.end, last + 1, 0, 'exend')}</div>`;
      return h + '</div>';
    },

    two: sl => {
      const sL = 1, sR = 2;
      const col = (c, s) => `<div class="col">${c.h ? `<div class="ch fade" data-s="${s}">${esc(c.h)}</div>` : ''}${(c.big || []).map((b, i) =>
        LN(b, s, 100 + i * 150, 'cbig')).join('')}${c.n ? `<div class="cshare${c.hot ? ' hot' : ''} fade" data-s="${s}" style="--d:450ms"><b>${esc(c.n[0])}</b>${esc(c.n[1])}</div>` : ''}${c.p ? `<p class="cp wipe" data-s="${s}" style="--d:600ms">${br(c.p)}</p>` : ''}</div>`;
      let h = '<div class="flow">' + title2(sl);
      h += `<div class="cols">${col(sl.L, sL)}<div class="vr fade" data-s="${sL}"></div>${col(sl.R, sR)}</div>`;
      if (sl.q) h += `<div class="tail">${LN(sl.q, sR + 1, 0, 'q')}</div>`;
      return h + '</div>';
    },

    split: sl => {
      let s = 0;
      const block = (b, sA) => {
        let sB = sA;
        let v, sub = '';
        if (b.spin) {
          sB = ++s;
          v = `<span class="rl"><span class="rv" data-s="${sA}" style="--d:${sA ? 0 : 500}ms"><span class="odo" data-s="${sB}" style="--n:${b.spin.length - 1}"><span class="strip">${b.spin.map(x => `<b>${esc(x)}</b>`).join('')}</span></span></span></span>`;
        } else if (b.v1) {
          sB = ++s;
          v = `<span class="rl"><span class="rv" data-s="${sA}" data-x="${sB}" style="--d:${sA ? 0 : 500}ms">${esc(b.v)}</span><span class="rv cool swap" data-s="${sB}">${esc(b.v1)}</span></span>`;
        } else {
          v = `<span class="rl"><span class="rv" data-s="${sA}" style="--d:${sA ? 0 : 500}ms">${esc(b.v)}</span></span>`;
        }
        if (b.s0 || b.s1) {
          sub = `<div class="bs"><span class="rl">${b.s0 ? `<span class="rv" data-s="${sA}"${b.s1 ? ` data-x="${sB}"` : ''} style="--d:${sA ? 300 : 800}ms;--gd:250ms">${esc(b.s0)}</span>` : ''}${b.s1 ? `<span class="rv swap ${b.spin ? 'hot' : 'cool'}" data-s="${sB}" style="--d:${b.spin ? 1500 : 250}ms">${esc(b.s1)}</span>` : ''}</span></div>`;
        }
        return `<div class="blk"><div class="bl wipe" data-s="${sA}" style="--d:${sA ? 0 : 300}ms">${esc(b.l)}</div><div class="bv">${v}</div>${sub}</div>`;
      };
      const L = block(sl.L, 0);
      const sRa = ++s;
      const R = block(sl.R, sRa);
      let mid = '<div></div>';
      if (sl.mid) { const sm = ++s; mid = `<div class="mid fade" data-s="${sm}">${esc(sl.mid)}</div>`; }
      let h = '<div class="flow">' + title2({ title: sl.title, tsize: sl.tsize || 52 }) + `<div class="blks">${L}${mid}${R}</div><div class="tail">`;
      if (sl.end) h += LN(sl.end, ++s, 0, 'end');
      if (sl.q) h += LN(sl.q, ++s, 0, 'q');
      return h + '</div></div>';
    },

    grid: sl => {
      let h = '<div class="flow">' + title2(sl);
      h += `<div class="grid" style="grid-template-columns:repeat(${sl.cols || 3},1fr)">${sl.cells.map((c, i) =>
        typeof c === 'object'
          ? `<div class="cell cd wipe" data-s="0" style="--d:${500 + i * 90}ms"><b>${esc(c.h)}</b><span>${br(c.d)}</span></div>`
          : `<div class="cell wipe" data-s="0" style="--d:${500 + i * 90}ms">${esc(c)}</div>`).join('')}</div>`;
      if (sl.q) h += `<div class="tail">${LN(sl.q, 1, 0, 'q')}</div>`;
      return h + '</div>';
    },

    vote: sl => {
      let h = '<div class="flow">';
      h += `<div class="vt">${sl.title.map((l, i) => LN(l, 0, 150 + i * 150, '', `font-size:${sl.tsize || 84}px`)).join('')}</div>`;
      if (sl.ctx) h += `<p class="ctx wipe" data-s="0" style="--d:800ms">${esc(sl.ctx)}</p>`;
      if (sl.q) h += LN(sl.q, 1, 0, 'vq');
      h += `<div class="opts">${sl.opts.map((o, i) => `<div class="opt wipe" data-s="1" style="--d:${(sl.q ? 400 : 0) + i * 140}ms"><b>${i + 1}</b><span>${esc(o)}</span></div>`).join('')}</div>`;
      return h + '</div>';
    },

    twist: sl => {
      let s = sl.first ?? 1, prs = '';
      sl.pairs.forEach(([a, b, o]) => {
        const sa = s, sb = o && o.wait ? s + 1 : s;
        prs += `<div class="pr">${LN(a, sa, 0, 'pa')}${LN('→ ' + b, sb, sb === sa ? 900 : 0, 'pb')}</div>`;
        s = sb + 1;
      });
      let h = '<div class="flow">' + title2(sl) + `<div class="prs">${prs}</div>`;
      if (sl.q) h += `<div class="tail">${LN(sl.q, s, 0, 'q')}</div>`;
      return h + '</div>';
    },

    kpi: sl => {
      let h = '<div class="flow">' + title2(sl);
      h += `<div class="tiles">${sl.tiles.map(([c, suf, l], i) =>
        `<div class="tile wipe" data-s="1" style="--d:${i * 130}ms"><div class="tn" data-count="${c}" data-suf="${esc(suf)}" data-cd="${i * 130}" data-s="1">0${esc(suf)}</div><div class="tl">${esc(l)}</div></div>`).join('')}</div>`;
      return h + '</div>';
    },

    cycle: sl => `<div class="center"><div class="cyl wipe" data-s="0">${esc(sl.label)}</div><div class="cyw"${sl.size ? ` style="font-size:${sl.size}px"` : ''}><span class="rl">${sl.words.map((w, i) =>
      `<span class="rv${i ? ' swap' : ''}" data-s="${i}"${i < sl.words.length - 1 ? ` data-x="${i + 1}"` : ''} style="--d:${i ? 0 : 400}ms">${esc(w)}</span>`).join('')}</span></div></div>`,

    pairs: sl => `<div class="center"><div class="ppw">${sl.pairs.map((p, i) =>
      `<div class="pp">${p.map((l, j) => LN(l, i, (i ? 520 : 150) + j * 280, j ? 'pp2' : 'pp1', '', '', i < sl.pairs.length - 1 ? i + 1 : null)).join('')}</div>`).join('')}</div></div>`,

    /* 단계별 변화. 열마다 한 단계씩, 마지막에 아래 줄(r)을 한꺼번에 */
    /* 한 사람의 1년: 달이 넘어갈 때마다 '내가 하는 일'이 'AI가 하는 일' 칸으로 옮겨 간다 */
    story: sl => {
      const LW = 790, RX = LW + 60, PAD = 28, TOP = 74, CW = 234, CH = 64, CG = 16, n = sl.months.length;
      const cx = c => PAD + c * (CW + CG);
      let h = '<div class="flow">' + title2(sl);
      /* 흐름 선: 점 간격은 실제 개월 수에 맞춘다. 지금 점은 크게, 지나온 길은 색을 채운다 */
      const mi = sl.months.map(mo => { const [y, m] = mo.m.split('.').map(Number); return y * 12 + m; });
      const tlx = i => `calc(50px + (100% - 100px) * ${((mi[i] - mi[0]) / (mi[n - 1] - mi[0])).toFixed(4)})`;
      h += '<div class="sy-tl fade" data-s="0" style="--d:250ms"><i class="sy-tb"></i>' + sl.months.map((mo, i) => {
        const x = i < n - 1 ? ` data-x="${i + 1}"` : '';
        const seg = i ? `<i class="sy-tp" data-s="${i}" style="left:${tlx(i - 1)};width:calc(${tlx(i)} - ${tlx(i - 1)})"></i>` : '';
        return `${seg}<b class="sy-td" data-s="${i}"${x} style="left:${tlx(i)}"></b><span class="sy-tm" data-s="${i}"${x} style="left:${tlx(i)}">${esc(mo.m)}</span>`;
      }).join('') + '</div>';
      h += '<div class="sy-m">' + sl.months.map((mo, i) => {
        const x = i < n - 1 ? i + 1 : null;
        return `<div class="sy-r">${LN(`“${mo.q}”`, i, i ? 450 : 400, 'sy-q', '', '', x)}</div>`;
      }).join('') + '</div>';
      h += `<div class="sy-b"><div class="sy-ln fade" data-s="0" style="--d:200ms"><b>${esc(sl.me)}</b></div>` +
        `<div class="sy-ln ai fade" data-s="0" style="--d:200ms"><b>${esc(sl.ai)}</b></div><div class="sy-ar fade" data-s="0" style="--d:1000ms">→</div>`;
      sl.aiJobs.forEach((j, k) => {
        h += `<div class="sy-j ai fade" data-s="0" style="--ax:${RX + cx(k % 3)}px;--ay:${TOP + Math.floor(k / 3) * (CH + CG)}px;--bx:var(--ax);--by:var(--ay);--d:${1150 + k * 90}ms">${esc(j)}</div>`;
      });
      /* 왼쪽 칸: 일이 빠지면 남은 칩이 앞으로 당겨진다. 당김은 감싼 층(sy-sh)마다 그 단계의 이동량으로 쌓는다 */
      const J = sl.jobs, ks = J.map((_, k) => k);
      const order = ks.slice().sort((a, b) => J[a].at - J[b].at || a - b);
      const rem = s => ks.filter(k => J[k].at > s);
      const pos = i => [cx(i % 3), TOP + Math.floor(i / 3) * 120];
      const moverD = s => { const m = ks.filter(k => J[k].at === s); return (m.some(k => J[k].claim != null) ? 700 : 300) + Math.max(0, m.length - 1) * 120; };
      const atCount = {};
      J.forEach((j, k) => {
        const slot = sl.aiJobs.length + order.indexOf(k);
        const rank = (atCount[j.at] = (atCount[j.at] || 0) + 1) - 1;
        const d = (ks.some(q => J[q].at === j.at && J[q].claim != null) ? 700 : 300) + rank * 120;
        const [ax, ay] = pos(k);
        let open = '', close = '', px = ax, py = ay;
        for (let st = 1; st < j.at; st++) {
          const [x, y] = pos(rem(st).indexOf(k));
          if (x !== px || y !== py) {
            open += `<div class="sy-sh" data-s="${st}" style="--dx:${x - px}px;--dy:${y - py}px;--sd:${moverD(st) + 250}ms">`;
            close += '</div>'; px = x; py = y;
          }
        }
        const tx = RX + cx(slot % 3) - (px - ax), ty = TOP + Math.floor(slot / 3) * (CH + CG) - (py - ay);
        const stD = j.claim != null && ks.some(q => J[q].at === j.claim) ? moverD(j.claim) + 950 : 600;
        const stp = j.claim != null ? `<i class="sy-st fade" data-s="${j.claim}" data-x="${j.at}" style="--d:${stD}ms">${esc(j.claimText)}</i>` : '';
        h += `<div class="sy-jo fade" data-s="0" style="--d:${450 + k * 80}ms">${open}<div class="sy-j" data-s="${j.at}" style="--ax:${ax}px;--ay:${ay}px;` +
          `--bx:${tx}px;--by:${ty}px;--d:${d}ms">${esc(j.n)}${stp}</div>${close}</div>`;
      });
      if (sl.left) h += `<div class="sy-me fade" data-s="${sl.leftAt}" style="--d:1800ms">${esc(sl.left)}</div>`;
      h += '</div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, n, 0, 'end')}${sl.endSub ? `<p class="desc fade" data-s="${n}" style="--d:500ms">${esc(sl.endSub)}</p>` : ''}</div>`;
      return h + '</div>';
    },

    /* 직무별: 내가 하던 일이 한 줄씩 AI 쪽으로 넘어가고, 오른쪽에 실제 사례가 나온다 */
    jobs: sl => {
      const n = sl.rows.length;
      let h = '<div class="flow">' + title2(sl);
      h += `<div class="jb"><div class="jb-hd fade" data-s="0" style="--d:450ms"><span></span><span>${esc(sl.me)}</span><span>→</span><span class="c">${esc(sl.ai)}</span><span>${esc(sl.where)}</span></div>`;
      sl.rows.forEach((r, i) => {
        const s = i + 1;
        h += `<div class="jb-r"><i class="jb-line fade" data-s="0" style="--d:${550 + i * 80}ms"></i><b class="jb-n fade" data-s="0" style="--d:${550 + i * 80}ms">${esc(r.n)}</b>` +
          `<div class="jb-ln fade" data-s="0" style="--d:${650 + i * 80}ms"><span class="jb-c" data-s="${s}" style="--d:150ms">${esc(r.task)}</span></div>` +
          `<div class="jb-k">${LN(r.r, s, 700, 'jb-rs')}${r.co || r.src ? `<span class="jb-co fade" data-s="${s}" style="--d:1000ms">${[r.co, r.src].filter(Boolean).map(esc).join(' · ')}</span>` : ''}</div></div>`;
      });
      h += '</div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, n + 1, 0, 'end')}</div>`;
      return h + '</div>';
    },

    /* 전문가와 겨룬 결과: 왼쪽은 직업 칩, 오른쪽은 막대. 앞 막대가 다 자라기 전에 다음 막대가 겹쳐서 오른다. 가운데 선은 반반 */
    /* 왼쪽은 AI가 실제로 낸 결과물, 오른쪽은 그 시점 1위 점수가 오르는 곡선 */
    rli: sl => {
      const W = 670, H = 400, x0 = 62, xe = 545, xq = 638, mx = sl.ymax || 60, last = sl.pts[sl.pts.length - 1];
      const X = m => x0 + m / last.x * (xe - x0), Y = v => H - v / mx * (H - 30);
      let h = '<div class="flow">' + title2(sl);
      if (sl.desc) h += `<p class="desc wipe" data-s="0" style="--d:600ms">${esc(sl.desc)}</p>`;
      h += `<div class="rli"><div><div class="rli-cap fade" data-s="0" style="--d:700ms">${esc(sl.worksLabel)}</div><div class="rli-g">` +
        sl.works.map((w, k) => `<figure class="fade" data-s="0" style="--d:${800 + k * 130}ms"><img src="img/${w[1]}" alt=""><figcaption>${esc(w[0])}</figcaption></figure>`).join('') + '</div></div>';
      h += `<div><div class="rli-cap fade" data-s="0" style="--d:1500ms">${esc(sl.lineLabel)}</div><div class="rli-c" style="height:${H}px"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">` +
        `<line x1="0" x2="${W}" y1="${H}" y2="${H}" class="rli-base"/>` +
        `<path d="${sl.pts.map((p, i) => (i ? 'L' : 'M') + X(p.x).toFixed(1) + ',' + Y(p.v).toFixed(1)).join('')}" pathLength="1" class="draw rli-line" data-s="0" style="--d:1600ms"/>` +
        `<path d="M${xe},${Y(last.v).toFixed(1)}L${xe + 65},14" class="rli-next fade" data-s="1"/></svg>`;
      sl.pts.forEach((p, i) => {
        const d = 1650 + p.x / last.x * 1000, b = (H - Y(p.v)).toFixed(1);
        h += `<i class="rli-p${p.hot ? ' hot' : ''}${p.l ? ' l' : ''} fade" data-s="0" style="left:${X(p.x).toFixed(1)}px;bottom:${b}px;--d:${d.toFixed(0)}ms"></i>`;
        if (p.l) h += `<div class="rli-v${p.hot ? ' hot' : ''} fade" data-s="0" style="left:${X(p.x).toFixed(1)}px;bottom:${b}px;--d:${(d + 100).toFixed(0)}ms"><b>${p.v}%</b><span>${esc(p.l)}</span></div>` +
          `<span class="rli-d fade" data-s="0" style="left:${X(p.x).toFixed(1)}px;--d:${d.toFixed(0)}ms">${esc(p.d)}</span>`;
      });
      if (sl.next) h += `<b class="rli-q fade" data-s="1" style="left:${xq}px;--d:300ms">?</b><span class="rli-d hot fade" data-s="1" style="left:${xq}px;margin-left:12px;--d:300ms">${esc(sl.next)}</span>`;
      h += '</div></div></div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, 1, 0, 'end')}</div>`;
      return h + '</div>';
    },

    stages: sl => {
      const n = sl.items.length;
      let h = '<div class="flow">' + title2(sl);
      h += `<div class="stg top" style="grid-template-columns:repeat(${n},1fr)">`;
      sl.items.forEach((it, i) => {
        h += `<div class="sc wipe${i === n - 1 ? ' hot' : ''}" data-s="${i + 1}">${it.y ? `<div class="sy">${esc(it.y)}</div>` : ''}<div class="sn">${esc(it.n)}</div><div class="sdd">${br(it.d)}</div></div>`;
      });
      h += '</div>';
      /* 아래 줄(역할·예시)은 위 칸과 함께 한 칸씩 나온다 */
      if (sl.items[0].r) {
        h += `<div class="srow${sl.rsmall ? ' sm' : ''} fade" data-s="1"><div class="srl">${esc(sl.roleLabel || '')}</div><div class="stg" style="grid-template-columns:repeat(${n},1fr)">`;
        sl.items.forEach((it, i) => { h += `<div class="sr wipe${i === n - 1 ? ' hot' : ''}" data-s="${i + 1}" style="--d:350ms">${br(it.r)}</div>`; });
        h += '</div></div>';
      }
      if (sl.end) h += `<div class="tail">${LN(sl.end, n + 1, 0, 'end')}</div>`;
      return h + '</div>';
    },

    /* Chat과 Cowork: 왼쪽은 차례로 주고받고, 오른쪽은 한꺼번에 처리 */
    chatco: sl => {
      const L = sl.L, R = sl.R, tn = L.turns.length;
      let h = '<div class="flow">' + title2(sl) + '<div class="cc">';
      h += `<div class="ccol"><div class="ch fade" data-s="1">${esc(L.h)}</div><div class="turns">` +
        L.turns.map((t, i) => `<div class="tb ${i % 2 ? 'ai' : 'me'} fade" data-s="1" style="--d:${200 + i * 260}ms">${esc(t)}</div>`).join('') +
        `<div class="tb more fade" data-s="1" style="--d:${200 + tn * 260}ms">⋮</div></div>` +
        `<div class="cfoot fade" data-s="1" style="--d:${400 + tn * 260}ms">${esc(L.foot)}</div></div>`;
      h += '<div class="vs fade" data-s="2">vs</div>';
      h += `<div class="ccol"><div class="ch fade" data-s="2">${esc(R.h)}</div><div class="cw">` +
        `<div class="cbx fade" data-s="2" style="--d:200ms">${esc(R.goal)}</div><div class="car fade" data-s="2" style="--d:450ms">↓</div>` +
        `<div class="ctk">${R.tasks.map(t => `<div class="cbx tk fade" data-s="2" style="--d:700ms">${esc(t)}</div>`).join('')}</div>` +
        `<div class="car fade" data-s="2" style="--d:1150ms">↓</div><div class="cbx dn fade" data-s="2" style="--d:1350ms">${esc(R.done)}</div></div>` +
        `<div class="cfoot fade" data-s="2" style="--d:1600ms">${esc(R.foot)}</div></div>`;
      h += '</div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, 3, 0, 'q')}</div>`;
      return h + '</div>';
    },

    /* 두 열 비교표. 줄마다 한 단계씩 */
    table: sl => {
      let h = '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:600ms">${esc(sl.desc)}</p>` : '');
      h += `<div class="tbl${sl.cols[2] ? ' t3' : ''}${sl.wide ? ' tw' : ''}${sl.co ? ' tc' : ''}"><div class="tr th fade" data-s="0" style="--d:500ms"><span></span><span>${esc(sl.cols[0])}</span><span class="c2">${esc(sl.cols[1])}</span>${sl.cols[2] ? `<span class="c3">${esc(sl.cols[2])}</span>` : ''}</div>`;
      sl.rows.forEach((r, i) => { h += `<div class="tr wipe" data-s="${i + 1}"><b>${esc(r[0])}</b><span>${br(r[1])}</span><span class="c2">${sl.co ? r[2].split('\n').map((v, n) => n ? `<small>${esc(v)}</small>` : esc(v)).join('') : br(r[2])}</span>${r[3] ? `<span class="c3">${br(r[3])}</span>` : ''}</div>`; });
      h += '</div>';
      if (sl.q) h += `<div class="tail">${LN(sl.q, sl.rows.length + 1, 0, 'q')}</div>`;
      return h + '</div>';
    },

    /* 한 번 말하면 끝까지: 말 → 단계가 차례로 → 결과 → 비교 */
    pipeline: sl => {
      let h = '<div class="flow">' + title2(sl);
      h += `<div class="say1 wipe" data-s="0" style="--d:500ms"><div class="sl1">${esc(sl.sayLabel)}</div><div class="sq">${br(sl.say)}</div></div>`;
      h += `<div class="pipe" style="grid-template-columns:${sl.steps.map(() => '1fr').join(' 44px ')}">` + sl.steps.map((st, i) =>
        (i ? `<div class="par fade" data-s="1" style="--d:${i * 420 - 150}ms">→</div>` : '') +
        `<div class="pst wipe" data-s="1" style="--d:${i * 420}ms"><b>${esc(st[0])}</b><span>${br(st[1])}</span></div>`).join('') + '</div>';
      h += `<div class="pout wipe" data-s="2"><span class="pl">${esc(sl.outLabel)}</span><b>${esc(sl.out)}</b><span class="pd">${esc(sl.outDesc)}</span></div>`;
      /* chat: 두 줄이면 설명 + 결론, 한 줄이면 결론만 */
      if (sl.chat) { const c = [].concat(sl.chat), k = c.length - 1;
        h += `<div class="tail">${k ? LN(c[0], 3, 0, 'pc1') : ''}${LN(c[k], 3, k ? 500 : 0, 'q')}</div>`; }
      return h + '</div>';
    },

    /* 로그 눈금 그래프: 일반 눈금으로 점을 찍고(1), 로그 눈금으로 바꿔 추세선(2), 결론(3) */
    logchart: sl => {
      const W0 = 1640, H0 = sl.h || 610, L = 190, R = 1600, TP = 24, B = H0 - 64;
      const day = s => Date.parse(s) / 864e5;
      const [d0, d1] = sl.x.map(day);
      const X = s => (L + (day(s) - d0) / (d1 - d0) * (R - L)).toFixed(1);
      const [lo, hi] = sl.ylog.map(Math.log10);
      const YG = v => (B - (Math.log10(v) - lo) / (hi - lo) * (B - TP)).toFixed(1);
      const YL = v => (B - v / sl.ylin * (B - TP)).toFixed(1);
      const grid = (v, l, y) => `<line x1="${L}" x2="${R}" y1="${y}" y2="${y}" class="gl"/><text x="${L - 22}" y="${+y + 9}" class="yt">${esc(l)}</text>`;
      let g = sl.tlin.map(([v, l]) => `<g class="fade" data-s="0" data-x="2" style="--d:400ms">${grid(v, l, YL(v))}</g>`).join('');
      g += sl.tlog.map(([v, l]) => `<g class="fade" data-s="2" style="--d:700ms">${grid(v, l, YG(v))}</g>`).join('');
      g += `<line x1="${L}" x2="${R}" y1="${B}" y2="${B}" class="ax"/>`;
      g += sl.years.map(y => `<text x="${X(y + '-07-01')}" y="${B + 48}" class="xt">${y}</text>`).join('');
      if (sl.trend) {
        const [[a, av], [b, bv]] = sl.trend;
        g += `<line x1="${X(a)}" y1="${YG(av)}" x2="${X(b)}" y2="${YG(bv)}" pathLength="1" class="tline" data-s="2" style="--d:1500ms"/>`;
      }
      sl.pts.forEach(([m, d, v, f, lab, pos], i) => {
        const hot = sl.hot === m;
        g += `<g class="pt${f ? '' : ' nf'}${hot ? ' hot' : ''}" style="--x:${X(d)}px;--yl:${YL(v)}px;--yg:${YG(v)}px;--i:${i}">` +
          `<circle r="${f ? 11 : 9}" class="fade" data-s="1" style="--d:${i * 90}ms"/>` +
          (lab ? `<text class="pl fade${pos === 'l' ? ' l' : ''}" x="${pos === 'l' ? -24 : 24}" y="10" data-s="${hot ? 1 : 2}" style="--d:${hot ? i * 90 + 300 : 1200}ms"><tspan>${esc(m)}</tspan><tspan class="pv" dx="12">${esc(lab)}</tspan></text>` : '') +
          '</g>';
      });
      let h = '<div class="flow">' + title2(sl);
      if (sl.sub) h += `<p class="lcs fade" data-s="0" style="--d:500ms">${esc(sl.sub)}</p>`;
      h += `<div class="lc" data-s="2"><svg viewBox="0 0 ${W0} ${H0}" width="${W0}" height="${H0}">${g}</svg>`;
      h += `<div class="lsc"><span class="fade" data-s="0" data-x="2" style="--d:500ms">${esc(sl.slin)}</span><span class="fade" data-s="2" style="--d:500ms">${esc(sl.slog)}</span></div>`;
      if (sl.end) h += `<div class="lov">${[].concat(sl.end).map((l, i) => LN(l, 3, i * 300, i ? 'lo2' : 'lo1')).join('')}</div>`;
      return h + '</div></div>';
    },

    /* 늘어난 배수: 장에 들어오면 축 → 선(차례대로) → 결론이 저절로 나온다 */
    growth: sl => {
      const W0 = 1640, H0 = sl.h || 668, L = 150, R = 1560, TP = 30, B = H0 - 64, T0 = 450, TL = 300;
      const day = s => Date.parse(s) / 864e5;
      const [d0, d1] = sl.x.map(day);
      const X = s => L + (day(s) - d0) / (d1 - d0) * (R - L);
      const Y = v => B - v / sl.ymax * (B - TP);
      let g = sl.yt.map(([v, l]) => `<g class="fade" data-s="0" style="--d:300ms"><line x1="${L}" x2="${R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="gl"/>` +
        `<text x="${L - 22}" y="${(Y(v) + 9).toFixed(1)}" class="yt">${esc(l)}</text></g>`).join('');
      g += `<line x1="${L}" x2="${R}" y1="${B}" y2="${B}" class="ax"/>`;
      g += sl.xt.map(([d, l]) => `<text x="${X(d).toFixed(1)}" y="${B + 48}" class="xt fade" data-s="0" style="--d:400ms">${esc(l)}</text>`).join('');
      sl.lines.forEach((ln, k) => {
        const d = T0 + k * TL;
        const p = ln.pts.map(([dt, v]) => [X(dt), Y(v)]);
        const cls = ln.hot ? ' hot' : '';
        g += `<path d="${p.map(([x, y], j) => (j ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1)).join('')}" pathLength="1" class="gline${cls}" data-s="0" style="--d:${d}ms"/>`;
        const [ex, ey] = p[p.length - 1];
        g += `<circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="11" class="gend${cls} fade" data-s="0" style="--d:${d + 1200}ms"/>`;
        const [tx, ty] = ln.lab === 'u' ? [ex + 11, ey - 26] : [ex - 28, ey + 10];
        /* 이름표 뒤의 바탕(bk)은 글자와 따로 그린다. 한 글자에 테두리와 색을 같이 주면, 사파리에서 뒤 글자의 테두리가 앞 글자를 지운다 */
        const lab = c => `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" class="glab${c}"><tspan>${esc(ln.name)}</tspan><tspan class="gv" dx="14">${esc(ln.v)}</tspan></text>`;
        g += `<g class="fade" data-s="0" style="--d:${d + 1300}ms">${lab(' bk')}${lab(cls)}</g>`;
      });
      /* 선은 거의 함께 그려지고, 결론은 마지막 선이 다 그려진 뒤에 */
      const de = T0 + (sl.lines.length - 1) * TL + 1500;
      let h = '<div class="flow">' + title2(sl);
      if (sl.sub) h += `<p class="lcs fade" data-s="0" style="--d:400ms">${esc(sl.sub)}</p>`;
      h += `<div class="lc gr"><svg viewBox="0 0 ${W0} ${H0}" width="${W0}" height="${H0}">${g}</svg>`;
      if (sl.end) h += `<div class="gov fade" data-s="0" style="--d:${de}ms">${[].concat(sl.end).map((l, i) => LN(l, 0, de + i * 300, i ? 'g2' : 'g1')).join('')}</div>`;
      return h + '</div></div>';
    },

    /* 시험 결과: 과목별 점수(1) → 걸린 시간(2) → 합계(3) */
    /* 전과 후: 칸마다 무엇이 바뀌었는지, 전 값 → 큰 지금 값, 풀이. 칸 하나씩 → 결론 */
    shift: sl => {
      const n = sl.items.length;
      let h = '<div class="flow">' + title2(sl);
      if (sl.cap) h += `<div class="sf-cap fade" data-s="0" style="--d:400ms">${esc(sl.cap)}</div>`;
      h += `<div class="sf" style="grid-template-columns:repeat(${n},minmax(0,1fr))">` + sl.items.map((c, i) => {
        const s = i + 1;
        return `<div class="sf-c wipe" data-s="${s}"><div class="sf-h">${br(c.h)}</div>` +
          `<div class="sf-f">${c.from ? esc(c.from) + ' →' : ''}</div>` +
          `<div class="sf-v"><span data-count="${c.v}" data-suf="${esc(c.suf || '')}" data-cd="150" data-s="${s}">${esc(c.v + (c.suf || ''))}</span></div>` +
          `<div class="sf-p fade" data-s="${s}" style="--d:500ms">${br(c.p)}</div></div>`;
      }).join('') + '</div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, n + 1, 0, 'exend')}</div>`;
      return h + '</div>';
    },

    exam: sl => {
      let h = '<div class="flow">' + title2(sl);
      h += `<div class="exm" style="grid-template-columns:repeat(${sl.cols.length},1fr)">` + sl.cols.map((c, i) =>
        `<div class="ex wipe" data-s="1" style="--d:${i * 160}ms"><div class="exh">${esc(c.h)}</div>` +
        `<div class="exv">${typeof c.v === 'number' ? `<span data-count="${c.v}" data-suf="${esc(c.suf || '')}" data-cd="${i * 160}" data-s="1">${esc(c.v + (c.suf || ''))}</span>` : esc(c.v)}</div>` +
        `<div class="ext fade" data-s="2" style="--d:${i * 220}ms"><b>${esc(c.t)}</b><span>${esc(c.p)}</span></div></div>`).join('') + '</div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, 3, 0, 'exend')}</div>`;
      return h + '</div>';
    },

    /* 확률 머신: 입력(0) → 다음 말 후보와 확률(1) → 가장 높은 것 하나를 고른다(2) → 결론(3) */
    prob: sl => {
      const top = Math.max(...sl.cands.map(c => c[1]));
      const pick = sl.cands.find(c => c[1] === top)[0];
      let h = '<div class="flow">' + title2(sl) + '<div class="pb">';
      h += `<div class="pb-col"><div class="pb-l fade" data-s="0" style="--d:400ms">${esc(sl.inLabel || '입력')}</div>` +
        `<div class="pb-box pb-in wipe" data-s="0" style="--d:500ms">${esc(sl.input)}</div></div>`;
      h += '<div class="pb-ar fade" data-s="1">→</div>';
      h += `<div class="pb-col"><div class="pb-l fade" data-s="1">${esc(sl.midLabel || 'AI, 다음에 올 말')}</div><div class="pb-box pb-ai wipe" data-s="1" style="--d:100ms">` +
        sl.cands.map(([w, p], i) => {
          const d = 350 + i * 140, isTop = p === top;
          return `<div class="pb-r${isTop ? ' top' : ''}"${isTop ? ' data-s="2"' : ' data-dim="2"'}><b>${esc(w)}</b>` +
            `<span class="pb-tr"><i class="pb-bar" data-s="1" style="--w:${(p / top).toFixed(3)};--d:${d}ms"></i></span>` +
            `<em data-count="${p}" data-suf="%" data-cd="${d}" data-s="1">${p}%</em></div>`;
        }).join('') + '</div></div>';
      h += '<div class="pb-ar fade" data-s="2">→</div>';
      h += `<div class="pb-col"><div class="pb-l fade" data-s="2">${esc(sl.outLabel || '출력')}</div>` +
        `<div class="pb-box pb-out wipe" data-s="2" style="--d:350ms"><span>${esc(sl.input)}</span><b>${esc(pick)}</b></div></div>`;
      h += '</div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, 3, 0, 'exend')}</div>`;
      return h + '</div>';
    },

    /* 무엇이 나올지 모른다: 입력 → 나올 수 있는 그림 둘 → 출력은 물음표. art는 직접 그린 그림, img는 사진 */
    /* 말 한마디(ask)에 서로 다른 모습 셋. 그림은 직접 그린 SVG이고, 셋째만 움직인다 */
    vague: sl => {
      const loaf = (x, y, k, a, b2) => `<g transform="translate(${x} ${y}) scale(${k})"><path fill="${a}" d="M-92 62V8c-34-14-30-74 20-74H72c50 0 54 60 20 74v54q0 12-12 12H-80q-12 0-12-12z"/><path fill="${b2}" d="M-74 54V-4c-30-8-24-46 10-46H64c34 0 40 38 10 46v58z"/></g>`;
      const donut = (x, y, r, ic, sp) => `<g transform="translate(${x} ${y}) scale(${r / 100})"><circle r="100" fill="#D98A3D"/><path fill="${ic}" d="M0-90c52 0 92 38 90 88-1 30-14 34-22 52-9 20-22 18-38 32-20 16-44 2-66 0-28-3-34-22-46-44C-92 18-94-4-88-28-76-66-44-90 0-90z"/><circle r="34" fill="${sp[3]}"/>` +
        [[-52, -38, 20], [-12, -66, 80], [40, -54, -30], [66, -8, 60], [44, 44, 10], [-4, 64, -50], [-52, 40, 40], [-70, 2, 95], [16, -44, 15]].map(([a, b2, t], i) => `<rect x="-11" y="-4" width="22" height="8" rx="4" fill="${sp[i % 3]}" transform="translate(${a} ${b2}) rotate(${t})"/>`).join('') + '</g>';
      const mq = (y, t, fill, ink, dir, sz) => `<g transform="translate(0 ${y})"><rect x="-80" y="${-sz * .92}" width="1220" height="${sz * 1.3}" fill="${fill}"/><g class="vg-mq${dir}"><text x="-40" font-size="${sz}" font-weight="900" fill="${ink}" letter-spacing="-3" xml:space="preserve">${t.repeat(5)}</text></g></g>`;
      const rays = Array.from({ length: 24 }, (_, i) => { const a = i * 15 * Math.PI / 180, c2 = (i * 15 + 6) * Math.PI / 180; return `<path d="M525 372L${(525 + 900 * Math.cos(a)).toFixed(0)} ${(372 + 900 * Math.sin(a)).toFixed(0)}L${(525 + 900 * Math.cos(c2)).toFixed(0)} ${(372 + 900 * Math.sin(c2)).toFixed(0)}z"/>`; }).join('');
      const dots = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2; return `<circle cx="${(525 + 252 * Math.cos(a)).toFixed(1)}" cy="${(372 + 252 * Math.sin(a)).toFixed(1)}" r="8"/>`; }).join('');
      const fan = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})" fill="none" stroke="url(#vgG)" stroke-width="5"><path d="M0 0H150M0 0V150M0 150A150 150 0 0 0 150 0M0 112A112 112 0 0 0 112 0M0 74A74 74 0 0 0 74 0M0 0L106 106M0 0L57 139M0 0L139 57"/></g>`;
      const ART = {
        min: `<path fill="#F5F2EB" d="M0 0h1050v760H0z"/><g fill="#1D1C1A"><circle cx="74" cy="70" r="9"/><text x="98" y="80" font-size="28" font-weight="700">빵집</text><g font-size="24" font-weight="500" fill="#8A857A"><text x="800" y="79">메뉴</text><text x="886" y="79">오시는 길</text></g></g>` +
          `<g fill="none" stroke="#1D1C1A" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M433 420v-54c-34-14-30-74 20-74h144c50 0 54 60 20 74v54q0 12-12 12H445q-12 0-12-12z"/><path d="M480 326c14-10 30-12 44-8M548 336c10-6 20-8 32-6"/></g>` +
          `<text x="525" y="574" text-anchor="middle" font-size="42" font-weight="600" fill="#1D1C1A" letter-spacing="-1">오늘 구운 빵만 팝니다.</text><text x="525" y="632" text-anchor="middle" font-size="24" font-weight="500" fill="#8A857A">아침 7시부터, 다 팔릴 때까지</text>`,
        lux: `<defs><linearGradient id="vgG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF1B8"/><stop offset=".45" stop-color="#E0A93B"/><stop offset=".6" stop-color="#FFE9A0"/><stop offset="1" stop-color="#B97A1B"/></linearGradient><radialGradient id="vgB" cx=".5" cy=".49" r=".75"><stop offset="0" stop-color="#A3123F"/><stop offset=".55" stop-color="#5C0A2B"/><stop offset="1" stop-color="#2A0416"/></radialGradient></defs>` +
          `<path fill="url(#vgB)" d="M0 0h1050v760H0z"/><g fill="#E0A93B" opacity=".17">${rays}</g><rect x="26" y="26" width="998" height="708" fill="none" stroke="url(#vgG)" stroke-width="7"/><rect x="42" y="42" width="966" height="676" fill="none" stroke="url(#vgG)" stroke-width="2.5"/>` +
          fan(42, 42, 0) + fan(1008, 42, 90) + fan(1008, 718, 180) + fan(42, 718, 270) +
          `<circle cx="525" cy="372" r="272" fill="#3B0620" stroke="url(#vgG)" stroke-width="9"/><g fill="#FFE9A0">${dots}</g><circle cx="525" cy="372" r="232" fill="none" stroke="url(#vgG)" stroke-width="3"/>` +
          `<path fill="url(#vgG)" d="M455 226l-14-66 42 30 42-52 42 52 42-30-14 66z"/><circle cx="525" cy="130" r="10" fill="#FFE9A0"/>` + loaf(525, 306, .74, 'url(#vgG)', '#7A3E12') +
          `<text x="525" y="468" text-anchor="middle" font-size="92" font-weight="900" fill="url(#vgG)" letter-spacing="-4">황금빵집</text><text x="525" y="520" text-anchor="middle" font-size="27" font-weight="700" fill="#FFE9A0" letter-spacing="6">SINCE 1987</text>` +
          `<path fill="#C2185B" stroke="url(#vgG)" stroke-width="5" d="M222 590h606l-34 44 34 44H222l34-44z"/><text x="525" y="649" text-anchor="middle" font-size="42" font-weight="800" fill="#FFF1B8" letter-spacing="-1">왕의 식탁에 오르던 그 맛</text>`,
        mov: `<path fill="#FF5A1F" d="M0 0h1050v760H0z"/><g transform="rotate(-7 525 380)">${mq(150, '갓 구운 빵  ★  ', '#FFD60A', '#1A1A1A', '', 96)}${mq(672, '지금 나왔어요  ●  ', '#1A1A1A', '#FFF', ' r', 96)}</g>` +
          `<g class="vg-fly a">${loaf(190, 420, .78, '#B8651B', '#FFD9A0')}</g><g class="vg-fly b">${loaf(872, 322, .66, '#B8651B', '#FFD9A0')}</g><g transform="translate(525 384)"><g class="vg-spin">${donut(0, 0, 205, '#FF7AB8', ['#FFF', '#FFD60A', '#5CE1E6', '#FF5A1F'])}</g></g>`,
      };
      let h = '<div class="flow">' + title2(sl) + `<div class="cht vg-ask"><div class="cm me wipe" data-s="0" style="--d:500ms"><span>${esc(sl.ask)}</span></div></div><div class="vg">`;
      sl.items.forEach((c, i) => { h += `<div class="vg-c fade" data-s="1" style="--d:${i * 650}ms"><svg viewBox="0 0 1050 760" aria-hidden="true">${ART[c.art]}</svg><b>${esc(c.h)}</b></div>`; });
      h += '</div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, 2, 900, 'exend')}</div>`;
      return h + '</div>';
    },
    /* 설명서를 한 단계씩 따라 하는 나(왼쪽, 줄이 하나씩 밝아진다)와, 통째로 넘기는 나(오른쪽) */
    manual: sl => {
      const n = sl.L.steps.length;
      let h = '<div class="flow">' + title2(sl) + '<div class="mn">';
      h += `<div><div class="mn-h fade" data-s="0" style="--d:400ms">${esc(sl.L.h)}</div><div class="mn-d wipe" data-s="0" style="--d:550ms"><b>${esc(sl.L.name)}</b><ol>` +
        sl.L.steps.map((x, i) => `<li class="mn-s" data-s="1" style="--d:${i * 260}ms"><em>${i + 1}</em><span>${esc(x)}</span></li>`).join('') + '</ol></div></div>';
      h += `<div><div class="mn-h hot fade" data-s="2">${esc(sl.R.h)}</div><div class="cht mn-c">` + sl.R.talks.map((t, k) => `<div class="cm me wipe" data-s="${k * 2 + 2}" style="--d:200ms"><p class="mn-f">${t.files.map(f => `<i>${esc(f)}</i>`).join('')}</p>${t.q.split('\n').map(l => `<span>${esc(l)}</span>`).join('')}</div>` +
        `<div class="cm ai wipe" data-s="${k * 2 + 3}" style="--d:300ms">${t.a.split('\n').map(l => `<span>${esc(l)}</span>`).join('')}</div>`).join('') + '</div></div></div>';
      h += `<div class="tail">${LN(sl.end, sl.R.talks.length * 2 + 2, 0, 'exend')}${sl.endSub ? `<p class="desc fade op-s" data-s="${sl.R.talks.length * 2 + 2}" style="--d:600ms">${esc(sl.endSub)}</p>` : ''}</div>`;
      return h + '</div>';
    },
    /* 같은 일을 시키는 두 가지 말: 방법까지 정해 주기 / 원하는 것만 말하기 */
    /* 앱 자랑과 실제: 왼쪽에 말풍선이 쌓이고, 오른쪽 막대는 지난해를 같은 길이로 두고 비교한다 */
    boast: sl => {
      const P = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="14" r="8"/><path d="M5 37c0-9 6-14 15-14s15 5 15 14z"/></svg>';
      let h = '<div class="flow">' + title2(sl) + `<p class="desc wipe" data-s="0" style="--d:700ms">${esc(sl.desc)}</p><div class="bst"><div class="bst-l">` +
        sl.says.map((x, i) => `<div class="bst-b fade${i % 2 ? ' me' : ''}" data-s="1" style="--d:${i * 260}ms">${P}<span>${esc(x)}</span></div>`).join('') + '</div><div class="bst-r">';
      sl.groups.forEach((g, k) => {
        const s = k + 2;
        h += `<div class="bst-g${g.hot ? ' hot' : ''}"><div class="bst-h fade" data-s="${s}"><span>${esc(g.h)}</span><b>${esc(g.v)}</b></div>` +
          g.rows.map((r, i) => `<div class="bst-w fade" data-s="${s}" style="--d:${i * 250}ms"><span>${esc(r.l)}</span><i class="bst-i" data-s="${s}" style="width:${r.w}px;--d:${120 + i * 250}ms"></i>${r.t ? `<em class="fade" data-s="${s}" style="--d:${700 + i * 250}ms">${esc(r.t)}</em>` : ''}</div>`).join('') + '</div>';
      });
      return h + `</div></div><div class="tail">${LN(sl.end, sl.groups.length + 2, 0, 'exend')}</div></div>`;
    },
    /* 내 옆의 개발자: 왼쪽에 AI 개발자, 오른쪽에 맡기면 아까운 일과 맡길 일 */
    desk: sl => {
      const I = {
        todo: '<rect x="14" y="10" width="52" height="60" rx="8"/><path d="M25 28l5 5 8-10M46 29h11M25 50l5 5 8-10M46 51h11"/>',
        cup: '<path d="M25 12h30v18c0 14-6 22-15 22s-15-8-15-22zM25 18H12c0 14 5 19 14 20M55 18h13c0 14-5 19-14 20M40 52v12M26 68h28"/>',
        merge: '<rect x="6" y="10" width="24" height="17" rx="3"/><rect x="6" y="32" width="24" height="17" rx="3"/><rect x="6" y="54" width="24" height="17" rx="3"/><path d="M34 40h14M42 33l7 7-7 7"/><rect x="54" y="22" width="22" height="36" rx="3"/><path d="M54 34h22M54 46h22"/>',
        phone: '<path d="M24 10l10 4 3 14-8 6c3 8 9 14 17 17l6-8 14 3 4 10c-2 9-8 14-16 13C32 66 14 48 11 26c-1-8 4-14 13-16zM50 12c10 1 17 8 18 18M50 24c4 1 6 3 7 7"/>',
      };
      const col = (c, s) => `<div class="dsk-c${c.hot ? ' hot' : ''} fade" data-s="${s}"><div class="dsk-h">${esc(c.h)}</div><div class="dsk-t">` +
        c.items.map((x, i) => `<div class="fade" data-s="${s}" style="--d:${i * 220}ms"><svg viewBox="0 0 80 80" aria-hidden="true">${I[x.i]}</svg><p><b>${esc(x.h)}</b><span>${esc(x.x)}</span></p></div>`).join('') + '</div></div>';
      return '<div class="flow">' + title2(sl) + '<div class="dsk"><div class="dsk-l">' +
        `<div class="dsk-q fade" data-s="0" style="--d:1200ms">${esc(sl.q)}</div>` +
        '<svg class="dsk-p fade" data-s="0" style="--d:500ms" viewBox="0 0 420 300" aria-hidden="true"><path fill="#3B4660" d="M88 262c0-72 44-112 122-112s122 40 122 112z"/><circle cx="210" cy="86" r="56" fill="#F4F6FA"/><path fill="#58A6FF" d="M154 84c-4-46 24-70 58-70 36 0 60 24 54 70-10-20-24-32-46-34-28 0-54 8-66 34z"/><g fill="none" stroke="#0E1015" stroke-width="6"><circle cx="190" cy="92" r="14"/><circle cx="232" cy="92" r="14"/><path d="M204 92h14"/></g><path fill="#8B93A7" d="M112 178h196a10 10 0 0 1 10 10v74H102v-74a10 10 0 0 1 10-10z"/><path fill="none" stroke="#0E1015" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" d="M190 206l-18 16 18 16M230 206l18 16-18 16"/><rect x="20" y="262" width="380" height="14" rx="7" fill="#F4F6FA"/></svg>' +
        `<div class="dsk-n fade" data-s="0" style="--d:800ms"><b>${esc(sl.who)}</b><span>${esc(sl.pay)}</span></div></div><div class="dsk-r">${col(sl.L, 1)}${col(sl.R, 2)}</div></div>` +
        `<div class="tail">${LN(sl.end, 3, 0, 'exend')}</div></div>`;
    },
    /* 첫 앱 고르기: 한 줄에 하나씩, 지금 하는 일 → 앱으로 바뀐 모습 */
    appgrow: sl => {
      const V = {
        solo: '<div class="grw-app"><u>지점 실적 합치기</u><b>12개 지점을<br>모두 합쳤습니다</b><p><span>줄 수<i>216</i></span><span>금액<i>43,483,000원</i></span></p></div>',
        team: '<div class="grw-app"><u>지점 실적 합치기</u><ul><li><b>강남점</b><i class="ok">올렸습니다</i></li><li><b>광주점</b><i class="ok">올렸습니다</i></li><li><b>대구점</b><i>아직입니다</i></li><li><b>대전점</b><i class="ok">올렸습니다</i></li></ul></div>',
        agent: '<div class="grw-chat"><u><i></i>에이전트<em>월요일 오전 8:50</em></u><p>지난주 지점 실적, 합쳐 뒀습니다</p><p>대구점엔 보내 달라고 했습니다</p><p class="me">고마워, 오면 다시 합쳐 줘</p></div>',
      };
      return '<div class="flow">' + title2(sl) + '<div class="grw">' +
        sl.steps.map((c, i) => `<div class="grw-c fade${i === sl.steps.length - 1 ? ' hot' : ''}" data-s="${i + 1}"><div class="grw-h"><span>${esc(c.w)}</span><b>${esc(c.h)}</b></div><div class="grw-v">${V[c.k]}</div><p class="grw-x">${br(c.x)}</p></div>`).join('') +
        `</div><div class="tail">${LN(sl.end, sl.steps.length + 1, 0, 'exend')}</div></div>`;
    },
    trend: sl => {
      const I = {
        web: '<rect x="8" y="14" width="64" height="52" rx="7"/><path d="M8 30h64M18 22h.1M27 22h.1M22 42h22M22 53h36"/>',
        game: '<path d="M24 24h32a17 17 0 0 1 17 15l2 14a9 9 0 0 1-16 7l-7-8H28l-7 8a9 9 0 0 1-16-7l2-14a17 17 0 0 1 17-15zM27 33v12M21 39h12M52 36h.1M59 42h.1"/>',
        site: '<path d="M8 58h64M14 58V48a26 26 0 0 1 52 0v10M32 24v16M48 24v16M32 24c0-6 16-6 16 0"/>',
        who: '<circle cx="29" cy="28" r="12"/><path d="M8 66c0-14 8-21 21-21s21 7 21 21M52 17a12 12 0 0 1 0 22M59 46c9 2 13 9 13 20"/>',
        corp: '<path d="M16 70V14h30v56M46 32h20v38M8 70h64M26 26h.1M36 26h.1M26 39h.1M36 39h.1M26 52h.1M36 52h.1M56 45h.1M56 57h.1"/>',
      }, c = sl.chart, top = Math.max(...c.bars.map(b => b.n));
      return '<div class="flow">' + title2(sl) + '<div class="trd"><div class="trd-l">' +
        `<div class="trd-h fade" data-s="1"><b>${esc(c.h)}</b><span>${esc(c.x)}</span></div><div class="trd-c">` +
        c.bars.map((b, i) => `<div class="trd-w${b.est ? ' est' : ''}"><em class="fade" data-s="1" style="--d:${500 + i * 420}ms">${esc(b.v)}</em><i class="trd-i" data-s="1" style="height:${Math.round(b.n / top * 380)}px;--d:${150 + i * 420}ms"></i><span class="fade" data-s="1" style="--d:${100 + i * 420}ms">${esc(b.l)}</span></div>`).join('') +
        '</div></div><div class="trd-r">' +
        sl.rows.map((k, i) => `<div class="trd-k${k.hot ? ' hot' : ''} fade" data-s="2" style="--d:${i * 340}ms"><svg viewBox="0 0 80 80" aria-hidden="true">${I[k.i]}</svg><div><b>${esc(k.h)}</b><p>${br(k.x)}</p></div><strong>${esc(k.v)}</strong></div>`).join('') +
        `</div></div><div class="tail">${LN(sl.end, 3, 0, 'exend')}</div></div>`;
    },


    first: sl => {
      const A = {
        clip: '<rect x="8" y="18" width="92" height="124" rx="10"/><path d="M36 18v-6h36v6M26 52l7 7 12-14M58 53h26M26 84l7 7 12-14M58 85h26M26 116h58"/><path class="h" d="M114 80h26M130 69l11 11-11 11"/><rect x="156" y="34" width="96" height="92" rx="8"/><path d="M156 62h96M156 94h96M188 34v92M220 34v92"/>',
        phone: '<rect x="20" y="8" width="76" height="142" rx="14"/><path d="M50 22h16M34 52l7 7 12-14M64 53h18M34 86l7 7 12-14M64 87h18M34 120h48"/><path class="h" d="M114 80h26M130 69l11 11-11 11"/><rect x="156" y="34" width="96" height="92" rx="8"/><path d="M156 62h96M156 94h96M188 34v92M220 34v92"/>',
        share: '<rect x="66" y="8" width="128" height="84" rx="9"/><path d="M66 36h128M66 64h128M108 8v84M150 8v84"/><g class="h"><path d="M130 100v12M108 100l-34 12M152 100l34 12"/></g><g class="f"><circle cx="58" cy="126" r="10"/><path d="M40 156c0-11 7-17 18-17s18 6 18 17z"/><circle cx="130" cy="126" r="10"/><path d="M112 156c0-11 7-17 18-17s18 6 18 17z"/><circle cx="202" cy="126" r="10"/><path d="M184 156c0-11 7-17 18-17s18 6 18 17z"/></g>',
      };
      const box = (c, s, d, hot) => `<div class="fst-b${hot ? ' hot' : ''}${c.files ? ' fls' : ''} fade" data-s="${s}" style="--d:${d}ms">` +
        (c.files ? `<ul>${c.files.map((f, i) => `<li class="fw"><span class="fade" data-s="${s}" data-dim="${s + 1}" style="--d:${d + i * 140}ms"><i>X</i>${esc(f)}</span>${fly(s + 1, '.fst-r:nth-child(2) .fst-i', 250 + i * 130, `<i>X</i>${esc(f)}`, '', .25)}</li>`).join('')}</ul>` : `<div class="fst-i"><svg viewBox="0 0 260 160" aria-hidden="true">${A[c.art]}</svg></div>`) + `<b>${br(c.x)}</b></div>`;
      let h = '<div class="flow">' + title2(sl) + '<div class="fst">';
      sl.rows.forEach((r, k) => {
        const s = k * 2 + 1;
        h += `<div class="fst-r"><div class="fst-h fade" data-s="${s}">${br(r.h)}</div>${box(r.a, s, 200, false)}<div class="fst-a fade" data-s="${s + 1}">→</div>${box(r.b, s + 1, 150, true)}</div>`;
      });
      return h + `</div><div class="tail">${LN(sl.end, sl.rows.length * 2 + 1, 0, 'exend')}</div></div>`;
    },
    /* 마크다운 소개: 같은 줄을 왼쪽은 적은 그대로, 오른쪽은 보이는 모습으로. rows: [기호, 글] */
    /* AI Native의 뜻: 버튼에서 터치로, 사람에서 AI로 */
    native: sl => {
      const key = Array.from({ length: 12 }, (_, i) => `<rect x="${26 + (i % 3) * 38}" y="${112 + Math.floor(i / 3) * 34}" width="28" height="20" rx="6"/>`).join('');
      const app = Array.from({ length: 12 }, (_, i) => `<rect x="${24 + (i % 3) * 46}" y="${44 + Math.floor(i / 3) * 46}" width="34" height="34" rx="9"/>`).join('');
      const dr = {
        phone: [`<svg class="ntv-p" viewBox="0 0 154 260"><rect class="ln" x="4" y="4" width="146" height="252" rx="26"/><rect class="sc" x="24" y="26" width="106" height="66" rx="8"/>${key}</svg>`,
          `<svg class="ntv-p nw" viewBox="0 0 176 260"><rect class="ln" x="4" y="4" width="168" height="252" rx="28"/>${app}<circle class="tp" cx="133" cy="153" r="30"/><circle class="tp in" cx="133" cy="153" r="13"/></svg>`],
        work: [`<span class="ntv-w">${MAN}<span class="ntv-d">${pic('note')}${pic('note')}${pic('note')}</span></span>`, `<span class="ntv-w nw"><span class="ntv-2">${MAN}${pic('bot')}</span><span class="ntv-d">${pic('note')}${pic('note')}${pic('note')}</span></span>`] };
      return '<div class="flow">' + title2(sl) + '<div class="ntv">' + sl.items.map((c, i) => {
        const s = i + 1, [p, q] = dr[c.d];
        return `<div class="ntv-c">${c.h ? `<b class="ntv-h fade" data-s="${s}">${esc(c.h)}</b>` : ''}<div class="fade" data-s="${s}">${p}<p>${esc(c.from)}</p></div><i class="fade" data-s="${s}" style="--d:350ms">→</i><div class="aft fade" data-s="${s}" style="--d:600ms">${q}<p>${esc(c.to)}</p></div></div>`;
      }).join('') + `</div><div class="tail">${LN(sl.end, 3, 0, 'exend')}</div></div>`;
    },
    /* HR 에이전트와 나누는 대화, 담당자가 하는 일 */
    hrdesk: sl => '<div class="flow">' + title2(sl) + `<p class="desc wipe" data-s="0" style="--d:700ms">${esc(sl.desc)}</p><div class="hrd"><div class="hrd-c fade" data-s="1"><div class="hrd-h">${pic('bot')}${esc(sl.ai)}</div>` +
      sl.msgs.map(([w, x], i) => `<p class="hrd-m b-${w} fade" data-s="1" style="--d:${100 + i * 480}ms">${br(x)}</p>`).join('') + `</div><div class="hrd-r"><div class="hrd-n fade" data-s="2">${MAN}<b>${esc(sl.me)}</b></div>` +
      sl.does.map(([a, x], i) => `<div class="hrd-i fade" data-s="2" style="--d:${250 + i * 250}ms"><b>${esc(a)}</b><span>${esc(x)}</span></div>`).join('') + `</div></div><div class="tail">${LN(sl.end, 3, 0, 'exend')}</div></div>`,
    /* 레거시 조직과 AI Native, 세 가지 비교 */
    versus: sl => {
      const ic = { xls: '<rect x="10" y="13" width="60" height="54" rx="6"/><path d="M10 31h60M10 49h60M31 13v54M51 13v54"/>', db: '<ellipse cx="40" cy="19" rx="27" ry="10"/><path d="M13 19v42c0 6 12 10 27 10s27-4 27-10V19M13 40c0 6 12 10 27 10s27-4 27-10"/>',
        lock: '<rect x="15" y="36" width="50" height="34" rx="7"/><path d="M26 36V25a14 14 0 0 1 28 0v11M40 49v8"/>', sift: '<path d="M10 13h60L48 41v26l-16-9V41z"/>' };
      const g = k => k === 'man' ? MAN : k === 'bot' ? pic('bot') : `<svg class="pt-i k-${k}" viewBox="0 0 80 80">${ic[k]}</svg>`;
      /* 가운데 에이전트: 왼쪽은 자물쇠에 막혀 튕기고, 오른쪽이 열리면 제자리로 들어간다 */
      const go = `<span class="vsx-g" data-s="1" data-x="2" data-fly=".vsx-c.best .vsx-k">${pic('bot')}</span>`;
      return '<div class="flow">' + title2(sl) + '<div class="vsx">' + go + sl.cols.map((c, i) => `<div class="vsx-c${c.hot ? ' best' : ''} fade" data-s="${i + 1}"><div class="vsx-h"><b>${esc(c.h)}</b><span>${esc(c.x)}</span></div>` +
        c.rows.map(([k, l, x], j) => `<div class="vsx-r fade" data-s="${i + 1}" style="--d:${120 + j * 170}ms">${k === 'bot' ? `<i class="vsx-k fade" data-s="${i + 1}" style="--d:950ms">${g(k)}</i>` : g(k)}<div><span>${esc(l)}</span><b>${esc(x)}</b></div></div>`).join('') + '</div>').join('') + `</div><div class="tail">${LN(sl.end, 3, 0, 'exend')}</div></div>`;
    },
    /* 평균은 오르고 격차는 벌어진다 */
    rift: sl => {
      const T = 'M40 424C420 404 820 330 1220 44', M = 'M40 432C440 414 860 366 1220 226', B = 'M40 440C440 432 860 414 1220 372';
      const gp = (x, a, z, d, big) => `<g class="fade" data-s="2" style="--d:${d}ms"><path class="rft-g" d="M${x} ${a + 12}V${z - 12}M${x - 9} ${a + 22}L${x} ${a + 11}L${x + 9} ${a + 22}M${x - 9} ${z - 22}L${x} ${z - 11}L${x + 9} ${z - 22}"/>${big ? `<text class="rft-t hot" x="${x - 24}" y="236" text-anchor="end">${esc(sl.gap)}</text>` : ''}</g>`;
      const g = `<path class="rft-f fade" data-s="2" style="--d:900ms" d="${T}V372C860 414 440 432 40 440Z"/>` +
        `<g class="fade" data-s="0" style="--d:500ms"><path class="rft-x" d="M40 470H1240M1226 459L1242 470L1226 481"/><text class="rft-a" x="1262" y="480">${esc(sl.ax)}</text></g>` +
        `<path class="rft-l m draw" pathLength="1" data-s="1" d="${M}"/><text class="rft-t fade" data-s="1" style="--d:900ms" x="1246" y="238">${esc(sl.avg)}</text>` +
        `<path class="rft-l t draw" pathLength="1" data-s="2" d="${T}"/><path class="rft-l b draw" pathLength="1" data-s="2" d="${B}"/>` +
        `<text class="rft-t hot fade" data-s="2" style="--d:900ms" x="1246" y="58">${esc(sl.top)}</text><text class="rft-t low fade" data-s="2" style="--d:900ms" x="1246" y="386">${esc(sl.low)}</text>` + gp(640, 344, 424, 1000) + gp(1100, 128, 387, 1250, true);
      return '<div class="flow">' + title2(sl) + `<div class="rft"><svg viewBox="0 0 1640 500" width="1640" height="500">${g}</svg></div><div class="tail">${LN(sl.end, 3, 0, 'exend')}</div></div>`;
    },
    /* 흩어진 자료 → 모은다 → 맡긴다 */
    start: sl => {
      const C = '<img src="img/logo-claude.svg" alt="">', FD = '<svg viewBox="0 0 80 80" class="stt-f"><path d="M8 22a6 6 0 0 1 6-6h17l8 9h27a6 6 0 0 1 6 6v29a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z"/></svg>';
      const g = {
        app: s => `<div class="stt-app"><span>${C}</span><b>${esc(sl.app)}</b><i><i data-s="${s}" style="--d:400ms"></i></i><em class="fade" data-s="${s}" style="--d:1300ms">설치 끝</em></div>`,
        dir: s => `<div class="stt-dir"><div>${FD}<b>${esc(sl.dir)}</b></div><svg class="stt-w" viewBox="0 0 120 20"><path class="draw" pathLength="1" data-s="${s}" style="--d:500ms" d="M4 10h112"/></svg><span>${C}</span></div><p class="stt-fs">${sl.files.map((x, i) => `<span class="fade" data-s="${s}" style="--d:${200 + i * 150}ms">${esc(x)}</span>`).join('')}</p>`,
        ask: s => `<p class="hrd-m b-me">${br(sl.q)}</p><div class="stt-x fade" data-s="${s}" style="--d:900ms"><b>${esc(sl.out)}</b><table>${sl.tb.map((r, i) => `<tr class="fade" data-s="${s}" style="--d:${1100 + i * 180}ms">${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>` };
      return '<div class="flow">' + title2(sl) + '<div class="stt">' + sl.items.map((c, i) => `${i ? `<i class="stt-ar fade" data-s="${i + 1}">→</i>` : ''}<div class="stt-c fade" data-s="${i + 1}"><div class="stt-d d-${c.d}">${g[c.d](i + 1)}</div><b><em>${i + 1}</em>${esc(c.h)}</b><p>${esc(c.x)}</p></div>`).join('') +
        `</div><div class="tail">${LN(sl.end, sl.items.length + 1, 700, 'exend')}<p class="desc fade op-s" data-s="${sl.items.length + 1}" style="--d:1200ms">${esc(sl.endSub)}</p></div></div>`;
    },
    risky: sl => {
      const D3 = {
        relay: () => `<span class="ai">${pic('bot')}</span><i>→</i><span class="gone"><svg viewBox="0 0 80 80"><circle cx="40" cy="25" r="16"/><path d="M10 72c0-18 13-27 30-27s30 9 30 27z"/></svg></span><i>→</i><span class="peer">${MAN}</span>`,
        rote: () => '<svg class="sheet" viewBox="0 0 200 180"><path class="p" d="M36 8h128a12 12 0 0 1 12 12v140a12 12 0 0 1-12 12H36a12 12 0 0 1-12-12V20A12 12 0 0 1 36 8z"/><path class="p" d="M96 52h56M96 92h56M96 132h40"/><path class="k" d="M48 52l10 10 18-20M48 92l10 10 18-20M48 132l10 10 18-20"/></svg>',
        skip: c => `<p>${br(c.q)}</p>` };
      const n = sl.items.length;
      return '<div class="flow">' + title2(sl) + '<div class="rsk">' + sl.items.map((c, i) => `<div class="rsk-c fade" data-s="${i + 1}"><div class="rsk-d d-${c.d}">${D3[c.d](c)}</div><b>${esc(c.h)}</b><p class="rsk-x">${esc(c.x)}</p></div>`).join('') +
        sl.items.map((c, i) => `<p class="rsk-t fade" data-s="${n + 1}" style="--d:${i * 220}ms"><i>→</i>${esc(c.to)}</p>`).join('') + `</div><div class="tail">${LN(sl.end, n + 2, 0, 'exend')}${sl.strike ? `<p class="desc fade op-s" data-s="${n + 2}" style="--d:700ms"><span class="kn-j">${esc(sl.strike)}<i data-s="${n + 2}"></i></span></p>` : ''}</div></div>`;
    },
    worry: sl => '<div class="flow">' + title2(sl) + `<div class="wry"><div class="wry-l"><div class="wry-m">${Array.from({ length: sl.of }, (_, i) => `<span class="${i < sl.n ? 'y' : ''} fade" data-s="1" style="--d:${i * 90}ms">${MAN}</span>`).join('')}</div>` +
      `<div class="fade" data-s="1" style="--d:900ms"><b>${esc(sl.big)}</b><p class="wry-q">${br(sl.x)}</p><span class="wry-s">${esc(sl.s)}</span></div></div><div class="wry-r">` +
      sl.rows.map((r, i) => `<div class="fade" data-s="${i + 2}"><b>${esc(r.h)}</b><p class="wry-q">${br(r.q)}</p><span class="wry-s">${esc(r.s)}</span></div>`).join('') + `</div></div><div class="tail">${LN(sl.end, sl.rows.length + 2, 0, 'exend')}</div></div>`,
    debate: sl => {
      const man = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" class="dbt-p"><circle cx="40" cy="25" r="16"/><path d="M10 72c0-18 13-27 30-27s30 9 30 27z"/></g>`;
      const g = {
        climb: s => `<path class="dbt-l draw" pathLength="1" data-s="${s}" d="M20 196h96v-36h84v-36h84v-36h84v-36h84V22"/>${man(116, 72, 1.12)}<path class="dbt-a fade" data-s="${s}" style="--d:700ms" d="M232 74l54-34M262 36l26 2-10 24"/>`,
        sleep: s => `<path class="dbt-l" d="M24 78v120M24 170h400M424 198v-58"/><g class="dbt-p"><circle cx="86" cy="134" r="22"/><path d="M118 162c0-32 24-42 62-42h190a40 40 0 0 1 40 40v2z"/></g>` + [[132, 92, 34], [178, 64, 46], [236, 40, 62]].map(([x, y, z], i) => `<text class="dbt-z fade" data-s="${s}" style="--d:${500 + i * 300}ms" x="${x}" y="${y}" font-size="${z}">Z</text>`).join('') };
      return '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:500ms">${esc(sl.desc)}</p>` : '') + '<div class="dbt">' + sl.items.map((c, i) =>
        `<div class="dbt-c ${c.c} fade" data-s="${i + 1}"><svg viewBox="0 0 460 206" width="460" height="206" aria-hidden="true">${g[c.d](i + 1)}</svg><b>${esc(c.h)}</b><p>${br(c.x)}</p><span>${esc(c.s)}</span></div>`).join('') + `</div><div class="tail">${LN(sl.end, sl.items.length + 1, 0, 'exend')}</div></div>`;
    },
    times: sl => '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:500ms">${esc(sl.desc)}</p>` : '') + '<div class="tmx">' + sl.rows.map((r, i) => {
      const f = (d, c, x) => `<div class="${c} fade" data-s="${i + 1}" style="--d:${d}ms">${x}</div>`;
      return `<div class="tmx-r${r.hot ? ' up' : ''} fade" data-s="${i + 1}">` + f(0, 'tmx-l', `<b>${esc(r.l)}</b>${r.it ? `<p>${r.it.map(([k, x]) => `<span>${pic(k)}${esc(x)}</span>`).join('')}</p>` : ''}`) + f(300, 'tmx-n', esc(r.n)) + f(600, 'tmx-o', '×') + f(600, 'tmx-a', `${pic('bot')}${esc(sl.ai)}`) + f(1000, 'tmx-o', '=') + f(1000, 'tmx-e', esc(r.r)) + '</div>';
    }).join('') + `</div><div class="tail">${LN(sl.end, 3, 0, 'exend')}</div></div>`,
    merge: sl => {
      const w = sl.was, n = sl.now, hd = c => `<p class="mgx-h"><span>${esc(c.h)}</span>${esc(c.x)}</p>`;
      return '<div class="flow">' + title2(sl) + `<div class="mgx"><div class="fade" data-s="1">${hd(w)}<div class="mgx-w">${w.it.map((x, i) => `<div class="fw"><span class="fade" data-s="1" style="--d:${i * 90}ms">${MAN}${esc(x)}</span>${fly(2, `.mgx-n div span:nth-child(${w.go[i] + 1}) .mgx-k`, 250 + i * 110, pic('bot'), 'mgx-j', 1)}</div>`).join('')}</div></div><i class="mgx-a fade" data-s="2">→</i>` +
        `<div class="fade" data-s="2">${hd(n)}<div class="mgx-n"><span class="me">${MAN}${n.me ? `<b class="fade" data-s="2" style="--d:1000ms">${esc(n.me)}</b>` : ''}</span><div>${n.it.map((x, i) => `<span class="fade" data-s="2" style="--d:${1000 + i * 110}ms"><i class="mgx-k">${pic('bot')}</i>${esc(x)}</span>`).join('')}</div></div></div><i class="mgx-a fade" data-s="3">→</i>` +
        `<div class="mgx-g fade" data-s="3"><svg viewBox="0 0 200 150" width="230" height="172" aria-hidden="true"><path class="ax" d="M14 10v126h176"/><path class="up draw" pathLength="1" data-s="3" d="M30 116l44-34 34 16 62-70"/><path class="up fade" data-s="3" style="--d:800ms" d="M142 28h28v28"/></svg><b>${esc(sl.goal)}</b></div></div><div class="tail">${LN(sl.end, 4, 0, 'exend')}${sl.endSub ? `<p class="desc fade op-s" data-s="4" style="--d:600ms">${esc(sl.endSub)}</p>` : ''}</div></div>`;
    },
    gather: sl => {
      const hd = (c, s) => `<p class="gth-h"><span>${esc(c.h)}</span>${esc(c.x)}</p>`, ar = s => `<i class="gth-a fade" data-s="${s}">→</i>`, n = sl.now, o = sl.one, w = sl.two;
      return '<div class="flow">' + title2(sl) + `<div class="gth"><div class="fade" data-s="1">${hd(n)}<div class="gth-n">${n.it.map((x, i) => `<div class="fw"><span class="fade" data-s="1" data-dim="2" style="--d:${i * 80}ms">${esc(x)}</span>${fly(2, '.gth-ic', 200 + i * 90, esc(x), '', .25)}</div>`).join('')}</div></div>${ar(2)}` +
        `<div class="fade" data-s="2">${hd(o)}<div class="gth-o"><div class="gth-ic"><svg class="pt-i" viewBox="0 0 80 80"><path d="M8 22a6 6 0 0 1 6-6h17l8 9h27a6 6 0 0 1 6 6v29a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z"/></svg></div><b>${esc(o.n)}</b><p>${o.it.map((x, i) => `<span class="fade" data-s="2" style="--d:${1000 + i * 110}ms">${esc(x)}</span>`).join('')}</p></div></div>${ar(3)}` +
        `<div class="fade" data-s="3">${hd(w)}<div class="gth-w"><p class="hrd-m b-me fade" data-s="3" style="--d:100ms">${br(w.q)}</p><p class="hrd-m b-ai fade" data-s="3" style="--d:600ms">${br(w.a)}</p></div></div></div><div class="tail">${LN(sl.end, 4, 0, 'exend')}</div></div>`;
    },
    /* 요즘 벌어지는 일: 메신저 대화와, 받은 사람의 속마음. msgs: [누구, 글] 또는 [누구, 파일 이름, 쪽수] */
    inbox: sl => '<div class="flow">' + title2(sl) + `<div class="inb"><div class="hrd-c fade" data-s="1"><div class="hrd-h">${pic('talk')}${esc(sl.room)}</div>` +
      sl.msgs.map(([w, x, f], i) => `<div class="hrd-m b-${w}${f ? ' inb-f' : ''} fade" data-s="1" style="--d:${100 + i * 620}ms">${f ? `${pic('note')}<p><b>${esc(x)}</b><span>${esc(f)}</span></p>` : br(x)}</div>`).join('') +
      `</div><div class="inb-r"><div class="inb-n fade" data-s="2">${MAN}<b>${esc(sl.who)}</b></div>` +
      sl.think.map((x, i) => `<p class="inb-t fade" data-s="2" style="--d:${250 + i * 700}ms">${esc(x)}</p>`).join('') + `</div></div><div class="tail">${LN(sl.end, 3, 0, 'exend')}</div></div>`,
    /* 미트 프록시: 동료와 AI 사이에서 전달만 하는 나 */
    relay: sl => {
      const nd = (k, n, c, d) => `<div class="rly-n ${c} fade" data-s="0" style="--d:${d}ms">${k}<b>${esc(n)}</b></div>`;
      const ln = (c, x, d) => `<p class="rly-a ${c} fade" data-s="1" style="--d:${d}ms"><span>${esc(x)}</span><i></i></p>`;
      return '<div class="flow">' + title2(sl) + '<div class="rly">' + nd(MAN, sl.co, 'co', 300) +
        '<div>' + ln('to', sl.ask, 0) + ln('bk hot', sl.paste, 1500) + '</div>' + `<div class="rly-n me fade" data-s="0" style="--d:450ms">${MAN}<b>${esc(sl.me)}</b></div>` +
        '<div>' + ln('to hot', sl.copy, 500) + ln('bk', sl.ans, 1000) + '</div>' + nd(pic('bot'), sl.ai, 'ai', 600) + '</div>' +
        `<div class="rly-d"><div class="fade" data-s="2"><b>${esc(sl.name)}</b><em>${esc(sl.en)}</em><p>${esc(sl.def)}</p></div>` +
        `<div class="fade" data-s="3"><span>받은 ${esc(sl.co)}</span><p class="rly-q">${esc(sl.back)}</p></div></div>` +
        `<div class="tail">${LN(sl.end, 4, 0, 'exend')}</div></div>`;
    },
    /* 방법 두 가지: 그림 한 장씩 */
    fork: sl => {
      const ar = '<i class="frk-ar">→</i>', row = (c, xs) => `<p class="${c}">${xs.map(k => k === 'me' ? `<span class="me">${MAN}</span>` : `<span class="ai${k === 'mine' ? ' mine' : ''}">${pic('bot')}</span>`).join('<i></i>')}</p>`;
      const dr = { flow: row('was', ['me', 'me', 'me', 'me']) + '<b>↓</b>' + row('now', ['ai', 'ai', 'ai', 'me']), copy: `<p class="src1"><span class="me">${MAN}</span></p>${ar}<p class="cps">${[0, 1, 2].map(() => `<span class="ai mine">${pic('bot')}</span>`).join('')}</p>` };
      return '<div class="flow">' + title2(sl) + '<div class="frk">' + sl.items.map((c, i) =>
        `<div class="frk-c fade" data-s="${i + 1}"><div class="frk-d d-${c.d}">${dr[c.d]}</div><em>${esc(c.k)}</em><b>${esc(c.h)}</b><p class="frk-x">${esc(c.x)}</p></div>`).join('') + '</div>' +
        `<div class="tail">${LN(sl.end, sl.items.length + 1, 0, 'exend')}</div></div>`;
    },
    /* 기준을 넘은 것만 사람에게: 점 100개 */
    gate: sl => {
      /* 오른쪽도 모두 주황(내가 확인)으로 시작해서, 기준이 나오면 AI가 볼 칸이 파랑으로 바뀐다(gt-ai) */
      const dots = (hot, s) => `<div class="gtd-d">${Array.from({ length: sl.n }, (_, i) => `<i class="hot ${hot(i) ? '' : 'gt-ai '}fade" data-s="${s}"${hot(i) ? '' : ' data-x="3"'} style="--d:${(i % 20) * 14 + Math.floor(i / 20) * 30}ms;--t:${250 + (i % 20) * 34 + Math.floor(i / 20) * 24}ms"></i>`).join('')}</div>`;
      const col = (c, s, hot) => `<div><div class="fade" data-s="${s}"><span class="gtd-k">${esc(c.k)}</span><b class="gtd-h${s === 2 ? ' on2 fade' : ''}"${s === 2 ? ' data-s="3" style="--d:900ms"' : ''}>${esc(c.h)}</b></div>${dots(hot, s)}` +
        (c.rules ? `<p class="gtd-r fade" data-s="3"><em>${esc(c.r)}</em>${c.rules.map(x => `<span>${esc(x)}</span>`).join('')}</p>` : '') + '</div>';
      return '<div class="flow">' + title2(sl) + `<p class="desc wipe" data-s="0" style="--d:350ms">${esc(sl.desc)}</p><div class="gtd">` + col(sl.L, 1, () => true) + col(sl.R, 2, i => sl.out.includes(i)) + '</div>' +
        `<div class="tail">${LN(sl.end, 4, 0, 'exend')}<p class="desc fade op-s" data-s="4" style="--d:600ms">${esc(sl.endSub)}</p></div></div>`;
    },
    /* 나를 복제한다: 단계마다 누가 하나 */
    clone: sl => {
      const row = (r, s) => `<b class="cln-l fade" data-s="${s}">${esc(r.l)}</b><div class="cln-r">` + r.b.map(([k, n, x], i) =>
        `${i ? `<i class="fade" data-s="${s}" style="--d:${i * 130}ms">→</i>` : ''}<div class="cln-b ${k} fade" data-s="${s}" style="--d:${i * 130}ms"><span>${k === 'me' ? MAN : pic('bot')}${esc(n)}</span><b>${esc(x)}</b></div>`).join('') + '</div>';
      /* 아랫줄은 윗줄과 똑같은 모습(cln-o)으로 내려온 뒤, 칸마다 새 모습으로 바뀐다 */
      const face = ([k, n, x]) => `<span>${k === 'me' ? MAN : pic('bot')}${esc(n)}</span><b>${esc(x)}</b>`, A = sl.rows[0], B = sl.rows[1];
      const copy = `<b class="cln-l fade" data-s="2">${esc(B.l)}</b><div class="cln-r cln-cp" data-s="2">` + B.b.map((c, i) =>
        `${i ? '<i>→</i>' : ''}<div class="cln-b ${c[0]}">${face(c)}<div class="cln-b cln-o ${A.b[i][0]}" data-x="3" style="--d:${i * 150}ms">${face(A.b[i])}</div></div>`).join('') + '</div>';
      return '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:350ms">${esc(sl.desc)}</p>` : '') + '<div class="cln">' + row(A, 1) + copy + '</div>' +
        `<div class="cln-k fade" data-s="3" style="--d:900ms"><em>${esc(sl.kb.h)}</em>${sl.kb.x.map(x => `<span>${pic('note')}${esc(x)}</span>`).join('')}</div>` +
        `<div class="tail">${LN(sl.end, 4, 0, 'exend')}</div></div>`;
    },
    /* 빙산: 적어 둔 것과 머릿속에만 있는 것 */
    ice: sl => {
      const t = (x, y, s, d, c, v) => `<text class="fade ${c}" data-s="${s}" style="--d:${d}ms" x="${x}" y="${y}">${esc(v)}</text>`, u = sl.up, n = sl.dn;
      const pos = [[850, 262], [1290, 262], [850, 346], [1290, 346], [1070, 430]];
      const g = '<path class="icb-u fade" data-s="1" d="M872 158L932 62L1012 10L1130 24L1212 76L1268 158Z"/><path class="icb-w fade" data-s="1" d="M0 168H1640"/>' +
        t(0, 84, 1, 0, 'b', u.h) + t(0, 132, 1, 0, 'c', u.x) + u.it.map((x, i) => t(1070, 88 + i * 46, 1, 300 + i * 200, 'k', x)).join('') +
        '<path class="icb-n fade" data-s="2" d="M690 178H1450L1590 262L1540 392L1330 484L860 490L640 418L552 284Z"/>' +
        t(0, 262, 2, 0, 'b hot', n.h) + t(0, 310, 2, 0, 'c', n.x) + n.it.map((x, i) => t(pos[i][0], pos[i][1], 2, 300 + i * 200, 'm', x)).join('');
      return '<div class="flow">' + title2(sl) + `<div class="icb"><svg viewBox="0 0 1640 500" width="1640" height="500">${g}</svg></div><div class="tail">${LN(sl.end, 3, 0, 'exend')}</div></div>`;
    },
    mdview: sl => {
      const bold = s => esc(s).replace(/\*\*(.+?)\*\*/g, (m, x) => `<u>**</u>${x}<u>**</u>`), p = sl.ppt, m = sl.md;
      let h = '<div class="flow">' + title2(sl) + `<p class="desc wipe" data-s="0" style="--d:700ms">${esc(sl.desc)}</p><div class="pmd">`;
      h += `<div class="pmd-c fade" data-s="1"><p class="pmd-l">${esc(p.l)}</p><div class="pmd-p"><b>${esc(p.h).replace(/\*(.+?)\*/, '<em>$1</em>')}</b>` +
        p.bars.map(([n, xs]) => `<div class="pmd-b"><span>${esc(n)}</span>` + xs.map(([a, b, w, c]) => `<p class="${c || ''}" style="grid-column:span ${w}">${esc(a)}<b>${esc(b)}</b></p>`).join('') + '</div>').join('') + '</div></div>';
      h += `<div class="pmd-c fade" data-s="2"><p class="pmd-l">${esc(m.l)}</p><div class="pmd-m"><div class="md-f">${esc(m.name)}</div>` +
        m.rows.map(([k, x], i) => `<p class="fade" data-s="2" style="--d:${i * 110}ms"><u>${esc(k)}</u> ${bold(x)}</p>`).join('') + '</div></div></div>';
      return h + `<div class="tail">${LN(sl.end, 3, 0, 'exend')}</div></div>`;
    },
    /* 지침 파일 두 가지: 파일 이름과 읽는 AI, 아래에는 같은 점 */
    guide: sl => {
      let h = '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:500ms">${esc(sl.desc)}</p>` : '') + '<div class="gdl">';
      sl.files.forEach((f, i) => {
        h += `<div class="gdl-c fade" data-s="${i + 1}"><div class="gdl-h"><svg viewBox="0 0 60 72" aria-hidden="true"><path d="M8 3h30l16 16v50H8zM38 3v16h16M18 34h24M18 45h24M18 56h15"/></svg><b>${esc(f.n)}</b></div><p>${br(f.x)}</p></div>`;
      });
      h += '</div><div class="gdl-s">' + sl.same.map((x, i) => `${i ? `<em class="fade" data-s="3" style="--d:${i * 350 - 100}ms">→</em>` : ''}<span class="fade" data-s="3" style="--d:${i * 350}ms">${esc(x)}</span>`).join('') + '</div>';
      return h + `<div class="tail">${LN(sl.end, 4, 0, 'exend')}</div></div>`;
    },
    /* 지침을 AI에게 적게 하기: 왼쪽은 시킨 말과 답, 오른쪽은 한 줄 늘어난 파일 */
    rule: sl => {
      let h = '<div class="flow">' + title2(sl) + '<div class="rul"><div class="cht">';
      sl.msgs.forEach((m, i) => {
        const s = i ? 2 : 1;
        h += `<div class="cm ${m.me ? 'me' : 'ai'} wipe" data-s="${s}" style="--d:${i ? 900 : 0}ms">${m.me ? '' : '<i>AI</i>'}${m.x.split('\n').map(l => `<span>${esc(l)}</span>`).join('')}</div>`;
      });
      h += `</div><div class="mdv-w fade" data-s="0" style="--d:500ms"><div class="md-f">${esc(sl.name)}</div>` +
        sl.rows.map(([k, x, add], i) => `<div class="mdv-r ${add ? 'add wipe' : 'fade'}" data-s="${add ? 2 : 0}" style="--d:${add ? 200 : 600 + i * 100}ms"><u>${esc(k)}</u> ${esc(x)}</div>`).join('') + '</div></div>';
      return h + `<div class="tail">${LN(sl.end, 3, 600, 'exend')}${sl.endSub ? `<p class="desc fade op-s" data-s="3" style="--d:1200ms">${esc(sl.endSub)}</p>` : ''}</div></div>`;
    },
    /* md로 담는 것들: 왼쪽은 파일 카드, 오른쪽은 그걸 읽은 AI가 하는 일 */
    bring: sl => {
      let h = '<div class="flow">' + title2(sl) + '<div class="brg"><div class="brg-l">';
      sl.files.forEach((f, i) => {
        const s = i < 3 ? 1 : 2, d = (i % 3) * 320;
        h += `<div class="brg-c${s === 1 ? ' hot' : ''} fade" data-s="${s}" style="--d:${d}ms"><div class="brg-h"><svg viewBox="0 0 60 72" aria-hidden="true"><path d="M8 3h30l16 16v50H8zM38 3v16h16M18 34h24M18 45h24M18 56h15"/></svg><b>${esc(f.n)}</b></div><p>${esc(f.x)}</p><q>${br(f.q)}</q></div>`;
      });
      h += '</div><div class="brg-a fade" data-s="3">→</div>' +
        `<div class="brg-r fade" data-s="3"><div class="brg-t">${pic('bot')}<b>${br(sl.does.h)}</b></div>` +
        sl.does.items.map((x, i) => `<span class="fade" data-s="3" style="--d:${250 + i * 180}ms">${esc(x)}</span>`).join('') + '</div></div>';
      return h + `<div class="tail">${LN(sl.end, 4, 0, 'exend')}</div></div>`;
    },
    /* 세컨드 브레인: 왼쪽에 흩어진 메모, 오른쪽에 시킨 말과 정리된 폴더 */
    sbrain: sl => {
      const F = '<svg viewBox="0 0 60 50" aria-hidden="true"><path d="M4 10a5 5 0 0 1 5-5h14l7 8h21a5 5 0 0 1 5 5v22a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/></svg>', rot = [-3, 2, 3, -2, -1.5, 3, 2, -3, 3, -2, -2, 2.5];
      let h = '<div class="flow">' + title2(sl) + '<div class="sbr"><div class="sbr-l">' +
        sl.from.map((x, i) => `<div class="fw" style="--r:${rot[i % 12]}deg;--x:${[0, 14, -8, 6, 10, -6][i % 6]}px"><span class="fade" data-s="1" data-dim="3" style="--d:${i * 60}ms">${esc(x)}</span>${fly(3, `.sbr-f>div:nth-child(${(sl.go?.[i] ?? 0) + 1}) .sbr-fi`, 250 + i * 55, esc(x))}</div>`).join('') + '</div>' +
        '<div class="sbr-a fade" data-s="2">→</div><div class="sbr-r">' +
        `<div class="sbr-q wipe" data-s="2" style="--d:150ms">“${esc(sl.q)}”</div><div class="sbr-f">` +
        sl.to.map((f, i) => `<div class="fade" data-s="3" style="--d:${i * 60}ms"><b><i class="sbr-fi">${F}</i>${esc(f.h)}</b><p class="fade" data-s="3" style="--d:${950 + i * 110}ms">${br(f.x)}</p></div>`).join('') + '</div>' +
        `<div class="sbr-i fade" data-s="3" style="--d:1450ms"><b>${esc(sl.idx.h)}</b><span>${esc(sl.idx.x)}</span></div></div></div>`;
      return h + `<div class="tail">${LN(sl.end, 4, 0, 'exend')}<p class="desc fade op-s" data-s="4" style="--d:700ms">${esc(sl.endSub)}</p></div></div>`;
    },
    trap: sl => {
      let h = '<div class="flow">' + title2(sl) + '<div class="trp">';
      sl.cols.forEach((c, k) => {
        const s = k + 1;
        h += `<div class="trp-c${c.hot ? ' hot' : ''} fade" data-s="${s}"><div class="trp-h">${esc(c.h)}</div><div class="trp-q">“${br(c.q)}”</div><ul>` +
          c.does.map((x, i) => `<li class="fade" data-s="${s}" style="--d:${250 + i * 170}ms">${esc(x)}</li>`).join('') + `</ul><b class="trp-v fade" data-s="${s}" style="--d:${350 + c.does.length * 170}ms">${esc(c.v)}</b></div>`;
      });
      h += `</div><div class="tail">${LN(sl.end, 3, 200, 'exend')}${sl.endSub ? `<p class="desc fade op-s" data-s="3" style="--d:800ms">${esc(sl.endSub)}</p>` : ''}</div>`;
      return h + '</div>';
    },
    /* 표시해서 보여 주기: 왼쪽은 빨간 펜으로 표시한 발표 자료, 오른쪽은 표시한 세 곳만 바뀐 것 */
    mark: sl => {
      const bars = hot => [['4분기', 71], ['1분기', 84], ['2분기', 92], ['3분기', 108]].map(([l, v], i) => {
        const x = 560 + i * 90, H = v * 2.3;
        return `<rect x="${x}" y="${(450 - H).toFixed(0)}" width="62" height="${H.toFixed(0)}" rx="4" fill="${hot && i === 3 ? '#FF7A1A' : '#A9B9CF'}"/><text x="${x + 31}" y="${(438 - H).toFixed(0)}" text-anchor="middle" font-size="22" font-weight="800" fill="${hot && i === 3 ? '#E05E00' : '#39465A'}">${v}억</text><text x="${x + 31}" y="482" text-anchor="middle" font-size="20" font-weight="600" fill="#6B7789">${l}</text>`;
      }).join('') + '<path stroke="#C6CFDB" stroke-width="2" d="M544 451h364"/>';
      const li = (y, t) => `<circle cx="64" cy="${y - 9}" r="5" fill="#39465A"/><text x="84" y="${y}" font-size="28" font-weight="600" fill="#39465A" letter-spacing="-.8">${t}</text>`;
      const page = (ttl, rest) => `<svg viewBox="0 0 960 540" aria-hidden="true"><rect width="960" height="540" fill="#FBFCFE"/>${ttl}${li(250, '신규 고객 1만 2천 명')}${li(308, '재구매율 31%')}${rest}</svg>`;
      const P = (d, i, w = 7) => `<path class="mk-p" data-s="1" pathLength="1" style="--d:${i}ms" stroke-width="${w}" d="${d}"/>`;
      const T = (x, y, r, t, i) => `<text class="fade" data-s="1" style="--d:${i}ms" transform="translate(${x} ${y}) rotate(${r})" font-size="42" font-weight="800" fill="#E3242B" letter-spacing="-2">${t}</text>`;
      const pen = '<g fill="none" stroke="#E3242B" stroke-linecap="round" stroke-linejoin="round">' + P('M62 44C230 18 640 20 742 52c62 26 40 84-60 98-180 20-520 18-622-10C10 118 24 62 92 42', 0) + P('M52 360c60-10 120 8 190-4s130 4 196-6M430 372c-110-6-250 10-372 0', 700) + P('M876 150c-66-2-84 92-82 192 2 98 26 166 74 164 52-2 70-92 66-190-4-92-26-164-76-170', 1400) + '</g>' +
        T(796, 118, -8, '짧게!', 350) + T(446, 384, -6, '빼기', 1050) + T(586, 196, -5, '이것만 주황색', 1750);
      const t1 = '<text font-size="33" font-weight="800" fill="#1B2432" letter-spacing="-1.4"><tspan x="56" y="80">3분기 온라인 매출은 지난 분기보다 늘어나서,</tspan><tspan x="56" y="126">처음으로 100억 원을 넘어선 것으로 나타났습니다</tspan></text>';
      const t2 = '<text font-size="50" font-weight="900" fill="#1B2432" letter-spacing="-2.4"><tspan x="54" y="88">3분기 온라인 매출,</tspan><tspan x="54" y="150">처음으로 100억 돌파</tspan></text>';
      let h = '<div class="flow">' + title2(sl) + '<div class="mk">';
      h += `<div><div class="mk-h fade" data-s="0" style="--d:400ms">${esc(sl.heads[0])}</div><div class="mk-s fade" data-s="0" style="--d:550ms">${page(t1, li(366, '기타 사항은 별첨 자료를 참고') + bars(false) + pen)}</div><div class="cht mk-c"><div class="cm me wipe" data-s="1" style="--d:2000ms"><span>${esc(sl.q)}</span></div></div></div>`;
      h += `<div><div class="mk-h hot fade" data-s="2">${esc(sl.heads[1])}</div><div class="mk-s fade" data-s="2" style="--d:150ms">${page(t2, bars(true))}</div><div class="cht mk-c"><div class="cm ai wipe" data-s="2" style="--d:600ms"><span>${esc(sl.a)}</span></div></div></div></div>`;
      return h + `<div class="tail">${LN(sl.end, 3, 0, 'exend')}</div></div>`;
    },
    /* 다 됐다는 말을 초안으로 받기: 왼쪽은 대화, 오른쪽은 점 100개 중 쓸 만한 것 */
    draft: sl => {
      const n = sl.msgs.length;
      let h = '<div class="flow">' + title2(sl) + '<div class="dft"><div class="cht">';
      sl.msgs.forEach((m, i) => { h += `<div class="cm ${m.me ? 'me' : 'ai'} wipe" data-s="${i}" style="--d:${i ? 0 : 500}ms">${m.me ? '' : '<i>AI</i>'}${m.x.split('\n').map(l => `<span>${esc(l)}</span>`).join('')}</div>`; });
      h += `</div><div><p class="dft-d fade" data-s="${n}">${esc(sl.desc)}</p><div class="dft-g">`;
      sl.cols.forEach((c, k) => {
        h += `<div class="dft-c${c.hot ? ' hot' : ''}"><div class="fade" data-s="${n + k}" style="--d:${k ? 0 : 200}ms"><span>${esc(c.h)}</span><b>${c.v}건</b></div><div class="dft-w fade" data-s="${n + k}" style="--d:${k ? 100 : 300}ms">` +
          Array.from({ length: 100 }, (_, i) => i < c.v ? `<i class="dft-o" data-s="${n + k}" style="--d:${400 + i * 22}ms"></i>` : '<i></i>').join('') + '</div></div>';
      });
      return h + `</div></div></div><div class="tail">${LN(sl.end, n + sl.cols.length, 0, 'exend')}</div></div>`;
    },
    /* 망상적 프롬프트 셋: 그림, 이름, 그대로 쓰는 말, 회사에서 쓰는 말 */
    delu: sl => {
      const ART = {
        gauge: '<g fill="none" stroke-linecap="round" stroke-width="13"><path stroke="var(--line)" d="M34 128a78 78 0 1 1 132 0"/><path stroke="var(--hot)" d="M171 74a78 78 0 0 1-5 54"/><path class="dlu-n" stroke="var(--ink)" d="M100 98V44"/></g><circle cx="100" cy="98" r="13" fill="var(--ink)"/>',
        cup: '<g fill="none" stroke="var(--hot)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M62 24h76v36c0 30-14 48-38 48S62 90 62 60zM62 36H34c0 30 10 42 32 44M138 36h28c0 30-10 42-32 44M100 108v24M68 140h64"/></g><path fill="var(--hot)" d="M100 40l7 14 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z"/>',
        friend: '<g fill="none" stroke="var(--ink)" stroke-width="7" stroke-linecap="round" stroke-dasharray="3 15"><circle cx="84" cy="58" r="30"/><path d="M28 142c0-36 22-52 56-52s56 16 56 52"/></g><path fill="var(--hot)" d="M132 12h46q10 0 10 10v28q0 10-10 10h-24l-16 14V60h-6q-10 0-10-10V22q0-10 10-10z"/><g fill="#0E1015"><circle cx="140" cy="36" r="4.5"/><circle cx="155" cy="36" r="4.5"/><circle cx="170" cy="36" r="4.5"/></g>',
      };
      let h = '<div class="flow">' + title2(sl) + '<div class="dlu">';
      sl.items.forEach((c, i) => {
        const s = i + 1;
        h += `<div class="dlu-c">${i ? `<i class="dlu-l" data-s="${s}"></i>` : ''}<div class="dlu-t fade" data-s="${s}"><svg viewBox="0 0 200 156" aria-hidden="true">${ART[c.art]}</svg><b>${esc(c.h)}</b></div>` +
          `<p class="dlu-q wipe" data-s="${s}" style="--d:250ms">“${br(c.q)}”</p>` +
          `<div class="dlu-w fade" data-s="4" style="--d:${i * 200}ms"><i>${esc(c.wl || '회사에서는')}</i>“${br(c.w)}”</div></div>`;
      });
      h += `</div><div class="tail">${LN(sl.end, 5, 0, 'exend')}</div>`;
      return h + '</div>';
    },

    /* 분포 곡선: 그냥 물으면 가운데(1), 요구하면 오른쪽으로(2) */
    curve: sl => {
      const W0 = 1640, H0 = 520, L = 40, R = 1600, B = 430;
      const X = t => L + t * (R - L);
      const pts = ([mu, sd, amp]) => Array.from({ length: 97 }, (_, k) => {
        const t = k / 96;
        return [X(t), B - amp * Math.exp(-((t - mu) ** 2) / (2 * sd * sd))];
      });
      const line = p => p.map(([x, y], k) => (k ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1)).join('');
      const area = p => line(p) + `L${R},${B}L${L},${B}Z`;
      const one = (c, s, cls, lab) => {
        const p = pts(c), px = X(c[0]), py = B - c[2];
        return `<g class="cv-g ${cls}"${s === 1 ? ' data-dim="2"' : ''}>` +
          `<path d="${area(p)}" class="cv-a fade" data-s="${s}" style="--d:600ms"/>` +
          `<path d="${line(p)}" pathLength="1" class="cv-l draw" data-s="${s}"/>` +
          `<line x1="${px}" x2="${px}" y1="${B}" y2="${py}" class="cv-m fade" data-s="${s}" style="--d:900ms"/>` +
          `<circle cx="${px}" cy="${py}" r="12" class="cv-p fade" data-s="${s}" style="--d:900ms"/>` +
          `<text x="${px}" y="${py - 34}" class="cv-t fade" data-s="${s}" style="--d:1100ms">${esc(lab)}</text></g>`;
      };
      let g = `<line x1="${L}" x2="${R}" y1="${B}" y2="${B}" class="cv-ax"/>`;
      g += `<text x="${L}" y="${B + 48}" class="cv-x">${esc(sl.lo)}</text><text x="${R}" y="${B + 48}" class="cv-x" text-anchor="end">${esc(sl.hi)}</text>`;
      g += `<text x="${X(.5)}" y="${B + 48}" class="cv-x" text-anchor="middle">${esc(sl.axis)}</text>`;
      g += one(sl.a, 1, 'c1', sl.aLabel) + one(sl.b, 2, 'c2', sl.bLabel);
      const [a, b] = [sl.a, sl.b].map(c => [X(c[0]), B - c[2]]);
      const sx = a[0] + 44, sy = a[1] + 44, ex = b[0] - 40, ey = b[1] + 56, qx = (sx + ex) / 2, qy = Math.min(sy, ey) - 60;
      g += `<path d="M${sx},${sy} Q${qx},${qy} ${ex},${ey}" pathLength="1" class="cv-arr draw" data-s="2" style="--d:200ms"/>` +
        AH(ex, ey, Math.atan2(ey - qy, ex - qx) * 180 / Math.PI, 2, 1200, 'cv-h');
      let h = '<div class="flow">' + title2(sl) + `<div class="cv"><svg viewBox="0 0 ${W0} ${H0}" width="${W0}" height="${H0}">${g}</svg></div>`;
      if (sl.end) h += `<div class="tail">${LN(sl.end, 3, 0, 'exend')}</div>`;
      return h + '</div>';
    },

    /* 파일 형식: 겉(0) → 열어 보면(1) → 차이(2) */
    files: sl => {
      const card = (c, k) => {
        let body;
        if (c.lines) body = `<div class="fl-txt wipe" data-s="1" style="--d:${k * 200}ms">${c.lines.map(l => `<div>${esc(l)}</div>`).join('')}</div>`;
        else {
          const n = c.parts.length;
          body = `<div class="fl-zip"><div class="fl-z fade" data-s="1">${esc(c.zip)}</div>` + c.parts.map((p, i) => {
            const a = (i / n) * Math.PI * 2 - Math.PI / 2;
            return `<span class="fl-chip" data-s="1" style="--dx:${(Math.cos(a) * 250).toFixed(0)}px;--dy:${(Math.sin(a) * 82).toFixed(0)}px;--d:${300 + i * 90}ms">${esc(p)}</span>`;
          }).join('') + '</div>';
        }
        return `<div class="fl-c"><div class="fl-h fade" data-s="0" style="--d:${300 + k * 200}ms">${esc(c.h)}</div>` +
          LN(c.big, 0, 450 + k * 200, 'fl-big') + `<div class="fl-body">${body}</div>` +
          `<div class="fl-f wipe${c.hot ? ' hot' : ''}" data-s="2" style="--d:${k * 300}ms">${br(c.foot)}</div></div>`;
      };
      return '<div class="flow">' + title2(sl) + `<div class="fl">${card(sl.L, 0)}${card(sl.R, 1)}</div>` +
        (sl.end ? `<div class="tail">${LN(sl.end, 3, 0, 'exend')}</div>` : '') + '</div>';
    },

    /* 에이전트 루프: 목표(0) → 스스로 돈다(1) → 결과(2) */
    loop: sl => {
      const W0 = 1640, H0 = 540, cx = 820, cy = 270, r = 205;
      const P = deg => [cx + r * Math.cos(deg * Math.PI / 180), cy + r * Math.sin(deg * Math.PI / 180)];
      let g = `<circle cx="${cx}" cy="${cy}" r="${r}" pathLength="1" class="lp-ring draw" data-s="1" transform="rotate(-90 ${cx} ${cy})"/>`;
      [-30, 90, 210].forEach((deg, i) => {
        const [x, y] = P(deg);
        g += `<path d="M-9,-11L9,0L-9,11" class="lp-chev fade" data-s="1" style="--d:${700 + i * 120}ms" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg + 90})"/>`;
      });
      g += `<g class="lp-orb fade" data-s="1" style="--d:900ms"><g class="lp-spin" style="transform-origin:${cx}px ${cy}px"><circle cx="${cx}" cy="${cy - r}" r="13"/></g></g>`;
      sl.nodes.forEach((t, i) => {
        const [x, y] = P(-90 + i * 120);
        g += `<g class="lp-n fade" data-s="1" style="--d:${300 + i * 160}ms"><rect x="${(x - 135).toFixed(1)}" y="${(y - 42).toFixed(1)}" width="270" height="84" rx="42"/><text x="${x.toFixed(1)}" y="${(y + 14).toFixed(1)}">${esc(t)}</text></g>`;
      });
      g += `<text x="${cx}" y="${cy + 12}" class="lp-c fade" data-s="1" style="--d:1100ms">${esc(sl.center)}</text>`;
      const box = (x, t, s, d, cls) => `<g class="lp-b ${cls} fade" data-s="${s}" style="--d:${d}ms"><rect x="${x}" y="${cy - 50}" width="300" height="100" rx="18"/><text x="${x + 150}" y="${cy + 15}">${esc(t)}</text></g>`;
      g += box(60, sl.goal, 0, 400, 'gl') + `<line x1="370" x2="${cx - r - 14}" y1="${cy}" y2="${cy}" pathLength="1" class="lp-ar draw" data-s="1"/>` + AH(cx - r - 12, cy, 0, 1, 900, 'lp-h');
      g += `<line x1="${cx + r + 14}" x2="1266" y1="${cy}" y2="${cy}" pathLength="1" class="lp-ar draw" data-s="2"/>` + AH(1268, cy, 0, 2, 800, 'lp-h') + box(1280, sl.done, 2, 500, 'dn');
      /* caps: 목표, 세 마디, 결과 옆에 붙는 예시 */
      if (sl.caps) {
        const [n0, n1, n2] = [0, 1, 2].map(i => P(-90 + i * 120)), cap = (x, y, a, i, s, d) => `<text class="lp-x fade" data-s="${s}" style="--d:${d}ms" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}">${esc(sl.caps[i])}</text>`;
        g += cap(210, cy - 74, 'middle', 0, 0, 700) + cap(n0[0] + 160, n0[1] + 11, 'start', 1, 1, 1300) + cap(n1[0] + 160, n1[1] + 11, 'start', 2, 1, 1900) + cap(n2[0] - 160, n2[1] + 11, 'end', 3, 1, 2500) + cap(1430, cy - 74, 'middle', 4, 2, 800);
      }
      const defs = '';
      let h = '<div class="flow">' + title2(sl) + `<div class="lp"><svg viewBox="0 0 ${W0} ${H0}" width="${W0}" height="${H0}">${defs}${g}</svg></div>`;
      if (sl.end) h += `<div class="tail">${LN(sl.end, 2, 900, 'exend')}${sl.endSub ? `<p class="desc fade op-s" data-s="2" style="--d:1500ms">${esc(sl.endSub)}</p>` : ''}</div>`;
      return h + '</div>';
    },

    /* 맥락: 같은 질문에 맥락을 하나씩 더하면(0→2), 대답의 수준이 한 칸씩 오른다 */
    ctx: sl => {
      const ys = [70, 250, 430], aiX = 860, aiY = 250;
      let g = '';
      sl.inputs.forEach((c, i) => {
        g += `<path d="M560,${ys[i]} C700,${ys[i]} 680,${aiY} ${aiX - 112},${aiY}" pathLength="1" class="cx-ln draw" data-s="${i}" style="--d:${i ? 300 : 500}ms"/>` + AH(aiX - 110, aiY, 0, i, i ? 1100 : 1300, 'cx-h');
      });
      g += `<line x1="${aiX + 112}" x2="1140" y1="${aiY}" y2="${aiY}" pathLength="1" class="cx-ln draw" data-s="0" style="--d:900ms"/>` + AH(1142, aiY, 0, 0, 1700, 'cx-h');
      const defs = '';
      let h = '<div class="flow">' + title2(sl) + '<div class="cx">' + `<svg viewBox="0 0 1640 520" width="1640" height="520">${defs}${g}</svg>`;
      h += sl.inputs.map((c, i) => `<div class="cx-in${i ? '' : ' q'} wipe" data-s="${i}" style="top:${ys[i] - 62}px;--d:${i ? 0 : 300}ms"><b>${esc(c.h)}</b>${c.d ? `<span>${esc(c.d)}</span>` : ''}</div>`).join('');
      h += `<div class="cx-ai fade" data-s="0" style="left:${aiX - 105}px;top:${aiY - 105}px;--d:600ms">${esc(sl.ai)}</div>`;
      h += `<div class="cx-m fade" data-s="0" style="--d:1000ms"><div class="cx-mt">${esc(sl.meter)}</div><div class="cx-bar">` +
        sl.levels.map((l, i) => `<div class="cx-seg s${i}" data-s="${i}" style="bottom:${i * 33.3}%;--d:${i ? 500 : 1200}ms"></div>`).join('') + '</div>' +
        sl.levels.map((l, i) => `<div class="cx-lv fade" data-s="${i}"${i < sl.levels.length - 1 ? ` data-dim="${i + 1}"` : ''} style="bottom:${(10 + (i + 1) * 460 / 3 - 24).toFixed(0)}px;--d:${i ? 800 : 1400}ms">${esc(l)}</div>`).join('') + '</div>';
      h += '</div>';
      return h + '</div>';
    },

    /* 조직도: 나(0) → 에이전트에게 나눠 맡긴다(1) → 결과가 올라온다(2) */
    org: sl => {
      const n = sl.agents.length, bw = 330, gap = (1640 - n * bw) / (n - 1), top = 120, mid = 230, ay = 330;
      const cxs = sl.agents.map((_, i) => bw / 2 + i * (bw + gap));
      let g = '';
      cxs.forEach((x, i) => {
        g += `<path d="M820,${top} V${mid} H${x} V${ay}" pathLength="1" class="og-ln draw" data-s="1" style="--d:${i * 150}ms"/>`;
        g += `<path d="M${x},${ay} V${mid} H820 V${top}" pathLength="1" class="og-up draw" data-s="2" style="--d:${i * 200}ms"/>`;
      });
      let h = '<div class="flow">' + title2(sl) + `<div class="og"><svg viewBox="0 0 1640 520" width="1640" height="520">${g}</svg>`;
      h += `<div class="og-me wipe" data-s="0" style="--d:400ms">${esc(sl.me)}</div>`;
      h += sl.agents.map((a, i) => `<div class="og-a wipe" data-s="1" style="left:${cxs[i] - bw / 2}px;width:${bw}px;--d:${500 + i * 150}ms"><span>${esc(sl.agentLabel || 'Agent')}</span><b>${esc(a)}</b><i class="og-ok fade" data-s="2" style="--d:${i * 200}ms">✓</i></div>`).join('');
      h += '</div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, 2, 900, 'exend')}</div>`;
      return h + '</div>';
    },

    /* 병목: 병 몸통은 넓은데 목이 좁다(0) → 목이 넓어지면 나오는 것도 커진다(1) */
    neck: sl => {
      const cy = 250, body = h => `path('M100,30 H820 C930,30 960,${cy - h} 1060,${cy - h} H1150 M1150,${cy + h} H1060 C960,${cy + h} 930,470 820,470 H100 Q40,470 40,410 V90 Q40,30 100,30')`;
      let dots = '';
      for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) dots += `<circle cx="${130 + c * 70 + (r % 2) * 35}" cy="${110 + r * 56}" r="13" style="--d:${(r * 10 + c) * 12}ms" class="fade" data-s="0"/>`;
      let lines = '';
      for (let k = 0; k < 7; k++) lines += `<line${k === 3 ? '' : ' class="o"'} x1="1150" x2="1600" y1="${cy - 135 + k * 45}" y2="${cy - 135 + k * 45}" style="animation-delay:-${k * 0.17}s"/>`;
      let g = `<path class="nk-b" style="--dn:${body(sl.narrow || 20)};--dw:${body(sl.wide || 150)}"/>`;
      g += `<g class="nk-dots">${dots}</g><g class="nk-s"><rect x="1150" y="${cy - 150}" width="450" height="300"/>${lines}</g>`;
      g += `<text x="70" y="0" class="nk-t">${esc(sl.bodyLabel)}</text><text x="1600" y="0" class="nk-t" text-anchor="end">${esc(sl.outLabel)}</text>`;
      let h = '<div class="flow">' + title2(sl) + `<div class="nk" data-s="1"><svg viewBox="0 -40 1640 560" width="1640" height="560">${g}</svg>`;
      h += `<div class="nk-lb"><span class="fade" data-s="0" data-x="1" style="--d:800ms">${esc(sl.neckLabel)}</span><span class="fade hot" data-s="1" style="--d:500ms">${esc(sl.neckLabel2)}</span></div></div>`;
      return h + '</div>';
    },

    /* 전후 비교: 그냥 시키면(0) → 기준을 더하면(1). files: 여러 장을 두 칸씩 */
    ba: sl => {
      /* click: 보내기 단추를 커서가 누른 뒤(K ms) 오른쪽이 나온다. clock: 끝 줄의 시간이 0초부터 올라간다 */
      const K = sl.click ? 850 : 0, btn = `<svg class="clk-c" data-s="1" viewBox="0 0 36 52" aria-hidden="true"><path d="M2 2V42L12 33L19 51L28 47L20 30H33Z"/></svg><span class="clk-b fade" data-s="0" style="--d:700ms"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></span>`;
      const col = (c, s) => `<div class="ba-c">${K && !s ? btn : ''}<div class="ba-h fade" data-s="${s}" style="--d:${s ? K : 300}ms">${esc(c.h)}</div>` +
        `<div class="ba-p wipe${s ? ' hot' : ''}" data-s="${s}" style="--d:${s ? K + 150 : 450}ms">${br(c.p)}</div>` +
        (c.files ? `<div class="ba-g">${c.files.map((f, i) => `<div class="ba-t fade" data-s="${s}" style="--d:${(s ? 500 : 800) + i * 180}ms">${mediaEl(f)}${missEl(f)}</div>`).join('')}</div></div>`
          : `<div class="ba-m${K && s ? ' pop' : ''} fade" data-s="${s}" style="--d:${s ? (K || 500) : 800}ms">${mediaEl(c.file)}${missEl(c.file)}${c.cap ? `<span class="ba-cap">${esc(c.cap)}</span>` : ''}</div></div>`);
      let h = '<div class="flow">' + title2(sl) + `<div class="ba${sl.psm ? ' psm' : ''}">${col(sl.L, 0)}${col(sl.R, 1)}</div>`;
      if (sl.clock) h += `<div class="tail"><div class="ln fit exend">${W(sl.end, 2)} <span class="w" data-s="2" style="--d:200ms"><i><em class="h" data-s="2" data-count="${sl.clock}" data-clock="1" data-cd="350"></em></i></span></div></div>`;
      else if (sl.end) h += `<div class="tail">${LN(sl.end, 2, 0, 'exend')}</div>`;
      return h + '</div>';
    },

    /* 프롬프트 예시: 줄마다 방법, 실제 문장, 출처 */
    pr: sl => {
      const n = sl.rows.length;
      let h = '<div class="flow">' + title2(sl) + '<div class="prr">';
      sl.rows.forEach((r, i) => {
        const s = i + 1;
        h += `<div class="pr-r wipe" data-s="${s}"><b>${br(r.h)}</b>` +
          `<div class="pr-q"><p>${br(r.q)}</p>${r.s ? `<span>${esc(r.s)}</span>` : ''}</div></div>`;
      });
      h += '</div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, n + 1, 0, 'exend')}</div>`;
      return h + '</div>';
    },

    /* 대화 예시: 말풍선이 차례로. AI 말풍선의 '→ '로 시작하는 줄은 강조 */
    chat: sl => {
      let h = '<div class="flow">' + title2(sl) + `<div class="cht${sl.tight ? ' tight' : ''}">`;
      sl.msgs.forEach((m, i) => {
        const body = m.x.split('\n').map((l, q) => `<span${/^(→|①)/.test(l.trim()) ? ' class="rec"' : ''} style="--i:${q}">${esc(l)}</span>`).join('');
        /* AI는 점 셋(입력 중)이 먼저 뜨고, 답이 한 줄씩 나온다 */
        h += m.me ? `<div class="cm me wipe" data-s="${i}" style="--d:${i ? 0 : 500}ms">${body}</div>`
          : `<div class="cm-w"><div class="cm-t" data-s="${i}"><p><b></b><b></b><b></b></p></div><div class="cm ai tp wipe" data-s="${i}" style="--d:800ms"><i>${esc(sl.ai || 'AI')}</i>${body}</div></div>`;
      });
      h += '</div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, sl.msgs.length, 0, 'exend')}</div>`;
      return h + '</div>';
    },

    /* 대화 화면을 직접 그린다: 왼쪽 창에 질문과 답, 오른쪽에 AI가 읽은 자료(read, 개수가 없으면 빈칸) */
    ask: sl => {
      const n = sl.read.length;
      let h = '<div class="flow">' + title2(sl) + '<div class="cu"><div class="cu-w fade" data-s="0" style="--d:350ms"><div class="cu-bar"><i></i><i></i><i></i></div>';
      h += `<div class="cu-q wipe" data-s="0" style="--d:700ms">${esc(sl.ask)}</div><div class="cu-log fade" data-s="1">${esc(sl.log)}</div>`;
      if (sl.text) h += `<div class="cu-t">${sl.text.map((x, i) => `<p class="wipe${/^- /.test(x) ? ' li' : ''}" data-s="2" style="--d:${i * 180}ms">${br(x.replace(/^- /, ''))}</p>`).join('')}</div>`;
      if (sl.res) {
        const r = sl.res;
        h += `<div class="cu-h wipe" data-s="2">${esc(r.h)}</div><div class="cu-g"><div>` +
          r.info.map((x, i) => `<div class="cu-i wipe" data-s="2" style="--d:${200 + i * 160}ms"><b>${esc(x.k)}</b><p>${br(x.x)}</p><em>${esc(x.from)}</em></div>`).join('') + `<p class="cu-n hot wipe" data-s="4">${br(r.warn)}</p></div><div>` +
          `<div class="cu-r hd fade" data-s="3"><span>${esc(r.people.h)}</span><em>${esc(r.people.from)}</em></div>` +
          r.people.rows.map((x, i) => `<div class="cu-r wipe" data-s="3" style="--d:${120 + i * 110}ms"><span>${esc(x[0])}</span><b>${esc(x[1])}</b><p>${esc(x[2])}</p></div>`).join('') + '</div></div>' +
          `<p class="cu-n wipe" data-s="5">${br(r.more)}</p>`;
      }
      h += `</div><div class="cu-s"><b class="fade" data-s="1">AI가 읽은 것</b>` +
        sl.read.map((x, i) => `<div class="fade${x.c ? ' on2' : ''}" data-s="1" style="--d:${200 + i * 200}ms"><span>${esc(x.h)}</span><em>${esc(x.c || '없음')}</em></div>`).join('') + '</div></div>';
      return h + '</div>';
    },

    /* 코딩 에이전트에게 시킨 기록: 왼쪽은 시킨 말과 시각별로 한 일, 오른쪽은 완성된 화면 */
    ccr: sl => {
      const n = sl.steps.length;
      let h = '<div class="flow">' + title2(sl) + '<div class="ccr"><div class="cc-w fade" data-s="0" style="--d:350ms"><div class="cc-bar"><i></i><i></i><i></i><span>Claude Code</span></div>' +
        `<div class="cc-q wipe" data-s="0" style="--d:700ms"><i>&gt;</i><p>${br(sl.ask)}</p></div>` +
        sl.steps.map((x, i) => `<div class="cc-s${x.hot ? ' hot' : ''} wipe" data-s="${i + 1}"><em>${esc(x.t)}</em><b>${esc(x.x)}</b></div>`).join('') + '</div><div class="cc-r">' +
        sl.shots.map((x, i) => `<div class="cc-p fade" data-s="${x.at}"${sl.shots[i + 1] ? ` data-x="${sl.shots[i + 1].at}"` : ''}><div>${mediaEl(x.file)}${missEl(x.file)}</div><p>${esc(x.c)}</p></div>`).join('') + '</div></div>';
      return h + `<div class="tail">${LN(sl.end, n + 1, 0, 'exend')}</div></div>`;
    },

    /* 찾는 AI → 반박하는 AI → 나: 반박에 걸린 줄은 지워지고, 남은 줄만 오른쪽에 뜬다 */
    refute: sl => {
      let h = '<div class="flow">' + title2(sl) + '<div class="rfu">';
      sl.heads.forEach((c, i) => { h += `<div class="rfu-h${i === 2 ? ' me' : ''} wipe" data-s="${i + 1}"><b>${esc(c.h)}</b><p>${br(c.q)}</p></div>`; });
      sl.rows.forEach((r, i) => {
        h += `<div class="rfu-r${r.no ? ' no' : ''}" style="--k:${300 + i * 300}ms"><div class="rfu-a fade" data-s="1" style="--d:${300 + i * 150}ms">${esc(r.x)}</div>` +
          `<div class="rfu-b fade" data-s="2" style="--d:${300 + i * 300}ms"><i>${r.no ? '✕' : '○'}</i>${esc(r.b)}</div>` +
          (r.no ? '<div></div>' : `<div class="rfu-c fade" data-s="3" style="--d:${300 + i * 120}ms">${esc(r.c)}</div>`) + '</div>';
      });
      h += '</div>';
      return h + `<div class="tail">${LN(sl.end, 4, 0, 'exend')}${sl.endSub ? `<p class="desc fade" data-s="4" style="--d:600ms">${esc(sl.endSub)}</p>` : ''}</div></div>`;
    },

    /* 세로 웹툰: 두 칸씩 넘긴다. cuts는 [위 %, 아래 %] */
    toon: sl => {
      const [W, H] = sl.size, BW = 780, BH = 800, pages = [];
      for (let i = 0; i < sl.cuts.length; i += 2) pages.push(sl.cuts.slice(i, i + 2));
      const panel = ([t, b]) => {
        const ph = (b - t) / 100 * H, sc = Math.min(BW / W, BH / ph);
        return `<div class="tn-p" style="width:${(W * sc).toFixed(0)}px;height:${(ph * sc).toFixed(0)}px"><img data-src="${esc(sl.file)}" alt="" style="top:${(-t / (b - t) * 100).toFixed(3)}%"></div>`;
      };
      return '<div class="tn">' + pages.map((pg, k) =>
        `<div class="tn-pg fade" data-s="${k}"${k < pages.length - 1 ? ` data-x="${k + 1}"` : ''} style="--d:${k ? 0 : 300}ms">${pg.map(panel).join('')}</div>`).join('') +
        `<div class="tn-n">${pages.map((_, k) => `<i class="fade" data-s="${k}"></i>`).join('')}</div></div>`;
    },

    /* 출시 순서: 줄이 그어지고(1) 날짜순으로 하나씩, 결론(2) */
    tl: sl => {
      const n = sl.items.length;
      let h = '<div class="flow">' + title2(sl) + `<div class="tl${n > 4 ? ' many' : ''}" style="grid-template-columns:repeat(${n},1fr)"><i class="tl-ln wipe" data-s="1"></i>`;
      sl.items.forEach((it, i) => {
        h += `<div class="tl-i fade" data-s="1" style="--d:${300 + i * 280}ms"><span class="tl-d">${esc(it.d)}</span><i class="tl-dot"></i>` +
          `<b>${br(it.n)}</b><span class="tl-m">${esc(it.m)}</span><span class="tl-x">${br(it.x)}</span></div>`;
      });
      h += '</div>';
      const ends = [].concat(sl.end || []);
      if (ends.length) h += `<div class="tail">${ends.map((e, i) => i < ends.length - 1 ? LN(e, 2 + i, 0, 'exend dim', 'font-size:44px') : LN(e, 2 + i, 0, 'exend')).join('')}</div>`;
      return h + '</div>';
    },

    /* .md 파일 예시: 파일 이름(0) → 칸마다 한 단계씩 → 결론 */
    md: sl => {
      /* plain: 마크다운 기호(#, ##) 없이 메모장처럼 */
      let h = '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:300ms">${esc(sl.desc)}</p>` : '') + `<div class="md wipe" data-s="0" style="--d:400ms"><div class="md-f">${esc(sl.name)}</div>` +
        `<div class="md-h1 fade" data-s="0" style="--d:700ms">${sl.plain ? '' : '<em>#</em> '}${esc(sl.h1)}</div><div class="md-cols" style="grid-template-columns:repeat(${sl.secs.length},1fr)">`;
      sl.secs.forEach((sc, i) => {
        h += `<div class="md-s fade" data-s="${i + 1}"><div class="md-h2">${sl.plain ? '' : '<em>##</em> '}${esc(sc.h)}</div>` +
          sc.lines.map((l, j) => `<div class="md-li fade" data-s="${i + 1}" style="--d:${200 + j * 160}ms"><em>-</em><span>${br(l)}</span></div>`).join('') + '</div>';
      });
      h += '</div></div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, sl.secs.length + 1, 0, 'exend')}</div>`;
      return h + '</div>';
    },

    /* 단계 카드: 화살표와 함께 하나씩, hot 카드는 강조 → 결론. arrow: false면 화살표 없이 나란히, n은 카드의 큰 숫자, img는 카드 위 사진(pos는 사진 위치, cap은 사진 위 작은 설명) */
    tier: sl => {
      const n = sl.rows.length;
      let h = '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:700ms">${esc(sl.desc)}</p>` : '') + '<div class="tir">';
      sl.rows.forEach((r, i) => {
        h += `<div class="tir-r fade" data-s="${i + 1}"><b class="tir-k k${i}">${esc(r.k)}</b><div class="tir-t"><b>${esc(r.h)}${r.s ? `<small>${esc(r.s)}</small>` : ''}</b><p>${br(r.x)}</p></div><div class="tir-c n${r.items.length}" style="grid-template-columns:repeat(${r.items.length},1fr)">` +
          r.items.map((c, k) => `<div class="tir-i fade" data-s="${i + 1}" style="--d:${200 + k * 180}ms">${c.pick ? `<i class="tir-p fade" data-s="${n + 1}"><em>${esc(c.pick)}</em></i>` : ''}` +
            `<b>${c.logo ? `<img src="img/logo-${c.logo}.svg" alt="">` : ''}${esc(c.n)}${c.m ? `<small>${esc(c.m)}</small>` : ''}</b>${c.x.map(x => `<p>${br(x)}</p>`).join('')}</div>`).join('') + '</div></div>';
      });
      return h + '</div>' + (sl.end ? `<div class="tail">${LN(sl.end, n + 1, 0, 'exend')}</div>` : '') + '</div>';
    },
    sky: sl => {
      const B = 410, K = 6.2, X = [0, 850], n = sl.items.length;
      let h = '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:600ms">${esc(sl.desc)}</p>` : '') + `<div class="sky"><i class="sky-g fade" data-s="0" style="top:${B}px"></i>` + (sl.unit ? `<span class="sky-u fade" data-s="1">${esc(sl.unit)}</span>` : '');
      sl.items.forEach((o, i) => {
        const s = i + 1, H = o.v * K, x = X[i], top = B - H;
        h += `<div class="sky-n${i ? ' hot' : ''} fade" data-s="${s}" style="left:${x}px;top:${top - 84}px;--d:500ms">${o.v}<small>점</small></div>` +
          `<i class="sky-b${i ? ' hot' : ''}" data-s="${s}" style="left:${x}px;top:${top}px;height:${H}px"></i>` +
          `<div class="sky-l fade" data-s="${s}" style="left:${x}px;top:${B + 14}px"><b>${esc(o.h)}</b><span>${esc(o.m)}</span></div>` +
          `<div class="sky-q${i ? ' hot' : ''} fade" data-s="${s}" style="left:${x + 262}px;${i ? `top:${top - 60}px` : `bottom:${500 - B + 18}px`};--d:700ms">${br(o.q)}</div>`;
      });
      if (sl.more) h += `<div class="sky-m fade" data-s="${n}" style="left:${X[1] + 262}px;bottom:${500 - B + 18}px;--d:1100ms">${br(sl.more)}</div>`;
      return h + '</div>' + (sl.end ? `<div class="tail">${LN(sl.end, n + 1, 0, 'exend')}</div>` : '') + '</div>';
    },
    vault: sl => {
      const n = sl.items.length;
      const side = (s, a, b, c) => `<div class="vlt-r"><em class="fade" data-s="${s}" style="--d:1300ms">${a}</em><p class="fade" data-s="${s}" style="--d:1400ms">${b}</p><p class="b fade" data-s="${s}" style="--d:1800ms">${c}</p></div>`;
      const scene = {
        fast: s => `<svg class="vlt-g" viewBox="0 0 320 180"><path class="fade" data-s="${s}" style="--d:300ms" d="M8 158L158 122"/><path class="hot fade" data-s="${s}" style="--d:800ms" d="M158 122L286 30M262 27L289 27L281 53"/><circle class="fade" data-s="${s}" style="--d:800ms" cx="158" cy="122" r="9"/><text class="fade" data-s="${s}" style="--d:1000ms" x="8" y="42">발전 속도</text><text class="b fade" data-s="${s}" style="--d:1000ms" x="8" y="92">2배</text></svg>` + side(s, '다음 모델 개발', '11월에 시작할 예정이', '1월로'),
        wed: s => `<div class="vlt-i fade" data-s="${s}" style="--d:300ms"><div><u>AI</u><u>AI</u></div><b>결혼식에<br>초대합니다</b></div>` + side(s, '시킨 일', '아직 오류가 남았는데', '결혼식 뒤로')
      };
      return '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:600ms">${esc(sl.desc)}</p>` : '') + '<div class="vlt">' +
        sl.items.map((o, i) => `<div class="vlt-c fade" data-s="${i + 1}"><div class="vlt-h"><img src="img/logo-${o.logo}.svg" alt=""><b>${esc(o.n)}</b><span>${esc(o.tag)}</span></div><div class="vlt-s">${scene[o.pic](i + 1)}</div><h3 class="fade" data-s="${i + 1}" style="--d:700ms">${br(o.h)}</h3></div>`).join('') +
        `</div><div class="tail">${LN(sl.end, n + 1, 0, 'exend')}<p class="vlt-f fade" data-s="${n + 1}" style="--d:500ms">${esc(sl.sub)}</p></div></div>`;
    },
    does: sl => {
      const R = (x, y, w, h, r, c, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}"${a}/>`;
      const T = (x, y, z, t, c = '', a = '') => `<text x="${x}" y="${y}" font-size="${z}" class="${c}"${a}>${esc(t)}</text>`;
      const G = (s, d, h) => `<g class="fade" data-s="${s}" style="--d:${d}ms">${h}</g>`;
      const E = ' text-anchor="end"', M = ' text-anchor="middle"';
      const art = {
        doc: s => [[40, '지난 계약서', 0], [272, '새 계약서', 1]].map(([x, t, n]) => G(s, 300, R(x, 20, 188, 230, 12, 'dz-p') + T(x + 20, 58, 23, t, 'k') + [0, 1, 2, 3, 4, 5].map(i => R(x + 20, 82 + i * 26, [148, 126, 148, 110, 148, 92][i], 9, 4, 'dz-l')).join('')) +
          (n ? [1, 3, 4].map((i, q) => G(s, 1100 + q * 250, R(x + 12, 75 + i * 26, 164, 23, 6, 'dz-h') + R(x + 20, 82 + i * 26, [148, 126, 148, 110, 148, 92][i], 9, 4, 'dz-k'))).join('') : '')).join(''),
        xls: s => G(s, 300, R(40, 20, 420, 230, 12, 'dz-p') + '<path class="dz-g" d="M40 72H460M40 131H460M40 190H460M210 20V250"/>' + T(64, 56, 24, '품목') + T(436, 56, 24, '단가', '', E) + T(64, 111, 27, '제품 A', 'b') + T(64, 170, 27, '제품 B', 'b') + T(64, 230, 27, '합계', 'b')) +
          [['10,000', '10,500', 111], ['20,000', '21,000', 170], ['30,000', '31,500', 230]].map(([a, b, y], q) => G(s, 500, T(318, y, 25, a, 'o', E)) + G(s, 1100 + q * 300, T(436, y, 28, b, 'h', E))).join(''),
        app: s => G(s, 300, R(40, 20, 420, 230, 14, 'dz-p') + '<path class="dz-g" d="M40 64H460"/>' + [62, 82, 102].map(x => `<circle cx="${x}" cy="42" r="6" class="dz-l"/>`).join('') + T(250, 50, 23, '견적서 만들기', 'b', M)) +
          G(s, 900, R(64, 84, 178, 42, 8, 'dz-f') + T(80, 113, 22, '거래처')) + G(s, 1150, R(258, 84, 178, 42, 8, 'dz-f') + T(274, 113, 22, '품목')) + G(s, 1400, R(64, 140, 372, 42, 8, 'dz-f') + T(80, 169, 22, '수량과 단가')) + G(s, 1700, R(64, 196, 372, 40, 8, 'dz-b') + T(250, 224, 23, '견적서 내려받기', 'w', M))
      };
      return '<div class="flow">' + title2(sl) + '<div class="dz">' + sl.items.map((o, i) => `<div class="fade" data-s="${i + 1}"><div class="dz-c"><span class="dz-q">${br(o.q)}</span><svg viewBox="0 0 500 270">${art[o.art](i + 1)}</svg></div><b>${esc(o.h)}</b></div>`).join('') +
        `</div>${sl.end ? `<div class="tail">${LN(sl.end, sl.items.length + 1, 0, 'exend')}</div>` : ''}</div>`;
    },
    plug: sl => {
      const n = sl.items.length, H = 104, Y = i => 6 + i * (H + 14), mid = (Y(n - 1) + H + 6) / 2;
      let g = `<g class="fade" data-s="0" style="--d:500ms"><rect x="0" y="${mid - 88}" width="300" height="176" rx="28" class="mcp-a"/><svg x="118" y="${mid - 72}" width="64" height="64" viewBox="0 0 80 80" class="mcp-i w">${PIC.bot}</svg><text x="150" y="${mid + 52}" class="mcp-t" text-anchor="middle">${esc(sl.from)}</text></g>` +
        `<path class="mcp-l draw" data-s="1" pathLength="1" d="M300 ${mid}H470"/><g class="fade" data-s="1" style="--d:350ms"><rect x="470" y="2" width="170" height="${Y(n - 1) + H + 2}" rx="26" class="mcp-h"/><text x="555" y="${mid + 17}" class="mcp-t hot" text-anchor="middle">MCP</text></g>`;
      sl.items.forEach((o, i) => {
        const y = Y(i), c = y + H / 2, d = 700 + i * 450;
        g += `<path class="mcp-l draw" data-s="1" style="--d:${d}ms" pathLength="1" d="M640 ${c}H748"/><g class="fade" data-s="1" style="--d:${d + 250}ms"><path class="mcp-u" d="M748 ${c - 20}h24v40h-24zM772 ${c - 11}h18M772 ${c + 11}h18"/><rect x="790" y="${y}" width="330" height="${H}" rx="20" class="mcp-b"/><svg x="816" y="${c - 26}" width="52" height="52" viewBox="0 0 80 80" class="mcp-i">${PIC[o.i]}</svg><text x="890" y="${c + 13}" class="mcp-s">${esc(o.n)}</text><text x="1156" y="${c + 13}" class="mcp-q">${esc(o.q)}</text></g>`;
      });
      return '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:600ms">${esc(sl.desc)}</p>` : '') + `<div class="mcp"><svg viewBox="0 0 1640 ${Y(n - 1) + H + 8}" width="1640">${g}</svg></div>` +
        (sl.end ? `<div class="tail">${LN(sl.end, 2, 0, 'exend')}</div>` : '') + '</div>';
    },
    progs: sl => {
      const R = (x, y, w, h, r, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}"/>`;
      const T = (x, y, z, t, c = '') => `<text x="${x}" y="${y}" font-size="${z}" class="${c}">${esc(t)}</text>`;
      const dots = [22, 42, 62].map(x => `<circle cx="${x}" cy="22" r="6" class="dz-l"/>`).join('') + '<path class="dz-g" d="M0 44H440"/>';
      const art = {
        files: () => dots + [['매출.xlsx', '비교 끝'], ['주간보고.docx', '작성 끝'], ['계약서.pdf', '읽는 중']].map(([a, b], i) => R(20, 60 + i * 46, 400, 38, 8, 'dz-f') + T(38, 87 + i * 46, 23, a, 'b') + `<text x="402" y="${87 + i * 46}" font-size="21" text-anchor="end" class="${i < 2 ? 'c' : 'h'}">${b}</text>`).join(''),
        term: () => dots + T(24, 88, 24, '> 견적서 앱 만들어 줘', 'b') + T(24, 130, 23, '화면을 만들었습니다', 'k') + T(24, 170, 23, '직접 눌러 확인하는 중…', 'h'),
        edit: () => dots + '<path class="dz-g" d="M130 44V200"/>' + [0, 1, 2, 3].map(i => R(18, 64 + i * 32, [88, 70, 92, 60][i], 10, 5, 'dz-l')).join('') + [[0, 90, 'c'], [24, 150, 'l'], [24, 110, 'k'], [48, 160, 'l'], [0, 60, 'c']].map(([x, w, c], i) => R(152 + x, 62 + i * 27, w, 10, 5, 'dz-' + c)).join('')
      };
      return '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:600ms">${esc(sl.desc)}</p>` : '') + '<div class="pgs">' + sl.items.map((o, i) => `<div class="pgs-c${o.hot ? ' hot' : ''} fade" data-s="${i + 1}"><svg viewBox="0 0 440 200">${art[o.art]()}</svg><h3>${esc(o.h)}${o.tag ? `<em>${esc(o.tag)}</em>` : ''}</h3><p>${br(o.x)}</p><span>${esc(o.s)}</span></div>`).join('') +
        `</div>${sl.end ? `<div class="tail">${LN(sl.end, sl.items.length + 1, 0, 'exend')}</div>` : ''}</div>`;
    },
    /* 배우는 법: 왼쪽 두 칸(강의, 소식)과 오른쪽 큰 칸(직접 해 보기) */
    learn: sl => {
      const m = sl.mine, LG = {
        x: '<svg viewBox="0 0 24 24" role="img" aria-label="X"><path fill="#F4F6FA" d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/></svg>',
        yt: '<svg class="yt" viewBox="0 3.5 24 17" role="img" aria-label="YouTube"><path fill="#fff" d="M9 8h7.500v8H9z"/><path fill="#FF0033" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>' };
      return '<div class="flow">' + title2(sl) + '<div class="lrn"><div class="lrn-l">' +
        sl.side.map((c, i) => `<div class="lrn-c wipe" data-s="${i}"${i ? '' : ' style="--d:450ms"'}><b>${esc(c.h)}</b><strong>${br(c.n)}</strong><p${c.lg ? ' class="lrn-lg"' : ''}>${(c.lg || []).map(k => LG[k]).join('')}${br(c.x)}</p></div>`).join('') +
        `</div><div class="lrn-c lrn-m fade" data-s="2"><b>${esc(m.h)}</b><strong>${br(m.n)}</strong><div class="lrn-r">` +
        m.it.map((t, i) => `<div class="fade" data-s="2" style="--d:${500 + i * 800}ms"><span>${pic(t[0])}</span><div><em>${esc(t[1])}</em><p>${esc(t[2])}</p></div></div>`).join('') +
        `</div></div></div><div class="tail">${LN(sl.end, 3, 0, 'exend')}</div></div>`;
    },
    /* 맥 먼저: 맥에 나온 날부터 윈도우에 나온 날까지를 막대로. d는 날 수, max는 가장 긴 막대 */
    macfirst: sl => {
      const max = Math.max(...sl.rows.map(r => r.d));
      return '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:600ms">${esc(sl.desc)}</p>` : '') +
        `<div class="mcf"><div class="mcf-h fade" data-s="1">${esc(sl.head)}</div>` +
        sl.rows.map((r, i) => `<div class="mcf-r"><div class="fade" data-s="1" style="--d:${i * 700}ms"><b>${esc(r.h)}</b><span>${esc(r.s)}</span></div>` +
          `<div class="mcf-t"><em class="fade" data-s="1" style="--d:${200 + i * 700}ms">맥</em><i class="mcf-b" data-s="1" style="--w:${(r.d / max * 640).toFixed(0)}px;--d:${400 + i * 700}ms"></i><u class="fade" data-s="1" style="--d:${1300 + i * 700}ms"><strong>${esc(r.v)}</strong> 뒤, 윈도우</u></div></div>`).join('') +
        `</div><div class="tail">${LN(sl.end, 2, 0, 'exend')}${sl.endSub ? `<p class="desc fade op-s" data-s="2" style="--d:600ms">${esc(sl.endSub)}</p>` : ''}</div></div>`;
    },
    cards: sl => {
      const n = sl.cards.length, ar = sl.arrow !== false;
      let h = '<div class="flow">' + title2(sl);
      if (sl.desc) h += `<p class="desc wipe" data-s="0" style="--d:700ms">${esc(sl.desc)}</p>`;
      h += `<div class="cds${sl.cards.some(c => c.img) ? '' : ' txt'}" style="grid-template-columns:${sl.cols || sl.cards.map(() => '1fr').join(ar ? ' 64px ' : ' ')}${ar ? '' : ';gap:28px'}${sl.mh ? `;--mh:${sl.mh}px` : ''}">`;
      sl.cards.forEach((c, i) => {
        if (i && ar) h += `<div class="cd-a fade" data-s="${i}">→</div>`;
        h += `<div class="cd ${sl.soft ? 'fade' : 'wipe'}${c.hot ? ' hot' : ''}" data-s="${i}" style="--d:${sl.soft ? (i ? 0 : 350) : (i ? 150 : 450)}ms">` +
          (c.img ? `<div class="cd-im"><img src="${esc(c.img)}" alt=""${c.pos || c.fit ? ` style="${c.pos ? `object-position:${esc(c.pos)};` : ''}${c.fit ? `object-fit:${esc(c.fit)};` : ''}"` : ''}>${c.cap ? `<span>${esc(c.cap)}</span>` : ''}</div>` : '') + `<b>${esc(c.h)}</b>` +
          `${c.m ? `<i>${esc(c.m)}</i>` : ''}${c.n ? `<strong>${esc(c.n)}</strong>` : ''}<p>${br(c.x)}</p>` +
          '</div>';
      });
      h += '</div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, n, 0, 'exend')}${sl.endSub ? `<p class="desc fade op-s" data-s="${n}" style="--d:600ms">${esc(sl.endSub)}</p>` : ''}</div>`;
      return h + '</div>';
    },

    /* 과하다 싶게 시킨 말 → 걸린 시간 → 돌아온 결과 */
    dare: sl => {
      const em = s => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
      let h = '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:600ms">${esc(sl.desc)}</p>` : '') + '<div class="dr-g">';
      sl.rows.forEach((r, i) => {
        const s = i + 1;
        h += `<div class="dr-r"><div class="op-q fade" data-s="${s}"><span>${esc(r.q)}</span></div>` +
          `<div class="dr-a fade" data-s="${s}" style="--d:450ms"><span>${esc(r.t)}</span><i>→</i></div>` +
          `<div class="dr-d fade" data-s="${s}" style="--d:850ms"><b>${em(r.h)}</b><small>${esc(r.x)}</small></div></div>`;
      });
      const n = sl.rows.length + 1;
      return h + '</div>' + `<div class="tail">${LN(sl.end, n, 0, 'exend')}${sl.endSub ? `<p class="desc fade op-s" data-s="${n}" style="--d:600ms">${esc(sl.endSub)}</p>` : ''}</div></div>`;
    },
    /* 연령대별 일자리: 0을 기준으로 위아래 기둥. 짚을 둘만 색을 넣고, 오른쪽에 까닭을 단다 */
    ages: sl => {
      const W = 900, H = 500, mx = Math.max(...sl.cols.map(c => Math.abs(c.v))), up = Math.max(0, ...sl.cols.map(c => c.v)), k = 390 / (up + mx), Z = 52 + up * k, cw = W / sl.cols.length, bw = 118;
      let g = '';
      sl.cols.forEach((c, i) => {
        const x = cw * (i + .5), h = Math.abs(c.v) * k, neg = c.v < 0, d = 150 + i * 160;
        g += `<rect class="wj-b ${c.c || ''}${neg ? ' neg' : ''}" data-s="1" style="--d:${d}ms;transform-origin:0 ${Z}px" x="${(x - bw / 2).toFixed(1)}" y="${(neg ? Z : Z - h).toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="4"/>` +
          `<text class="wj-v ${c.c ? 'on2' : ''} fade" data-s="1" style="--d:${d + 500}ms" x="${x}" y="${(neg ? Z + h + 50 : Z - h - 18).toFixed(1)}">${esc(c.t)}</text>` +
          `<text class="wj-n ${c.c ? 'on2' : ''} fade" data-s="0" style="--d:600ms" x="${x}" y="${neg ? Z - 18 : Z + 42}">${esc(c.n)}</text>`;
      });
      let h = '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:500ms">${esc(sl.desc)}</p>` : '');
      h += `<div class="wj"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${g}<path class="wj-z fade" data-s="0" style="--d:600ms" d="M0 ${Z}H${W}"/></svg><div class="wj-w">` +
        sl.why.map((w, i) => `<div class="wj-c ${w.c} fade" data-s="${2 + i}"><span>${esc(w.k)}</span><b>${esc(w.h)}</b><p>${br(w.x)}</p></div>`).join('') + '</div></div>';
      return h + (sl.end ? `<div class="tail">${LN(sl.end, 2 + sl.why.length, 0, 'exend')}</div>` : '') + '</div>';
    },
    /* 남는 시간: 윗줄은 에이전트가 하는 일(막대가 찬다), 아랫줄은 내가 하는 일 */
    human: sl => {
      const IC = {
        meet: '<circle cx="28" cy="26" r="12"/><path d="M8 66c0-14 8-22 20-22s20 8 20 22"/><circle cx="57" cy="31" r="9"/><path d="M55 47c11-1 18 7 18 19"/>',
        site: '<path d="M40 74C24 54 15 43 15 30a25 25 0 0 1 50 0c0 13-9 24-25 44z"/><circle cx="40" cy="30" r="9"/>',
        pick: '<path d="M8 12h64v42H40L25 69V54H8z"/><path d="M27 33l10 10 17-19"/>'
      };
      let h = '<div class="flow">' + title2(sl) + '<div class="hm">';
      h += `<div class="hm-l cool fade" data-s="1">${esc(sl.ai.k)}</div>` + sl.ai.items.map((t, i) =>
        `<div class="hm-a fade" data-s="1" style="--d:${150 + i * 150}ms"><b>${esc(t)}</b><i class="hm-p"><i data-s="1" style="--d:${400 + i * 300}ms"></i></i><em class="fade" data-s="1" style="--d:${1300 + i * 300}ms">✓</em></div>`).join('');
      h += `<div class="hm-l hot fade" data-s="2">${esc(sl.me.k)}</div>` + sl.me.items.map((c, i) =>
        `<div class="hm-m fade" data-s="2" style="--d:${200 + i * 350}ms"><svg viewBox="0 0 80 80" aria-hidden="true">${IC[c.i]}</svg><b>${esc(c.h)}</b><p>${esc(c.x)}</p></div>`).join('');
      return h + '</div>' + (sl.end ? `<div class="tail">${LN(sl.end, 3, 0, 'exend')}</div>` : '') + '</div>';
    },

    /* 막대: 0을 기준으로 +와 −. 묶음마다 한 단계 → 결론 */
    bars: sl => {
      const vals = sl.groups.flatMap(g => g.items.map(it => it[1]));
      const mx = Math.max(...vals.map(Math.abs)), mn = Math.min(0, ...vals);
      const BW = sl.bw || 820, Z = -mn / mx * BW;
      const fmt = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + (sl.unit || '');
      let h = '<div class="flow">' + title2(sl);
      if (sl.desc) h += `<p class="desc wipe" data-s="0" style="--d:700ms">${esc(sl.desc)}</p>`;
      h += '<div class="brs">';
      sl.groups.forEach((g, gi) => {
        const s = gi + 1;
        h += `<div class="br-g${g.hot ? ' hot' : ''}"><div class="br-h fade" data-s="${s}"><b>${esc(g.h)}</b>${g.note ? `<span>${esc(g.note)}</span>` : ''}</div>`;
        g.items.forEach(([l, v], i) => {
          const w = Math.abs(v) / mx * BW, x = v < 0 ? Z - w : Z;
          h += `<div class="br-r fade" data-s="${s}" style="--d:${150 + i * 160}ms"><span class="br-l">${esc(l)}</span>` +
            `<div class="br-t" style="width:${BW + 220}px"><i class="br-z" style="left:${Z.toFixed(1)}px"></i>` +
            `<i class="br-b${v < 0 ? ' neg' : ''}" data-s="${s}" style="left:${x.toFixed(1)}px;width:${w.toFixed(1)}px;--d:${300 + i * 160}ms"></i>` +
            `<em class="fade" data-s="${s}" style="left:${(v < 0 ? Z + 18 : Z + w + 18).toFixed(1)}px;--d:${800 + i * 160}ms">${fmt(v)}</em></div></div>`;
        });
        h += '</div>';
      });
      h += '</div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, sl.groups.length + 1, 0, 'exend')}</div>`;
      return h + '</div>';
    },

    /* 걸린 시간 막대: 짧을수록 빠르다. 줄마다 앞 막대 길이에서 출발해 제 길이로 줄어든다.
       cut은 해 봤지만 조건 때문에 뺀 안(점선, 취소선). ask는 위에 내가 시킨 말 */
    bench: sl => {
      const mx = Math.max(...sl.rows.map(r => r.v)), BW = sl.bw || 900;
      let h = '<div class="flow">' + title2(sl);
      if (sl.ask) h += `<div class="cht bn-ask"><div class="cm me wipe" data-s="0" style="--d:500ms">${sl.ask.split('\n').map(l => `<span>${esc(l)}</span>`).join('')}</div></div>`;
      if (sl.desc) h += `<p class="desc wipe" data-s="0" style="--d:700ms">${esc(sl.desc)}</p>`;
      h += `<div class="bn${sl.tall ? ' tall' : ''}">`;
      sl.rows.forEach((r, i) => {
        const s = r.s || 1, w = Math.max(8, r.v / mx * BW), d = r.d != null ? r.d : i * 420;
        h += `<div class="bn-r${r.hot ? ' hot' : ''}${r.cut ? ' cut' : ''} fade" data-s="${s}" style="--d:${d}ms"><span class="bn-l">${esc(r.l)}</span>` +
          `<div class="bn-t"><i class="bn-b" data-s="${s}" style="width:${w.toFixed(1)}px;--d:${d + 120}ms"></i>` +
          `<em class="fade" data-s="${s}" style="left:${(w + 22).toFixed(1)}px;--d:${d + 700}ms"><b>${esc(r.t)}</b>${r.x ? `<small>${esc(r.x)}</small>` : ''}${r.note ? `<span>${esc(r.note)}</span>` : ''}</em></div></div>`;
      });
      h += '</div>';
      const last = Math.max(...sl.rows.map(r => r.s || 1));
      if (sl.aside) h += `<div class="bn-as wipe" data-s="${last + 1}"><b>${br(sl.aside.h)}</b>${sl.aside.q ? `<span>${br(sl.aside.q)}</span>` : ''}</div>`;
      if (sl.end) h += `<div class="tail">${LN(sl.end, last + (sl.aside ? 2 : 1), 0, 'exend')}</div>`;
      return h + '</div>';
    },

    /* 프롬프트 조립: 왼쪽에 방법이 하나씩, 오른쪽 프롬프트 창에 그 줄이 하나씩 쌓인다 → 결론 */
    build: sl => {
      const n = sl.parts.length;
      let h = '<div class="flow">' + title2(sl) + '<div class="bd"><div class="bd-l">';
      sl.parts.forEach((p, i) => {
        h += `<div class="bd-i wipe" data-s="${i + 1}"><b><em>${i + 1}</em>${esc(p.h)}</b><span>${esc(p.s)}</span></div>`;
      });
      if (sl.me) h += `<div class="bd-i bd-me wipe" data-s="${n + 1}"><b><em><svg viewBox="0 0 24 24"><circle cx="12" cy="8.2" r="3.7"/><path d="M4.8 20c.6-4.2 3.4-6.4 7.2-6.4s6.6 2.2 7.2 6.4z"/></svg></em>${esc(sl.me.h)}</b><span>${esc(sl.me.s)}</span></div>`;
      if (sl.also) h += `<div class="bd-x fade" data-s="${n + 1}" style="--d:100ms"><span>${esc(sl.also.h)}</span><p>${br(sl.also.x)}</p></div>`;
      h += `</div><div class="bd-w fade" data-s="1"><div class="bd-f">${esc(sl.name || '프롬프트')}</div><div class="bd-p">`;
      sl.parts.forEach((p, i) => {
        h += `<p class="wipe" data-s="${i + 1}" style="--d:${i ? 200 : 60}ms"><em>${i + 1}</em><span>${br(p.q)}</span></p>`;
      });
      h += '<i class="bd-c"></i></div></div></div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, n + 1, sl.also || sl.me ? 900 : 0, 'exend')}</div>`;
      return h + '</div>';
    },

    /* 계단: AI를 쓰는 방식이 칸을 하나씩 오른다. 마디(segs)마다 한 단계, 마지막에 '나는 지금 여기'.
       m은 첫 달부터 센 달 수, pos: 'before'면 글을 오르는 자리 왼쪽에 오른쪽 맞춤으로 둔다 */
    climb: sl => {
      const H = 660, L = 300, MW = 100, AXY = 600, RY = [560, 415, 270, 125];
      const X = m => L + m * MW, M = sl.months, n = sl.segs.length, ys = n + 1;
      const em = s => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
      let g = RY.map(y => `<line x1="${L - 24}" x2="1640" y1="${y}" y2="${y}" class="cb-gd"/>`).join('');
      g += `<line x1="${L}" x2="${X(M)}" y1="${AXY}" y2="${AXY}" class="cb-ax"/>`;
      for (let m = 0; m <= M; m++) g += `<line x1="${X(m)}" x2="${X(m)}" y1="${AXY}" y2="${AXY + 10}" class="cb-ax"/>`;
      let dots = '', labs = '', rungs = `<div class="cb-yc fade" data-s="0" style="--d:500ms">${esc(sl.yLabel || '')}</div>`;
      sl.segs.forEach((sg, i) => {
        const s = i + 1, y = RY[i], x0 = X(sg.from), x1 = X(sg.to);
        g += `<path d="${i ? `M${x0},${RY[i - 1]} V${y} H${x1}` : `M${x0},${y} H${x1}`}" pathLength="1" class="cb-ln draw${sg.hot ? ' hot' : ''}" data-s="${s}"/>`;
        sg.items.forEach((it, j) => {
          const d = 450 + j * 200;
          dots += `<g class="fade" data-s="${s}" style="--d:${d}ms"><circle cx="${X(it.m)}" cy="${y}" r="11" class="cb-dt${sg.hot ? ' hot' : ''}"/>` +
            (sg.hot ? `<circle cx="${X(it.m)}" cy="${y}" r="11" class="cb-ring hot"/>` : '') + '</g>';
          dots += `<text x="${X(it.m)}" y="${AXY + 44}" class="cb-mt fade" data-s="${s}" style="--d:${d}ms">${esc(it.a)}</text>`;
        });
        const dim = i < n - 1 ? ` data-dim="${s + 1}-${ys}"` : '';
        const pos = sg.pos === 'before' ? `right:${1640 - x0 + 18}px;bottom:${H - y + 18}px` : `left:${i ? x0 + 18 : x0}px;bottom:${H - y + 18}px`;
        labs += `<div class="cb-lb${sg.pos === 'before' ? ' rt' : ''}${sg.hot ? ' hot' : ''}" style="${pos}"${dim}>` +
          sg.items.map((it, j) => `<div class="cb-r fade" data-s="${s}" style="--d:${550 + j * 200}ms"><span class="cb-k">${esc(it.k)}</span><b>${esc(it.x)}</b></div>`).join('') +
          (sg.sub ? `<span class="cb-sub fade" data-s="${s}" style="--d:${800 + sg.items.length * 200}ms">${esc(sg.sub)}</span>` : '') + '</div>';
        rungs += `<div class="cb-rl${sg.hot ? ' hot' : ''}" data-s="${s}" style="top:${y}px">${esc(sl.rungs[i])}</div>`;
      });
      const yu = sl.you;
      if (yu) {
        g += `<path d="M${X(yu.from)},${RY[0]} H${X(M)}" class="cb-you fade" data-s="${ys}"/>`;
        g += `<path d="M${X(M)},${RY[0] - 24} V${RY[n - 1] + 16}" class="cb-gap fade" data-s="${ys}" style="--d:800ms"/>`;
        dots += `<g class="fade" data-s="${ys}" style="--d:250ms"><circle cx="${X(M)}" cy="${RY[0]}" r="13" class="cb-me"/><circle cx="${X(M)}" cy="${RY[0]}" r="13" class="cb-ring"/></g>`;
        dots += `<text x="${X(M)}" y="${AXY + 44}" class="cb-mt me fade" data-s="${ys}" style="--d:250ms">${esc(yu.a)}</text>`;
        labs += `<div class="cb-lb rt cb-yl" style="right:${1640 - X(M) + 34}px;bottom:${H - RY[0] + 22}px"><b class="fade" data-s="${ys}" style="--d:450ms">${em(yu.x)}</b>` +
          `<span class="cb-sub fade" data-s="${ys}" style="--d:1100ms">${esc(yu.q)}</span></div>`;
      }
      const h = '<div class="flow">' + title2(sl) + `<div class="cb" style="height:${H}px"><svg viewBox="0 0 1640 ${H}" width="1640" height="${H}">${g}${dots}</svg>${rungs}${labs}</div>`;
      return h + '</div>';
    },

    /* 장면: 칸마다 작은 그림과 한 줄. 칸마다 한 단계 → 결론 */
    scenes: sl => {
      const ic = {
        p: '<svg viewBox="0 0 24 24" class="ic p"><circle cx="12" cy="7.4" r="4.4"/><path d="M3.6,22.4C3.6,16.6 7.2,13.9 12,13.9S20.4,16.6 20.4,22.4Z"/></svg>',
        a: '<svg viewBox="0 0 24 24" class="ic a"><rect x="2.6" y="4.6" width="18.8" height="15.6" rx="5"/><circle cx="8.7" cy="12.4" r="1.9"/><circle cx="15.3" cy="12.4" r="1.9"/></svg>',
      };
      const vis = {
        /* 순위표: 막대가 차례로 차고, 꼴찌에 꼬리표 */
        rank: (c, s) => '<div class="sv-rk">' + c.bars.map((v, i) => {
          const last = i === c.bars.length - 1;
          return `<div class="rk-r${last ? ' hot' : ''}"><i>${i + 1}</i>${ic.p}<span class="rk-t"><span class="rk-b" data-s="${s}" style="--w:${v}%;--d:${350 + i * 110}ms"></span></span>` +
            (last ? `<em class="fade" data-s="${s}" style="--d:1250ms">${esc(c.tag)}</em>` : '') + '</div>';
        }).join('') + '</div>',
        /* 두 팀: 사람 둘과 에이전트 vs 사람만 여럿, 감점 도장 */
        team: (c, s) => {
          const grp = (arr, cls, lab, d) => `<div class="tm-g ${cls}"><div class="tm-i">${arr.map((k, i) =>
            `<span class="fade" data-s="${s}" style="--d:${d + i * 60}ms">${ic[k]}</span>`).join('')}</div><span class="tm-l fade" data-s="${s}" style="--d:${d + 450}ms">${esc(lab)}</span></div>`;
          return `<div class="sv-tm">${grp(c.a, 'ok', c.al, 300)}${grp(c.b, 'no', c.bl, 650)}<b class="tm-x" data-s="${s}" style="--d:1500ms">${esc(c.stamp)}</b></div>`;
        },
        /* 시니어 하나에 동료 에이전트 둘, 아래 에이전트 셋 */
        org: (c, s) => {
          const nd = [[230, 64, 'p', 'me'], [74, 64, 'a', ''], [386, 64, 'a', ''], [110, 222, 'a', ''], [230, 222, 'a', ''], [350, 222, 'a', '']];
          const g = `<path d="M186,64 H122 M274,64 H338" pathLength="1" class="sv-ln draw" data-s="${s}" style="--d:550ms"/>` +
            `<path d="M230,148 V170 H110 V192 M230,170 V192 M230,170 H350 V192" pathLength="1" class="sv-ln draw" data-s="${s}" style="--d:750ms"/>`;
          return `<div class="sv-og"><svg viewBox="0 0 460 290" width="460" height="290">${g}</svg>` +
            nd.map(([x, y, k, cls], i) => `<span class="og-n ${cls} fade" data-s="${s}" style="left:${x}px;top:${y}px;--d:${i ? 700 + i * 110 : 300}ms">${ic[k]}</span>`).join('') +
            `<span class="og-c me fade" data-s="${s}" style="left:230px;top:118px;--d:500ms">${esc(c.me)}</span>` +
            `<span class="og-c fade" data-s="${s}" style="left:74px;top:108px;--d:1000ms">${esc(c.peer)}</span><span class="og-c fade" data-s="${s}" style="left:386px;top:108px;--d:1000ms">${esc(c.peer)}</span>` +
            `<span class="og-c fade" data-s="${s}" style="left:230px;top:262px;--d:1300ms">${esc(c.sub)}</span></div>`;
        },
      };
      let h = '<div class="flow">' + title2(sl) + `<div class="sns" style="grid-template-columns:repeat(${sl.cols.length},1fr)">`;
      sl.cols.forEach((c, i) => {
        const s = i + 1;
        h += `<div class="sn-c"><div class="sn-v wipe" data-s="${s}">${vis[c.v](c, s)}</div>` +
          `<b class="sn-h fade" data-s="${s}" style="--d:450ms">${esc(c.h)}</b><p class="sn-p fade" data-s="${s}" style="--d:650ms">${br(c.p)}</p>` +
          `<span class="sn-t fade" data-s="${s}" style="--d:850ms">${esc(c.t)}</span></div>`;
      });
      h += '</div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, sl.cols.length + 1, 0, 'exend')}</div>`;
      return h + '</div>';
    },

    /* 실험: 점 하나가 실험 한 번. 쏟아지고(1) → 남긴 것과 버린 것으로 갈라지고(2) → 결과(3) → 사람이 하는 일(4) → 결론(5).
       어느 점이 남는지는 고르게 섞은 설명용 배치다 */
    lab: sl => {
      const N = sl.total, K = sl.kept, G = 84;
      let seed = 11;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const order = [...Array(N).keys()].map(i => [rnd(), i]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
      const keep = new Set(order.slice(0, K));
      let ki = 0, di = 0, dots = '';
      for (let i = 0; i < N; i++) {
        const x0 = 24 + (i % 9) * G, y0 = 150 + Math.floor(i / 9) * G;
        const k = keep.has(i), j = k ? ki++ : di++;
        const x1 = k ? 24 + (j % 5) * 76 : 470 + (j % 7) * 56, y1 = k ? 196 + Math.floor(j / 5) * 76 : 196 + Math.floor(j / 7) * 56;
        dots += `<i class="lb-m${k ? ' k' : ''}" data-s="2" style="--x0:${x0}px;--y0:${y0}px;--x1:${x1}px;--y1:${y1}px;--d:${j * 32}ms"><b class="fade" data-s="1" style="--d:${i * 26}ms"></b></i>`;
      }
      let h = '<div class="flow">' + title2(sl) + '<div class="lb"><div class="lb-f">';
      h += `<div class="lb-c fade" data-s="1"><b data-count="${N}" data-s="1">${N}</b><span>${esc(sl.unit)}</span></div>`;
      h += `<div class="lb-g k fade" data-s="2" style="left:24px;--d:700ms"><b>${esc(sl.keptLabel)}</b> ${K}</div>`;
      h += `<div class="lb-g fade" data-s="2" style="left:470px;--d:900ms"><b>${esc(sl.dropLabel)}</b> ${N - K}</div>`;
      h += dots + '</div><div class="lb-p">';
      h += `<div class="lb-in wipe" data-s="0" style="--d:600ms"><span>${esc(sl.who)}</span><p>${br(sl.intro)}</p></div>`;
      h += '<div class="lb-ms">' + sl.metrics.map((m, i) => `<div class="lb-mr wipe" data-s="3" style="--d:${i * 260}ms"><span>${esc(m.l)}</span>` +
        `<b>${esc(m.a)}<i>→</i><em>${esc(m.b)}</em>${m.x ? `<small>${esc(m.x)}</small>` : ''}</b></div>`).join('') + '</div>';
      h += `<div class="lb-rl wipe" data-s="4"><span>${esc(sl.roleLabel)}</span><b>${br(sl.role)}</b></div>`;
      h += '</div></div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, 5, 0, 'exend')}</div>`;
      return h + '</div>';
    },

    /* 하루 막대: 한 시간이 HW px. 줄마다 한 단계. morph 줄은 윗줄 모양에서 출발해 바뀌고, then이 있으면 다음 단계에 한 번 더 바뀐다.
       k: work·cmd·judge·free(점선 빈칸). bare 줄은 시간을 적지 않는다 */
    day: sl => {
      const HW = sl.hw || 180, tot = sl.hours || 8;
      const lab = (sg, bare) => sg && sg.n ? `<b>${esc(sg.n)}</b>${bare || sg.k === 'free' ? '' : sg.h + '시간'}${sg.x ? `<small>${esc(sg.x)}</small>` : ''}` : '';
      const v = (i, sg) => `--w${i}:${sg.h * HW}px;--c${i}:var(--k-${sg.k});--f${i}:var(--f-${sg.k})`;
      /* late 줄('앞으로' 같은 줄)은 끝 줄 중 마지막 줄(결론) 바로 앞에 나온다 */
      const ends = [].concat(sl.end || []), nL = sl.rows.filter(r => r.late).length;
      const base = sl.rows.reduce((n, r) => r.late ? n : n + (r.then ? 2 : 1), 0);
      const eS = i => base + 1 + i + (nL && i === ends.length - 1 ? nL : 0), eN = ends.length ? eS(ends.length - 1) : base + nL;
      let h = '<div class="flow">' + title2(sl) + `<div class="dy${sl.rows.length > 2 ? ' r3' : ''}${sl.quick ? ' qk' : ''}">`, prev = null, s = 0, ls = base + Math.max(ends.length - 1, 0);
      sl.rows.forEach(r => {
        const st = r.late ? ++ls : ++s;
        h += `<div class="dy-r"><span class="dy-l fade${r.late ? ' late' : ''}" data-s="${st}">${br(r.l)}</span><div class="dy-b${r.q ? ' q fade' : r.morph ? ' fade' : ' wipe'}" data-s="${st}" style="width:${tot * HW}px">`;
        if (r.q) h += `<b class="dy-q">${esc(r.q)}</b>`;
        else r.segs.forEach((sg, j) => {
          const p = r.morph && prev ? (prev.then || prev.segs)[j] || { k: sg.k, h: 0 } : sg, t = r.then ? r.then[j] : sg;
          /* 글자가 그대로인 칸은 바꿔 끼우지 않는다(깜빡이지 않게) */
          const L0 = r.morph ? lab(p, prev && prev.bare) : '', L1 = lab(sg, r.bare), L2 = r.then ? lab(t, r.bare) : L1;
          const k = (r.morph && L0 === L1 ? ' k0' : '') + (L2 === L1 ? ' k2' : '');
          h += `<div class="dy-s${r.morph ? ' mo' : ''}${sg.k === 'free' ? ' fr' : ''}" data-s="${st}"${r.then ? ` data-x="${st + 1}"` : ''} style="${v(0, p)};${v(1, sg)};${v(2, t)}">` +
            (r.morph && L0 !== L1 ? `<span class="dy-t old">${L0}</span>` : '') +
            `<span class="dy-t new${k}">${L1}</span>` + (L2 !== L1 ? `<span class="dy-t n2">${L2}</span>` : '') + '</div>';
        });
        h += '</div></div>';
        if (r.then && !r.late) s++;
        if (!r.q) prev = r;
      });
      h += '</div>';
      /* end가 여러 줄이면 앞줄은 작게, 마지막 줄이 결론. 한 줄씩 차례로 나온다 */
      if (ends.length) h += `<div class="tail">${ends.map((e, i) => i < ends.length - 1 ? LN(e, eS(i), 0, 'exend dim', 'font-size:44px') : LN(e, eS(i), nL ? 1600 : 0, 'exend')).join('')}` +
        `${sl.endSub ? `<p class="desc fade op-s" data-s="${eN}" style="--d:600ms">${esc(sl.endSub)}</p>` : ''}</div>`;
      return h + '</div>';
    },

    /* 끊은 것과 남은 것: 왼쪽 이름에 차례로 줄이 그어지고(1), 오른쪽 남은 것이 나오고 hot 하나에 꼬리표(2) → 결론(3) */
    cut: sl => {
      let h = '<div class="flow">' + title2(sl) + '<div class="ct">';
      h += `<div class="ct-c"><span class="ct-h fade" data-s="0" style="--d:400ms">${esc(sl.L.h)}</span>` +
        sl.L.items.map((x, i) => `<b class="ct-x wipe" data-s="0" style="--d:${500 + i * 90}ms"><span class="ct-s" data-s="1" style="--d:${i * 280}ms">${esc(x)}</span></b>`).join('') + '</div>';
      h += `<div class="ct-c ct-r"><span class="ct-h fade" data-s="2">${esc(sl.R.h)}</span>` +
        sl.R.items.map((x, i) => `<b class="ct-k fade${x === sl.R.hot ? ' hot' : ''}" data-s="2" style="--d:${200 + i * 110}ms">${esc(x)}` +
          `${x === sl.R.hot && sl.R.tag ? `<em class="fade" data-s="2" style="--d:1200ms">${esc(sl.R.tag)}</em>` : ''}</b>`).join('') + '</div>';
      h += '</div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, 3, 0, 'exend')}</div>`;
      return h + '</div>';
    },

    /* 판정: 줄마다 문장이 나오고 판정 도장이 찍힌다 → 결론. as는 문장 옆에 작게 취소선으로 덧붙이는 말(도장 뒤에 나온다) */
    /* 쌓기: 아래 칸부터 한 칸씩 쌓아 올리고, 맨 위에 목표 → 끝 줄 */
    stack: sl => {
      const n = sl.layers.length, tp = sl.taper ?? 9;
      let h = '<div class="flow">' + title2(sl) + '<div class="stk">';
      if (sl.goal) h += `<div class="stk-g fade" data-s="${n + 1}">${esc(sl.goal)}</div>`;
      for (let i = n - 1; i >= 0; i--) {
        const ly = sl.layers[i];
        h += `<div class="stk-l wipe${ly.hot ? ' hot' : ''}" data-s="${i + 1}" style="width:${100 - tp * i}%"><b>${esc(ly.n)}</b>${ly.d ? `<span>${esc(ly.d)}</span>` : ''}</div>`;
      }
      h += '</div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, n + 2, 0, 'exend')}</div>`;
      return h + '</div>';
    },

    verdict: sl => {
      let h = '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:600ms">${esc(sl.desc)}</p>` : '') + `<div class="vds${sl.rows.length > 5 ? ' many' : sl.rows.length <= 3 ? ' few' : ''}"${sl.vw ? ` style="--vw:${sl.vw}px"` : ''}>`;
      sl.rows.forEach((r, i) => {
        const s = i + 1;
        h += `<div class="vd-r wipe" data-s="${s}"><span class="vd-h">${esc(r.h || '')}</span><p>${br(r.q)}${r.as ? `<s class="vd-as fade" data-s="${s}" style="--d:1500ms">${esc(r.as)}</s>` : ''}</p>` +
          `<b class="vd-v fade${r.hot ? ' hot' : ''}" data-s="${s}" style="--d:600ms">${esc(r.v)}</b></div>`;
      });
      h += '</div>';
      const ne = sl.rows.length + 1;
      if (sl.end) h += `<div class="tail">${LN(sl.end, ne, 0, 'exend')}${sl.endSub ? `<p class="desc fade" data-s="${ne}" style="--d:600ms">${esc(sl.endSub)}</p>` : ''}</div>`;
      return h + '</div>';
    },

    /* 못 풀던 문제: 왼쪽 문제(수식 그대로) → 오른쪽 결과, 아래 두 사람의 말 */
    solve: sl => {
      const math = '<div class="sv-m"><span class="sv-sum"><b>∑</b><i>a∈A</i></span><span class="sv-fr"><i>1</i><i>a <span style="font-style:normal">log</span> a</i></span><span>&lt; 1 + o(1)</span><em>?</em></div>';
      let h = '<div class="flow">' + title2(sl) + '<div class="sv">' +
        `<div class="sv-p fade" data-s="1"><span class="sv-k">${esc(sl.P.h)}</span>${math}<p>${br(sl.P.x)}</p></div>` +
        `<div class="sv-a fade" data-s="2">→</div>` +
        `<div class="sv-p r fade" data-s="2" style="--d:300ms"><span class="sv-k">${esc(sl.R.h)}</span><strong>${esc(sl.R.big)}</strong><p>${br(sl.R.x)}</p></div></div>`;
      h += '<div class="sv-q">' + sl.quotes.map((q, i) => `<div class="wipe" data-s="${3 + i}"><p>${br(q.q)}</p><span>${esc(q.s)}</span></div>`).join('') + '</div>';
      return h + (sl.end ? `<div class="tail">${LN(sl.end, 3 + sl.quotes.length, 0, 'exend')}</div>` : '') + '</div>';
    },

    /* 버릇: 칸마다 버릇과 그림이 하나씩 → 대처법이 한꺼번에 → 결론 */
    habit: sl => {
      const n = sl.items.length;
      const ART = {
        chat: c => `<div class="hb-t"><span class="hb-me">${br(c.me)}</span><span class="hb-ai">${br(c.ai)}</span><em class="fade" data-s="${c.i + 1}" style="--d:1100ms">${esc(c.but)}</em></div>`,
        stop: c => `<svg viewBox="0 0 464 236" aria-hidden="true"><path class="hb-l1" d="M8 118H286"/><path class="hb-l2" d="M286 118H456"/><circle class="hb-d1" cx="286" cy="118" r="12"/><circle class="hb-d2" cx="444" cy="118" r="12"/>` +
          `<text class="hb-x1" x="8" y="80">여기까지 배웠다</text><text class="hb-x2" x="286" y="164" text-anchor="middle">${esc(c.from)}</text>${c.by ? `<text class="hb-x4" x="286" y="200" text-anchor="middle">${esc(c.by)}</text>` : ''}<text class="hb-x2" x="456" y="164" text-anchor="end">${esc(c.to)}</text>` +
          `<text class="hb-x3 fade" data-s="${c.i + 1}" style="--d:1100ms" x="456" y="80" text-anchor="end">모른다</text></svg>`,
      };
      let h = '<div class="flow">' + title2(sl) + `<div class="hbs" style="grid-template-columns:repeat(${n},1fr)">`;
      sl.items.forEach((c, i) => {
        h += `<div class="hb-c"><div class="fade" data-s="${i + 1}"><b>${esc(c.h)}</b><div class="hb-v">${ART[c.art]({ ...c, i })}</div></div>` +
          `<p class="wipe" data-s="${n + 1}" style="--d:${i * 200}ms">→ ${esc(c.fix)}</p></div>`;
      });
      return h + '</div>' + (sl.end ? `<div class="tail">${LN(sl.end, n + 2, 0, 'exend')}</div>` : '') + '</div>';
    },

    /* 거짓말이 줄었다: 왼쪽은 회사별 막대 둘(회색=1년 전, 파랑=지금), 오른쪽은 다시 확인시키는 대화와 실험 결과 */
    /* Chat은 내 컴퓨터 밖, Cowork는 안: 폴더·브라우저·프로그램까지 손이 닿는지 견준다 */
    reach: sl => {
      const IC = {
        folder: '<path d="M4 18h26l8 9h38v43H4z"/><path d="M4 36h72"/>',
        web: '<rect x="4" y="12" width="72" height="56" rx="8"/><path d="M4 28h72M14 20h.1M23 20h.1M32 20h.1"/>',
        app: '<rect x="4" y="10" width="72" height="48" rx="7"/><path d="M28 72h24M40 58v14M34 24l18 10-8 3-3 8z"/>'
      };
      const W = 780, X = [170, 405, 640];
      const side = (x0, on) => {
        const o = on ? sl.R : sl.L, s = on ? 2 : 1, cx = x0 + 120;
        let g = `<g class="rx-pc${on ? ' on2' : ''} fade" data-s="0" style="--d:500ms"><rect x="${x0 + 1.5}" y="262" width="${W - 3}" height="266" rx="26"/><text x="${x0 + 28}" y="304">${esc(sl.pc)}</text></g>`;
        g += `<g class="rx-nm${on ? ' on2' : ''} fade" data-s="${s}"><rect x="${x0 + 1.5}" y="6" width="${on ? 262 : 200}" height="92" rx="46"/><text x="${x0 + (on ? 132 : 101)}" y="68">${esc(o.n)}</text></g>` +
          `<text class="rx-x fade" data-s="${s}" style="--d:250ms" x="${x0 + (on ? 292 : 230)}" y="65">${esc(o.x)}</text>`;
        if (!on) g += `<path class="rx-by fade" data-s="${s}" style="--d:700ms" d="M${cx - 20} 104V246"/>` + AH(cx - 20, 250, 90, s, 900, 'rx-h') + AH(cx - 20, 102, -90, s, 900, 'rx-h') +
          `<text class="rx-t fade" data-s="${s}" style="--d:900ms" x="${cx + 14}" y="188">${esc(o.by)}</text>`;
        sl.items.forEach(([k, n, v], i) => {
          const x = x0 + X[i];
          if (on) g += `<path class="rx-ln draw" data-s="${s}" style="--d:${600 + i * 450}ms" pathLength="1" d="M${x0 + 131} 100C${x0 + 131} 190 ${x} 160 ${x} 300"/>` + AH(x, 306, 90, s, 1500 + i * 450, 'rx-h on2');
          g += `<g class="rx-i fade" data-s="0" style="--d:${700 + i * 100}ms"><svg x="${x - 40}" y="330" width="80" height="80" viewBox="0 0 80 80">${IC[k]}</svg><text x="${x}" y="454">${esc(n)}</text></g>`;
          if (on) g += `<g class="rx-i on2 fade" data-s="${s}" style="--d:${1500 + i * 450}ms"><svg x="${x - 40}" y="330" width="80" height="80" viewBox="0 0 80 80">${IC[k]}</svg><text x="${x}" y="454">${esc(n)}</text><text class="v" x="${x}" y="498">${esc(v)}</text></g>`;
        });
        return g;
      };
      const h = '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:600ms">${esc(sl.desc)}</p>` : '') + `<div class="rx"${sl.desc ? ' style="margin-top:34px"' : ''}><svg viewBox="0 0 1640 534" width="1640" height="534">${side(0, false)}${side(860, true)}</svg></div>`;
      return h + (sl.end ? `<div class="tail">${LN(sl.end, 3, 0, 'exend')}</div>` : '') + '</div>';
    },
    /* AI 모델 + 도구 + 기억 + 알람: 하나씩 붙인다 */
    parts: sl => {
      let h = '<div class="flow">' + title2(sl) + '<div class="pts">';
      sl.items.forEach((r, i) => {
        if (i) h += `<i class="pt-p fade" data-s="${i + 1}">${r.op || '+'}</i>`;
        h += `<div class="pt-c fade${i ? ' add' : ''}${r.hot ? ' hot' : ''}" data-s="${i + 1}"${i ? ' style="--d:150ms"' : ''}>${r.hot ? `<div class="pt-hi fade" data-s="${i + 1}" style="--d:750ms">${pic(r.i)}</div>` : pic(r.i) + fly(sl.items.length, '.pt-hi', 150 + i * 90, pic(r.i), 'pt-g', .6)}<b>${esc(r.h)}</b><s>${esc(r.was || '')}</s><p>${br(r.x)}</p></div>`;
      });
      return h + '</div>' + (sl.end ? `<div class="tail">${LN(sl.end, sl.items.length + 1, 0, 'exend')}</div>` : '') + '</div>';
    },
    /* 두 갈래: 누가 먼저 말을 거는지 대화로 보이고, 아래에 붙인 부품을 단다 */
    kinds: sl => {
      let h = '<div class="flow">' + title2(sl) + '<div class="kds">';
      sl.items.forEach((c, i) => {
        const s = i + 1;
        h += `<div class="kd"><div class="fade" data-s="${s}"><span class="kd-k">${c.ic ? `<img src="img/${c.ic}" alt="">` : ''}${esc(c.k)}</span><b class="kd-h">${esc(c.h)}</b></div><div class="hb-v kd-v fade" data-s="${s}" style="--d:200ms"><div class="hb-t">` +
          c.chat.map(([w, x], q) => `<span class="${w === 'at' ? 'kd-at' : 'hb-' + w} fade" data-s="${s}" style="--d:${400 + q * 400}ms">${br(x)}</span>`).join('') + '</div></div>' +
          `<div class="kd-f">` + c.add.map(([k, n, nw], q) => `<span class="fade${nw ? ' nw' : ''}" data-s="${s}" style="--d:${500 + c.chat.length * 400 + q * 200}ms">${pic(k)}${esc(n)}</span>`).join('') + (c.eg ? `<em class="fade" data-s="${s}" style="--d:${500 + c.chat.length * 400}ms">${esc(c.eg)}</em>` : '') + '</div>' + (c.like ? `<p class="kd-l fade" data-s="${s}" style="--d:${700 + c.chat.length * 400 + c.add.length * 200}ms">${c.like.map(([f, n]) => `<span><img src="img/${f}" alt="">${esc(n)}</span>`).join('')}</p>` : '') + '</div>';
      });
      return h + '</div>' + (sl.end ? `<div class="tail">${LN(sl.end, sl.items.length + 1, 0, 'exend')}</div>` : '') + '</div>';
    },
    /* 시킨 말 → 에이전트가 한 일. 마지막에 어디까지 맡길지 정한다 */
    oops: sl => {
      const ART = {
        call: '<path d="M20 10l9 4 3 13-7 5c3 7 8 12 15 15l5-7 13 3 4 9c-2 6-6 9-12 9C29 59 9 38 11 22c1-7 4-11 9-12z"/>',
        send: '<path d="M60 9L8 30l19 8M60 9L46 56 27 38M60 9L27 38v18l10-10"/>',
        trash: '<path d="M10 18h50M26 18v-8h18v8M16 18l4 42h30l4-42M29 29v20M41 29v20"/>'
      };
      let h = '<div class="flow">' + title2(sl) + `<div class="op-g"><div class="op-hd fade" data-s="0" style="--d:400ms"><span>${esc(sl.heads[0])}</span><i></i><span>${esc(sl.heads[1])}</span></div>`;
      sl.rows.forEach((r, i) => {
        const s = i + 1, g = r.egg && r.egg.url ? r.egg : null;
        /* egg: 누르면 채용 안내가 뜨는 이스터 에그. 여닫는 일은 아래 pointerup에서 한다 */
        const egg = g ? `<div class="egg"><p class="egg-q">${esc(g.q)}</p><p class="egg-x">${esc(g.x)}</p><a href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.go)}</a></div>` : '';
        h += `<div class="op-r"><div class="op-q fade${r.none ? ' none' : ''}" data-s="${s}"><span>${esc(r.q)}</span></div><i class="op-a fade" data-s="${s}" style="--d:500ms">→</i>` +
          `<div class="op-d fade${g ? ' has-egg' : ''}" data-s="${s}" style="--d:900ms"><svg viewBox="0 0 70 70">${ART[r.art]}</svg><div><b>${esc(r.h)}</b><small>${esc(r.x)}</small></div>${egg}</div></div>`;
      });
      const n = sl.rows.length + 1;
      return h + '</div>' + `<div class="tail">${LN(sl.end, n, 0, 'exend')}${sl.endSub ? `<p class="desc fade op-s" data-s="${n}" style="--d:600ms">${esc(sl.endSub)}</p>` : ''}</div></div>`;
    },
    /* 가로 막대: 한 단이면 크게, 두 단이면 제목을 달아 나란히 */
    gap: sl => {
      let s = 1, h = '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:500ms">${esc(sl.desc)}</p>` : '');
      h += `<div class="gb${sl.cols.length > 1 ? ' two' : ''}">`;
      sl.cols.forEach(c => {
        const top = c.max || Math.max(...c.rows.map(r => r.v));
        h += '<div>' + (c.h ? `<div class="gb-h fade" data-s="${s}"><b>${esc(c.h)}</b><span>${esc(c.sub || '')}</span></div>` : '');
        c.rows.forEach(r => {
          h += `<div class="gb-r ${r.c || ''}"><div class="gb-l fade" data-s="${s}" style="--d:200ms">${esc(r.l)}</div>` +
            `<div class="gb-w"><i data-s="${s}" style="--w:${(r.v / top).toFixed(3)};--d:350ms"></i><b class="fade" data-s="${s}" style="--d:350ms"><span data-count="${r.v}" data-suf="${esc(r.suf)}" data-cd="350" data-s="${s}">${r.v}${esc(r.suf)}</span></b></div></div>`;
          s++;
        });
        h += '</div>';
      });
      return h + `</div><div class="tail">${LN(sl.end, s, 0, 'exend')}</div></div>`;
    },
    /* 두 줄 흐름 비교 + 아래 숫자 한 줄 */
    lanes: sl => {
      let h = '<div class="flow">' + title2(sl) + '<div class="lz">';
      sl.rows.forEach((r, k) => {
        h += `<div class="lz-r${r.hot ? ' hot' : ''}"><div class="lz-h fade" data-s="${k + 1}"><b>${esc(r.h)}</b><span>${br(r.sub)}</span></div><div class="lz-s">` +
          r.steps.map((x, i) => (i ? `<em class="fade" data-s="${k + 1}" style="--d:${100 + i * 350}ms">→</em>` : '') +
            `<div class="lz-b${x.ai ? ' ai' : ''} fade" data-s="${k + 1}" style="--d:${200 + i * 350}ms">${br(x.x)}</div>`).join('') + '</div></div>';
      });
      const n = sl.rows.length + 1;
      h += `</div><div class="lz-t fade" data-s="${n}"><span>${br(sl.stat.l)}</span>` + sl.stat.v.map(v => `<div class="${v.c || ''}"><b>${esc(v.t)}</b><small>${esc(v.x)}</small></div>`).join('') + '</div>';
      return h + `<div class="tail">${LN(sl.end, n + 1, 0, 'exend')}</div></div>`;
    },
    /* 왼쪽은 모델이 나온 날짜순으로 속은 수가 줄어드는 선, 오른쪽은 같은 질문에 대한 예전과 지금의 실제 답 */
    know: sl => {
      const W = 960, H = 334, x0 = 110, xe = 770, mx = sl.ymax, T = sl.span, X = m => x0 + m / T * (xe - x0), Y = v => H - v / mx * H;
      let h = '<div class="flow">' + title2(sl) + '<div class="kn"><div>' +
        `<div class="fade" data-s="0" style="--d:600ms"><b class="kn-h">${esc(sl.h)}</b><div class="kn-sub">${esc(sl.sub)}</div></div>` +
        `<div class="kn-c" style="height:${H}px"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><line x1="0" x2="${W}" y1="${H}" y2="${H}" class="rli-base"/>` +
        sl.lines.map((l, i) => `<path d="${l.p.map((p, k) => (k ? 'L' : 'M') + X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join('')}" pathLength="1" class="draw kn-l" stroke="${l.c}" data-s="1" style="--d:${200 + i * 250}ms"/>`).join('') + '</svg>';
      sl.lines.forEach((l, i) => {
        const [m, v] = l.p[0];
        h += `<div class="kn-s fade" data-s="1" style="left:${X(m).toFixed(1)}px;bottom:${(H - Y(v)).toFixed(1)}px;margin-left:${l.dx || 0}px;color:${l.c};--d:${i * 250}ms">${esc(l.n)} <b>${v}</b></div>`;
      });
      h += `<div class="kn-e fade" data-s="1" style="--d:1500ms"><b>${esc(sl.now)}</b></div>` +
        sl.x.map(([m, t]) => `<span class="rli-d fade" data-s="0" style="left:${X(m).toFixed(1)}px;--d:800ms">${esc(t)}</span>`).join('') + '</div></div>';
      h += `<div class="kn-r"><div class="fade" data-s="2"><b class="kn-h">${esc(sl.h2)}</b><div class="kn-sub">${esc(sl.sub2)}</div></div><div class="kn-q fade" data-s="2" style="--d:200ms">${br(sl.ask)}</div>` +
        sl.ans.map((a, i) => `<div class="kn-a${a.hot ? ' hot' : ''} fade" data-s="${3 + i}"><small>${esc(a.w)}</small><p>${br(a.a)}</p></div>`).join('') + '</div></div>';
      return h + (sl.end ? `<div class="tail">${LN(sl.end, 5, 0, 'exend')}${sl.strike ? `<p class="desc fade op-s" data-s="5" style="--d:700ms"><span class="kn-j">${esc(sl.strike)}<i data-s="5"></i></span></p>` : ''}</div>` : '') + '</div>';
    },

    /* 멀티모달: 넣는 것 → AI → 나오는 것, 아래에 쓰는 예 */
    grow: sl => {
      const T = (x, y, z, t, c = '', a = '') => `<text x="${x}" y="${y}" font-size="${z}" class="${c}"${a}>${esc(t)}</text>`;
      const R = (x, y, w, h, r, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}"/>`;
      const G = (s, d, h) => `<g class="fade" data-s="${s}" style="--d:${d}ms">${h}</g>`;
      const cur = (x, y, s, d, fx, fy) => `<g class="gw-c" data-s="${s}" style="--fx:${fx}px;--fy:${fy}px;--tx:${x}px;--ty:${y}px;--d:${d}ms"><path d="M0 0V40L10 31L18 49L27 45L19 28H32Z"/></g>`;
      const win = (x, y, w, h, t) => R(x, y, w, h, 14, 'gw-w') + `<path class="gw-g" d="M${x} ${y + 56}h${w}"/>` + T(x + 20, y + 40, 33, t, 'b');
      const ln = (x, y, ...w) => w.map((v, i) => R(x, y + i * 26, v, 10, 5, 'gw-l')).join('');
      const btn = (x, y, w, h, t, z) => R(x, y, w, h, 10, 'gw-b') + T(x + w / 2, y + h / 2 + z * .36, z, t, 'b', ' text-anchor="middle"');
      const dots = (x, y) => [0, 1, 2].map(k => `<circle cx="${x + k * 20}" cy="${y}" r="6" class="gw-l"/>`).join('');
      const pic = [
        (x, y) => R(x + 62, y + 28, 204, 58, 16, 'gw-b') + T(x + 80, y + 66, 25, '영어로 바꿔 줘', 'b') + R(x + 20, y + 108, 190, 58, 16, 'gw-w') + T(x + 38, y + 146, 25, '네, 바꿨습니다', 'b'),
        (x, y) => `<g transform="rotate(-5 ${x + 80} ${y + 90})"><path class="gw-r" d="M${x + 34} ${y + 28}h92v128${'l-11.5 -9l-11.5 9'.repeat(4)}z"/>` + [64, 48, 58].map((w, k) => R(x + 48, y + 50 + k * 22, w, 7, 3, 'gw-m')).join('') + '</g>' +
          [18, 40, 66, 34, 78, 52, 28, 60, 36, 16].map((v, k) => R(x + 160 + k * 16, y + 92 - v / 2, 8, v, 4, 'gw-v')).join('') + R(x + 20, y + 178, 300, 54, 16, 'gw-w') + T(x + 40, y + 214, 25, '점심값, 4만 2천 원입니다', 'b'),
        (x, y, w, s) => `<path class="gw-g" d="M${x} ${y + 52}h${w}"/>` + dots(x + 26, y + 27) + R(x + 96, y + 12, w - 118, 30, 15, 'gw-w') + T(x + 114, y + 35, 21, '기차표 예매') +
          [['서울', 24, 82, 176], ['부산', 220, 82, 176], ['금요일 오전', 24, 154, 372]].map(([t, a, b, c]) => R(x + a, y + b, c, 56, 10, 'gw-w') + T(x + a + 18, y + b + 37, 25, t, 'b')).join('') +
          btn(x + 24, y + 228, 372, 54, '예매하기', 25) + cur(x + 300, y + 252, s, 500, x + 90, y + 110),
        (x, y, w, s) => `<svg x="${x}" y="${y}" width="${w}" height="${w * 520 / 760}" viewBox="0 0 760 520">` + R(2, 2, 756, 516, 24, 'gw-d') + '<path class="gw-g" d="M2 38H758"/>' + dots(28, 20) +
          G(s, 200, win(24, 56, 352, 236, '1  견적을 찾고') + ln(44, 136, 290, 240, 270, 190, 220)) +
          G(s, 600, win(374, 100, 362, 250, '2  엑셀에 적고') + [0, 1, 2, 3].map(r => [0, 1, 2].map(c => R(394 + c * 108, 172 + r * 40, 100, 32, 5, c === 2 && r ? 'gw-h' : 'gw-l')).join('')).join('')) +
          G(s, 1000, win(96, 298, 440, 204, '3  메일로 보낸다') + ln(118, 378, 350, 300, 200) + btn(376, 436, 140, 50, '보내기', 28)) + cur(494, 470, s, 1150, 300, 190) + '</svg>'];
      const W = [286, 340, 420, 528], H = [200, 250, 304, 361], B = 366, n = sl.items.length;
      let x = 0, g = '';
      sl.items.forEach(([yr, t], i) => {
        const y = B - H[i], w = W[i], s = i + 1;
        g += G(s, 0, (i < 3 ? R(x + 1.5, y + 1.5, w - 3, H[i] - 3, 20, 'gw-p') : '') + pic[i](x, y, w, s) + T(x + 4, B + 58, 38, t, i === 3 ? 'b hot' : 'b') + T(x + 4, B + 100, 27, yr));
        x += w + 22;
      });
      return '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:700ms">${esc(sl.desc)}</p>` : '') +
        `<div class="gw"><svg viewBox="0 0 1640 480" width="1640" height="480">${g}</svg></div>` + (sl.end ? `<div class="tail">${LN(sl.end, n + 1, 0, 'exend')}</div>` : '') + '</div>';
    },

    /* 누가 그림을 그리나: 서비스마다 그림 한 장과 되는 것, 안 되는 것 */
    draws: sl => {
      let h = '<div class="flow">' + title2(sl) + `<div class="dws" style="grid-template-columns:repeat(${sl.items.length},1fr)">`;
      sl.items.forEach((c, i) => {
        h += `<div class="dw-c fade" data-s="${i + 1}"><svg viewBox="0 0 528 250" aria-hidden="true">${DRAW[c.art]}</svg><b>${esc(c.h)}</b>` +
          c.can.map(([t, ok]) => `<p class="${ok ? 'ok' : 'no'}"><span>${esc(t)}</span><i>${ok ? '된다' : '안 된다'}</i></p>`).join('') + '</div>';
      });
      return h + '</div>' + (sl.end ? `<div class="tail">${LN(sl.end, sl.items.length + 1, 0, 'exend')}</div>` : '') + '</div>';
    },

    /* 1등 띠: 누가 언제 1등이었나를 색 띠로, 아래에 바뀐 횟수. seg는 [회사, 끝나는 날(시작일부터 며칠째)] */
    reign: sl => {
      const P = d => (d / sl.days * 100).toFixed(2);
      let h = '<div class="flow">' + title2(sl) + `<div class="rg"><div class="rg-k fade" data-s="0" style="--d:600ms">${sl.who.map(w => `<span><i style="background:${w.c}"></i>${esc(w.n)}<b>${esc(w.d)}</b></span>`).join('')}</div>`;
      let a = 0;
      h += '<div class="rg-b wipe" data-s="1" style="transition-duration:2.4s">' + sl.seg.map(([k, e]) => {
        const w = sl.who[k], x = `<div style="left:${P(a)}%;width:calc(${P(e - a)}% - 2px);background:${w.c}" title="${esc(w.n)}, ${e - a}일">${e - a > 90 ? esc(w.n) : ''}</div>`;
        a = e; return x;
      }).join('') + '</div>';
      h += `<div class="rg-x fade" data-s="0" style="--d:600ms">${sl.years.map(([y, f, t]) => `<span style="left:${P(f)}%;width:${P(t - f)}%">${esc(y)}</span>`).join('')}</div></div>`;
      h += `<div class="rg-n"><p class="fade" data-s="2">${br(sl.label)}</p>${sl.counts.map((c, i) => `<div class="fade" data-s="2" style="--d:${300 + i * 500}ms"><span>${esc(c[0])}</span><b class="${c[2] ? 'hot' : ''}">${esc(c[1])}</b></div>`).join('')}</div>`;
      return h + (sl.end ? `<div class="tail">${LN(sl.end, 3, 0, 'exend')}</div>` : '') + '</div>';
    },

    /* 빌려 쓰는 AI와 내려받는 AI: 자료가 어디로 가는지 그림으로 */
    local: sl => {
      const pc = (x, y) => `<rect class="lo-b" x="${x}" y="${y}" width="124" height="80" rx="9"/><path class="lo-b" d="M${x + 62} ${y + 80}v18M${x + 32} ${y + 100}h60"/>`;
      const ai = (x, y) => `<circle class="lo-ai" cx="${x}" cy="${y}" r="38"/><text class="lo-at" x="${x}" y="${y + 11}">AI</text>`;
      const doc = 'M0 0h22l10 10v32H0z';
      const ART = {
        rent: s => `<rect class="lo-z" x="4" y="26" width="250" height="194" rx="18"/><text class="lo-t" x="129" y="200">내 컴퓨터</text>${pc(67, 48)}` +
          `<rect class="lo-z" x="486" y="26" width="250" height="194" rx="18"/><text class="lo-t" x="611" y="200">AI 회사</text>${ai(611, 98)}` +
          `<path class="draw lo-w" pathLength="1" data-s="${s}" style="--d:500ms" d="M270 104H462"/>${AH(466, 104, 0, s, 1300, 'lo-h')}<path class="lo-d fade" data-s="${s}" style="--d:900ms" transform="translate(352 46)" d="${doc}"/><text class="lo-n fade" data-s="${s}" style="--d:900ms" x="368" y="146">내 자료</text>`,
        own: s => `<rect class="lo-z on" x="120" y="26" width="500" height="194" rx="18"/><text class="lo-t" x="370" y="200">내 컴퓨터, 회사 서버</text>${pc(166, 48)}${ai(544, 98)}` +
          `<path class="draw lo-w" pathLength="1" data-s="${s}" style="--d:500ms" d="M306 98H484"/>${AH(488, 98, 0, s, 1300, 'lo-h')}<path class="lo-d fade" data-s="${s}" style="--d:900ms" transform="translate(374 42)" d="${doc}"/><text class="lo-n fade" data-s="${s}" style="--d:900ms" x="390" y="138">내 자료</text>`,
      };
      const col = (c, s) => `<div class="lo-c fade" data-s="${s}"><h3>${esc(c.h)}</h3><span>${esc(c.who)}</span><svg viewBox="0 0 740 232" aria-hidden="true">${ART[c.art](s)}</svg>` +
        `<p class="up">${esc(c.up)}</p><p class="dn">${esc(c.down)}</p></div>`;
      let h = '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:700ms">${esc(sl.desc)}</p>` : '');
      h += `<div class="los">${col(sl.L, 1)}${col(sl.R, 2)}</div>`;
      return h + (sl.end ? `<div class="tail">${LN(sl.end, 3, 0, 'exend')}</div>` : '') + '</div>';
    },

    /* 한 사람이 해 본 순서: 시켰다 → 찾았다 → 의심했다 → 제안했다, 칸마다 그림 */
    trail: sl => {
      const R = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
      const rnd = i => { const r = Math.sin(i * 91.7) * 43758.5; return r - Math.floor(r); };
      const ART = {
        ask: () => R(70, i => `<circle class="tr-dt" cx="${(12 + rnd(i) * 353).toFixed(1)}" cy="${(12 + rnd(i + 300) * 206).toFixed(1)}" r="${(1 + rnd(i + 600) * 1.6).toFixed(1)}"/>`) +
          `<g class="tr-o" style="--d:300ms"><path class="tr-bb" d="M58 44h262a18 18 0 0 1 18 18v62a18 18 0 0 1-18 18H58a18 18 0 0 1-18-18V62a18 18 0 0 1 18-18z"/><text class="tr-t1" x="64" y="84">Claude,</text><text class="tr-t1" x="64" y="122">행성을 찾아 줘</text></g>` +
          `<g class="tr-o" style="--d:1000ms"><rect class="tr-cp" x="40" y="160" width="298" height="44" rx="12"/><path class="tr-ic" d="M58 172h14l6 6v14H58z"/><text class="tr-t2" x="92" y="189">NASA 공개 데이터</text></g>`,
        find: () => {   // 별 앞을 행성이 지나갈 때마다 밝기가 잠깐 내려간다
          const X = [110, 268], y0 = 128, dip = 46;
          const f = x => Math.max(0, ...X.map(c => Math.min(1, (18 - Math.abs(x - c)) / 6)));
          return `<circle class="tr-st" cx="188" cy="62" r="40"/><circle class="tr-pl" cx="188" cy="68" r="8"/>` +
            R(80, i => { const x = 24 + i * 4.15; return `<circle class="tr-dt" cx="${x.toFixed(1)}" cy="${(y0 + f(x) * dip + (rnd(i) - .5) * 16).toFixed(1)}" r="2"/>`; }) +
            `<path class="tr-cv" pathLength="1" d="M24 ${y0}${X.map(c => `H${c - 18}l6 ${dip}h24l6 ${-dip}`).join('')}H354"/>` +
            `<g class="tr-o tr-pr" style="--d:1500ms"><path d="M${X[0]} 202h40M${X[1]} 202h-40M${X[0]} 194v16M${X[1]} 194v16"/><text x="189" y="211">3.18일</text></g>`;
        },
        doubt: () => R(74, i => `<rect class="tr-q" x="${35 + (i % 13) * 24}" y="${44 + Math.floor(i / 13) * 24}" width="18" height="18" rx="4" style="--d:${200 + i * 22}ms"/>`),
        mail: () => `<g class="tr-o" style="--d:200ms"><rect class="tr-ev" x="36" y="66" width="104" height="74" rx="9"/><path class="tr-ev" d="M38 72l50 38 50-38"/></g><path class="tr-ar tr-o" style="--d:700ms" d="M156 103h30m-10-9 10 9-10 9"/>` +
          ['099', '100', '101'].map((n, i) => `<g class="tr-o" style="--d:${1000 + (i === 1 ? 500 : 0)}ms"><rect class="${i === 1 ? 'tr-on' : 'tr-cp'}" x="204" y="${32 + i * 56}" width="138" height="44" rx="10"/><text class="${i === 1 ? 'tr-t3' : 'tr-t4'}" x="${i === 1 ? 222 : 254}" y="${61 + i * 56}">${n}${i === 1 ? ' 승인' : ''}</text></g>`).join(''),
      };
      let h = '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:700ms">${esc(sl.desc)}</p>` : '') + '<div class="trl">';
      sl.steps.forEach((r, i) => {
        if (i) h += `<div class="tr-a fade" data-s="${i + 1}">→</div>`;
        h += `<div class="tr-c fade" data-s="${i + 1}"${i ? ' style="--d:200ms"' : ''}><svg viewBox="0 0 377 230" aria-hidden="true">${ART[r.art]()}</svg><span>${esc(r.h)}</span><p>${br(r.x)}</p></div>`;
      });
      return h + '</div>' + (sl.end ? `<div class="tail">${LN(sl.end, sl.steps.length + 1, 0, 'exend')}</div>` : '') + '</div>';
    },

    /* 맡겨 본 일: 칸마다 “준 것 → 나온 것” 그림, 의심, 결과가 하나씩 */
    tries: sl => {
      const box = (x, y, w, h, c = '', d = 0, rx = 5) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" style="--d:${d}ms"/>`;
      const ln = (x, y, w, c = 'ti-l', d = 0) => box(x, y, w, 6, c, d, 3);
      const ck = (x, y, d) => `<path class="ti-o ti-ck" d="M${x} ${y}l6 6 11-12" style="--d:${d}ms"/>`;
      const tx = (x, y, s, c, d = 0) => `<text class="${c}" x="${x}" y="${y}" style="--d:${d}ms">${s}</text>`;
      const R = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
      const page = (x, y, d, c = 'ti-o') => `<g class="${c}" style="--d:${d}ms">${box(x, y, 56, 76, 'ti-b')}${R(4, k => ln(x + 10, y + 14 + k * 14, k === 3 ? 20 : 36, 'ti-a'))}</g>`;
      const ART = {
        video: () => R(12, i => { const x = 4 + (i % 4) * 48, y = 6 + Math.floor(i / 4) * 35; return box(x, y, 42, 28, 'ti-b') + `<path class="ti-f" d="M${x + 17} ${y + 8}l10 6-10 6z"/>`; }) +
          R(3, i => page(272 + i * 68, 18, 900 + i * 180)),
        setup: () => box(4, 34, 188, 44, 'ti-b', 0, 22) + tx(26, 63, '설치 가이드 링크', 'ti-t') +
          box(272, 18, 198, 76, 'ti-b', 0, 8) + box(290, 62, 162, 12, 'ti-l', 0, 6) + box(290, 62, 162, 12, 'ti-g', 900, 6) + tx(290, 48, '설치 완료', 'ti-t ti-o on2', 1700) + ck(432, 42, 1800),
        screen: () => box(4, 6, 188, 100, 'ti-b', 0, 8) + box(4, 6, 188, 18, 'ti-l', 0, 8) + tx(16, 60, 'ERP 화면', 'ti-t') + ln(16, 74, 120) + ln(16, 88, 90) + `<path class="ti-scan" d="M4 28H192"/>` +
          R(16, i => box(272 + (i % 4) * 50, 10 + Math.floor(i / 4) * 24, 47, 21, i < 4 ? 'ti-o ti-h' : 'ti-o ti-b', 900 + i * 50, 2)),
        input: () => box(4, 6, 188, 100, 'ti-b', 0, 8) + R(21, i => box(16 + (i % 7) * 24, 20 + Math.floor(i / 7) * 27, 19, 20, [1, 3, 4, 8, 10, 12, 15, 17, 19].includes(i) ? 'ti-h' : 'ti-l', 0, 4)) +
          R(4, i => ln(300, 18 + i * 24, 140, 'ti-o ti-a', 900 + i * 160) + ck(272, 21 + i * 24, 960 + i * 160)),
      };
      let h = '<div class="flow">' + title2(sl) + '<div class="tis">';
      sl.items.forEach((r, i) => {
        h += `<div class="ti fade" data-s="${i + 1}"><svg viewBox="0 0 474 112" aria-hidden="true">${ART[r.art]()}<path class="ti-ar" d="M216 56h30m-10-9 10 9-10 9"/></svg>` +
          `<div class="ti-r"><span>${esc(r.h)}</span><b>${esc(r.v)}</b><p>${br(r.q)}</p></div></div>`;
      });
      return h + '</div>' + (sl.end ? `<div class="tail">${LN(sl.end, sl.items.length + 1, 0, 'exend')}</div>` : '') + '</div>';
    },

    /* 화면 비교: 왼쪽 IDE는 내가 코드를 한 줄씩 쓴다(1), 오른쪽 ADE는 에이전트별로 시킨 일과 상태가 뜬다(2) → 결론(3) */
    ade: sl => {
      const head = (c, s) => `<div class="ad-h fade" data-s="${s}"><b>${esc(c.h)}</b><span>${esc(c.full)}</span></div><p class="ad-p wipe" data-s="${s}" style="--d:200ms">${esc(c.p)}</p>`;
      const bar = n => `<div class="ad-bar"><i></i><i></i><i></i><span>${esc(n)}</span></div>`;
      let h = '<div class="flow">' + title2(sl) + '<div class="ad">';
      h += `<div class="ad-c">${head(sl.L, 1)}<div class="ad-w fade" data-s="1" style="--d:300ms">${bar(sl.L.win)}<div class="ad-ide"><div class="ad-fs">${sl.L.files.map((f, i) => `<span${i ? '' : ' class="on1"'}>${esc(f)}</span>`).join('')}</div>` +
        `<div class="ad-code">${sl.L.code.map((c, i) => `<div><em>${i + 1}</em><code class="wipe" data-s="1" style="--d:${600 + i * 260}ms">${esc(c)}${i === sl.L.code.length - 1 ? '<u></u>' : ''}</code></div>`).join('')}</div></div></div></div>`;
      h += `<div class="ad-c ad-r">${head(sl.R, 2)}<div class="ad-w fade" data-s="2" style="--d:300ms">${bar(sl.R.win)}<div class="ad-ls">${sl.R.tasks.map((t, i) =>
        `<div class="ad-t wipe" data-s="2" style="--d:${500 + i * 250}ms"><div><span>${esc(t.a)}</span><b>${esc(t.x)}</b></div><strong class="${t.k}">${esc(t.v)}</strong></div>`).join('')}</div>` +
        `<div class="ad-in fade" data-s="2" style="--d:1300ms">${esc(sl.R.ask)}</div></div></div></div>`;
      if (sl.end) h += `<div class="tail">${LN(sl.end, 3, 0, 'exend')}${sl.endSub ? `<p class="desc fade" data-s="3" style="--d:600ms">${esc(sl.endSub)}</p>` : ''}</div>`;
      return h + '</div>';
    },

    /* 추세: 왼쪽 막대가 차례로 자라고(1), 오른쪽 회사별 움직임(2) → 결론(3) */
    rise: sl => {
      const mx = Math.max(...sl.bars.map(b => b.v));
      let h = '<div class="flow">' + title2(sl) + (sl.desc ? `<p class="desc wipe" data-s="0" style="--d:600ms">${esc(sl.desc)}</p>` : '') + '<div class="rs"><div class="rs-l">';
      h += sl.bars.map((b, i) => `<div class="rs-r${b.hot ? ' hot' : ''}"><div class="rs-n fade" data-s="1" style="--d:${i * 350}ms"><b>${esc(b.n)}</b><span>${esc(b.x)}</span></div>` +
        `<div class="rs-t"><i data-s="1" style="--w:${(b.v / mx * 78).toFixed(1)}%;--d:${i * 350 + 100}ms"></i><strong class="fade" data-s="1" style="--d:${i * 350 + 800}ms">${esc(b.t)}</strong></div></div>`).join('');
      h += `</div><div class="rs-c"><div class="rs-h fade" data-s="2">${esc(sl.co.h)}</div>` + sl.co.items.map((c, i) =>
        `<div class="rs-i wipe" data-s="2" style="--d:${200 + i * 300}ms"><span>${esc(c.d)}</span><div><b>${esc(c.n)}</b><p>${esc(c.x)}</p></div></div>`).join('') + '</div></div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, 3, 0, 'exend')}</div>`;
      return h + '</div>';
    },

    /* 이유: 왼쪽 두 시점의 사용자 비교 막대(1), 오른쪽 불편 → 해결이 한 줄씩(2~) → 결론 */
    why: sl => {
      const mx = Math.max(...sl.flip.sets.flatMap(s => s.b.map(b => b.v)));
      let h = '<div class="flow">' + title2(sl) + `<div class="wy"><div class="wy-l"><div class="wy-h fade" data-s="1">${esc(sl.flip.h)}</div>`;
      h += sl.flip.sets.map((s, k) => `<div class="wy-s"><span class="wy-d fade" data-s="1" style="--d:${k * 700}ms">${esc(s.d)}</span>` + s.b.map((b, i) =>
        `<div class="wy-b${b.hot ? ' hot' : ''}"><i data-s="1" style="--w:${(b.v / mx * 62).toFixed(1)}%;--d:${k * 700 + 150 + i * 200}ms"></i><b class="fade" data-s="1" style="--d:${k * 700 + 500 + i * 200}ms">${esc(b.n)}</b></div>`).join('') + '</div>').join('');
      h += `<p class="wy-x fade" data-s="1" style="--d:1500ms">${br(sl.flip.x)}</p></div><div class="wy-r"><div class="wy-h fade" data-s="2">${esc(sl.fixH)}</div>`;
      h += sl.fix.map((f, i) => `<div class="wy-f wipe" data-s="${i + 2}"><span>${esc(f.a)}</span><b>${esc(f.b)}</b></div>`).join('') + '</div></div>';
      if (sl.end) h += `<div class="tail">${LN(sl.end, sl.fix.length + 2, 0, 'exend')}</div>`;
      return h + '</div>';
    },

    /* 도구 소개: 왼쪽 실제 화면(영상은 소리 없이 반복) 또는 글 카드, 오른쪽 이름과 활용 사례가 하나씩 */
    own: sl => '<div class="flow">' + title2(sl) + '<div class="own">' +
      sl.apps.map((a, i) => `<div class="own-m fade" data-s="${i + 1}"><b>${esc(a.h)}</b><span>${esc(a.x)}</span><div class="own-f">${mediaEl(a.file)}${missEl(a.file)}</div></div>`).join('') +
      `</div><div class="tail">${LN(sl.end, sl.apps.length + 1, 0, 'exend')}</div></div>`,
    tool: sl => {
      const hot = s => br(s).replace(/\*(.+?)\*/g, '<em>$1</em>');
      /* url: 프로그램 이름을 누르면 공식 사이트를 새 창으로 연다(비슷한 도구는 alt.url) */
      const lk = (u, h) => {
        if (!u) return h;
        /* 화살표는 움직이는 글자 안에 넣어 이름과 같이 올라오게 한다 */
        const ar = '<svg viewBox="0 0 24 24"><path d="M6 18L18 6M8 6h10v10"/></svg>', w = '</i></span>';
        return `<a class="tool-a" href="${esc(u)}" target="_blank" rel="noopener">${h.endsWith(w) ? h.slice(0, -w.length) + ar + w : h + ar}</a>`;
      };
      const vis = sl.file
        ? `<div class="tool-m fade" data-s="0" style="--d:300ms${sl.ar ? `;aspect-ratio:${sl.ar}` : ''}">${mediaEl(sl.file, { loop: true, muted: true })}${missEl(sl.file)}</div>`
        : `<div class="tool-c fade" data-s="0" style="--d:300ms"><div class="md-f">${esc(sl.card.name)}</div><p>${hot(sl.card.x)}</p></div>`;
      let h = `<div class="tool"><div class="tool-l">${vis}${sl.cap ? `<p class="tool-cap fade" data-s="0" style="--d:800ms">${br(sl.cap)}</p>` : ''}</div><div class="tool-r">`;
      if (sl.q) h += `<p class="tool-q fade" data-s="0">${br(sl.q)}</p>`;
      if (sl.kick) h += `<div class="tool-k fade" data-s="0">${esc(sl.kick)}</div>`;
      h += LN(sl.name, 0, 150, 'tool-n').replace(/^(<div[^>]*>)([^]*)(<\/div>)$/, (m, a, x, b) => a + lk(sl.url, x) + b);
      if (sl.meta) h += `<p class="tool-meta fade" data-s="0" style="--d:350ms">${esc(sl.meta)}</p>`;
      if (sl.one) h += `<p class="tool-o wipe" data-s="0" style="--d:450ms">${br(sl.one)}</p>`;
      h += '<div class="tool-u">' + sl.uses.map((u, i) =>
        `<div class="tool-ui wipe" data-s="${i + 1}"><b>${esc(u.h)}</b><span>${br(u.x)}</span></div>`).join('') + '</div>' +
        (sl.alt ? `<div class="tool-alt fade" data-s="${sl.uses.length}" style="--d:350ms"><i>비슷한 도구</i><b>${lk(sl.alt.url, esc(sl.alt.n))}</b><span>${br(sl.alt.x)}</span></div>` : '') + '</div></div>';
      return h;
    },

    /* 이미지·영상 한 장. 파일이 없으면 넣을 경로를 보여 준다 */
    media: sl => {
      const a = sl.ask ? 1 : 0;
      const low = sl.full ? '' : (sl.caption && sl.q ? ' low2' : (sl.caption || sl.q) ? ' low' : '');
      let h = '';
      if (sl.title && !sl.full) h += `<div class="mtt">${LN(sl.title, a, 150, '', `font-size:${sl.tsize || 64}px`)}</div>`;
      if (sl.side) h += `<div class="mside${sl.title ? ' tt' : ''}">${sl.side.map((l, i) => LN(l, a, 500 + i * 120, 'sd')).join('')}</div>`;
      if (sl.ask) h +=`<div class="center">${[].concat(sl.ask).map((l, i) => LN(l, 0, 150 + i * 170, '', `font-size:${sl.asize || 112}px`, '', 1)).join('')}</div>`;
      h += `<div class="mbox${low}${sl.title && !sl.full ? ' tt' : ''}${sl.side ? ' sd' : ''}${sl.big ? ' big' : ''}" data-s="${a}" style="--d:${sl.title ? 350 : 0}ms">${mediaEl(sl.file, sl)}${missEl(sl.file)}</div>`;
      if (sl.caption || sl.q) {
        h += '<div class="mcap">';
        if (sl.caption) h += LN(sl.caption, a, 500, 'mc');
        /* q0면 클릭 없이 사진 뒤에 이어서 나온다 */
        if (sl.q) h += sl.q0 ? LN(sl.q, a, 1300, 'q') : LN(sl.q, a + 1, 0, 'q');
        h += '</div>';
      }
      return h;
    },

    /* 이미지 여러 장 비교. reveal이면 다음 단계에서 이름을 공개한다 */
    gallery: sl => {
      const n = sl.items.length, cols = sl.cols || Math.min(n, 4), rows = Math.ceil(n / cols);
      const ls = sl.reveal ? 1 : 0;
      let h = '<div class="flow">' + title2(sl);
      h += `<div class="gal" style="grid-template-columns:repeat(${cols},minmax(0,1fr));grid-template-rows:repeat(${rows},minmax(0,1fr))">`;
      sl.items.forEach((it, i) => {
        h += `<figure class="gi wipe" data-s="0" style="--d:${400 + i * 90}ms"><div class="gm">${mediaEl(it.file, it)}${missEl(it.file)}</div>` +
          (it.label ? `<figcaption class="fade" data-s="${ls}"${ls ? '' : ` style="--d:${600 + i * 90}ms"`}>${esc(it.label)}</figcaption>` : '') + '</figure>';
      });
      h += '</div>';
      if (sl.q) h += `<div class="tail">${LN(sl.q, ls + 1, 0, 'q')}</div>`;
      return h + '</div>';
    },
  };

  const isVideo = f => /\.(mp4|webm|mov|m4v)$/i.test(f || '');
  /* 파일 주소는 data-src에 두고, 그 장 가까이 가면 hydrate()가 불러온다 */
  function mediaEl(file, o = {}) {
    /* 영상에 poster가 있으면 파일이 없어도 poster를 그대로 보여 준다 */
    const miss = `onerror="this.parentNode.classList.add('${isVideo(file) && o.poster ? 'nofile' : 'missing'}')"`;
    if (isVideo(file)) return `<video class="mv" data-src="${esc(file)}"${o.poster ? ` data-poster="${esc(o.poster)}"` : ''} playsinline preload="none"${o.loop ? ' loop' : ''}${o.muted ? ' muted' : ''} ${miss}></video>`;
    return `<img class="mv" data-src="${esc(file)}" alt="" ${miss}>`;
  }
  const missEl = file => `<div class="miss"><b>${esc(file)}</b><span>이 경로에 파일을 넣으면 보입니다</span></div>`;

  /* 단계는 장에 들어오면 차례로 저절로 나온다. 클릭을 기다리는 단계만 여기서 정한다.
     wait: [단계, ...] 로 장마다 정하고, 없으면 질문 뒤 영상(ask·q), 웹툰(toon), 한 단어씩 시연(cycle), 이름 공개(gallery reveal)만 기다린다 */
  function waitSteps(sl, max) {
    const all = Array.from({ length: max }, (_, k) => k + 1);
    if (sl.wait) return sl.wait === 'all' ? all : sl.wait;
    if (sl.t === 'toon' || sl.t === 'cycle') return all;
    if (sl.t === 'media') { const a = sl.ask ? 1 : 0; return [...(sl.ask ? [a] : []), ...(sl.q ? [a + 1] : [])]; }
    if (sl.t === 'gallery' && sl.reveal) return [1, ...(sl.q ? [2] : [])];
    return [];
  }

  /* 장 만들기 */
  const stage = document.getElementById('stage');
  const N = SLIDES.length;
  /* M: 본편 장 수. 부록(apx)은 본편 뒤에서 1부터 다시 센다 */
  const ax = SLIDES.findIndex(s => s.apx), M = ax < 0 ? N : ax;
  const num = i => i < M ? `${i + 1} / ${M}` : `${i - M + 1} / ${N - M}`;
  let part = '';
  const els = SLIDES.map((sl, i) => {
    if (sl.t === 'part') part = [sl.n, ...sl.lines].filter(Boolean).join(' ');
    if (sl.sec !== undefined) part = sl.sec;
    const el = document.createElement('section');
    el.className = `slide t-${sl.t}${sl.k ? ' k' : ''}${sl.full ? ' full' : ''}`;
    el.innerHTML = T[sl.t](sl) +
      (sl.t === 'cover' ? '' : `<div class="foot">${sl.full ? '' : cite(sl)}<span class="fr"><span>${esc(part)}</span><span>${num(i)}</span></span></div>`) +
      `<div class="prog" style="width:${i < M ? (i + 1) / M * 100 : (i - M + 1) / (N - M) * 100}%"></div>`;
    stage.appendChild(el);
    el._max = Math.max(0, ...[...el.querySelectorAll('[data-s]')].map(e => +e.dataset.s));
    el._sl = sl;
    el._wait = new Set(waitSteps(sl, el._max));
    const v = el.querySelector('video.mv');
    if (v && sl.end) v.addEventListener('timeupdate', () => { if (v.currentTime >= sl.end) v.pause(); });
    return el;
  });

  function fitStage() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `translate(-50%, -50%) scale(${s})`;
  }
  addEventListener('resize', fitStage);
  fitStage();

  /* 넘치는 줄은 글자 크기를 줄인다 */
  function fitLines() {
    document.querySelectorAll('.fit').forEach(el => {
      const max = el.parentElement.clientWidth;
      if (max && el.scrollWidth > max + 1) {
        const fs = parseFloat(getComputedStyle(el).fontSize);
        el.style.fontSize = Math.floor(fs * (max / el.scrollWidth) * 0.99) + 'px';
        el.dataset.fit = fs;
      }
    });
  }

  /* 단계 상태 */
  const running = new Set();
  function tween(e, to, f, delay) {
    const rec = { e };
    let t0 = null, id;
    const tick = now => {
      if (t0 === null) t0 = now + delay;
      const p = Math.max(0, Math.min(1, (now - t0) / 1200));
      e.textContent = f(p === 1 ? to : to * (e.dataset.clock ? p : 1 - Math.pow(2, -10 * p)));
      if (p < 1) id = requestAnimationFrame(tick); else running.delete(rec);
    };
    rec.stop = () => { cancelAnimationFrame(id); running.delete(rec); e.textContent = f(to); };
    running.add(rec);
    id = requestAnimationFrame(tick);
  }
  /* 날아갈 거리: 장 안에서 조각 가운데와 목표 가운데의 차이(화면 크기와 상관없는 값) */
  function aim(el) {
    const mid = e => { let x = e.offsetWidth / 2, y = e.offsetHeight / 2; for (let p = e; p && p !== el; p = p.offsetParent) { x += p.offsetLeft; y += p.offsetTop; } return [x, y]; };
    el.querySelectorAll('[data-fly]').forEach(e => {
      const to = el.querySelector(e.dataset.fly); if (!to) return;
      const a = mid(e), b = mid(to), tf = getComputedStyle(e.parentNode).transform, m = new DOMMatrix(tf === 'none' ? '' : tf);
      m.e = m.f = 0;
      const p = m.inverse().transformPoint(new DOMPoint(b[0] - a[0], b[1] - a[1]));
      e.style.setProperty('--fx', p.x + 'px'); e.style.setProperty('--fy', p.y + 'px');
    });
  }
  /* keep: 앞 단계의 숫자가 아직 올라가는 중이면 끊지 않고 그대로 둔다(겹쳐 나오는 장) */
  function apply(el, step, animate, keep) {
    const live = new Set();
    [...running].forEach(r => keep ? live.add(r.e) : r.stop());
    if (!animate) el.classList.add('instant'); else aim(el);
    /* play: 저절로 나오는 중에만 붙는다. 날아가기, 부딪히기처럼 지나가는 움직임은 이때만 보인다 */
    el.classList.toggle('play', !!animate);
    el.querySelectorAll('[data-s]').forEach(e => e.classList.toggle('on', step >= +e.dataset.s));
    el.querySelectorAll('[data-x]').forEach(e => e.classList.toggle('gone', step >= +e.dataset.x));
    el.querySelectorAll('[data-dim]').forEach(e => {
      const [a, b] = e.dataset.dim.split('-').map(Number);
      e.classList.toggle('dimmed', step >= a && (isNaN(b) || step <= b));
    });
    el.querySelectorAll('[data-count]').forEach(e => {
      const s = +e.dataset.s, to = +e.dataset.count;
      const dec = +(e.dataset.dec || 0);
      const f = e.dataset.clock ? v => { const t = Math.round(v), m = Math.floor(t / 60); return (m ? m + '분 ' : '') + t % 60 + '초'; }
        : v => (e.dataset.pre || '') + (dec ? v.toFixed(dec) : fmtNum(v)) + (e.dataset.suf || '');
      if (step < s) e.textContent = f(0);
      else if (animate && step === s) tween(e, to, f, +(e.dataset.cd || 0));
      else if (!live.has(e)) e.textContent = f(to);
    });
    if (!animate) { void el.offsetHeight; el.classList.remove('instant'); }
  }

  /* 미디어 불러오기: 지금 장 기준 앞 1장, 뒤 3장만. 지금 장과 다음 장의 영상은 미리 받아 둔다 */
  const BEHIND = 1, AHEAD = 3;
  function hydrate(i) {
    for (let j = Math.max(0, i - BEHIND); j <= Math.min(N - 1, i + AHEAD); j++) {
      els[j].querySelectorAll('[data-poster]').forEach(e => { e.poster = e.dataset.poster; e.removeAttribute('data-poster'); });
      els[j].querySelectorAll('[data-src]').forEach(e => { e.src = e.dataset.src; e.removeAttribute('data-src'); });
      els[j].querySelectorAll('video.mv').forEach(v => {
        const want = j === i || j === i + 1 ? 'auto' : 'metadata';
        if (v.preload !== 'auto' && v.preload !== want) v.preload = want;
      });
    }
  }

  /* 넘기기 */
  const Q = new URLSearchParams(location.search);
  if (Q.has('qa')) document.documentElement.classList.add('qa');
  let cur = -1, step = 0, enterT = null, autoT = null;
  const NOAUTO = Q.has('step') || Q.has('hold');

  /* 단계 k가 다 나오는 데 걸리는 시간(ms): 그 단계 요소와 그 안 글자들의 전환 지연 + 길이 중 가장 긴 것 */
  function stepEnd(el, k) {
    let end = 0;
    const sec = v => parseFloat(v) * (/ms$/.test(v.trim()) ? 0.001 : 1) || 0;
    el.querySelectorAll(`[data-s="${k}"]`).forEach(e => {
      [e, ...e.querySelectorAll('*')].forEach(x => {
        if (x !== e && x.hasAttribute('data-s') && x.dataset.s !== String(k)) return;
        const cs = getComputedStyle(x), du = cs.transitionDuration.split(','), de = cs.transitionDelay.split(',');
        du.forEach((d, j) => { end = Math.max(end, sec(de[j % de.length]) + sec(d)); });
      });
      if (e.dataset.count != null) end = Math.max(end, (+(e.dataset.cd || 0) + 1200) / 1000);
    });
    return end * 1000;
  }
  /* 지금 단계에서 클릭 없이 갈 수 있는 마지막 단계 */
  const groupEnd = (el, s) => { while (s < el._max && !el._wait.has(s + 1)) s++; return s; };
  /* 다음 단계가 클릭을 기다리지 않으면, 지금 단계가 거의 다 나왔을 때 이어서 연다 */
  /* lap: 앞 단계가 다 나오기 전에, 정한 간격(ms)마다 다음 단계를 겹쳐서 연다. 마지막 줄만 앞이 거의 다 나온 뒤에 연다.
     hold: 그 단계에서 더 머무는 시간. { 단계: ms } */
  function autoRun(el) {
    clearTimeout(autoT); autoT = null;
    if (NOAUTO || step >= el._max || el._wait.has(step + 1)) return;
    const lap = el._sl.lap;
    autoT = setTimeout(() => {
      autoT = null;
      if (els[cur] !== el) return;
      step++; apply(el, step, true, !!lap);
      const m = videoAt(el); if (m && step === m.at) startVideo(el, 350);
      autoRun(el);
    }, (lap && step < el._max - 1 ? (step ? lap : 600) : Math.max(250, stepEnd(el, step) * 0.8)) + (el._sl.hold?.[step] || 0));
  }

  const eggOff = () => { const o = stage.querySelector('.has-egg.open'); if (o) o.classList.remove('open'); return !!o; };
  const tocOff = () => { const o = stage.querySelector('.toc.open'); if (o) o.classList.remove('open'); return !!o; };
  function show(i, st, animate) {
    eggOff(); tocOff();
    clearTimeout(enterT); enterT = null;
    clearTimeout(autoT); autoT = null;
    hydrate(i);
    const el = els[i], prevEl = els[cur];
    if (animate) {
      apply(el, -1, false);
      step = 0;
      enterT = setTimeout(() => { enterT = null; apply(el, 0, true); autoRun(el); }, 140);
    } else {
      step = Math.min(st, el._max);
      apply(el, step, false);
    }
    /* 이어지는 장 사이: 새 장은 바로 보이고, 앞 장은 제목·아래 줄을 감춘 채 내용만 사라진다 */
    const cont = prevEl && prevEl !== el && ((i === cur + 1 && el._sl.cont) || (i === cur - 1 && prevEl._sl.cont));
    if (prevEl && prevEl !== el) {
      if (cont) { prevEl.classList.add('leave'); setTimeout(() => prevEl.classList.remove('leave'), 700); }
      prevEl.classList.remove('active'); stopVideos(prevEl);
    }
    el.classList.remove('leave');
    if (cont) el.classList.add('cut');
    el.classList.add('active');
    if (cont) { void el.offsetHeight; el.classList.remove('cut'); }
    cur = i;
    if (prevEl !== el) { const m = videoAt(el); if (m && step >= m.at) startVideo(el, animate ? 500 : 0); }
    document.documentElement.classList.toggle('glow', el.classList.contains('k'));
    history.replaceState(null, '', location.pathname + location.search + '#' + (i + 1));
  }
  function next() {
    tocOff();
    const el = els[cur];
    clearTimeout(autoT); autoT = null;
    if (enterT) { clearTimeout(enterT); enterT = null; apply(el, 0, false); }
    /* 저절로 나오는 중이면, 이번 클릭은 남은 것을 한 번에 다 보여 준다 */
    /* tap: 'step'인 장은 저절로 넘어가는 중에도 클릭 한 번에 한 단계씩만 넘어간다 */
    const g = el._sl.tap === 'step' ? step : groupEnd(el, step);
    if (g > step) {
      step = g; apply(el, step, false);
      const m = videoAt(el); if (m && step >= m.at && m.v.paused) startVideo(el, 0);
      return;
    }
    if (step < el._max) {
      step++; apply(el, step, true);
      const m = videoAt(el); if (m && step === m.at) startVideo(el, 350);
      autoRun(el);
    }
    else if (cur < N - 1) show(cur + 1, 0, true);
  }
  function prev() {
    tocOff();
    const el = els[cur];
    clearTimeout(autoT); autoT = null;
    if (enterT) { clearTimeout(enterT); enterT = null; }
    /* 이 묶음이 시작된 클릭 단계 바로 앞으로. 첫 묶음이면 앞 장으로 */
    let g = step;
    while (g > 0 && !el._wait.has(g)) g--;
    if (g > 0) {
      step = g - 1; apply(el, step, false);
      const m = videoAt(el); if (m && step < m.at) m.v.pause();
    }
    else if (cur > 0) show(cur - 1, els[cur - 1]._max, false);
  }

  /* 영상: 보이는 단계가 되면 처음(start)부터 재생, 장을 나가면 멈춤 */
  function videoAt(el) {
    const v = el.querySelector('video.mv');
    if (!v) return null;
    const b = v.closest('[data-s]');
    return { v, at: b ? +b.dataset.s : 0 };
  }
  function startVideo(el, delay) {
    const m = videoAt(el), sl = el._sl;
    if (!m || sl.autoplay === false || Q.has('qa')) return;
    setTimeout(() => {
      if (els[cur] !== el || step < m.at || m.v.closest('.missing')) return;
      try { m.v.currentTime = sl.start || 0; } catch (e) {}
      m.v.play().catch(() => { m.v.muted = true; m.v.play().catch(() => {}); });
    }, delay);
  }
  function seekVideo(sec) {
    const v = els[cur].querySelector('video.mv');
    if (v) v.currentTime = Math.max(0, v.currentTime + sec);
  }
  function stopVideos(el) { el.querySelectorAll('video.mv').forEach(v => v.pause()); }
  function toggleVideo() {
    const v = els[cur].querySelector('video.mv');
    if (!v) return;
    v.paused ? v.play().catch(() => {}) : v.pause();
  }
  function toggleMute() {
    const v = els[cur].querySelector('video.mv');
    if (v) v.muted = !v.muted;
  }

  addEventListener('keydown', e => {
    const k = e.key, c = e.code;
    if (['ArrowRight', ' ', 'Enter', 'PageDown', 'ArrowDown'].includes(k)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp', 'ArrowUp'].includes(k)) { e.preventDefault(); prev(); }
    else if (k === 'Escape') { eggOff(); tocOff(); }
    else if (k === 'Home') show(0, 0, true);
    else if (k === 'End') show(N - 1, els[N - 1]._max, false);
    else if (c === 'KeyF') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); }
    else if (c === 'KeyV') { const a = els[cur].querySelector('.cite a'); if (a) window.open(a.href, '_blank', 'noopener'); }
    else if (c === 'KeyK' || c === 'KeyP') toggleVideo();
    else if (c === 'KeyM') toggleMute();
    else if (c === 'KeyJ') seekVideo(-10);
    else if (c === 'KeyL') seekVideo(10);
  });
  /* 목차: 쪽번호 옆 단추를 누르면 뜬다. 왼쪽에서 섹션을 고르면 오른쪽에 그 섹션의 장이 나오고, 장을 눌러야 이동한다.
     잘못 눌러 넘어가지 않게, 구분 장의 목차 글자와 아래 게이지는 누르는 기능이 없다. 표지는 첫 섹션에 넣는다 */
  const nameOf = sl => [].concat(sl.title || (sl.t === 'cover' ? '표지' : sl.name || (sl.lines ? sl.lines.filter(l => !l.x) : sl.items ? sl.items[0] : sl.src || ''))).join(' ').replace(/\*/g, '').replace(/\n/g, ' ');
  const secs = SLIDES.flatMap((s, i) => s.ag ? [i] : []);
  const secOf = i => Math.max(0, secs.findLastIndex(a => a <= i));
  const toc = document.createElement('div');
  toc.className = 'toc';
  toc.innerHTML = '<div class="toc-d"></div><div class="toc-p"><div class="toc-l">' + secs.map((a, k) =>
    `<div class="toc-s${SLIDES[a].apx ? ' apx' : ''}" data-k="${k}"><b>${SLIDES[a].apx ? '부록' : String(k + 1).padStart(2, '0')}</b>${esc(SLIDES[a].ag)}</div>`).join('') + '</div><div class="toc-r"></div></div>' +
    '<div class="toc-b" role="button" aria-label="목차"><svg viewBox="0 0 40 40" aria-hidden="true"><g class="o"><path d="M15 12h16M15 20h16M15 28h16"/><path d="M9 12h.01M9 20h.01M9 28h.01"/></g><path class="x" d="M12 12l16 16M28 12L12 28"/></svg></div>';
  stage.appendChild(toc);
  function tocPick(k) {
    const a = k ? secs[k] : 0, z = k + 1 < secs.length ? secs[k + 1] : N, r = toc.querySelector('.toc-r');
    toc.querySelectorAll('.toc-s').forEach((e, i) => { e.classList.toggle('sel', i === k); e.classList.toggle('cur', i === secOf(cur)); });
    r.style.gridTemplateRows = `repeat(${Math.ceil((z - a) / 2)}, 80px)`;
    r.innerHTML = SLIDES.slice(a, z).map((sl, j) => { const i = a + j;
      return `<div class="toc-g${i === cur ? ' cur' : ''}${sl.ag ? ' hd' : ''}" data-go="${i}"><b>${i < M ? i + 1 : i - M + 1}</b><span>${esc(nameOf(sl))}</span></div>`; }).join('');
  }
  let tocT = -1e3;
  function tocToggle() { if (tocOff()) return; eggOff(); tocPick(secOf(cur)); toc.classList.add('open'); }

  let downX = 0, downY = 0;
  addEventListener('pointerdown', e => { downX = e.clientX; downY = e.clientY; });
  addEventListener('pointerup', e => {
    if (e.button !== 0) return;
    /* 목차 단추와 팝업: 떠 있으면 어디를 눌러도 장은 그대로 두고, 바깥이면 닫는다 */
    const tap = Math.hypot(e.clientX - downX, e.clientY - downY) < 12;
    if (e.target.closest('.toc-b')) { if (tap && e.timeStamp - tocT > 400) { tocToggle(); tocT = e.timeStamp; } return; }
    if (toc.classList.contains('open')) {
      if (!tap) return;
      const s = e.target.closest('.toc-s'), g = e.target.closest('.toc-g');
      if (s) tocPick(+s.dataset.k);
      else if (g) { const i = +g.dataset.go; tocOff(); tocT = e.timeStamp; if (i !== cur) show(i, 0, true); }
      else if (!e.target.closest('.toc-p')) { tocOff(); tocT = e.timeStamp; }
      return;
    }
    if (e.timeStamp - tocT < 400) return;   // 두 번 연달아 눌러도 다음 장으로 넘어가거나 바로 닫히지 않게
    if (e.target.closest('a')) { setTimeout(eggOff, 400); return; }
    /* 이스터 에그: 떠 있으면 어디를 눌러도 장은 그대로 두고, 카드 바깥이면 닫는다 */
    if (stage.querySelector('.has-egg.open')) { if (!e.target.closest('.egg')) eggOff(); return; }
    const eg = tap && e.target.closest('.has-egg.on b');
    if (eg) { eg.closest('.has-egg').classList.add('open'); return; }
    if (e.pointerType === 'touch' && e.clientX < innerWidth / 3) prev(); else next();
  });
  /* 빠르게 눌러도 화면이 확대되지 않게: 두 번 탭, 두 손가락 핀치, 트랙패드 핀치(Ctrl+휠) */
  let lastTouch = 0;
  addEventListener('touchend', e => {
    /* 목차에서 누른 뒤에는 브라우저가 뒤따라 보내는 클릭을 막는다. 팝업이 닫힌 자리의 링크가 눌리지 않게 */
    if ((e.timeStamp - lastTouch < 400 && !e.target.closest('a')) || e.target.closest('.toc')) e.preventDefault();
    lastTouch = e.timeStamp;
  }, { passive: false });
  addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  addEventListener('dblclick', e => e.preventDefault());
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(t => addEventListener(t, e => e.preventDefault()));
  addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
  addEventListener('hashchange', () => {
    const n = parseInt(location.hash.slice(1), 10);
    if (n >= 1 && n <= N && n - 1 !== cur) show(n - 1, 0, true);
  });

  /* 표지 그림: 장노출로 찍은 별 궤적 한가운데에 떠 있는 AI 입력창.
     입력창은 한가운데. 지시가 저절로 타이핑되고, 보내면 말풍선이 되어 위로 쌓인다. 점으로 된 구가 돌며 '생각하는 중…'.
     메시지는 사라지지 않고 위로 밀려 올라가며 흐려져, 한 번에 2~3줄만 보인다.
     그동안 궤도를 도는 에이전트(파랑)가 밝아지고, 결과(주황)가 혜성처럼 구로 들어온다. 다 모이면 완료가 뜬다.
     지시는 한 번 → 크게 → 계속 → 스스로, 점점 크게 맡긴다. 일하는 에이전트와 결과도 그만큼 늘어난다.
     끝에 AI가 '다음엔 뭘 맡길까요?'라고 묻고, 빈 입력창에서 커서만 깜빡인다. 한계는 내가 시키는 만큼.
     입력창 테두리에는 부드러운 빛이 흐르고, 생각하는 동안 빨라지고 밝아진다.
     그 장이 보일 때만 움직이고, ?qa·?hold·움직임 줄이기 설정에서는 AI가 되묻는 장면을 정지 화면으로 그린다. */
  function bloom(cv, slideEl) {
    const X0 = 900, W = 1020, H = 1080, CX = 1480 - X0, CY = 540, TAU = Math.PI * 2;
    const ctx = cv.getContext('2d');
    const css = getComputedStyle(slideEl);
    const rgb = name => { const h = css.getPropertyValue(name).trim(); return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(','); };
    const INK = rgb('--ink'), COOL = rgb('--cool'), HOT = rgb('--hot'), SUB = rgb('--sub'), BG = rgb('--bg');
    const VIO = '163,113,247', PINK = '247,120,186';   // 테두리 빛에만 쓰는 보라, 분홍
    let seed = 20261219;
    const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const clamp = x => Math.max(0, Math.min(1, x));
    const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
    const snap = x => { x = clamp(x) - 1; return 1 + 2.2 * x * x * x + 1.2 * x * x; };   // 빠르게 가서 살짝 넘쳤다가 멈춘다
    const RMAX = Math.hypot(Math.max(CX, W - CX), Math.max(CY, H - CY));

    /* 하늘: 넓이에 고르게 흩어진 별. 대부분 아주 흐리고 몇 개만 밝다. 바깥으로 갈수록 은은하게 어두워진다 */
    const SKY = 0.03, SKY_LEN = 1.5;
    const field = Array.from({ length: 110 }, () => {
      const r = 30 + (RMAX - 30) * Math.sqrt(rnd()), m = Math.pow(rnd(), 3.2), c = rnd();
      const edge = 1 - 0.45 * smooth((r - 430) / 360);
      return { r, a: rnd() * TAU, A: (0.04 + 0.3 * m) * edge, lw: 0.6 + 0.9 * m,
        col: c < 0.74 ? INK : c < 0.9 ? COOL : c < 0.975 ? SUB : HOT, on: 0.8 + (r / RMAX) * 1.8 + rnd() * 0.5 };
    });
    /* 에이전트: 안쪽 궤도일수록 조금 빠르다. 입력창 바로 바깥부터 돈다 */
    const agents = Array.from({ length: 7 }, (_, i) => {
      const r = 150 + i * 50 + rnd() * 16;
      return { r, w: 0.05 + 0.05 * (1 - i / 7) + rnd() * 0.02, a: rnd() * TAU, A: 0.5 + 0.3 * rnd(), on: 1.2 + i * 0.18 };
    });
    const exposure = t => smooth((t - 2) / 10);

    /* 지시 → 생각 → 완료. 점점 크게 맡긴다. at은 붙인 자료, n은 들어오는 결과 수, m은 일하는 에이전트 수 */
    const JOBS = [
      { q: '이거 정리해 줘', a: '정리했어요', at: ['@매출.xlsx'], n: 1, m: 2, think: 4.2 },
      { q: '이번엔 보고서까지 끝내 줘', a: '12쪽 보고서, 숫자 검증까지 끝', at: ['@매출.xlsx'], n: 3, m: 4, think: 5.2 },
      { q: '앞으로 매주 알아서 해 줘', a: '매주 월요일 9시에 할게요', at: ['@매출.xlsx', '매주 월 9:00'], n: 6, m: 6, think: 6.2 },
      { q: '내 일정 보고, 알아서 챙겨 줘', a: '회의 자료 3건, 메일 12통 끝냈어요', at: ['@캘린더', '@메일'], n: 10, m: 7, think: 7.0 },
    ];
    const ASK = '다음엔 뭘 맡길까요?', ASK_T = 4.4, ASK_CPS = 18, HINT = '무엇이든 맡겨 보세요';
    const ORDER = [3, 1, 5, 0, 6, 2, 4];   // 일을 맡는 에이전트 순서
    const START = 2.6, IDLE = 0.9, CPS = 13, WAIT = 0.55, DONE = 2.6;
    /* 네 지시 다음에 AI가 되묻는 마디가 하나 붙고, 다시 처음으로 */
    const cycleAt = t => {
      let c0 = START, i = 0;
      for (;;) {
        const j = i % (JOBS.length + 1);
        if (j === JOBS.length) {
          const end = c0 + ASK_T;
          if (t < end || i > 5000) return { i, ask: true, c0, end, typeAt: Infinity, enterAt: Infinity, doneAt: Infinity };
        } else {
          const job = JOBS[j], typeAt = c0 + IDLE, enterAt = typeAt + [...job.q].length / CPS + WAIT;
          const doneAt = enterAt + job.think, end = doneAt + DONE;
          if (t < end || i > 5000) return { i, c0, typeAt, enterAt, doneAt, end, job };
          c0 = end; i++; continue;
        }
        c0 += ASK_T; i++;
      }
    };
    const FONT = '"Pretendard Variable", sans-serif';

    /* 자리: 입력창은 한가운데, 메시지는 그 위로 쌓인다. 새 메시지가 아래에 붙고, 옛 메시지는 위로 밀려 흐려진다 */
    const CW = 560, CH = 104, bx = CX - CW / 2, by = CY - CH / 2;
    const BASE = by - 16, GAP = 12, UH = 44, AH = 50;
    const OX = bx + 30, OY = BASE - AH / 2;          // 생각하는 구 자리(가장 새 메시지)
    const FADE0 = BASE - 190, FADE1 = BASE - 100;    // 이 사이에서 흐려져, 2~3줄만 보인다

    /* 지금까지 오간 메시지 중 마지막 다섯 개. 지시마다 내 말과 AI 말 하나씩, 되묻기는 AI 말 하나 */
    const history = tb => {
      const out = [];
      let c0 = START, i = 0;
      while (i < 5000) {
        const j = i % (JOBS.length + 1);
        if (j === JOBS.length) {
          if (c0 + 0.1 > tb) break;
          out.push({ ai: true, ask: true, t0: c0 + 0.1 });
          c0 += ASK_T;
        } else {
          const job = JOBS[j], enterAt = c0 + IDLE + [...job.q].length / CPS + WAIT, doneAt = enterAt + job.think;
          if (enterAt > tb) break;
          out.push({ ai: false, job, t0: enterAt });
          if (enterAt + 0.35 <= tb) out.push({ ai: true, job, t0: enterAt + 0.35, doneAt });
          c0 = doneAt + DONE;
        }
        i++;
        if (out.length > 10) out.splice(0, out.length - 5);
      }
      return out.slice(-5);
    };

    /* 생각하는 구: 고르게 흩은 점 90개를 돌린다 */
    const ORB = Array.from({ length: 90 }, (_, i) => { const y = 1 - 2 * (i + 0.5) / 90, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [r * Math.cos(a), y, r * Math.sin(a)]; });

    let k = 1, mask, beamA = 0, lastT = null;
    function size() {
      k = Math.min(2, Math.min(innerWidth / 1920, innerHeight / 1080) * (window.devicePixelRatio || 1));
      cv.width = Math.round(W * k); cv.height = Math.round(H * k);
      mask = ctx.createLinearGradient(0, 0, W, 0);       // 제목 쪽으로 가는 궤적은 사라진다
      mask.addColorStop(0, 'rgba(0,0,0,0)'); mask.addColorStop(0.16, 'rgba(0,0,0,0)');
      mask.addColorStop(0.44, 'rgba(0,0,0,1)'); mask.addColorStop(1, 'rgba(0,0,0,1)');
    }
    const dot = (x, y, r, c, a) => { ctx.fillStyle = `rgba(${c},${a})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
    /* 궤적 한 줄: 꼬리 쪽 40%는 흐려지고, 머리 쪽은 고르게 밝다(장노출 사진처럼) */
    function trail(r, head, L, col, A, lw) {
      if (A <= 0.003) return;
      if (L < 0.004) { dot(CX + r * Math.cos(head), CY + r * Math.sin(head), lw * 0.7, col, A); return; }
      const g = ctx.createConicGradient(head - L, CX, CY), e = L / TAU;
      g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(e * 0.4, `rgba(${col},${A})`);
      g.addColorStop(e * 0.995, `rgba(${col},${A})`); g.addColorStop(Math.min(1, e), `rgba(${col},0)`);
      ctx.strokeStyle = g; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.arc(CX, CY, r, head - L, head); ctx.stroke();
    }
    const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
    function orb(x, y, R, rot, A, col) {
      const cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(0.4), st = Math.sin(0.4);
      for (const [px, py, pz] of ORB) {
        const X = px * cr + pz * sr, Z = -px * sr + pz * cr, Y = py * ct - Z * st, d = (py * st + Z * ct + 1) / 2;
        dot(x + X * R, y + Y * R, 0.55 + 0.85 * d, col, A * (0.12 + 0.88 * d));
      }
    }
    /* 작은 알약: 배경, 테두리, 글자. 오른쪽 끝 x를 돌려준다 */
    function pill(x, y, label, A, chev) {
      ctx.font = `500 15px ${FONT}`;
      const w = ctx.measureText(label).width + (chev ? 40 : 24);
      rr(x, y - 14, w, 28, 14); ctx.fillStyle = `rgba(${INK},${0.05 * A})`; ctx.fill();
      ctx.strokeStyle = `rgba(${INK},${0.07 * A})`; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = `rgba(${SUB},${A})`; ctx.fillText(label, x + 12, y + 1);
      if (chev) {
        const cx = x + w - 17;
        ctx.strokeStyle = `rgba(${SUB},${0.8 * A})`; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(cx - 3.5, y - 1.5); ctx.lineTo(cx, y + 2); ctx.lineTo(cx + 3.5, y - 1.5); ctx.stroke();
      }
      return x + w;
    }
    /* 테두리를 따라 흐르는 빛: 안쪽으로 번지게 세 번 긋는다 */
    function beam(A, flash) {
      const g = ctx.createConicGradient(beamA, bx + CW / 2, by + CH / 2);
      g.addColorStop(0, `rgba(${COOL},0)`); g.addColorStop(0.05, `rgba(${COOL},1)`); g.addColorStop(0.11, `rgba(${VIO},1)`);
      g.addColorStop(0.17, `rgba(${PINK},1)`); g.addColorStop(0.23, `rgba(${HOT},0.85)`); g.addColorStop(0.31, `rgba(${HOT},0)`);
      g.addColorStop(0.55, `rgba(${COOL},0)`); g.addColorStop(0.62, `rgba(${COOL},0.35)`); g.addColorStop(0.7, `rgba(${VIO},0)`); g.addColorStop(1, `rgba(${COOL},0)`);
      ctx.save(); rr(bx, by, CW, CH, 22); ctx.clip();
      ctx.strokeStyle = g;
      for (const [lw, a] of [[2.4, 1], [10, 0.3], [26, 0.11]]) { ctx.globalAlpha = A * a; ctx.lineWidth = lw; rr(bx, by, CW, CH, 22); ctx.stroke(); }
      if (flash > 0) { ctx.globalAlpha = flash; ctx.strokeStyle = `rgba(${HOT},0.55)`; ctx.lineWidth = 2.4; rr(bx, by, CW, CH, 22); ctx.stroke(); }
      ctx.restore();
    }

    function draw(t, tb = t) {
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.textBaseline = 'middle';
      const E = exposure(t), c = cycleAt(tb);
      const work = smooth((tb - c.enterAt) / 0.6) * (1 - smooth((tb - c.doneAt) / 1.2));
      const thinking = tb >= c.enterAt && tb < c.doneAt;
      if (lastT != null) beamA += Math.max(0, t - lastT) * (0.45 + 1.1 * work);
      lastT = t;

      const halo = ctx.createRadialGradient(CX, CY, 0, CX, CY, 420);
      halo.addColorStop(0, `rgba(${COOL},${0.05 * smooth(t / 3)})`); halo.addColorStop(1, `rgba(${COOL},0)`);
      ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H);

      for (const s of field) trail(s.r, s.a + SKY * t, SKY_LEN * E, s.col, s.A * smooth((t - s.on) / 1.2), s.lw);

      /* 바깥 눈금: 아주 흐리게, 하늘과 같이 돈다 */
      const tk = smooth((t - 1.5) / 2);
      if (tk > 0) for (let i = 0; i < 144; i++) {
        const a = i / 144 * TAU + SKY * t, big = i % 12 === 0, r0 = 505, r1 = r0 + (big ? 12 : 5);
        ctx.strokeStyle = `rgba(${INK},${(big ? 0.13 : 0.06) * tk})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(CX + r0 * Math.cos(a), CY + r0 * Math.sin(a)); ctx.lineTo(CX + r1 * Math.cos(a), CY + r1 * Math.sin(a)); ctx.stroke();
      }

      /* 맡은 에이전트만 밝아진다. 되물을 때는 모두 숨 쉬듯 기다린다 */
      const busy = c.ask ? [] : ORDER.slice(0, c.job.m);
      agents.forEach((ag, idx) => {
        const w = busy.includes(idx) ? work : 0;
        const show = smooth((t - ag.on) / 1.4), head = ag.a + ag.w * t;
        const lit = c.ask ? 0.5 + 0.12 * Math.sin(tb * 2.2 + idx) : 0.42 + 0.58 * w;
        trail(ag.r, head, (1.2 + ag.w * 12) * E, COOL, ag.A * show * lit, 1.4);
        const hx = CX + ag.r * Math.cos(head), hy = CY + ag.r * Math.sin(head);
        dot(hx, hy, 7, COOL, (0.06 + 0.1 * w) * show); dot(hx, hy, 2.1, INK, 0.95 * show);
      });

      /* 결과: 에이전트에서 출발해 혜성처럼 나선을 그리며 생각하는 구로 들어온다 */
      let pulse = 0;
      const nc = c.ask ? 0 : c.job.n, span = c.ask ? 0 : Math.max(0, c.job.think - 3.9);
      for (let j = 0; j < nc; j++) {
        const d = 0.3 + (nc > 1 ? span * j / (nc - 1) : 0);   // 생각하는 동안 고르게 출발해, 완료 전에 모두 도착
        const ag = agents[ORDER[j % c.job.m]], te = c.enterAt + d, D = Math.min(3.6, 2.4 + ag.r / 300), age = tb - te;
        if (age < 0) continue;
        if (age >= D) { if (age < D + 1.2) pulse = Math.max(pulse, 1 - (age - D) / 1.2); continue; }
        const at = p => {
          const q = 1 - Math.pow(1 - p, 2.2), a = ag.a + ag.w * te + 1.7 * q, r = ag.r * Math.pow(1 - p, 1.25), m = smooth(p);
          return [CX + (OX - CX) * m + r * Math.cos(a), CY + (OY - CY) * m + r * Math.sin(a)];
        };
        const p = age / D, TAIL = 22;
        let [px, py] = at(Math.max(0, p - TAIL * 0.006));
        for (let q = TAIL - 1; q >= 0; q--) {
          const [x, y] = at(Math.max(0, p - q * 0.006)), f = 1 - q / TAIL;
          ctx.strokeStyle = `rgba(${HOT},${0.5 * f * f})`; ctx.lineWidth = 0.4 + 1.8 * f;
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
          px = x; py = y;
        }
        const [x, y] = at(p);
        dot(x, y, 8, HOT, 0.16); dot(x, y, 2.3, HOT, 0.95);
      }

      ctx.globalCompositeOperation = 'destination-in';
      ctx.fillStyle = mask; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';

      const appear = smooth((t - 0.8) / 1.0);
      if (appear <= 0) return;

      /* 입력창: 유리처럼 살짝 뜬 판, 위쪽 가장자리에 얇은 빛 */
      ctx.save();
      ctx.shadowColor = `rgba(0,0,0,${0.55 * appear})`; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
      const pg = ctx.createLinearGradient(0, by, 0, by + CH);
      pg.addColorStop(0, `rgba(30,33,41,${0.97 * appear})`); pg.addColorStop(1, `rgba(${BG},${0.97 * appear})`);
      rr(bx, by, CW, CH, 22); ctx.fillStyle = pg; ctx.fill();
      ctx.restore();
      ctx.strokeStyle = `rgba(${INK},${0.09 * appear})`; ctx.lineWidth = 1; rr(bx + 0.5, by + 0.5, CW - 1, CH - 1, 21.5); ctx.stroke();
      const hl = ctx.createLinearGradient(bx, 0, bx + CW, 0);
      hl.addColorStop(0, `rgba(${INK},0)`); hl.addColorStop(0.5, `rgba(${INK},${0.16 * appear})`); hl.addColorStop(1, `rgba(${INK},0)`);
      ctx.strokeStyle = hl; ctx.beginPath(); ctx.moveTo(bx + 30, by + 1); ctx.lineTo(bx + CW - 30, by + 1); ctx.stroke();
      const doneFlash = c.ask ? 0 : smooth((tb - c.doneAt) / 0.15) * (1 - smooth((tb - c.doneAt - 0.2) / 1.0));
      beam(appear * (0.4 + 0.6 * work), Math.max(pulse * 0.8, doneFlash) * appear);

      /* 입력창 안: 위 줄에 붙인 자료와 지시, 아래 줄에 설정과 보내기 버튼 */
      const R1 = by + 36, R3 = by + 76, x0 = bx + 24;
      const typing = !c.ask && tb >= c.typeAt && tb < c.enterAt;
      let tx = x0, typed = '';
      if (typing) {
        const ca = smooth((tb - c.typeAt) / 0.3) * appear;
        let cx = x0 - 4;
        for (const a of c.job.at) cx = pill(cx, R1, a, ca) + 6;
        tx = cx + 4;
        const ch = [...c.job.q];
        typed = ch.slice(0, Math.max(0, Math.min(ch.length, Math.floor((tb - c.typeAt) * CPS)))).join('');
      }
      ctx.font = `500 21px ${FONT}`;
      if (typed) { ctx.fillStyle = `rgba(${INK},${appear})`; ctx.fillText(typed, tx, R1); }
      else if (!typing) { ctx.fillStyle = `rgba(${SUB},${0.55 * appear})`; ctx.fillText(HINT, x0, R1); }
      const caretOn = (typing && typed.length < [...c.job.q].length) || (tb % 1.05) < 0.6;
      if (!thinking && caretOn) { ctx.fillStyle = `rgba(${COOL},${0.9 * appear})`; ctx.fillRect(tx + (typed ? ctx.measureText(typed).width + 3 : -2), R1 - 12, 2.5, 24); }
      const px2 = pill(x0 - 4, R3, `에이전트 ${c.ask ? 7 : c.job.m}`, appear, true);
      pill(px2 + 8, R3, '자동', appear, true);
      /* 보내기 버튼: 글이 있으면 밝아지고, 누르면 살짝 눌렸다가, 생각하는 동안은 멈춤(■) */
      const sx = bx + CW - 36, sy = R3, press = tb >= c.enterAt - 0.12 && tb < c.enterAt + 0.1 ? 0.86 : 1;
      const live = typed.length > 0 || thinking;
      ctx.beginPath(); ctx.arc(sx, sy, 17 * press, 0, TAU);
      ctx.fillStyle = live ? `rgba(${INK},${0.92 * appear})` : `rgba(${INK},${0.08 * appear})`; ctx.fill();
      const ic = live ? `rgba(${BG},${appear})` : `rgba(${SUB},${0.8 * appear})`;
      if (thinking) { ctx.fillStyle = ic; rr(sx - 5, sy - 5, 10, 10, 2); ctx.fill(); }
      else {
        ctx.strokeStyle = ic; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(sx, sy + 6); ctx.lineTo(sx, sy - 6); ctx.moveTo(sx - 5, sy - 1); ctx.lineTo(sx, sy - 6); ctx.lineTo(sx + 5, sy - 1); ctx.stroke();
      }

      /* 메시지: 새 것이 아래에 붙으며 옛 것을 위로 민다. 위로 갈수록 흐려진다 */
      const hist = history(tb), lay = [];
      let off = 0;
      for (let j = hist.length - 1; j >= 0; j--) {
        const m = hist[j], h = m.ai ? AH : UH, e = snap((tb - m.t0) / 0.3);
        lay[j] = { m, h, e, a: clamp((tb - m.t0) / 0.15), bottom: BASE - off };
        off += (h + GAP) * e;
      }
      lay.forEach(({ m, h, e, a, bottom }, j) => {
        let yc = bottom - h / 2;
        yc += (m.ai ? 14 : 24) * (1 - e);            // 입력창 바로 위에서 톡 튀어 오르며 나타난다
        const A = appear * a * smooth((yc - FADE0) / (FADE1 - FADE0));
        if (A <= 0.003) return;
        ctx.globalAlpha = A;
        if (m.ai) aiLine(m, yc, tb, j === hist.length - 1 ? pulse : 0); else userLine(m, yc);
        ctx.globalAlpha = 1;
      });
    }

    /* 내 말: 오른쪽 말풍선, 붙인 자료 칩도 같이 */
    function userLine(m, yc) {
      ctx.font = `500 15px ${FONT}`;
      const cw = m.job.at.reduce((s, a) => s + ctx.measureText(a).width + 30, 0);
      ctx.font = `500 19px ${FONT}`;
      const tw = ctx.measureText(m.job.q).width, w = (cw ? 10 + cw + 4 : 20) + tw + 20, x = bx + CW - w;
      rr(x, yc - UH / 2, w, UH, UH / 2); ctx.fillStyle = 'rgba(38,42,51,0.97)'; ctx.fill();
      let cx = x + 10;
      for (const a of m.job.at) cx = pill(cx, yc, a, 1) + 6;
      ctx.font = `500 19px ${FONT}`; ctx.fillStyle = `rgba(${INK},0.92)`;
      ctx.fillText(m.job.q, cw ? cx + 4 : x + 20, yc + 1);
    }

    /* AI 말: 왼쪽 줄. 생각하는 중(점 구) → 완료(✓), 또는 되묻기 */
    function aiLine(m, yc, tb, pulse) {
      const thinking = !m.ask && tb < m.doneAt;
      ctx.font = `500 20px ${FONT}`;
      const wt = ctx.measureText('생각하는 중…').width + 88 + 44;
      const wd = m.ask ? ctx.measureText(ASK).width + 88 : ctx.measureText(m.job.a).width + 88;
      const w = m.ask ? wd : wt + (wd - wt) * snap((tb - m.doneAt) / 0.28);
      rr(bx, yc - AH / 2, w, AH, AH / 2); ctx.fillStyle = 'rgba(23,26,32,0.96)'; ctx.fill();
      ctx.strokeStyle = pulse > 0 ? `rgba(${HOT},${0.25 + 0.4 * pulse})` : `rgba(${INK},0.07)`; ctx.lineWidth = 1; ctx.stroke();
      const ox = bx + 30, lx = ox + 28;
      if (thinking || m.ask) {
        if (pulse > 0) dot(ox, yc, 16 + 6 * pulse, HOT, 0.18 * pulse);
        orb(ox, yc, 12, tb * (thinking ? 2.4 : 0.6), 0.95, m.ask ? COOL : INK);
      } else {
        const ck = smooth((tb - m.doneAt) / 0.35);
        dot(ox, yc, 13, HOT, 0.16 * ck); ctx.strokeStyle = `rgba(${HOT},${ck})`; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(ox, yc, 13, 0, TAU); ctx.stroke();
        ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox - 5, yc + 0.5); ctx.lineTo(ox - 1.5, yc + 4); ctx.lineTo(ox + 5.5, yc - 3.5); ctx.stroke();
      }
      ctx.font = `500 20px ${FONT}`;
      if (thinking) {
        const label = '생각하는 중…', lw = ctx.measureText(label).width, enterAt = m.t0 - 0.35;
        const p = ((tb - enterAt) * 0.7) % 1.5 - 0.25, g = ctx.createLinearGradient(lx, 0, lx + lw, 0);
        g.addColorStop(0, `rgba(${SUB},1)`); g.addColorStop(clamp(p - 0.18), `rgba(${SUB},1)`);
        g.addColorStop(clamp(p), `rgba(${INK},1)`); g.addColorStop(clamp(p + 0.18), `rgba(${SUB},1)`); g.addColorStop(1, `rgba(${SUB},1)`);
        ctx.fillStyle = g; ctx.fillText(label, lx, yc + 1);
        ctx.font = `500 16px ${FONT}`; ctx.fillStyle = `rgba(${SUB},0.8)`; ctx.fillText(`${Math.floor(tb - enterAt) + 1}s`, lx + lw + 12, yc + 2);
      } else if (m.ask) {
        ctx.fillStyle = `rgba(${INK},0.95)`;
        ctx.fillText([...ASK].slice(0, Math.max(0, Math.floor((tb - m.t0 - 0.3) * ASK_CPS))).join(''), lx, yc + 1);
      } else {
        ctx.fillStyle = `rgba(${INK},${smooth((tb - m.doneAt) / 0.3)})`; ctx.fillText(m.job.a, lx, yc + 1);
      }
    }

    const still = Q.has('qa') || Q.has('hold') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stillAt = () => {   // AI가 되묻고 커서가 켜져 있는 순간
      let c = cycleAt(0);
      while (!c.ask) c = cycleAt(c.end + 0.01);
      const tb = c.c0 + 2.2; return tb - (tb % 1.05) + 0.2;
    };
    const drawStill = () => { lastT = null; beamA = 2.2; draw(40, stillAt()); };
    let raf = 0, last = 0, t = 0;
    const frame = now => { t += last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; draw(t); raf = requestAnimationFrame(frame); };
    const sync = () => {
      const on = slideEl.classList.contains('active');
      if (on && !raf) { t = 0; last = 0; lastT = null; raf = requestAnimationFrame(frame); }
      else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    size();
    addEventListener('resize', () => { size(); if (still) drawStill(); else if (!raf) draw(t); });
    if (still) (document.fonts ? document.fonts.ready : Promise.resolve()).then(drawStill);
    else new MutationObserver(sync).observe(slideEl, { attributes: true, attributeFilter: ['class'] });
  }

  /* 마지막 장 그림: 사람은 오케스트레이터에게만 말한다. 오케스트레이터는 맥락을 읽고, 역할에 맞는 에이전트 무리를 불러 나눠 맡긴다.
     무리가 일하는 동안 사람은 다음 일을 또 보내고, 오케스트레이터는 다른 무리를 부른다. 결과가 모이면 오케스트레이터가 확인을 부탁하고, 사람이 정한다.
     이 흐름이 끝없이 이어진다. 시간(t)만으로 그려서, 언제 들어와도 처음부터 다시 시작한다. */
  function swarm(cv, slideEl) {
    const W = 1160, H = 1000, CX = 575, CY = 330, TAU = Math.PI * 2;
    const ctx = cv.getContext('2d');
    const css = getComputedStyle(document.querySelector('.slide:not(.k)'));
    const rgb = name => { const h = css.getPropertyValue(name).trim(); return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(','); };
    const INK = rgb('--ink'), COOL = rgb('--cool'), HOT = rgb('--hot'), SUB = rgb('--sub'), BG = rgb('--bg');
    const VIO = '163,113,247', PINK = '247,120,186';
    const FONT = '"Pretendard Variable", sans-serif';
    const clamp = x => Math.max(0, Math.min(1, x));
    const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
    const snap = x => { x = clamp(x) - 1; return 1 + 2.2 * x * x * x + 1.2 * x * x; };
    const hash = n => { let x = Math.imul((n + 1) ^ 0x9E3779B9, 0x85EBCA6B); x ^= x >>> 13; x = Math.imul(x, 0xC2B2AE35); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };

    /* 맡기는 일: q 사람의 말, team 불려 나오는 에이전트, say 오케스트레이터의 확인 요청, ok 사람의 결정 */
    const JOBS = [
      { q: '신제품 출시, 준비해 줘', team: ['시장 조사', '경쟁사 비교', '가격 검토', '제안서', '홍보물', '출시 일정', '숫자 검증'], say: '출시 준비 끝. 가격만 확인해 주세요', ok: '좋아, 그대로 가자' },
      { q: '주문 앱도 만들어 줘', team: ['기획', '화면 설계', '개발', '테스트', '보안 점검', '사용 안내', '배포'], say: '앱 완성. 한번 눌러 봐 주세요', ok: '잘 되네, 공개하자' },
      { q: '고객 문의도 답해 줘', team: ['문의 분류', '답변 작성', '사실 확인', '말투 점검', '번역'], say: '답변 24건 준비됐어요. 보낼까요?', ok: '응, 보내 줘' },
      { q: '지난달 실적도 정리해 줘', team: ['매출', '비용', '재고', '지역별 비교', '그래프', '요약', '숫자 검증'], say: '보고서 끝. 3쪽만 봐 주세요', ok: '봤어, 이대로 올리자' },
      { q: '박람회 준비도 부탁해', team: ['장소 예약', '초대 명단', '초대장', '발표 자료', '부스 시안', '예산', '일정표'], say: '초대장 120통, 보내도 될까요?', ok: '명단 봤어, 보내자' },
      { q: '이 계약서도 봐 줘', team: ['조항 분석', '지난 계약', '위험 표시', '수정안', '요약'], say: '걸리는 조항 2개, 표시했어요', ok: '그건 내가 정할게' },
    ];
    /* 무리가 서는 자리: 왼쪽, 오른쪽, 위쪽 차례로 */
    const L = [[-232, -128], [-272, 0], [-232, 128], [-432, -92], [-432, 58], [-372, -232], [-372, 208]];
    const SEAT = [L, L.map(([x, y]) => [-x, y]), [[-98, -196], [98, -196], [0, -268], [-190, -272], [190, -272]]];
    const START = 1.4, STEP = 3.45, CPS = 14, READ = 0.95;
    const jobAt = n => {
      const j = JOBS[n % JOBS.length], ty = START + n * STEP, send = ty + [...j.q].length / CPS + 0.4, spawn = send + READ;
      const seat = SEAT[n % 3], ag = j.team.map((x, i) => { const t0 = spawn + i * 0.1; return { x, s: seat[i], t0, end: t0 + 1.9 + 3 * hash(n * 17 + i) }; });
      const say = Math.max(...ag.map(a => a.end)) + 1.25;
      return { n, j, ty, send, spawn, ag, say, ok: say + 1.5 };
    };
    const near = t => { const out = [], m = Math.floor((t - START) / STEP); for (let n = Math.max(0, m - 4); n <= m; n++) out.push(jobAt(n)); return out; };

    const field = Array.from({ length: 70 }, (_, i) => {
      const m = Math.pow(hash(i * 5 + 1), 3), c = hash(i * 5 + 2);
      return { r: 90 + 760 * Math.sqrt(hash(i * 5 + 3)), a: hash(i * 5 + 4) * TAU, A: 0.03 + 0.2 * m, lw: 0.6 + 0.8 * m, col: c < 0.72 ? INK : c < 0.93 ? COOL : SUB };
    });
    const ORB = Array.from({ length: 170 }, (_, i) => { const y = 1 - 2 * (i + 0.5) / 170, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [r * Math.cos(a), y, r * Math.sin(a)]; });

    const CW = 580, CH = 104, bx = CX - CW / 2, by = 858, BASE = by - 16, UH = 46, AH = 50, GAP = 12;
    const FADE0 = BASE - 222, FADE1 = BASE - 150;
    let k = 1, mask, foot;
    function size() {
      k = Math.min(2, Math.min(innerWidth / 1920, innerHeight / 1080) * (window.devicePixelRatio || 1));
      cv.width = Math.round(W * k); cv.height = Math.round(H * k);
      mask = ctx.createLinearGradient(0, 0, W, 0);
      mask.addColorStop(0, 'rgba(0,0,0,0)'); mask.addColorStop(0.1, 'rgba(0,0,0,0)'); mask.addColorStop(0.45, 'rgba(0,0,0,1)'); mask.addColorStop(1, 'rgba(0,0,0,1)');
      foot = ctx.createLinearGradient(0, H - 130, 0, H - 10); foot.addColorStop(0, 'rgba(0,0,0,1)'); foot.addColorStop(1, 'rgba(0,0,0,0)');   // 쪽번호 앞에서 사라진다
    }
    const dot = (x, y, r, c, a) => { ctx.fillStyle = `rgba(${c},${a})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
    const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
    const text = (s, x, y, size, wt, c, a, al = 'left') => { ctx.font = `${wt} ${size}px ${FONT}`; ctx.textAlign = al; ctx.fillStyle = `rgba(${c},${a})`; ctx.fillText(s, x, y); ctx.textAlign = 'left'; };
    const width = (s, size, wt) => { ctx.font = `${wt} ${size}px ${FONT}`; return ctx.measureText(s).width; };
    function check(x, y, r, a) {
      dot(x, y, r, HOT, 0.18 * a); ctx.strokeStyle = `rgba(${HOT},${a})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
      const q = r / 13; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 5 * q, y + 0.5 * q); ctx.lineTo(x - 1.5 * q, y + 4 * q); ctx.lineTo(x + 5.5 * q, y - 3.5 * q); ctx.stroke();
    }
    function orb(x, y, R, rot, A, col) {
      const cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(0.4), st = Math.sin(0.4);
      for (const [px, py, pz] of ORB) {
        const X = px * cr + pz * sr, Z = -px * sr + pz * cr, Y = py * ct - Z * st, d = (py * st + Z * ct + 1) / 2;
        dot(x + X * R, y + Y * R, R / 30 * (0.55 + 0.85 * d), col, A * (0.12 + 0.88 * d));
      }
    }
    /* 오케스트레이터와 에이전트를 잇는 살짝 휜 선 위의 한 점 */
    const along = (s, p) => {
      const ex = CX + s[0], ey = CY + s[1], mx = CX + s[0] * 0.5 - s[1] * 0.12, my = CY + s[1] * 0.5 + s[0] * 0.12, q = 1 - p;
      return [q * q * CX + 2 * q * p * mx + p * p * ex, q * q * CY + 2 * q * p * my + p * p * ey];
    };

    function draw(t) {
      ctx.setTransform(k, 0, 0, k, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.textBaseline = 'middle';
      const jobs = near(t), on = smooth(t / 1.4);

      for (const s of field) {
        const Ln = 1.3 * smooth(t / 6), head = s.a + 0.035 * t; if (Ln < 0.01) continue;
        const g = ctx.createConicGradient(head - Ln, CX, CY), e = Ln / TAU;
        g.addColorStop(0, `rgba(${s.col},0)`); g.addColorStop(e * 0.5, `rgba(${s.col},${s.A * on})`); g.addColorStop(e * 0.99, `rgba(${s.col},${s.A * on})`); g.addColorStop(e, `rgba(${s.col},0)`);
        ctx.strokeStyle = g; ctx.lineWidth = s.lw; ctx.beginPath(); ctx.arc(CX, CY, s.r, head - Ln, head); ctx.stroke();
      }
      ctx.globalCompositeOperation = 'destination-in'; ctx.fillStyle = mask; ctx.fillRect(0, 0, W, H); ctx.fillStyle = foot; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';

      /* 오케스트레이터가 받는 신호: 새 일이 들어오면 파랗게, 결과가 모이면 주황으로 */
      let hit = 0, warm = 0, busy = 0;
      for (const J of jobs) {
        hit = Math.max(hit, t >= J.send + 0.4 ? 1 - (t - J.send - 0.4) / 1.1 : 0);
        for (const a of J.ag) { const d = t - a.end - 0.55; if (d >= 0) warm = Math.max(warm, 1 - d / 0.7); if (t >= a.t0 && t < a.end) busy++; }
      }
      const halo = ctx.createRadialGradient(CX, CY, 0, CX, CY, 300);
      halo.addColorStop(0, `rgba(${COOL},${(0.1 + 0.1 * hit) * on})`); halo.addColorStop(1, `rgba(${COOL},0)`); ctx.fillStyle = halo; ctx.fillRect(CX - 300, CY - 300, 600, 600);

      /* 에이전트 무리: 선이 뻗고, 톡 나타나 일하고, 끝나면 결과가 오케스트레이터에게 날아온다 */
      const pills = [];
      for (const J of jobs) for (const a of J.ag) {
        if (t < a.t0) continue;
        const e = clamp((t - a.t0) / 0.4), out = 1 - smooth((t - J.say + 0.1) / 0.5); if (out <= 0) continue;
        const done = t >= a.end, p = snap(e);
        ctx.strokeStyle = `rgba(${done ? HOT : COOL},${(done ? 0.22 : 0.38) * out})`; ctx.lineWidth = 1.4; ctx.beginPath();
        for (let q = 0; q <= 14; q++) { const [x, y] = along(a.s, 0.14 + (Math.min(1, p) - 0.14) * q / 14); q ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
        if (!done) for (let q = 0; q < 2; q++) { const [x, y] = along(a.s, 0.14 + 0.72 * (((t - a.t0) * 0.9 + q / 2) % 1)); dot(x, y, 2.2, COOL, 0.85 * out * e); }
        const b = (t - a.end) / 0.6;
        if (b >= 0 && b < 1) for (let q = 0; q < 12; q++) { const [x, y] = along(a.s, 1 - smooth(Math.max(0, b - q * 0.022))); dot(x, y, 4.2 - q * 0.3, HOT, 0.95 * (1 - q / 12)); }
        pills.push([a, p, out, done, e]);
      }
      for (const [a, p, out, done, e] of pills) {
        const [x, y] = along(a.s, p), w = width(a.x, 21, 600) + 62, h = 44, pop = done ? 1 + 0.08 * (1 - smooth((t - a.end) / 0.3)) : 1;
        ctx.save(); ctx.translate(x, y); ctx.scale(pop * (0.6 + 0.4 * e), pop * (0.6 + 0.4 * e)); ctx.globalAlpha = out * smooth(e * 1.6);
        rr(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = 'rgba(21,24,31,0.98)'; ctx.fill(); ctx.strokeStyle = done ? `rgba(${HOT},0.75)` : `rgba(${COOL},0.5)`; ctx.lineWidth = 1.5; ctx.stroke();
        const ix = -w / 2 + 24;
        if (done) check(ix, 0, 11, 1);
        else { ctx.strokeStyle = `rgba(${INK},0.14)`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ix, 0, 9.5, 0, TAU); ctx.stroke(); ctx.strokeStyle = `rgba(${COOL},1)`; ctx.beginPath(); ctx.arc(ix, 0, 9.5, -TAU / 4, -TAU / 4 + TAU * clamp((t - a.t0) / (a.end - a.t0))); ctx.stroke(); }
        text(a.x, ix + 21, 1, 21, 600, INK, done ? 0.95 : 0.85); ctx.restore();
      }

      /* 오케스트레이터 */
      const R = 50 + 5 * hit + 3 * warm; dot(CX, CY, R + 20, BG, 0.8 * on); dot(CX, CY, R + 14, warm > hit ? HOT : COOL, (0.07 + 0.12 * Math.max(hit, warm)) * on);
      orb(CX, CY, R, t * (0.5 + 0.1 * Math.min(8, busy)) * 0.8, on, warm > hit ? HOT : COOL);
      let st = busy ? `${busy}명이 일하는 중` : '무엇이든 맡겨 주세요', at = -1;
      for (const J of jobs) for (const [t0, d, s] of [[J.send + 0.3, READ, '맥락을 읽는 중'], [J.spawn, 1.3, `${J.ag.length}명에게 나눠 맡기는 중`], [J.say - 0.8, 0.8, '결과를 확인하는 중']]) if (t >= t0 && t < t0 + d && t0 > at) { at = t0; st = s; }
      text('오케스트레이터', CX, CY + 92, 26, 700, INK, on, 'center'); text(st, CX, CY + 126, 22, 500, SUB, on, 'center');

      /* 대화: 사람과 오케스트레이터만 말한다. 보낸 말은 오케스트레이터에게 날아간다 */
      const msg = [];
      for (const J of jobs) { msg.push({ me: 1, x: J.j.q, t: J.send, go: 1 }, { x: J.j.say, t: J.say }, { me: 1, x: J.j.ok, t: J.ok, ok: 1 }); }
      const seen = msg.filter(m => t >= m.t).sort((a, b) => b.t - a.t).slice(0, 5); let off = 0;
      for (const m of seen) {
        const h = m.me ? UH : AH, e = snap((t - m.t) / 0.3), yc = BASE - off - h / 2 + 20 * (1 - e), A = clamp((t - m.t) / 0.15) * smooth((yc - FADE0) / (FADE1 - FADE0)); off += (h + GAP) * e;
        if (A <= 0.003) continue; ctx.globalAlpha = A;
        if (m.me) { const w = width(m.x, 21, 600) + 44; rr(bx + CW - w, yc - h / 2, w, h, h / 2); ctx.fillStyle = 'rgba(42,47,60,0.98)'; ctx.fill(); text(m.x, bx + CW - w + 22, yc + 1, 21, 600, INK, 0.95); }
        else { const w = width(m.x, 21, 600) + 80; rr(bx, yc - h / 2, w, h, h / 2); ctx.fillStyle = 'rgba(23,26,32,0.98)'; ctx.fill(); ctx.strokeStyle = `rgba(${HOT},${0.25 + 0.5 * (1 - smooth((t - m.t) / 1.6))})`; ctx.lineWidth = 1.4; ctx.stroke(); orb(bx + 30, yc, 13, t * 0.7, 0.95, COOL); text(m.x, bx + 56, yc + 1, 21, 600, INK, 0.97); }
        ctx.globalAlpha = 1;
      }
      for (const J of jobs) { const b = (t - J.send) / 0.45; if (b >= 0 && b < 1) for (let q = 0; q < 14; q++) { const p = smooth(Math.max(0, b - q * 0.025)), z = 1 - p; dot(z * z * (bx + CW - 90) + 2 * z * p * (CX + 230) + p * p * (CX + 48), z * z * (BASE - 24) + 2 * z * p * (CY + 190) + p * p * (CY + 40), 4.6 - q * 0.3, COOL, 0.9 * (1 - q / 14)); } }

      /* 입력창: 표지와 같은 모양 */
      ctx.save(); ctx.shadowColor = `rgba(0,0,0,${0.5 * on})`; ctx.shadowBlur = 24 * k; ctx.shadowOffsetY = 6 * k;
      const pg = ctx.createLinearGradient(0, by, 0, by + CH); pg.addColorStop(0, `rgba(30,33,41,${0.97 * on})`); pg.addColorStop(1, `rgba(${BG},${0.97 * on})`); rr(bx, by, CW, CH, 22); ctx.fillStyle = pg; ctx.fill(); ctx.restore();
      ctx.strokeStyle = `rgba(${INK},${0.1 * on})`; ctx.lineWidth = 1; rr(bx + 0.5, by + 0.5, CW - 1, CH - 1, 21.5); ctx.stroke();
      const g = ctx.createConicGradient(t * 0.9, CX, by + CH / 2);
      [[0, COOL, 0], [0.05, COOL, 1], [0.11, VIO, 1], [0.17, PINK, 1], [0.23, HOT, 0.85], [0.31, HOT, 0], [0.55, COOL, 0], [0.62, COOL, 0.35], [0.7, VIO, 0], [1, COOL, 0]].forEach(([p, c, a]) => g.addColorStop(p, `rgba(${c},${a})`));
      ctx.save(); rr(bx, by, CW, CH, 22); ctx.clip(); ctx.strokeStyle = g; for (const [lw, a] of [[2.4, 1], [10, 0.3], [26, 0.11]]) { ctx.globalAlpha = 0.75 * on * a; ctx.lineWidth = lw; rr(bx, by, CW, CH, 22); ctx.stroke(); } ctx.restore();
      const T = jobs.find(J => t >= J.ty && t < J.send), y1 = by + 36, y2 = by + 76, x0 = bx + 24;
      const typed = T ? [...T.j.q].slice(0, Math.floor((t - T.ty) * CPS)).join('') : '';
      if (typed) text(typed, x0, y1, 23, 600, INK, on); else text('무엇이든 맡겨 보세요', x0, y1, 23, 500, SUB, 0.55 * on);
      if (T || t % 1.05 < 0.6) { ctx.fillStyle = `rgba(${COOL},${0.9 * on})`; ctx.fillRect(x0 + (typed ? width(typed, 23, 600) + 3 : -3), y1 - 13, 2.5, 26); }
      const lab = `일하는 에이전트 ${busy}`, lw = width(lab, 17, 600) + 26; rr(x0 - 4, y2 - 15, lw, 30, 15); ctx.fillStyle = `rgba(${busy ? COOL : INK},${(busy ? 0.14 : 0.05) * on})`; ctx.fill(); text(lab, x0 + 9, y2 + 1, 17, 600, busy ? COOL : SUB, on);
      const sx = bx + CW - 36, sy = y2; ctx.beginPath(); ctx.arc(sx, sy, 17, 0, TAU); ctx.fillStyle = `rgba(${INK},${(typed ? 0.92 : 0.08) * on})`; ctx.fill();
      ctx.strokeStyle = typed ? `rgba(${BG},${on})` : `rgba(${SUB},${0.8 * on})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx, sy + 6); ctx.lineTo(sx, sy - 6); ctx.moveTo(sx - 5, sy - 1); ctx.lineTo(sx, sy - 6); ctx.lineTo(sx + 5, sy - 1); ctx.stroke();
    }

    const still = Q.has('qa') || Q.has('hold') || matchMedia('(prefers-reduced-motion: reduce)').matches, STILL = 10.3;
    let raf = 0, last = 0, t = 0;
    const frame = now => { t += last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; draw(t); raf = requestAnimationFrame(frame); };
    const sync = () => { const on = slideEl.classList.contains('active'); if (on && !raf) { t = 0; last = 0; raf = requestAnimationFrame(frame); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } };
    size();
    addEventListener('resize', () => { size(); if (still) draw(STILL); else if (!raf) draw(t); });
    if (still) (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => draw(STILL));
    else new MutationObserver(sync).observe(slideEl, { attributes: true, attributeFilter: ['class'] });
  }

  els.forEach(el => { const cv = el.querySelector('.cv-art canvas'); if (cv) (cv.parentNode.classList.contains('sw') ? swarm : bloom)(cv, el); });

  window.__deck = { go: (i, st) => show(i, st ?? 99, false), next, prev, get cur() { return cur; }, get step() { return step; }, N };

  const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  ready.then(() => {
    fitLines();
    const h = parseInt(location.hash.slice(1), 10);
    const s = parseInt(Q.get('s'), 10);
    const start = (h >= 1 && h <= N) ? h - 1 : (s >= 1 && s <= N ? s - 1 : 0);
    if (Q.has('step') || Q.has('hold')) show(start, Q.has('hold') ? 99 : +Q.get('step'), false);
    else show(start, 0, true);
  });
})();
