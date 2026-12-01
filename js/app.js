(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const today = new Date(); today.setHours(0,0,0,0);
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const parseYmd = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const WD = ['일','월','화','수','목','금','토'];
  const fmtDate = (d) => `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`;
  const fmtKo = (d) => `${d.getMonth()+1}월 ${d.getDate()}일 (${WD[d.getDay()]})`;
  let toastTimer;
  const toast = (m) => { const t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, 2400); };

  /* ---------- 예시 영화 (등록된 영화가 하나도 없을 때만 보임) ---------- */
  const EXAMPLES = [
    { id: 'm1', title: '서울 하이스트', en: 'SEOUL HEIST', rate: '15', genre: '범죄, 액션', run: 126, rel: -12, c: ['#1B2A4A', '#C0392B'], dir: '한도윤',
      syn: '은퇴를 앞둔 금고털이 전문가가 마지막으로 서울 한복판의 국제 경매장을 노린다. 완벽해 보이던 계획은 팀 안에 숨어든 내부 고발자 때문에 하룻밤 사이에 뒤틀리기 시작한다.',
      cast: [['강태준', '진혁'], ['오세린', '하나'], ['문재호', '박 반장']] },
    { id: 'm2', title: '심해의 문', en: 'THE ABYSS GATE', rate: '12', genre: 'SF, 어드벤처', run: 142, rel: -5, c: ['#05445E', '#189AB4'], dir: '서지안',
      syn: '수심 1만 미터 해구에서 정체불명의 구조물이 발견된다. 탐사대를 이끄는 해양학자 유진은 구조물 안에서 30년 전 실종된 아버지의 기록을 찾아낸다.',
      cast: [['윤하경', '유진'], ['박도현', '선장 민혁'], ['정아름', '엔지니어 소라']] },
    { id: 'm3', title: '별을 그리는 고양이', en: 'STAR PAINTER', rate: 'all', genre: '애니메이션, 가족', run: 96, rel: -8, c: ['#F49D1A', '#8E44AD'], dir: '김하늘',
      syn: '밤마다 지붕 위에서 별을 그리던 고양이 모모는 어느 날 하늘의 별이 하나씩 사라지는 것을 알아챈다.',
      cast: [['한소리', '모모 (목소리)'], ['장민재', '두부 (목소리)']] },
    { id: 'm5', title: '검은 겨울', en: 'BLACK WINTER', rate: '19', genre: '스릴러', run: 111, rel: -3, c: ['#111111', '#4A6670'], dir: '조현석',
      syn: '폭설로 고립된 산골 마을에서 연쇄 실종 사건이 일어난다. 휴가 중이던 형사 은수는 마을 사람 모두가 무언가를 숨기고 있다는 사실을 깨닫는다.',
      cast: [['차은수', '형사 은수'], ['임태성', '이장']] },
    { id: 'm7', title: '파도 위의 집', en: 'HOUSE ON THE WAVES', rate: '15', genre: '로맨스', run: 109, rel: 3, c: ['#3D5A80', '#EE6C4D'], dir: '안소희',
      syn: '제주 바닷가의 낡은 집을 고치러 온 건축가와 그 집에서 평생을 산 서퍼가 한 계절 동안 함께 집을 고치며 서로의 상처를 마주한다.',
      cast: [['진서준', '건축가 태오'], ['하윤슬', '서퍼 바다']] },
    { id: 'm8', title: '레드 시그널', en: 'RED SIGNAL', rate: '15', genre: '액션', run: 131, rel: 6, c: ['#2B0F0F', '#D62828'], dir: '마준혁',
      syn: '도심 전체의 신호 체계를 장악한 해커 집단이 24시간의 카운트다운을 시작한다.',
      cast: [['강태준', '관제 요원 도경'], ['신예린', '해커 제로']] }
  ].map(m => ({ ...m, example: true, date: ymd(addDays(today, m.rel)), cast: m.cast.map(([name, role]) => ({ name, role })), trailer: '' }));

  /* ---------- 콘서트 (data.js 의 SMO_CONCERTS) ---------- */
  const CONCERT_BASE = window.SMO_CONCERTS || [];
  let concertDocs = [], concertState = 'off', CONCERTS = [];
  const toLines = (v) => Array.isArray(v) ? v : (v ? String(v).split('\n') : []);
  function decorateConcert(c) {
    const dateObj = parseYmd(c.date) || today;
    const endObj = c.end ? parseYmd(c.end) : null;
    const d = Math.round((dateObj - today) / 86400000);
    const dEnd = endObj ? Math.round((endObj - today) / 86400000) : d;
    return { ...c, c: c.c || palette(c.id), dateObj, endObj, d, dEnd, tm: c.tm || '',
      lineup: toLines(c.lineup).map(x => typeof x === 'string' ? { name: x, role: '' } : x).filter(x => x && x.name),
      setlist: toLines(c.setlist).map(s => String(s).trim()).filter(Boolean),
      seats: toLines(c.seats).map(x => typeof x === 'string' ? { g: x, p: '' } : x).filter(x => x && x.g) };
  }
  function refreshConcerts() { CONCERTS = (concertState === 'ready' && concertDocs.length ? concertDocs : CONCERT_BASE).map(decorateConcert); }
  refreshConcerts();

  /* ---------- 상태 ---------- */
  let db = null, user = null, assets = null, myId = null, isOwner = false, isAdmin = false;
  let registered = [];            // db에 등록된 영화
  let movieState = 'loading';     // loading | ready | off
  let reviewDocs = [];
  let storeState = 'loading';     // loading | ready | slow | off | error
  let canWrite = true;

  function decorate(m) {
    const relDate = parseYmd(m.date) || today;
    const rel = Math.round((relDate - today) / 86400000);
    return { ...m, relDate, rel, c: m.c || palette(m.id) };
  }
  function palette(id) {
    const r = seeded(id); const h = Math.floor(r() * 360);
    return [`hsl(${h} 45% 14%)`, `hsl(${(h + 40) % 360} 60% 42%)`];
  }
  function allMovies() {
    if (movieState === 'ready' && registered.length) return registered.map(decorate);
    if (movieState === 'loading') return [];
    return EXAMPLES.map(decorate);
  }
  const showingExamples = () => movieState !== 'loading' && !(movieState === 'ready' && registered.length);
  const findMovie = (id) => allMovies().find(m => m.id === id);

  /* ---------- 이미지 ---------- */
  const rateLabel = (r) => r === 'all' ? '전체관람가' : r === '19' ? '청소년관람불가' : `${r}세 이상 관람가`;
  function seeded(s) { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296); }
  const posterSrc = (m) => m.poster || (m.posterId ? '/_blob/' + m.posterId : '') || (m.relDate ? tmdbPoster(m) : '');   // 직접 넣은 포스터 → 없으면 TMDB
  function frame(item, kind, n, opts = {}) {
    const src = opts.src || posterSrc(item);
    if (src) {
      // 이미지를 못 불러오면 검은 칸 대신 제목이 적힌 그라데이션이 보이도록 뒤에 깔아 둠
      const cc = item.c || palette(item.id);
      return `<div class="frame ${kind} ${opts.blur ? 'blur' : ''}" style="--p-bg:linear-gradient(160deg, ${cc[0]}, ${cc[1]})">${kind === 'poster' ? `<span class="fe">${esc(item.en || '')}</span><span class="ft">${esc(item.title)}</span>` : ''}<img src="${esc(src)}" alt="${kind === 'poster' ? esc(item.title) + ' 포스터' : ''}" loading="lazy" onerror="this.remove()"></div>`;
    }
    const r = seeded(item.id + n);
    const angle = Math.floor(r() * 360);
    const c = item.c || palette(item.id);
    const shapes = [0, 1, 2].map(() => { const s = 30 + r() * 80; return `<span class="shape" style="width:${s}%;aspect-ratio:1;left:${r() * 90 - 25}%;top:${r() * 80 - 20}%;background:${r() > .5 ? c[1] : 'rgba(255,255,255,.12)'}"></span>`; }).join('');
    const text = kind === 'poster' ? `<span class="fe">${esc(item.en || '')}</span><span class="ft">${esc(item.title)}</span>` : '';
    return `<div class="frame ${kind}" style="--p-bg:linear-gradient(${angle}deg, ${c[0]}, ${c[1]})">${shapes}${text}</div>`;
  }

  /* ---------- 유튜브 ---------- */
  function ytId(u) {
    try {
      const x = new URL(String(u).trim());
      const h = x.hostname.replace(/^(www|m|music)\./, '');
      let id = null;
      if (h === 'youtu.be') id = x.pathname.slice(1).split('/')[0];
      else if (h === 'youtube.com' || h === 'youtube-nocookie.com') {
        if (x.pathname === '/watch') id = x.searchParams.get('v');
        else { const m = x.pathname.match(/^\/(shorts|embed|live|v)\/([\w-]+)/); if (m) id = m[2]; }
      }
      return id && /^[\w-]{6,20}$/.test(id) ? id : null;
    } catch { return null; }
  }
  const ytUrl = (id) => 'https://www.youtube.com/watch?v=' + id;

  const avgOf = (id) => { const list = reviewsFor(id); return list.length ? (list.reduce((s, x) => s + x.rating, 0) / list.length) : null; };

  /* ---------- 페이지: 영화 목록 ---------- */
  function movieWork(m) {
    const avg = avgOf(m.id);
    const soon = m.rel > 0;
    const hn = hypeCount(m.id);
    const right = soon ? `D-${m.rel}${hn ? ` · 🍿 ${hn}` : ''}` :(avg ? `★ ${avg.toFixed(1)}` : (m.rel === 0 ? '오늘 개봉' : ''));
    return `<a class="work" href="#movie-${m.id}">${frame(m, 'poster', 1)}<div class="work-head"><span class="t fit" data-min="9">${esc(m.title)}</span><span class="muted">${right}</span></div></a>`;
  }
  function pageMovies() {
    const all = allMovies();
    const now = all.filter(m => m.rel <= 0).sort((a, b) => b.rel - a.rel);
    const soon = all.filter(m => m.rel > 0).sort((a, b) => a.rel - b.rel);
    const adminBar = isAdmin ? `<div class="admin-bar"><a class="link" href="#movie-new">+ 영화 등록</a></div>` : '';
    const exNote = showingExamples() ? (isAdmin ? ' 지금은 예시 영화가 보여요. 첫 영화를 등록하면 예시는 사라져요.' : ' 지금 보이는 영화는 예시예요.') : '';
    if (movieState === 'loading') return `<div class="intro"><h1>영화</h1><p>영화 목록을 불러오는 중이에요…</p></div>`;
    return `<div class="intro"><h1>영화 (${all.length})</h1><div><p>상영중인 영화와 개봉 예정작이에요. 포스터를 누르면 시놉시스, 예고편, 정보, 리뷰를 볼 수 있어요.${exNote}</p>${adminBar}</div></div>
      ${subNav('movies')}
      <div class="group-label" id="grp-now"><span>상영중</span><span>${now.length}</span></div>
      ${now.length ? `<div class="works">${now.map(movieWork).join('')}</div>` : `<div class="muted">상영중인 영화가 없어요.</div>`}
      <div class="group-label" id="grp-soon"><span>개봉 예정</span><span>${soon.length}</span></div>
      ${soon.length ? `<div class="works">${soon.map(movieWork).join('')}</div>` : `<div class="muted">개봉 예정인 영화가 없어요.</div>`}`;
  }

  /* ---------- 페이지: 영화 상세 ---------- */
  function trailerBlock(m) {
    const id = ytId(m.trailer);
    const bg = posterSrc(m) ? frame(m, 'still', 2, { blur: true }) : frame(m, 'still', 2);
    if (id) {
      return `<a class="trailer" href="${ytUrl(id)}" target="_blank" rel="noopener" aria-label="${esc(m.title)} 예고편 YouTube에서 보기">${bg}
        <span class="play"><b>▶</b><span>YouTube에서 예고편 보기 ↗</span></span></a>
        <div class="trailer-note muted">예고편은 YouTube 새 탭에서 재생돼요.</div>`;
    }
    const search = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(m.title + ' 예고편');
    return `<a class="trailer" href="${search}" target="_blank" rel="noopener" aria-label="${esc(m.title)} 예고편 YouTube에서 찾기">${bg}
        <span class="play"><b>▶</b><span>YouTube에서 예고편 찾기 ↗</span></span></a>
        <div class="trailer-note muted">${m.example ? '예시 영화라 실제 예고편은 없어요.' : (isAdmin ? '아직 예고편 주소가 없어서 YouTube 검색으로 연결돼요. 수정에서 예고편 주소를 넣어 주세요.' : '등록된 예고편이 없어서 YouTube 검색으로 연결돼요.')}</div>`;
  }

  function pageMovie(m) {
    const soon = m.rel > 0;
    const admin = isAdmin && !m.example ? `<div class="admin-bar"><a class="link" href="#edit-${m.id}">수정</a>
      ${confirmDelMovie === m.id ? `<span class="muted">이 영화와 포스터를 삭제할까요?</span><button class="link danger" data-movie-act="del-yes">삭제</button><button class="link" data-movie-act="del-no">취소</button>`
        : `<button class="link danger" data-movie-act="del">삭제</button>`}</div>` : '';
    const rowsHTML = `        <div class="r"><span>개봉일</span><span>${fmtDate(m.relDate)}${soon ? ` · D-${m.rel}` : ''}</span></div>
        ${m.genre ? `<div class="r"><span>장르</span><span>${esc(m.genre)}</span></div>` : ''}
        ${m.rate || m.run ? `<div class="r"><span>등급 / 시간</span><span>${m.rate ? rateLabel(m.rate) : ''}${m.rate && m.run ? ' · ' : ''}${m.run ? m.run + '분' : ''}</span></div>` : ''}
        ${m.dir ? `<div class="r"><span>감독</span><span>${esc(m.dir)}</span></div>` : ''}
        ${m.cast && m.cast.length ? `<div class="r"><span>출연</span><span class="list">${m.cast.map(c => `<span><span>${esc(c.name)}</span><span class="muted">${esc(c.role || '')}</span></span>`).join('')}</span></div>` : ''}
        ${perksOf(m).length ? `<div class="r"><span>특전</span>${perkRowHTML(m)}</div>` : ''}
        ${soon ? '' : `<div class="r"><span>예매</span><span class="links">
          <a class="link" href="https://www.cgv.co.kr/" target="_blank" rel="noopener">CGV ↗</a>
          <a class="link" href="https://www.lottecinema.co.kr/" target="_blank" rel="noopener">롯데시네마 ↗</a>
          <a class="link" href="https://www.megabox.co.kr/" target="_blank" rel="noopener">메가박스 ↗</a></span></div>`}
`;
    return `<div class="detail-top">
        <div><h1 class="fit" data-min="18">${esc(m.title)}</h1><div class="sub">${m.en ? esc(m.en) + ' · ' : ''}${soon ? `개봉 예정 D-${m.rel}` : '상영중'}${m.example ? ' · 예시' : ''}</div>${admin}${soon ? '<div id="hype-box"></div>' : '<div id="rating-box"></div>'}</div>
        <div class="detail-poster">${frame(m, 'poster', 1)}</div>
      </div>

      <div class="info-split">
          <div class="info-col"><div class="group-label"><span>정보</span><span>01</span></div><div class="rows rows-tight">${rowsHTML}</div></div>
          <div class="side-col">${m.stats ? `<div class="group-label"><span>예매 현황</span><span>📊</span></div>${statsHTML(m)}` : `<div class="group-label"><span>예고편</span><span>02</span></div>${trailerBlock(m)}`}</div>
        </div>   <!-- 왼쪽 정보 + 오른쪽 예매 현황(개봉 후 예매 정보가 생기면) · 없으면 예고편 -->

      <div class="tr-rv${!m.stats ? ' solo' : ''}">
        ${!m.stats ? '' : `<div class="tr-col"><div class="group-label"><span>예고편</span><span>02</span></div>${trailerBlock(m)}</div>`}
        <div class="rv-col"><div class="group-label"><span>리뷰</span><span>03</span></div>
          ${soon ? `<div class="note">리뷰는 개봉 후에 남길 수 있어요. 개봉을 기다린다면 위의 🍿 기대돼요를 눌러 주세요.</div>` : `<section id="review-summary"></section>`}</div>
      </div>

      <div class="group-label"><span>시놉시스</span><span>04</span></div>
      ${m.syn ? `<p class="syn-big">${esc(m.syn)}</p>` : `<div class="muted">등록된 시놉시스가 없어요.</div>`}
      <div class="section-gap"><a class="link muted" href="#movies">← 영화 목록</a></div>`;
  }

  /* ---------- 페이지: 리뷰 ---------- */
  function pageReviews(m) {
    return `<div class="detail-top">
        <div><div class="sub" style="margin:0 0 14px">리뷰</div><h1 class="fit" data-min="18">${esc(m.title)}</h1><div class="sub">${m.en ? esc(m.en) + ' · ' : ''}${fmtDate(m.relDate)} 개봉</div></div>
        <div class="detail-poster small">${frame(m, 'poster', 1)}</div>
      </div>
      <div class="group-label"><span>관람객 리뷰</span><span>👍 · 👎</span></div>
      ${m.rel > 0 ? `<div class="note">리뷰는 개봉 후에 남길 수 있어요.</div>` : `<section id="reviews"></section>`}
      <div class="section-gap"><a class="link muted" href="#movie-${m.id}">← 영화 정보로 돌아가기</a></div>`;
  }

  /* ---------- 페이지: 영화 등록 / 수정 (관리자) ---------- */
  const ed = { id: null, file: null, previewUrl: '', busy: false, msg: '', err: false };
  function pageEditor(m) {
    const v = m || { title: '', en: '', date: ymd(today), rate: '12', genre: '', run: '', dir: '', cast: [], syn: '', trailer: '' };
    const castText = (v.cast || []).map(c => c.role ? `${c.name} / ${c.role}` : c.name).join('\n');
    const previewItem = { id: v.id || 'new', title: v.title || '포스터', en: v.en, posterId: v.posterId };
    const preview = ed.previewUrl ? frame(previewItem, 'poster', 1, { src: ed.previewUrl }) : frame(previewItem, 'poster', 1);
    return `<div class="intro"><h1>${m ? '영화 수정' : '영화 등록'}</h1><p>포스터와 영화 정보를 입력해 주세요. 페이지 주인과 편집자만 볼 수 있는 화면이에요.</p></div>
      <form class="editor" id="movie-form" autocomplete="off">
        <div class="r"><label>포스터 이미지</label><div class="poster-pick"><div id="poster-preview">${preview}</div>
          <div><label class="file-btn">이미지 고르기<input type="file" id="f-poster" accept="image/png,image/jpeg,image/webp,image/gif"></label>
          <div class="hint">JPG, PNG, WEBP 파일, 20MB 이하. 세로 2:3 비율이 가장 잘 맞아요.${v.posterId ? '<br>새 이미지를 고르면 기존 포스터는 바뀌어요.' : ''}</div></div></div></div>
        <div class="r"><label class="req" for="f-title">제목</label><input type="text" id="f-title" maxlength="80" value="${esc(v.title)}" required></div>
        <div class="r"><label for="f-en">영문 제목</label><input type="text" id="f-en" maxlength="80" value="${esc(v.en)}"></div>
        <div class="r"><label class="req" for="f-date">개봉일</label><div><input type="date" id="f-date" value="${esc(v.date)}" required><div class="hint">오늘보다 뒤면 ‘개봉 예정’, 오늘이거나 지났으면 ‘상영중’에 나와요.</div></div></div>
        <div class="r"><label for="f-rate">등급 / 상영 시간</label><div class="two">
          <select id="f-rate">${[['','등급 미정'],['all','전체관람가'],['12','12세 이상'],['15','15세 이상'],['19','청소년관람불가']].map(([k,l]) => `<option value="${k}" ${(v.rate || '') === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
          <input type="number" id="f-run" min="1" max="600" placeholder="분" value="${esc(v.run)}"></div></div>
        <div class="r"><label for="f-genre">장르</label><input type="text" id="f-genre" maxlength="40" placeholder="예: 드라마, 스릴러" value="${esc(v.genre)}"></div>
        <div class="r"><label for="f-mood">분위기 태그</label><div><input type="text" id="f-mood" maxlength="80" placeholder="예: 긴장감, 반전" value="${esc((v.mood || []).join(', '))}"><div class="hint">추천에 쓰여요. 쉼표로 나눠 적어 주세요. 쓸 수 있는 태그: ${MOODS.join(', ')}</div></div></div>
        <div class="r"><label for="f-pitch">추천 한마디</label><div><input type="text" id="f-pitch" maxlength="140" placeholder="예: 〈엔드게임〉 이후 7년 만의 어벤져스 정식 후속작이에요." value="${esc(v.pitch || '')}"><div class="hint">추천 화면에서 이 영화를 왜 볼 만한지 알려 주는 배경 설명이에요.</div></div></div>
        <div class="r"><label for="f-dir">감독</label><input type="text" id="f-dir" maxlength="60" value="${esc(v.dir)}"></div>
        <div class="r"><label for="f-cast">출연</label><div><textarea id="f-cast" rows="4" placeholder="이름 / 배역&#10;예: 송강호 / 기택">${esc(castText)}</textarea><div class="hint">한 줄에 한 명씩, ‘이름 / 배역’으로 적어 주세요. 배역은 생략해도 돼요.</div></div></div>
        <div class="r"><label for="f-syn">시놉시스</label><textarea id="f-syn" rows="5" maxlength="1500">${esc(v.syn)}</textarea></div>
        <div class="r"><label for="f-trailer">예고편 (YouTube 주소)</label><div><input type="url" id="f-trailer" placeholder="https://www.youtube.com/watch?v=..." value="${esc(v.trailer)}"><div class="hint" id="trailer-hint">YouTube에서 예고편 영상을 열고 주소창의 주소나 ‘공유’ 링크를 붙여 넣어 주세요.</div></div></div>
        <div class="r"><label for="f-perks">특전</label><div><textarea id="f-perks" rows="3" maxlength="600" placeholder="예: 1주차 A3 포스터 (CGV)&#10;2주차 아트카드 (메가박스)">${esc(perksOf(v).map(p => p.text).join('\n'))}</textarea><div class="hint">한 줄에 하나씩 적어 주세요. 상단 메뉴의 ‘특전’에 표시돼요.</div></div></div>
        <div class="editor-actions">
          <span class="msg ${ed.err ? 'err' : ''}" id="ed-msg">${esc(ed.msg)}</span>
          <span style="display:flex;gap:14px;align-items:center"><a class="link muted" href="${m ? '#movie-' + m.id : '#movies'}">취소</a><button type="submit" class="submit" id="ed-submit">${m ? '변경 저장' : '영화 등록'}</button></span>
        </div>
      </form>`;
  }
  function editorMsg(text, err) { ed.msg = text; ed.err = !!err; const el = $('ed-msg'); if (el) { el.textContent = text; el.className = 'msg' + (err ? ' err' : ''); } }
  const newId = () => 'mv' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  async function saveMovie() {
    if (ed.busy) return;
    const title = $('f-title').value.trim();
    const date = $('f-date').value;
    const trailerRaw = $('f-trailer').value.trim();
    if (!title) return editorMsg('제목을 입력해 주세요.', true);
    if (!parseYmd(date)) return editorMsg('개봉일을 입력해 주세요.', true);
    const tid = trailerRaw ? ytId(trailerRaw) : null;
    if (trailerRaw && !tid) return editorMsg('예고편 주소를 확인해 주세요. YouTube 영상 주소만 넣을 수 있어요.', true);
    const cast = $('f-cast').value.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 30).map(l => { const [name, ...rest] = l.split(/\s*[\/|]\s*/); return { name: name.slice(0, 40), role: rest.join(' / ').slice(0, 60) }; });
    const existing = ed.id ? registered.find(x => x.id === ed.id) : null;
    const id = ed.id || newId();
    const body = {
      title, en: $('f-en').value.trim(), date, rate: $('f-rate').value, run: Math.max(0, parseInt($('f-run').value, 10) || 0) || '',
      genre: $('f-genre').value.trim(), dir: $('f-dir').value.trim(), cast, syn: $('f-syn').value.trim(),
      pitch: ($('f-pitch')?.value || '').trim().slice(0, 140),
      mood: [...new Set(($('f-mood')?.value || '').split(/[,·]+/).map(s => s.trim()).filter(s => MOODS.includes(s)))],
      trailer: tid ? ytUrl(tid) : '', perks: ($('f-perks')?.value || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 10).map(t => {
        const old = existing ? perksOf(existing).find(p => p.text === t) : null;   // 글을 그대로 두면 출처 링크·사진도 유지
        return old && (old.link || old.img) ? { text: t, link: old.link || '', img: old.img || '' } : t;
      }), posterId: existing?.posterId || '', createdAt: existing?.createdAt || Date.now(), updatedAt: Date.now()
    };
    ed.busy = true; $('ed-submit').disabled = true;
    let uploadedId = null;
    try {
      if (ed.file) {
        if (!assets) throw { code: 'no_assets' };
        editorMsg('포스터를 올리는 중이에요…');
        const res = await assets.upload(ed.file);
        uploadedId = res.id; body.posterId = res.id;
      }
      editorMsg('저장하는 중이에요…');
      await db.doc('movies/' + id).set(body);
      if (uploadedId && existing?.posterId && existing.posterId !== uploadedId) { try { await assets.delete(existing.posterId); } catch {} }
      toast(ed.id ? '영화 정보를 고쳤어요' : '영화를 등록했어요');
      resetEditor();
      location.hash = '#movie-' + id;
    } catch (e) {
      const c = e?.code;
      const msg = c === 'too_large' ? '이미지가 20MB보다 커요. 더 작은 파일을 골라 주세요.'
        : c === 'unsupported_type' ? 'JPG, PNG, WEBP, GIF 이미지만 올릴 수 있어요.'
        : c === 'quota_or_state' ? '저장 공간이 가득 찼어요. 쓰지 않는 영화를 지워 주세요.'
        : c === 'no_assets' || c === 'not_granted' ? '포스터를 올릴 권한이 없어요. 페이지 주인이나 편집자만 올릴 수 있어요.'
        : c === 'invalid_argument' ? '저장할 권한이 없어요. 페이지 주인이나 편집자만 영화를 등록할 수 있어요.'
        : '저장하지 못했어요. 잠시 후 다시 시도해 주세요.';
      editorMsg(msg, true);
      if (uploadedId) { try { await assets.delete(uploadedId); } catch {} }
    } finally { ed.busy = false; const b = $('ed-submit'); if (b) b.disabled = false; }
  }
  function resetEditor() { if (ed.previewUrl) URL.revokeObjectURL(ed.previewUrl); Object.assign(ed, { id: null, file: null, previewUrl: '', busy: false, msg: '', err: false }); }

  let confirmDelMovie = null;
  async function deleteMovie(id) {
    const m = registered.find(x => x.id === id); if (!m) return;
    try {
      await db.doc('movies/' + id).delete();
      if (m.posterId && assets) { try { await assets.delete(m.posterId); } catch {} }
      confirmDelMovie = null;
      toast('영화를 삭제했어요');
      location.hash = '#movies';
    } catch { toast('삭제하지 못했어요. 권한이 없거나 연결이 끊겼어요.'); }
  }

  /* ---------- 페이지: 콘서트 ---------- */
  function pageConcerts(region) {
    const all = [...CONCERTS].sort((a, b) => a.d - b.d);
    const list = region ? all.filter(c => regionOf(c) === region) : all;
    const adminBar = isAdmin ? `<div class="admin-bar"><a class="link" href="#concert-new">+ 공연 등록</a></div>` : '';
    const rn = region ? regionName(region) : '';
    return `<div class="intro"><h1>${rn ? `${esc(rn)} 공연` : '콘서트'} (${list.length})</h1><div><p>${rn ? `${esc(rn)}에서 열리는 공연이에요.` : '전국에서 열리는 공연이에요.'} 포스터를 누르면 출연진, 셋리스트, 좌석 배치도와 가격을 볼 수 있어요.</p>${adminBar}</div></div>
      ${concertNav('concerts')}
      ${regionChips(all, region || '')}
      <div class="group-label"><span>${rn ? esc(rn) + ' · ' : ''}다가오는 공연</span><span>${list.length}</span></div>
      ${list.length ? '' : `<div class="note">${esc(rn)}에서 열리는 공연이 아직 없어요. 다른 지역을 골라 보세요.</div>`}
      <div class="works">${list.map(c => `<a class="work" href="#concert-${c.id}">${frame(c, 'poster', 1)}<div class="work-head"><span class="t fit" data-min="9">${esc(c.title)}</span><span class="muted">${c.dateObj.getMonth() + 1}.${c.dateObj.getDate()} ${esc(c.city)}</span></div></a>`).join('')}</div>`;
  }
  const seatmapSrc = (c) => c.seatmapId ? '/_blob/' + c.seatmapId : (c.seatmap || '');
  const concertDday = (c) => c.d > 0 ? `D-${c.d}` : c.dEnd >= 0 ? '공연 중' : '지난 공연';
  function pageConcert(c) {
    const fromDb = concertState === 'ready' && concertDocs.some(x => x.id === c.id);
    const admin = isAdmin ? `<div class="admin-bar"><a class="link" href="#concert-edit-${c.id}">수정</a>
      ${fromDb ? (confirmDelMovie === c.id ? `<span class="muted">이 공연을 삭제할까요?</span><button class="link danger" data-concert-act="del-yes">삭제</button><button class="link" data-concert-act="del-no">취소</button>`
        : `<button class="link danger" data-concert-act="del">삭제</button>`) : ''}</div>` : '';
    const when = c.when || `${fmtKo(c.dateObj)}${c.tm ? ' ' + esc(c.tm) : ''}`;
    const sm = seatmapSrc(c);
    const pre = c.d > 0;
    const setNote = c.setNote || (pre ? '공연 전이라 대표곡과 지난 공연을 바탕으로 꾸린 예상 셋리스트예요. 실제 곡과 순서는 다를 수 있어요.' : '');
    return `<div class="detail-top">
        <div><h1 class="fit" data-min="18">${esc(c.title)}</h1><div class="sub">${c.en ? esc(c.en) + ' · ' : ''}${concertDday(c)}</div>${admin}</div>
        <div class="detail-poster">${frame(c, 'poster', 1)}</div>
      </div>

      <div class="group-label"><span>정보</span><span>01</span></div>
      <div class="rows">
        <div class="r"><span>일시</span><span>${esc(when)}</span></div>
        <div class="r"><span>장소</span><span>${esc(c.venue)}${c.city ? ', ' + esc(c.city) : ''}</span></div>
        ${c.genre ? `<div class="r"><span>장르</span><span>${esc(c.genre)}</span></div>` : ''}
        ${c.price ? `<div class="r"><span>가격</span><span>${esc(c.price)}</span></div>` : ''}
        ${c.desc ? `<div class="r"><span>소개</span><p>${esc(c.desc)}</p></div>` : ''}
        ${c.book || ytId(c.trailer || '') ? `<div class="r"><span>바로가기</span><span class="links">
          ${c.book ? `<a class="link" href="${esc(c.book)}" target="_blank" rel="noopener">${esc(c.bookName || '예매처')} ↗</a>` : ''}
          ${ytId(c.trailer || '') ? `<a class="link" href="${ytUrl(ytId(c.trailer))}" target="_blank" rel="noopener">예고편 YouTube ↗</a>` : ''}
          ${c.src ? `<a class="link muted" href="${esc(c.src)}" target="_blank" rel="noopener">정보 출처 ↗</a>` : ''}</span></div>` : ''}
      </div>

      <div class="group-label"><span>출연진</span><span>02</span></div>
      ${c.lineup.length ? `<div class="lineup">${c.lineup.map((p, i) => `<div class="lu"><span class="lu-n">${String(i + 1).padStart(2, '0')}</span><b>${esc(p.name)}</b>${p.role ? `<span class="muted">${esc(p.role)}</span>` : ''}</div>`).join('')}</div>` : `<div class="muted">등록된 출연진이 없어요.</div>`}

      <div class="group-label"><span>셋리스트</span><span>03</span></div>
      ${c.setlist.length ? `${setNote ? `<div class="note set-note">${pre ? '🎵 ' : ''}${esc(setNote)}</div>` : ''}<ol class="setlist">${c.setlist.map(s => `<li><span>${esc(s)}</span></li>`).join('')}</ol>` : `<div class="muted">아직 셋리스트가 없어요.</div>`}

      <div class="group-label"><span>좌석 배치도 · 좌석표</span><span>04</span></div>
      <div class="seat-wrap">
        <div class="seat-map">${sm ? `<button type="button" class="seat-img" data-zoom="${esc(sm)}" aria-label="좌석 배치도 크게 보기"><img src="${esc(sm)}" alt="${esc(c.venue)} 좌석 배치도" loading="lazy"><span>누르면 크게 보여요 ⤢</span></button>`
          : `<div class="seat-empty"><b>🏟️</b><span>${c.seatNote ? esc(c.seatNote) : `아직 배치도 이미지가 없어요.${isAdmin ? ' 수정에서 예매처의 좌석 배치도 이미지를 올려 주세요.' : ' 예매처 공연 페이지에서 확인할 수 있어요.'}`}</span></div>`}</div>
        <div class="seat-table">${c.seats.length ? `<table><thead><tr><th>좌석 등급</th><th>가격</th></tr></thead><tbody>${c.seats.map(s => `<tr><td>${esc(s.g)}${s.note ? `<span class="muted">${esc(s.note)}</span>` : ''}</td><td>${esc(s.p || '-')}</td></tr>`).join('')}</tbody></table>`
          : c.seatNote ? `<div class="note">${esc(c.price || '관람료')}는 ${c.book ? `<a class="link" href="${esc(c.book)}" target="_blank" rel="noopener">${esc(c.bookName || '예매처')} ↗</a>` : '예매처'}에서 확인해 주세요.</div>`
          : `<div class="note">등급별 가격은 아직 확인하지 못했어요. ${c.book ? `<a class="link" href="${esc(c.book)}" target="_blank" rel="noopener">${esc(c.bookName || '예매처')} ↗</a> 공지를 확인해 주세요.` : '예매처 공지를 확인해 주세요.'}</div>`}
          <div class="hint">가격은 예매 수수료를 뺀 금액이에요. 예매처 사정에 따라 바뀔 수 있어요.</div></div>
      </div>
      ${venueOf(c) ? `<a class="rv-cta venue-cta" href="#venue-${venueOf(c).id}"><span>🏟️ ${esc(venueOf(c).name)} 좌석 후기 보기 · 시야 · 음향 <b id="venue-link-n">${seatReviews(venueOf(c).id).length || ''}</b></span><span>→</span></a>` : ''}
      <div class="section-gap"><a class="link muted" href="#concerts">← 공연 목록</a></div>`;
  }

  /*VENUES-START*/
  /* ---------- 지역 ---------- */
  const REGIONS = [['seoul', '서울'], ['gyeonggi', '경기'], ['incheon', '인천'], ['gangwon', '강원'], ['daejeon', '대전'], ['sejong', '세종'], ['chungbuk', '충북'], ['chungnam', '충남'], ['gwangju', '광주'], ['jeonbuk', '전북'], ['jeonnam', '전남'], ['daegu', '대구'], ['gyeongbuk', '경북'], ['busan', '부산'], ['ulsan', '울산'], ['gyeongnam', '경남'], ['jeju', '제주']];
  const CITY_REGION = { '경기도': 'gyeonggi', '고양': 'gyeonggi', '일산': 'gyeonggi', '수원': 'gyeonggi', '성남': 'gyeonggi', '용인': 'gyeonggi', '부천': 'gyeonggi', '안산': 'gyeonggi', '파주': 'gyeonggi', '하남': 'gyeonggi', '송도': 'incheon', '영종': 'incheon',
    '강원특별': 'gangwon', '춘천': 'gangwon', '원주': 'gangwon', '강릉': 'gangwon', '충청북': 'chungbuk', '청주': 'chungbuk', '충주': 'chungbuk', '충청남': 'chungnam', '천안': 'chungnam', '아산': 'chungnam',
    '전북특별': 'jeonbuk', '전라북': 'jeonbuk', '전주': 'jeonbuk', '익산': 'jeonbuk', '군산': 'jeonbuk', '전라남': 'jeonnam', '여수': 'jeonnam', '순천': 'jeonnam', '목포': 'jeonnam',
    '경상북': 'gyeongbuk', '포항': 'gyeongbuk', '경주': 'gyeongbuk', '구미': 'gyeongbuk', '경상남': 'gyeongnam', '창원': 'gyeongnam', '김해': 'gyeongnam', '진주': 'gyeongnam', '제주특별': 'jeju', '서귀포': 'jeju' };
  const regionName = (code) => (REGIONS.find(r => r[0] === code) || [0, ''])[1];
  function regionOf(c) {
    const s = String(c.city || '');
    const hit = REGIONS.find(([, n]) => s.startsWith(n)); if (hit) return hit[0];
    const k = Object.keys(CITY_REGION).find(k => s.includes(k)); if (k) return CITY_REGION[k];
    const v = venueOf(c); return v ? v.region : '';
  }
  function regionChips(all, current, fly) {
    const cnt = (k) => all.filter(c => regionOf(c) === k).length;
    return `<nav class="region-chips${fly ? ' fly' : ''}" aria-label="지역">${fly ? '' : `<a href="#concerts"${!current ? ' aria-current="page"' : ''}>전국 <b>${all.length}</b></a>`}${REGIONS.map(([k, n]) => { const x = cnt(k); return `<a href="#concerts-r-${k}" class="${x ? '' : 'zero'}"${current === k ? ' aria-current="page"' : ''}>${n}${x ? ` <b>${x}</b>` : ''}</a>`; }).join('')}</nav>`;
  }
  const concertNav = (kind) => `<nav class="subnav" aria-label="콘서트 목록 종류">${[['concerts', '전체 공연'], ['venues', '공연장 · 좌석 후기']].map(([k, l]) => `<a href="#${k}"${k === kind ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>`;

  /* ---------- 공연장 · 좌석 후기 ---------- */
  const VENUES = [
    { id: 'kspo', name: 'KSPO DOME', sub: '올림픽체조경기장', region: 'seoul', place: '서울 송파구 올림픽공원', match: ['KSPO', '체조경기장'] },
    { id: 'olympichall', name: '올림픽홀', sub: '', region: 'seoul', place: '서울 송파구 올림픽공원', match: ['올림픽홀'] },
    { id: 'livearena', name: '티켓링크 라이브 아레나', sub: '옛 핸드볼경기장', region: 'seoul', place: '서울 송파구 올림픽공원', match: ['라이브 아레나', '핸드볼경기장'] },
    { id: 'jamsil', name: '잠실실내체육관', sub: '', region: 'seoul', place: '서울 송파구 잠실종합운동장', match: ['잠실실내'] },
    { id: 'gocheok', name: '고척스카이돔', sub: '', region: 'seoul', place: '서울 구로구', match: ['고척'] },
    { id: 'inspire', name: '인스파이어 아레나', sub: '', region: 'incheon', place: '인천 중구 영종도', match: ['인스파이어'] },
    { id: 'kintex', name: '킨텍스', sub: 'KINTEX', region: 'gyeonggi', place: '경기 고양시 일산서구', match: ['킨텍스', 'KINTEX'] },
    { id: 'bexco', name: '벡스코', sub: 'BEXCO', region: 'busan', place: '부산 해운대구', match: ['벡스코', 'BEXCO'] },
    { id: 'sohyang', name: '소향씨어터', sub: '', region: 'busan', place: '부산 해운대구 센텀시티', match: ['소향'] }
  ];
  const venueOf = (c) => VENUES.find(v => v.match.some(k => String(c.venue || '').includes(k))) || null;
  const FLOORS = ['플로어', '1층', '2층', '3층', '4층', '기타'];
  const SEAT_TAGS = ['무대 정면', '무대 측면', '돌출 무대 가까움', '전광판 잘 보임', '멀지만 잘 보임', '기둥·장비 가림', '소리 선명', '소리 울림', '스피커 가까움', '경사 가파름', '다리 공간 좁음', '출입 편함'];
  const SCORE = [['sight', '👀', '시야'], ['sound', '🔊', '음향'], ['comfort', '🪑', '편안함']];
  function seatReviews(venueId) {
    const out = [];
    reviewDocs.forEach(d => Object.entries(d.seats || {}).forEach(([rid, r]) => { if (r && r.v === venueId && r.sight) out.push({ uid: d.uid, rid, ...r }); }));
    return out.sort((a, b) => (b.at || 0) - (a.at || 0));
  }
  const avg3 = (list) => { const n = list.length; const f = (k) => n ? list.reduce((s, x) => s + (+x[k] || 0), 0) / n : 0; return { n, sight: f('sight'), sound: f('sound'), comfort: f('comfort') }; };
  const secKey = (r) => (r.fl || '기타') + (r.sec ? ` ${r.sec}구역` : '');
  const secLabel = (r) => secKey(r) + (r.row ? ` ${r.row}열` : '');
  const seatFid = (rid) => 'seat-' + rid;
  const miniStars = (n) => `<span class="mini-stars" aria-label="${n}점">${'★'.repeat(n)}<span class="off">${'★'.repeat(5 - n)}</span></span>`;
  const vs = { id: null, fl: '', sec: '', sort: 'new', open: null, cmText: '', confirmDel: null, busy: false, msg: '', err: false, f: null };
  const blankSeatForm = () => ({ fl: '', sec: '', row: '', show: '', sight: 0, sound: 0, comfort: 0, tags: [], text: '' });

  function pageVenues() {
    const cards = VENUES.map(v => {
      const list = seatReviews(v.id); const a = avg3(list);
      const shows = CONCERTS.filter(c => venueOf(c) === v && c.dEnd >= 0).length;
      return `<a class="venue-card" href="#venue-${v.id}">
        <span class="vc-top"><span class="muted">${esc(regionName(v.region))}</span>${shows ? `<span class="vc-live">공연 ${shows}</span>` : ''}</span>
        <b class="fit" data-min="12">${esc(v.name)}</b><span class="muted vc-place">${esc(v.place)}</span>
        <span class="vc-scores">${a.n ? SCORE.map(([k, e]) => `<span>${e} ${a[k].toFixed(1)}</span>`).join('') + `<span class="muted">후기 ${a.n}</span>` : '<span class="muted">아직 좌석 후기가 없어요</span>'}</span></a>`;
    }).join('');
    return `${listIntro('공연장', '공연장별 좌석 후기예요. 다녀온 공연의 구역과 열을 고르고 👀 시야, 🔊 음향, 🪑 편안함을 남기면 구역마다 평균이 모여요.', VENUES.length)}${concertNav('venues')}<div class="list-gap"></div><div class="venue-grid">${cards}</div>`;
  }
  function pageVenue(v) {
    const shows = CONCERTS.filter(c => venueOf(c) === v).sort((a, b) => a.d - b.d);
    return `<div class="intro venue-head"><div><div class="sub" style="margin:0 0 10px">공연장 · ${esc(regionName(v.region))}</div><h1 class="fit" data-min="18">${esc(v.name)}</h1>
        <p class="muted">${v.sub ? esc(v.sub) + ' · ' : ''}${esc(v.place)}</p></div>
        ${shows.length ? `<div class="venue-shows"><span class="muted">이 공연장의 공연</span>${shows.map(c => `<a class="link" href="#concert-${c.id}">${esc(cut(c.title, 26))} <span class="muted">${shortDate(c.dateObj)}</span></a>`).join('')}</div>` : ''}</div>
      ${concertNav('venues')}
      <div id="venue-stats"></div>
      <div class="group-label"><span>좌석 후기 쓰기</span><span>✍️</span></div>
      <div id="venue-form"></div>
      <div class="group-label" id="venue-rv-label"><span>좌석 후기</span><span id="vr-count"></span></div>
      <div id="venue-reviews"></div>
      <div class="section-gap"><a class="link muted" href="#venues">← 공연장 목록</a></div>`;
  }
  function venueStatsHTML(v) {
    const all = seatReviews(v.id); const a = avg3(all);
    if (storeState === 'loading') return `<div class="note">좌석 후기를 불러오는 중…</div>`;
    if (!a.n) return `<div class="venue-score empty"><div class="note">아직 좌석 후기가 없어요. 이 공연장에 다녀왔다면 첫 후기를 남겨 주세요.</div></div>`;
    const groups = {};
    all.forEach(r => { const k = secKey(r); (groups[k] = groups[k] || []).push(r); });
    const rows = Object.entries(groups).map(([k, list]) => ({ k, ...avg3(list) })).sort((x, y) => y.n - x.n || y.sight - x.sight);
    const top = (key) => rows.filter(r => r.n).sort((x, y) => y[key] - x[key] || y.n - x.n).slice(0, 3);
    return `<div class="venue-score">${SCORE.map(([k, e, l]) => `<div class="vs-card"><span class="muted">${e} ${l}</span><b>${a[k].toFixed(1)}</b><span class="vs-bar"><i style="width:${a[k] / 5 * 100}%"></i></span></div>`).join('')}
        <div class="vs-card"><span class="muted">💬 좌석 후기</span><b>${a.n}</b><span class="muted">${rows.length}개 구역</span></div></div>
      ${rows.length > 1 ? `<div class="venue-top">${[['sight', '👀 시야 좋은 구역'], ['sound', '🔊 음향 좋은 구역']].map(([k, l]) => `<div><span class="muted">${l}</span><ol>${top(k).map(r => `<li><button type="button" class="link" data-seat-sec="${esc(r.k)}">${esc(r.k)}</button><span class="muted">${r[k].toFixed(1)}</span></li>`).join('')}</ol></div>`).join('')}</div>` : ''}
      <div class="sec-table"><table><thead><tr><th>구역</th>${SCORE.map(([, e, l]) => `<th title="${l}">${e}</th>`).join('')}<th>후기</th></tr></thead><tbody>
        ${rows.map(r => `<tr class="${vs.sec === r.k ? 'on' : ''}"><td><button type="button" class="link" data-seat-sec="${esc(r.k)}">${esc(r.k)}</button></td>${SCORE.map(([k]) => `<td>${r[k].toFixed(1)}</td>`).join('')}<td>${r.n}</td></tr>`).join('')}
      </tbody></table><div class="hint">구역을 누르면 그 구역 후기만 볼 수 있어요.</div></div>`;
  }
  function seatFormHTML(v) {
    const can = myId && canWrite && storeState === 'ready';
    if (!can) return `<div class="note">${storeState === 'loading' ? '불러오는 중…' : (storeState === 'off' || !myId) ? '로그인하면 좌석 후기를 남길 수 있어요.' : storeState === 'error' ? '후기를 불러오지 못했어요. 페이지를 다시 열어 주세요.' : '후기를 남길 권한이 없어요.'}</div>`;
    const f = vs.f;
    const shows = CONCERTS.filter(c => venueOf(c) === v);
    return `<form class="seat-form" id="seat-form" autocomplete="off">
      <div class="sf-row three">
        <label><span>층</span><select id="sf-fl"><option value="">고르기</option>${FLOORS.map(x => `<option ${f.fl === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
        <label><span>구역</span><input type="text" id="sf-sec" maxlength="12" placeholder="예: 15, A" value="${esc(f.sec)}"></label>
        <label><span>열 (선택)</span><input type="text" id="sf-row" maxlength="8" placeholder="예: 5" value="${esc(f.row)}"></label>
      </div>
      <label class="sf-row"><span>본 공연</span><input type="text" id="sf-show" list="sf-shows" maxlength="60" placeholder="예: DAY6 콘서트 (목록에서 고르거나 직접 적기)" value="${esc(f.show)}">
        <datalist id="sf-shows">${shows.map(c => `<option value="${esc(c.title)}">`).join('')}</datalist></label>
      <div class="sf-scores">${SCORE.map(([k, e, l]) => `<div class="sf-score"><span>${e} ${l}</span><span class="stars" role="radiogroup" aria-label="${l} 점수">${[1, 2, 3, 4, 5].map(n => `<button type="button" role="radio" aria-checked="${f[k] === n}" aria-label="${l} ${n}점" data-seat-star="${k}|${n}" class="${n <= f[k] ? 'on' : ''}">★</button>`).join('')}</span></div>`).join('')}</div>
      <div class="sf-row"><span>이런 자리였어요 (여러 개 고르기)</span><div class="tag-pick">${SEAT_TAGS.map(t => `<button type="button" class="tag-btn" data-seat-tag="${esc(t)}" aria-pressed="${f.tags.includes(t)}">${esc(t)}</button>`).join('')}</div></div>
      <label class="sf-row"><span>후기</span><textarea id="sf-text" rows="4" maxlength="1000" placeholder="무대가 어떻게 보였는지, 소리는 어땠는지, 다음에 이 자리를 고를지 적어 주세요.">${esc(f.text)}</textarea></label>
      <div class="editor-actions"><span class="msg ${vs.err ? 'err' : ''}" id="sf-msg">${esc(vs.msg)}</span><button type="submit" class="submit" id="sf-submit">후기 올리기</button></div>
    </form>`;
  }
  function seatCardHTML(r) {
    const fid = seatFid(r.rid);
    const likes = likeCount(r.uid, fid), liked = !!myLikes()[likeKey(r.uid, fid)];
    const cms = commentsFor(r.uid, fid);
    const mine = r.uid === myId;
    const can = myId && canWrite && storeState === 'ready';
    const key = r.uid + '|' + r.rid;
    const open = vs.open === key;
    return `<article class="seat-rv">
      <div class="sr-head"><b>${esc(secLabel(r))}</b>${r.show ? `<span class="muted">· ${esc(r.show)}</span>` : ''}</div>
      <div class="sr-scores">${SCORE.map(([k, e, l]) => `<span>${e} ${l} ${miniStars(+r[k] || 0)}</span>`).join('')}</div>
      ${(r.tags || []).length ? `<div class="sr-tags">${r.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
      ${r.text ? `<p>${esc(r.text)}</p>` : ''}
      <div class="sr-foot"><span class="muted"><span data-name="${esc(r.uid)}">관람객</span> · ${r.at ? fmtDate(new Date(r.at)) : ''}</span>
        <span class="sr-acts">
          <button type="button" class="like-btn" data-seat-like="${esc(key)}" aria-pressed="${liked}" ${!can || mine ? 'disabled' : ''} title="${mine ? '내 후기에는 공감할 수 없어요' : '공감'}">♥ 공감 ${likes}</button>
          <button type="button" class="like-btn" data-seat-cm="${esc(key)}" aria-expanded="${open}">💬 댓글 ${cms.length}</button>
          ${mine ? (vs.confirmDel === r.rid ? `<span class="muted">삭제할까요?</span><button type="button" class="link danger" data-seat-del="${esc(r.rid)}">삭제</button><button type="button" class="link" data-seat-del="">취소</button>` : `<button type="button" class="link danger" data-seat-delask="${esc(r.rid)}">삭제</button>`) : ''}
        </span></div>
      ${open ? `<div class="sr-cms">${cms.map(c => `<div class="sr-cm"><span><b data-name="${esc(c.by)}">관람객</b> ${esc(c.text)}</span><span class="muted">${fmtDate(new Date(c.at))}${c.by === myId ? ` <button type="button" class="link danger" data-seat-cmdel="${esc(c.key)}">삭제</button>` : ''}</span></div>`).join('') || '<div class="muted">아직 댓글이 없어요.</div>'}
        ${can ? `<form class="sr-cm-form" id="seat-cm-form" data-key="${esc(key)}"><input type="text" id="seat-cm-text" maxlength="300" placeholder="댓글 달기" value="${esc(vs.cmText)}"><button type="submit" class="submit">등록</button></form>` : ''}</div>` : ''}
    </article>`;
  }
  function venueReviewsHTML(v) {
    let list = seatReviews(v.id);
    if (!list.length) return storeState === 'loading' ? '' : `<div class="muted">아직 올라온 좌석 후기가 없어요.</div>`;
    const floors = FLOORS.filter(f => list.some(r => (r.fl || '기타') === f));
    if (vs.fl) list = list.filter(r => (r.fl || '기타') === vs.fl);
    if (vs.sec) list = list.filter(r => secKey(r) === vs.sec);
    if (vs.sort === 'likes') list = [...list].sort((a, b) => likeCount(b.uid, seatFid(b.rid)) - likeCount(a.uid, seatFid(a.rid)) || (b.at || 0) - (a.at || 0));
    const chip = (attr, val, label, on) => `<button type="button" class="tag-btn" ${attr}="${esc(val)}" aria-pressed="${on}">${esc(label)}</button>`;
    return `<div class="sr-filter"><div class="tag-pick">${chip('data-seat-fl', '', '전체', !vs.fl && !vs.sec)}${floors.map(f => chip('data-seat-fl', f, f, vs.fl === f && !vs.sec)).join('')}${vs.sec ? chip('data-seat-sec', '', vs.sec + ' ✕', true) : ''}</div>
        <div class="sr-sort">${[['new', '최신순'], ['likes', '공감순']].map(([k, l]) => `<button type="button" class="link${vs.sort === k ? '' : ' muted'}" data-seat-sort="${k}">${l}</button>`).join('')}</div></div>
      ${list.length ? list.map(seatCardHTML).join('') : '<div class="muted">조건에 맞는 후기가 없어요.</div>'}`;
  }
  function renderVenueLive() {
    const r = currentRoute(); if (r.view !== 'venue') return;
    const v = VENUES.find(x => x.id === r.id); if (!v) return;
    const cmFocus = document.activeElement?.id === 'seat-cm-text';
    if ($('seat-cm-text')) vs.cmText = $('seat-cm-text').value;
    const st = $('venue-stats'); if (st) st.innerHTML = venueStatsHTML(v);
    const rv = $('venue-reviews'); if (rv) rv.innerHTML = venueReviewsHTML(v);
    const n = $('vr-count'); if (n) n.textContent = seatReviews(v.id).length || '';
    if (cmFocus && $('seat-cm-text')) { const i = $('seat-cm-text'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
    fillNames([...new Set([...document.querySelectorAll('#venue-reviews [data-name]')].map(e => e.dataset.name))]);
  }
  function renderSeatForm() {
    const r = currentRoute(); const v = VENUES.find(x => x.id === r.id); const box = $('venue-form');
    if (box && v) box.innerHTML = seatFormHTML(v);
  }
  function syncSeatForm() {
    if (!vs.f) return;
    const g = (id) => $(id)?.value ?? null;
    [['fl', 'sf-fl'], ['sec', 'sf-sec'], ['row', 'sf-row'], ['show', 'sf-show'], ['text', 'sf-text']].forEach(([k, id]) => { const x = g(id); if (x !== null) vs.f[k] = x; });
  }
  function seatMsg(t, err) { vs.msg = t; vs.err = !!err; const el = $('sf-msg'); if (el) { el.textContent = t; el.className = 'msg' + (err ? ' err' : ''); } }
  async function saveSeat(v) {
    if (vs.busy) return;
    syncSeatForm();
    const f = vs.f;
    if (!f.fl) return seatMsg('층을 골라 주세요.', true);
    if (!f.sight || !f.sound || !f.comfort) return seatMsg('👀 시야, 🔊 음향, 🪑 편안함 별점을 모두 매겨 주세요.', true);
    const seats = { ...(myDoc().seats || {}) };
    if (Object.keys(seats).length >= 100) return seatMsg('좌석 후기는 한 사람당 100개까지 남길 수 있어요.', true);
    const rid = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    seats[rid] = { v: v.id, fl: f.fl, sec: f.sec.trim().replace(/\s*구역$/, '').slice(0, 12), row: f.row.trim().replace(/\s*열$/, '').slice(0, 8), show: f.show.trim().slice(0, 60),
      sight: f.sight, sound: f.sound, comfort: f.comfort, tags: f.tags.filter(t => SEAT_TAGS.includes(t)), text: f.text.trim().slice(0, 1000), at: Date.now() };
    const patch = { seats };
    try { if (typeof useNick !== 'undefined' && useNick && !myDoc().nick && typeof savedNick === 'function' && savedNick()) patch.nick = savedNick().slice(0, 20); } catch {}
    vs.busy = true; $('sf-submit').disabled = true; seatMsg('올리는 중이에요…');
    try {
      await saveMyDoc(patch);
      vs.f = blankSeatForm(); vs.msg = ''; vs.err = false; vs.fl = ''; vs.sec = '';
      toast('좌석 후기를 올렸어요'); renderSeatForm(); renderVenueLive();
      $('venue-rv-label')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (e) { seatMsg(e?.code === 'quota_exceeded' ? '저장 공간이 가득 찼어요.' : '저장하지 못했어요. 잠시 후 다시 시도해 주세요.', true); }
    finally { vs.busy = false; const b = $('sf-submit'); if (b) b.disabled = false; }
  }
  async function seatClick(e) {
    const t = (sel) => e.target.closest(sel);
    let b;
    if ((b = t('[data-seat-star]'))) {
      const [k, n] = b.dataset.seatStar.split('|'); vs.f[k] = +n;
      b.parentElement.querySelectorAll('button').forEach((x, i) => { x.classList.toggle('on', i < +n); x.setAttribute('aria-checked', String(i + 1 === +n)); });
      return true;
    }
    if ((b = t('[data-seat-tag]'))) {
      const tag = b.dataset.seatTag; const on = vs.f.tags.includes(tag);
      vs.f.tags = on ? vs.f.tags.filter(x => x !== tag) : [...vs.f.tags, tag]; b.setAttribute('aria-pressed', String(!on));
      return true;
    }
    if ((b = t('[data-seat-fl]'))) { vs.fl = b.dataset.seatFl; vs.sec = ''; renderVenueLive(); return true; }
    if ((b = t('[data-seat-sec]'))) { vs.sec = vs.sec === b.dataset.seatSec ? '' : b.dataset.seatSec; vs.fl = ''; renderVenueLive(); if (vs.sec) $('venue-rv-label')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return true; }
    if ((b = t('[data-seat-sort]'))) { vs.sort = b.dataset.seatSort; renderVenueLive(); return true; }
    if ((b = t('[data-seat-cm]'))) { vs.open = vs.open === b.dataset.seatCm ? null : b.dataset.seatCm; vs.cmText = ''; renderVenueLive(); if (vs.open) $('seat-cm-text')?.focus(); return true; }
    if ((b = t('[data-seat-delask]'))) { vs.confirmDel = b.dataset.seatDelask; renderVenueLive(); return true; }
    if ((b = t('[data-seat-del]'))) {
      const rid = b.dataset.seatDel; vs.confirmDel = null;
      if (!rid) { renderVenueLive(); return true; }
      const seats = { ...(myDoc().seats || {}) }; delete seats[rid];
      try { await saveMyDoc({ seats }); toast('좌석 후기를 삭제했어요'); } catch { toast('삭제하지 못했어요.'); renderVenueLive(); }
      return true;
    }
    if ((b = t('[data-seat-like]'))) {
      const [uid, rid] = b.dataset.seatLike.split('|'); const k = likeKey(uid, seatFid(rid));
      const likes = { ...myLikes() }; if (likes[k]) delete likes[k]; else likes[k] = true;
      try { await saveMyDoc({ likes }); } catch { toast('공감하지 못했어요.'); }
      return true;
    }
    if ((b = t('[data-seat-cmdel]'))) {
      const comments = { ...(myDoc().comments || {}) }; delete comments[b.dataset.seatCmdel];
      try { await saveMyDoc({ comments }); toast('댓글을 삭제했어요'); } catch { toast('삭제하지 못했어요.'); }
      return true;
    }
    return false;
  }
  async function seatCommentSubmit(formEl) {
    const input = $('seat-cm-text'); const text = (input?.value || '').trim(); if (!text) return;
    const [uid, rid] = formEl.dataset.key.split('|');
    const cid = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const comments = { ...(myDoc().comments || {}), [uid + '~' + seatFid(rid) + '~' + cid]: { text: text.slice(0, 300), at: Date.now() } };
    try { vs.cmText = ''; input.value = ''; await saveMyDoc({ comments }); } catch { vs.cmText = text; toast('댓글을 올리지 못했어요.'); renderVenueLive(); }
  }
  /*VENUES-END*/

  /*CX-START*/
  /* ---------- 🎟️ 취소표 줍기: 매진 회차의 취소표를 기다리는 사람 ↔ 취소표를 내놓는 사람 ---------- */
  // 각 사람의 reviews/<id> 문서 안 cx 맵에 저장해요.  w… = 기다리기 { t:'w', mv, th, d, tm, z, n, front, at }   d… = 취소표 { t:'d', mv, th, d, tm, seats[], at }
  const CX_THEATERS = ['CGV 대연', 'CGV 서면', 'CGV 서면삼정타워', 'CGV 센텀시티', 'CGV 해운대', 'CGV 남포', 'CGV 동래', 'CGV 아시아드', 'CGV 하단아트몰링', 'CGV 화명'];
  const CX_ROWS = 'ABCDEFGHIJKLM'.split(''), CX_COLS = 16, CX_AISLE = [4, 12];   // 4|5, 12|13 사이가 통로 (표준 상영관)
  const CX_ZONES = [['mid', '🎯', '명당', 'E~J열 가운데'], ['back', '🛋️', '뒤쪽', 'K열부터 끝까지'], ['aisle', '🚶', '통로석', '통로 바로 옆'], ['any', '👌', '어디든', '앞쪽만 빼고 아무 자리']];
  const cxZoneLabel = (z) => { const x = CX_ZONES.find(q => q[0] === z); return x ? `${x[1]} ${x[2]}` : ''; };
  const seatRC = (s) => { const m = String(s).trim().toUpperCase().match(/^([A-Z])\s*-?\s*(\d{1,2})$/); return m ? { r: CX_ROWS.indexOf(m[1]), c: +m[2] } : null; };
  const isAisleSeat = (c) => [4, 5, 12, 13].includes(c);
  function seatZones(rc) {
    const z = [];
    if (rc.r >= 4 && rc.r <= 9 && rc.c >= 5 && rc.c <= 12) z.push('mid');
    if (rc.r >= 10) z.push('back');
    if (isAisleSeat(rc.c)) z.push('aisle');
    return z;
  }
  function seatFits(rc, w) {
    if (!rc || rc.r < 0 || rc.c < 1 || rc.c > CX_COLS) return false;
    if (rc.r <= 3) return !!w.front && (w.z === 'any' || (w.z === 'aisle' && isAisleSeat(rc.c)));   // 앞쪽(A~D)은 '앞쪽도 괜찮아요'일 때만
    return w.z === 'any' || seatZones(rc).includes(w.z);
  }
  function seatsFit(seats, w) {
    const rcs = (seats || []).map(seatRC).filter(Boolean);
    if (+w.n === 2) return rcs.some(a => rcs.some(b => b.r === a.r && b.c === a.c + 1 && !CX_AISLE.includes(a.c) && seatFits(a, w) && seatFits(b, w)));   // 통로를 사이에 두지 않은 나란한 두 자리
    return rcs.some(x => seatFits(x, w));
  }
  // 구역판: 상영관을 비율로 나눠요. 100석 넘으면 앞·중간·뒤 × 왼쪽·가운데·오른쪽 9칸, 61~89석은 앞·중간·뒤 3칸, 60석 이하는 앞·뒤 2칸
  function cxLayout(total) {
    if (total && total <= 60) return { rows: ['f', 'b'], cols: ['c'] };
    if (total && total < 90) return { rows: ['f', 'm', 'b'], cols: ['c'] };
    return { rows: ['f', 'm', 'b'], cols: ['l', 'c', 'r'] };
  }
  const CX_RN = { f: '앞', m: '중간', b: '뒤' }, CX_CN = { l: '왼쪽', c: '가운데', r: '오른쪽' };
  function zoneName(k, wide = true) {
    const [r, c] = String(k).split('-');
    if (!wide) return { f: '앞쪽', m: '중간', b: '뒤쪽' }[r] || k;
    return `${CX_RN[r] || ''} ${CX_CN[c] || ''}`.trim();
  }
  const ALL_ZONES = ['f-l', 'f-c', 'f-r', 'm-l', 'm-c', 'm-r', 'b-l', 'b-c', 'b-r'];
  const CX_MAX_ZONES = 2;   // 구역은 최대 2개까지만 (다 고르면 구역을 나눈 의미가 없어요)
  const CX_PRESETS = [['best', '🎯 명당만', ['m-c']], ['backc', '🛋️ 뒤 가운데만', ['b-c']], ['center', '↕️ 명당 + 뒤 가운데', ['m-c', 'b-c']]];
  function zoneOfSeat(s) {   // 예전 좌석 번호(G7) → 구역 (표준 13열 · 16석 기준)
    const rc = seatRC(s); if (!rc || rc.r < 0) return null;
    const r = rc.r <= 3 ? 'f' : rc.r <= 9 ? 'm' : 'b'; const c = rc.c <= 4 ? 'l' : rc.c <= 12 ? 'c' : 'r';
    return r + '-' + c;
  }
  function waitZones(w) {   // 예전 방식(z: mid/back/aisle/any) 기다리기도 구역으로 바꿔 읽어요
    if (Array.isArray(w.zs) && w.zs.length) return w.zs;
    const nf = ['m-l', 'm-c', 'm-r', 'b-l', 'b-c', 'b-r'];
    return w.z === 'mid' ? ['m-c'] : w.z === 'back' ? ['b-l', 'b-c', 'b-r'] : w.front ? ALL_ZONES : nf;
  }
  const dropZone = (d) => d.zone || zoneOfSeat((d.seats || [])[0]) || 'm-c';
  const dropCnt = (d) => +d.cnt || (d.seats || []).length || 1;
  const dropLabel = (d) => `${zoneName(dropZone(d))} ${dropCnt(d)}석${d.aisle ? ' · 통로 쪽' : ''}${(d.seats || []).length ? ` (${d.seats.join(', ')})` : ''}`;
  const waitLabel = (w) => { const zs = waitZones(w); return (zs.length >= 6 ? `${zs.length}개 구역` : zs.map(k => zoneName(k)).join(' · ')) + (+w.n === 2 ? ' · 2석 연석' : '') + (w.aisle ? ' · 통로 쪽' : ''); };
  function cxMatch(d, w) {
    if (!(d.mv === w.mv && d.th === w.th && d.d === w.d && d.tm === w.tm)) return false;
    if (+w.n === 2 && dropCnt(d) < 2) return false;
    if (w.aisle && !d.aisle) return false;
    const z = dropZone(d), zs = waitZones(w);
    if (zs.includes(z)) return true;
    // 작은 상영관(칸이 적은 구역판)은 같은 줄(앞/중간/뒤)이면 맞는 걸로 봐요
    return z.endsWith('-c') && zs.some(k => k[0] === z[0]);
  }
  function cxBoard(total, scr, showWaits, showDrops) {
    const RL = cxLayoutOf(cxTheater(), scr); if (RL) return cxSeatBoard(RL, cxTheater(), scr, showWaits, showDrops);   // 실제 배치가 있으면 그걸로
    const L = cxLayout(total); const wide = L.cols.length > 1;
    const colShare = { l: wide ? 0.25 : 1, c: wide ? 0.5 : 1, r: 0.25 };
    const grid = L.cols.map(c => c === 'c' && wide ? '2fr' : '1fr').join(' ');
    const width = Math.min(760, 320 + (total || 200) * 0.9);
    return `<div class="cx-board" style="max-width:${Math.round(width)}px"><div class="cx-screen">SCREEN</div>
      <div class="cx-grid" style="grid-template-columns:${grid}">${L.rows.map(r => L.cols.map(c => {
        const k = r + '-' + c, on = cxUI.zs.includes(k);
        const est = total ? Math.max(1, Math.round(total / L.rows.length * colShare[c])) : 0;
        const nw = new Set(showWaits.filter(w => waitZones(w).includes(k)).map(w => w.uid)).size;
        const nd = showDrops.filter(d => dropZone(d) === k || (!wide && dropZone(d)[0] === r)).reduce((s, d) => s + dropCnt(d), 0);
        return `<button type="button" class="cx-z z-${r}${k === 'm-c' || (!wide && r === 'm') ? ' best' : ''}${on ? ' on' : ''}${nd ? ' drop' : ''}" data-cx-zone="${k}" aria-pressed="${on}" style="--heat:${Math.min(1, nw / 5).toFixed(2)}">
          <b>${zoneName(k, wide)}</b>${est ? `<span>약 ${est}석</span>` : ''}${nw ? `<em>🧍 ${nw}명 대기</em>` : ''}${nd ? `<i>🎟️ 취소표 ${nd}석!</i>` : ''}</button>`;
      }).join('')).join('')}</div>
      <div class="cx-board-info">${total ? `${esc(scr || '')} 전체 ${total}석을 비율로 나눈 구역이에요` : '상영관 크기를 몰라서 보통 크기로 나눴어요'} · 칸을 눌러 여러 개 고를 수 있어요</div></div>`;
  }
  // 실제 상영관 좌석 배치 (CGV 앱 좌석 선택 화면을 보고 옮겼어요)
  // spec 형식: "열=좌석범위 좌석범위; ..."  (띄어쓰기 = 통로).  wheel: 장애인석, light: Light존 열
  const CX_LAYOUT = {
    'CGV 대연|1관': { spec: 'A=2-12; B-I=1-12', wheel: ['A2'], light: ['A', 'B'] },
    'CGV 대연|2관': { spec: 'A=2-9; B-J=1-9; K-M=1-9 10-11', wheel: ['A2'], light: ['A', 'B'] },
    'CGV 대연|3관': { spec: 'A=2-10; B-J=1-10; K-M=1-10 11-12', wheel: ['A2'], light: ['A', 'B'] },
    'CGV 대연|4관': { spec: 'A=3-10; B-I=1-10; J-M=1-10 11-12', wheel: ['A3', 'A4'], light: ['A', 'B'] },
    'CGV 대연|5관': { spec: 'A=4-5 6-17 20-24; B-I=4-5 6-19 20-24; J=5 6-19 20-24; K-M=1-5 6-19 20-24', wheel: ['A15', 'A16', 'A17'], light: ['A', 'B'] },
    'CGV 대연|6관': { spec: 'A=1-8; B-J=1-9; K-M=1-9 10-11', wheel: ['A8'], light: ['A', 'B'] },
    'CGV 대연|7관': { spec: 'A=3-10; B-J=1-10; K-M=1-10 11-12', wheel: ['A3', 'A4'], light: ['A', 'B'] },
    'CGV 대연|8관': { spec: 'A=3-10; B-I=1-10; J-M=1-10 11-12', wheel: ['A3', 'A4'], light: ['A', 'B'] }
  };
  const cxLayoutOf = (th, scr) => (scr && CX_LAYOUT[th + '|' + scr]) || null;
  const CX_ROWCHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function expandLayout(L) {
    const rows = [];
    L.spec.split(';').map(s => s.trim()).filter(Boolean).forEach(part => {
      const [rr, blocks] = part.split('='); const [a, b] = rr.trim().split('-');
      const from = CX_ROWCHARS.indexOf(a.trim()), to = CX_ROWCHARS.indexOf((b || a).trim());
      const bl = blocks.trim().split(/\s+/).map(x => { const [s, e] = x.split('-').map(Number); return [s, e || s]; });
      for (let i = from; i <= to; i++) rows.push({ r: CX_ROWCHARS[i], blocks: bl });
    });
    let maxX = 0, main = null;
    rows.forEach(row => {
      let x = 0; row.cells = [];
      row.blocks.forEach((bk, bi) => { x = bk[0] - 1 + bi; const x0 = x;   /* 좌석 번호 위치 그대로 (A2부터 시작하는 줄도 맞춰요) */ for (let n = bk[0]; n <= bk[1]; n++) { row.cells.push({ n, x, id: row.r + n }); x++; } if (!main || x - x0 > main[1] - main[0]) main = [x0, x]; });
      maxX = Math.max(maxX, x);
    });
    // 구역: 줄은 앞·중간·뒤 1/3씩, 칸은 가장 큰 블록 기준 왼쪽 1/4 · 가운데 1/2 · 오른쪽 1/4 (블록 밖은 왼쪽/오른쪽)
    const nr = rows.length, mw = main[1] - main[0];
    rows.forEach((row, ri) => {
      const rz = ri < Math.round(nr / 3) ? 'f' : ri < Math.round(nr * 2 / 3) ? 'm' : 'b';
      row.cells.forEach(c => { const p = (c.x - main[0] + 0.5) / mw; c.z = rz + '-' + (c.x < main[0] ? 'l' : c.x >= main[1] ? 'r' : p < 0.25 ? 'l' : p < 0.75 ? 'c' : 'r'); });
    });
    return { rows, maxX, main };
  }
  function cxAvailZones() {
    const L = cxLayoutOf(cxTheater(), cxUI.scr);
    if (L) { const s = new Set(); expandLayout(L).rows.forEach(r => r.cells.forEach(c => s.add(c.z))); return ALL_ZONES.filter(z => s.has(z)); }
    const G = cxLayout(cxUI.total); return G.rows.flatMap(r => G.cols.map(c => r + '-' + c));
  }
  function cxSeatBoard(L, th, scr, showWaits, showDrops) {
    const { rows, maxX, main } = expandLayout(L);
    // 구역 경계: 칸 구역(왼쪽/가운데/오른쪽)이 바뀌는 자리, 줄 구역(앞/중간/뒤)이 바뀌는 줄에 틈을 둬서 덩어리로 보이게 해요
    const colX = x => { const p = (x - main[0] + 0.5) / (main[1] - main[0]); return x < main[0] ? 'l' : x >= main[1] ? 'r' : p < 0.25 ? 'l' : p < 0.75 ? 'c' : 'r'; };
    const zb = new Set(); for (let x = 1; x < maxX; x++) if (colX(x) !== colX(x - 1)) zb.add(x);
    let prevRz = null;
    const count = {}; let total = 0; rows.forEach(r => r.cells.forEach(c => { count[c.z] = (count[c.z] || 0) + 1; total++; }));
    const dropSeats = new Set(showDrops.flatMap(d => d.seats || [])), dropZ = new Set(showDrops.filter(d => !(d.seats || []).length).map(dropZone));
    const grid = rows.map(row => {
      const cells = Array(maxX).fill(null); row.cells.forEach(c => { cells[c.x] = c; });
      const rz = row.cells.length ? row.cells[0].z[0] : prevRz, zt = prevRz && rz !== prevRz; prevRz = rz;
      return `<div class="sb-r${zt ? ' zt' : ''}"><span class="sb-rl">${row.r}</span>${cells.map((c, x) => c ? `<button type="button" class="sb-s${zb.has(x) ? ' zl' : ''} z-${c.z[0]} zc-${c.z}${c.z === 'm-c' ? ' best' : ''}${cxUI.zs.includes(c.z) ? ' on' : ''}${dropSeats.has(c.id) ? ' drop' : dropZ.has(c.z) ? ' dropz' : ''}${(L.wheel || []).includes(c.id) ? ' wheel' : ''}${(L.light || []).includes(row.r) ? ' light' : ''}" data-cx-zone="${c.z}" title="${c.id} · ${zoneName(c.z)}">${c.n}</button>` : `<span class="sb-gap${zb.has(x) ? ' zl' : ''}"></span>`).join('')}<span class="sb-rl">${row.r}</span></div>`;
    }).join('');
    const zones = ALL_ZONES.filter(k => count[k]);
    return `<div class="sb-wrap"><div class="cx-screen">SCREEN</div><div class="sb-hint" id="sb-hint">마우스를 올리면 구역마다 다른 색으로 표시돼요</div><div class="sb-map">${grid}</div>
      <div class="sb-legend"><span><i class="lg"></i>일반석</span>${(L.wheel || []).length ? '<span><i class="lg wheel"></i>장애인석</span>' : ''}${(L.light || []).length ? '<span><i class="lg light"></i>Light존</span>' : ''}<span><i class="lg drop"></i>취소표</span></div>
      <div class="sb-zones">${zones.map(k => { const nw = new Set(showWaits.filter(w => waitZones(w).includes(k)).map(w => w.uid)).size; return `<button type="button" class="tag-btn zc-${k}" data-cx-zone="${k}" aria-pressed="${cxUI.zs.includes(k)}">${esc(zoneName(k))} · ${count[k]}석${nw ? ` · 🧍${nw}` : ''}</button>`; }).join('')}</div>
      <div class="cx-board-info">✅ ${esc(th)} ${esc(scr)} 실제 좌석 배치 · 총 ${total}석 · 좌석이나 아래 버튼을 누르면 그 구역이 골라져요</div></div>`;
  }
  const showAt = (x) => new Date(`${x.d}T${x.tm || '23:59'}:00`);
  const cxLive = (x) => showAt(x).getTime() > Date.now() - 10 * 60000;   // 상영 시작 10분 뒤까지
  const dropLive = (x) => cxLive(x) && Date.now() - (x.at || 0) < 30 * 60000;   // 취소표는 30분 동안 보여요
  const fmtMD = (d) => { const p = String(d).split('-'); return p.length === 3 ? `${+p[1]}/${+p[2]}` : d; };
  const agoText = (at) => { const s = Math.max(0, Math.round((Date.now() - at) / 1000)); return s < 60 ? '방금 전' : s < 3600 ? `${Math.floor(s / 60)}분 전` : `${Math.floor(s / 3600)}시간 전`; };
  function cxAll() {
    const waits = [], drops = [];
    reviewDocs.forEach(doc => Object.entries(doc.cx || {}).forEach(([k, v]) => { if (!v || !v.mv) return; const it = { ...v, key: k, uid: doc.uid }; if (v.t === 'w') waits.push(it); else if (v.t === 'd') drops.push(it); }));
    return { waits, drops };
  }
  const cxUI = { th: CX_THEATERS[0], thOther: '', d: '', tm: '', z: 'mid', n: 1, front: false, sel: [], msg: '', err: false, busy: false, zs: [], aisle: false, gz: 'm-c', gn: 1, gs: '', ga: false, total: 0 };
  const cxTheater = () => cxUI.th === '__other' ? cxUI.thOther.trim().slice(0, 30) : cxUI.th;
  function cxSync() {
    const v = (id) => $(id)?.value;
    if (v('cx-th') != null) cxUI.th = v('cx-th');
    if (v('cx-th2') != null) cxUI.thOther = v('cx-th2');
    if (v('cx-d') != null) cxUI.d = v('cx-d');
    if (v('cx-tm') != null) cxUI.tm = v('cx-tm');
    if ($('cx-front')) cxUI.front = $('cx-front').checked;
    if ($('cx-aisle')) cxUI.aisle = $('cx-aisle').checked;
    if (v('cx-gz') != null) cxUI.gz = v('cx-gz');
    if (v('cx-gn') != null) cxUI.gn = +v('cx-gn');
    if (v('cx-gs') != null) cxUI.gs = v('cx-gs');
    if ($('cx-ga')) cxUI.ga = $('cx-ga').checked;
  }
  function cxMsg(t, err) { cxUI.msg = t; cxUI.err = !!err; const el = $('cx-msg'); if (el) { el.textContent = t; el.className = 'msg' + (err ? ' err' : ''); } }
  function cxSeatMap(hl) {
    return `<div class="cx-map" role="group" aria-label="좌석표"><div class="cx-screen">SCREEN</div>
      ${CX_ROWS.map((r, ri) => `<div class="cx-r"><span class="cx-rl">${r}</span>${Array.from({ length: CX_COLS }, (_, i) => {
        const c = i + 1, lab = r + c, z = seatZones({ r: ri, c });
        const cls = ri <= 3 ? 'front' : z.includes('mid') ? 'mid' : ri >= 10 ? 'back' : 'side';
        return `<button type="button" class="cx-s ${cls}${cxUI.sel.includes(lab) ? ' on' : ''}${hl.includes(lab) ? ' hl' : ''}${CX_AISLE.includes(c) ? ' gap' : ''}" data-cx-seat="${lab}" title="${lab}${hl.includes(lab) ? ' · 취소표!' : ''}" aria-pressed="${cxUI.sel.includes(lab)}">${c}</button>`;
      }).join('')}<span class="cx-rl">${r}</span></div>`).join('')}
      <div class="cx-legend"><span><i class="lg mid"></i>🎯 명당</span><span><i class="lg back"></i>🛋️ 뒤쪽</span><span><i class="lg side"></i>옆자리</span><span><i class="lg front"></i>앞쪽</span><span><i class="lg hl"></i>지금 나온 취소표</span></div>
      <div class="hint">표준 상영관(A~M열 · 한 줄 16석) 배치예요. 극장·상영관별 실제 배치는 나중에 추가할 수 있어요.</div></div>`;
  }
  function cxBoxHTML(m, opts = {}) {
    const { waits, drops } = cxAll();
    const mw = waits.filter(w => w.mv === m.id && cxLive(w));
    const md = drops.filter(d => d.mv === m.id && dropLive(d)).sort((a, b) => b.at - a.at);
    const can = myId && canWrite && storeState === 'ready';
    const people = new Set(mw.map(w => w.uid)).size;
    const groups = {}; mw.forEach(w => { const k = `${w.th}|${w.d}|${w.tm}`; (groups[k] = groups[k] || []).push(w); });
    const mine = mw.filter(w => w.uid === myId);
    const th = cxTheater();
    const sw = mw.filter(w => w.th === th && w.d === cxUI.d && w.tm === cxUI.tm), sd = md.filter(d => d.th === th && d.d === cxUI.d && d.tm === cxUI.tm);   // 고른 회차의 대기 · 취소표
    const cgv = 'https://www.cgv.co.kr/ticket/';
    return `${opts.fixed ? '' : `<div class="cx-head"><b>🧍 지금 <span class="cx-n">${people}</span>명이 이 영화 취소표를 기다리고 있어요</b><span class="muted">매진된 회차에서 원하는 구역 자리가 나오면 바로 알려 드려요</span></div>
      ${md.length ? `<div class="cx-drops">${md.map(d => `<div class="cx-drop"><span class="cx-new">🎟️ 취소표</span><b>${esc(d.th)} · ${fmtMD(d.d)} ${esc(d.tm)}</b><span>${esc(dropLabel(d))}</span><span class="muted">${agoText(d.at)}</span>${d.uid === myId ? `<button type="button" class="cx-drop-del" data-cx-del2="${esc(d.key)}" title="내가 올린 취소표를 내려요">취소표 취소</button>` : ''}<a class="link" href="${cgv}" target="_blank" rel="noopener">CGV에서 잡기 ↗</a></div>`).join('')}</div>` : ''}
      ${Object.keys(groups).length ? `<div class="cx-groups">${Object.entries(groups).sort((a, b) => b[1].length - a[1].length).map(([k, list]) => { const [gt, gd, gtm] = k.split('|'); 
        return `<div class="cx-group"><div class="cx-gt"><b>${esc(gt)}</b><span class="muted">${fmtMD(gd)} ${esc(gtm)} · ${list.length}명</span></div><div class="cx-zc"><span>🎯 명당 <b>${list.filter(w => waitZones(w).includes('m-c')).length}</b></span><span>🛋️ 뒤쪽 <b>${list.filter(w => waitZones(w).some(k => k[0] === 'b')).length}</b></span><span>👥 2석 연석 <b>${list.filter(w => +w.n === 2).length}</b></span></div><button type="button" class="link" data-cx-pick="${esc(k)}">이 회차 기다리기</button></div>`; }).join('')}</div>` : ''}
      ${mine.length ? `<div class="cx-mine"><span class="muted">내가 기다리는 회차</span>${mine.map(w => `<span class="cx-chip">${esc(w.th)} ${fmtMD(w.d)} ${esc(w.tm)} · ${esc(waitLabel(w))}<button type="button" data-cx-del="${esc(w.key)}" title="그만 기다리기" aria-label="그만 기다리기">✕</button></span>`).join('')}</div>` : ''}`}
      ${can ? `<form id="cx-form" class="cx-form" autocomplete="off">
        ${opts.fixed ? `<div class="cx-picked">🎬 <b>${esc(m.title)}</b><span>${esc(cxTheater())} ${esc(cxUI.scr || '')} · ${fmtMD(cxUI.d)} ${esc(cxUI.tm)}</span><span class="muted">이 회차를 <b>${new Set(cxAll().waits.filter(w => w.mv === m.id && w.th === cxTheater() && w.d === cxUI.d && w.tm === cxUI.tm && cxLive(w)).map(w => w.uid)).size}</b>명이 기다리고 있어요</span></div>` : `<div class="cx-row cx-when">
          <label><span>극장</span><select id="cx-th">${CX_THEATERS.map(t => `<option ${cxUI.th === t ? 'selected' : ''}>${t}</option>`).join('')}<option value="__other" ${cxUI.th === '__other' ? 'selected' : ''}>직접 입력</option></select></label>
          ${cxUI.th === '__other' ? `<label><span>극장 이름</span><input type="text" id="cx-th2" maxlength="30" placeholder="예: 메가박스 부산대" value="${esc(cxUI.thOther)}"></label>` : ''}
          <label><span>날짜</span><input type="date" id="cx-d" value="${esc(cxUI.d)}"></label>
          <label><span>시간</span><input type="time" id="cx-tm" value="${esc(cxUI.tm)}"></label>
        </div>`}
        ${cxBoard(cxUI.total, cxUI.scr, sw, sd)}
        <div class="cx-zsel">고른 구역: <b>${cxUI.zs.length ? cxUI.zs.map(k => esc(zoneName(k, cxLayout(cxUI.total).cols.length > 1))).join(' · ') : '좌석판에서 원하는 구역을 눌러 주세요 (최대 2개)'}</b></div>
        <div class="cx-row"><span class="cx-l">인원</span><div class="tag-pick"><button type="button" class="tag-btn" data-cx-n="1" aria-pressed="${cxUI.n === 1}">🙋 1석</button><button type="button" class="tag-btn" data-cx-n="2" aria-pressed="${cxUI.n === 2}">👫 2석 연석</button></div></div>
        <div class="cx-actions"><span class="msg ${cxUI.err ? 'err' : ''}" id="cx-msg">${esc(cxUI.msg)}</span><button type="submit" class="submit" ${cxUI.busy ? 'disabled' : ''}>🙏 저도 기다릴래요</button></div>
      </form>
      <div class="cx-give"><div><b>🎟️ 취소표 내놓기</b><span class="muted">예매를 취소했다면 어느 구역 몇 석이었는지 알려 주세요. 기다리던 분들께 바로 알림이 가요.</span></div>
        <div class="cx-give-f">
          <label><span>구역</span><select id="cx-gz">${(() => { const wide = !!cxLayoutOf(cxTheater(), cxUI.scr) || cxLayout(cxUI.total).cols.length > 1; return cxAvailZones().map(k => `<option value="${k}" ${cxUI.gz === k ? 'selected' : ''}>${esc(zoneName(k, wide))}</option>`).join(''); })()}</select></label>
          <label><span>몇 석</span><select id="cx-gn">${[1, 2, 3, 4].map(n => `<option value="${n}" ${+cxUI.gn === n ? 'selected' : ''}>${n}석</option>`).join('')}</select></label>
          <label><span>좌석 번호 (몰라도 돼요)</span><input type="text" id="cx-gs" maxlength="30" placeholder="예: G7, G8" value="${esc(cxUI.gs)}"></label>
          <label class="cx-chk"><input type="checkbox" id="cx-ga" ${cxUI.ga ? 'checked' : ''}> 통로 쪽</label>
          <button type="button" class="submit ghost" data-cx-give>취소표 올리기</button>
        </div></div>`
      : `<div class="note">${storeState === 'loading' ? '불러오는 중…' : '로그인하면 취소표를 기다리거나 내놓을 수 있어요.'}</div>`}`;
  }
  function renderCx(force) {
    const r = currentRoute(); const listMode = r.view === 'list' && r.kind === 'movies-cx'; if (r.view !== 'movie' && !listMode) return;
    const box = $('cx-box'); const m = listMode ? (cxUI.mv ? cxFind(cxUI.mv) : null) : findMovie(r.id); if (!box || !m) return;
    const a = document.activeElement;
    if (!force && a && box.contains(a) && /^(INPUT|SELECT)$/.test(a.tagName)) { const n = box.querySelector('.cx-n'); if (n) n.textContent = new Set(cxAll().waits.filter(w => w.mv === m.id && cxLive(w)).map(w => w.uid)).size; return; }   // 입력 중에는 숫자만 바꿔요
    cxSync(); if (!cxUI.d) cxUI.d = ymd(new Date()); box.innerHTML = cxBoxHTML(m, { fixed: listMode });
  }
  function cxClean(cx) {   // 지난 회차 · 오래된 취소표 정리
    Object.entries(cx).forEach(([k, v]) => { if (!v || ((v.t === 'w' || v.t === 's') && !cxLive(v)) || (v.t === 'd' && Date.now() - (v.at || 0) > 86400000)) delete cx[k]; });
    return cx;
  }
  async function cxAddWait(m) {
    if (cxUI.busy) return; cxSync();
    const th = cxTheater();
    if (!th) return cxMsg('극장을 골라 주세요.', true);
    if (!cxUI.d || !cxUI.tm) return cxMsg('날짜와 시간을 입력해 주세요.', true);
    if (!cxLive({ d: cxUI.d, tm: cxUI.tm })) return cxMsg('이미 지난 회차예요.', true);
    const cx = cxClean({ ...(myDoc().cx || {}) });
    if (!cxUI.zs.length) return cxMsg('좌석판에서 원하는 구역을 먼저 골라 주세요.', true);
    if (Object.values(cx).some(w => w.t === 'w' && w.mv === m.id && w.th === th && w.d === cxUI.d && w.tm === cxUI.tm && (w.zs || []).slice().sort().join() === cxUI.zs.slice().sort().join() && +w.n === cxUI.n)) return cxMsg('이미 같은 조건으로 기다리고 있어요.', true);
    if (Object.keys(cx).length >= 40) return cxMsg('알림은 40개까지 걸 수 있어요. 지난 알림을 지워 주세요.', true);
    cx['w' + Date.now().toString(36)] = { t: 'w', mv: m.id, title: m.title, th, d: cxUI.d, tm: cxUI.tm, zs: [...cxUI.zs.slice(0, CX_MAX_ZONES)], n: cxUI.n, aisle: !!cxUI.aisle, at: Date.now() };
    cxUI.busy = true; cxMsg('등록하는 중…');
    try { await saveMyDoc({ cx }); cxUI.msg = ''; toast('🔔 취소표가 나오면 바로 알려 드릴게요'); cxAskNotify(); }
    catch { cxMsg('저장하지 못했어요. 잠시 후 다시 시도해 주세요.', true); }
    finally { cxUI.busy = false; renderCx(); }
  }
  async function cxGive(m) {
    if (cxUI.busy) return; cxSync();
    const th = cxTheater();
    if (!th || !cxUI.d || !cxUI.tm) return cxMsg('극장 · 날짜 · 시간을 먼저 맞춰 주세요.', true);
    if (!cxUI.gz) return cxMsg('취소한 자리의 구역을 골라 주세요.', true);
    const seats = String(cxUI.gs || '').split(/[,\s]+/).map(s => s.trim().toUpperCase()).filter(s => /^[A-Z]\d{1,2}$/.test(s)).slice(0, 8);
    const cx = cxClean({ ...(myDoc().cx || {}) });
    cx['d' + Date.now().toString(36)] = { t: 'd', mv: m.id, title: m.title, th, d: cxUI.d, tm: cxUI.tm, zone: cxUI.gz, cnt: Math.max(+cxUI.gn || 1, seats.length), seats, aisle: !!cxUI.ga, at: Date.now() };
    cxUI.busy = true;
    try { await saveMyDoc({ cx }); cxUI.gs = ''; cxUI.ga = false; cxUI.msg = ''; toast('🎟️ 취소표를 올렸어요. 기다리던 분들께 알림이 가요'); }
    catch { cxMsg('저장하지 못했어요. 잠시 후 다시 시도해 주세요.', true); }
    finally { cxUI.busy = false; renderCx(); }
  }
  // 내가 걸어둔 취소표 알림(기다리기)을 한 번에 모두 취소해요
  async function cxDelAll() {
    const cx = { ...(myDoc().cx || {}) }; const ks = Object.keys(cx).filter(k => cx[k] && (cx[k].t === 'w' || cx[k].t === 'd'));
    if (!ks.length) return;
    const nw = ks.filter(k => cx[k].t === 'w').length, nd = ks.length - nw;
    if (!confirm(`내가 설정한 취소표를 모두 취소할까요?\n${[nw ? `· 기다리는 회차 ${nw}개` : '', nd ? `· 내가 올린 취소표 ${nd}개` : ''].filter(Boolean).join('\n')}`)) return;
    ks.forEach(k => delete cx[k]);
    try { await saveMyDoc({ cx }); toast('🔕 설정한 취소표를 모두 취소했어요'); } catch { toast('취소하지 못했어요. 잠시 후 다시 시도해 주세요.'); }
  }
  async function cxDel(key) {
    const cx = { ...(myDoc().cx || {}) }; delete cx[key];
    try { await saveMyDoc({ cx }); toast(String(key)[0] === 'd' ? '올린 취소표를 내렸어요' : '그만 기다리기로 했어요'); } catch { toast('지우지 못했어요.'); }
  }
  /* 알림: 내가 기다리는 조건에 맞는 취소표가 새로 나오면 화면 · 브라우저 알림 · 소리 */
  const CX_SEEN_KEY = 'smo.cxseen.v1';
  const cxSeen = (() => { try { return new Set(JSON.parse(localStorage.getItem(CX_SEEN_KEY)) || []); } catch { return new Set(); } })();
  function cxAskNotify() { try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch {} }
  function cxBeep() {
    try { const A = window.AudioContext || window.webkitAudioContext; const ac = new A(); [0, 0.18].forEach((t, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = i ? 1046 : 784; g.gain.setValueAtTime(0.0001, ac.currentTime + t); g.gain.exponentialRampToValueAtTime(0.25, ac.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + t + 0.25); o.connect(g).connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + 0.3); }); } catch {}
  }
  function cxNotify(d) {
    const text = `${d.title || ''} · ${d.th} ${fmtMD(d.d)} ${d.tm} · ${dropLabel(d)}`;
    document.querySelector('.cx-alert')?.remove();
    const el = document.createElement('div'); el.className = 'cx-alert'; el.setAttribute('role', 'alert');
    el.innerHTML = `<span class="cx-alert-e">🎟️</span><div><b>취소표가 나왔어요!</b><span>${esc(text)}</span></div><a class="submit" href="https://www.cgv.co.kr/ticket/" target="_blank" rel="noopener">CGV에서 잡기 ↗</a><button type="button" aria-label="닫기">✕</button>`;
    el.querySelector('button').onclick = () => el.remove();
    document.body.appendChild(el); setTimeout(() => el.remove(), 30000);
    cxBeep();
    try { if ('Notification' in window && Notification.permission === 'granted') { const n = new Notification('🎟️ 취소표가 나왔어요!', { body: text, tag: d.uid + d.key }); n.onclick = () => { window.focus(); location.hash = '#movie-' + d.mv; n.close(); }; } } catch {}
  }
  function cxCheck() {
    if (!myId) return;
    const { waits, drops } = cxAll();
    const mine = waits.filter(w => w.uid === myId && cxLive(w)); if (!mine.length) return;
    let changed = false;
    drops.filter(dropLive).forEach(d => {
      if (d.uid === myId) return;   // 내가 올린 취소표는 나한테 알리지 않아요
      const id = d.uid + ':' + d.key; if (cxSeen.has(id)) return;
      const w = mine.find(w => cxMatch(d, w)); if (!w) return;
      cxSeen.add(id); changed = true;
      if ((d.at || 0) >= (w.at || 0)) cxNotify(d);   // 기다리기 시작한 뒤에 나온 표만 알림
    });
    if (changed) { try { localStorage.setItem(CX_SEEN_KEY, JSON.stringify([...cxSeen].slice(-200))); } catch {} }
  }
  document.addEventListener('click', async (e) => {
    if (!e.target.closest('#cx-box')) return;
    const r0 = currentRoute(); const m = r0.view === 'movie' ? findMovie(r0.id) : cxFind(cxUI.mv); if (!m) return;
    let b;
    if ((b = e.target.closest('[data-cx-zone]'))) { cxSync(); const k = b.dataset.cxZone; if (!cxUI.zs.includes(k) && cxUI.zs.length >= CX_MAX_ZONES) { toast(`구역은 최대 ${CX_MAX_ZONES}개까지 고를 수 있어요. 고른 구역 하나를 먼저 풀어 주세요`); return; } cxUI.zs = cxUI.zs.includes(k) ? cxUI.zs.filter(x => x !== k) : [...cxUI.zs, k]; cxUI.gz = k; const gs = $('cx-gz'); if (gs) gs.value = k; renderCx(); return; }
    if ((b = e.target.closest('[data-cx-preset]'))) { cxSync(); const p = CX_PRESETS.find(x => x[0] === b.dataset.cxPreset); const avail = cxAvailZones(); if (p) { let zs = p[2].filter(z => avail.includes(z)); if (!zs.length) zs = p[2].map(z => z[0] + '-c').filter((z, i, a) => avail.includes(z) && a.indexOf(z) === i); cxUI.zs = zs; } renderCx(); return; }
    if ((b = e.target.closest('[data-cx-n]'))) { cxSync(); cxUI.n = +b.dataset.cxN; renderCx(); return; }
    if ((b = e.target.closest('[data-cx-seat]'))) { cxSync(); const s = b.dataset.cxSeat; cxUI.sel = cxUI.sel.includes(s) ? cxUI.sel.filter(x => x !== s) : [...cxUI.sel, s]; renderCx(); return; }
    if ((b = e.target.closest('[data-cx-pick]'))) { const [th, d, tm] = b.dataset.cxPick.split('|'); Object.assign(cxUI, CX_THEATERS.includes(th) ? { th } : { th: '__other', thOther: th }, { d, tm }); renderCx(); $('cx-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if ((b = e.target.closest('[data-cx-del]'))) { await cxDel(b.dataset.cxDel); return; }
    if (e.target.closest('[data-cx-give]')) { await cxGive(m); return; }
  });
  document.addEventListener('change', (e) => { if (e.target.id === 'cx-th' || e.target.id === 'cx-d' || e.target.id === 'cx-tm') { cxSync(); renderCx(true); } });
  document.addEventListener('submit', async (e) => { if (e.target.id !== 'cx-form') return; e.preventDefault(); const r0 = currentRoute(); const m = r0.view === 'movie' ? findMovie(r0.id) : cxFind(cxUI.mv); if (m) await cxAddWait(m); });
  // 영화 하위 항목 '취소표 줍기': ① 극장 → ② 상영관별 영화·시간 → ③ 구역·인원 정하고 기다리기
  // 실제 CGV 시간표는 가져올 수 없어서, 상영 중인 영화로 '예시 시간표'를 만들고 실제 회차는 직접 추가할 수 있어요 (cx 맵의 s… = { t:'s', th, d, scr, mv, tm })
  let scrollTarget = null;   // 영화로 이동한 뒤 '취소표 줍기' 칸으로 바로 내려가기
  // CGV 사이트 '극장별 예매'에서 2026-11-30에 직접 확인한 12/1(화) 실제 시간표  [상영관, 영화, 표기, 시작, 끝, 남은 좌석, 전체 좌석]
  const CX_REAL_NOTE = '11/30 CGV 사이트에서 확인';
  const CX_REAL = {
    'CGV 대연': { '2026-12-01': [
      ['3관', '극장판 진격의 거인-자유의 날개', '자막', '16:20', '18:31', 135, 135],
      ['6관', '극장판 치이카와-인어 섬의 비밀', '자막', '13:00', '14:49', 120, 122], ['6관', '극장판 치이카와-인어 섬의 비밀', '더빙', '15:20', '17:09', 121, 122], ['6관', '극장판 치이카와-인어 섬의 비밀', '자막', '17:40', '19:29', 122, 122], ['6관', '극장판 치이카와-인어 섬의 비밀', '자막', '20:00', '21:49', 120, 122],
      ['7관', '명탐정 코난-30호 살인 사건', '더빙', '17:40', '19:23', 134, 134],
      ['2관', '미트 페어런츠 4', '', '17:10', '19:05', 122, 122],
      ['8관', '슬픈 열대', '', '13:00', '14:57', 129, 136], ['8관', '슬픈 열대', '', '15:20', '17:17', 133, 136], ['8관', '슬픈 열대', '', '17:40', '19:37', 135, 136], ['3관', '슬픈 열대', '', '19:10', '21:07', 133, 135], ['8관', '슬픈 열대', '', '20:00', '21:57', 135, 136], ['4관', '슬픈 열대', '', '21:00', '22:57', 135, 136],
      ['2관', '임영웅│아임 히어로 더 스타디움 2', '', '14:00', '16:34', 120, 122],
      ['4관', '최종면접', '', '16:20', '18:17', 136, 136],
      ['5관', '폭설', '', '13:00', '14:39', 275, 279], ['1관', '폭설', '', '14:00', '15:39', 107, 107], ['5관', '폭설', '', '15:20', '16:59', 279, 279], ['1관', '폭설', '', '16:20', '17:59', 107, 107], ['5관', '폭설', '', '17:40', '19:19', 277, 279], ['1관', '폭설', '', '18:40', '20:19', 104, 107], ['5관', '폭설', '', '20:00', '21:39', 278, 279], ['1관', '폭설', '', '21:00', '22:39', 107, 107],
      ['4관', '폴2-데드포인트', '', '14:00', '15:48', 134, 136], ['4관', '폴2-데드포인트', '', '18:40', '20:28', 136, 136],
      ['3관', '하트 오브 비스트', '', '14:00', '15:51', 135, 135],
      ['2관', '헝거게임 50번째 추첨의 날', '', '19:30', '22:18', 122, 122],
      ['7관', '헥스-마녀왕국', '자막', '13:00', '14:59', 131, 134], ['7관', '헥스-마녀왕국', '더빙', '15:20', '17:19', 134, 134], ['7관', '헥스-마녀왕국', '자막', '20:00', '21:59', 131, 134]
    ] },
    'CGV 서면': { '2026-12-01': [
      ['ART2관', '거짓말-4K 무삭제 완전판', '', '20:30', '22:32', 33, 48],
      ['4DX관', '극장판 진격의 거인-자유의 날개', '4DX · 자막', '15:10', '17:21', 116, 132], ['4DX관', '극장판 진격의 거인-자유의 날개', '4DX · 자막', '20:05', '22:16', 115, 132], ['2관', '극장판 진격의 거인-자유의 날개', '자막', '16:35', '18:46', 170, 171],
      ['3관 BUSINESS', '극장판 치이카와-인어 섬의 비밀', '자막', '10:20', '12:09', 159, 165], ['3관 BUSINESS', '극장판 치이카와-인어 섬의 비밀', '더빙', '15:00', '16:49', 162, 165], ['3관 BUSINESS', '극장판 치이카와-인어 섬의 비밀', '자막', '17:10', '18:59', 161, 165],
      ['임권택관 ART1관', '낮과 밤은 서로에게', '', '21:40', '23:10', 92, 94],
      ['2관', '눈 내리는 여름, 너에게', '', '11:15', '12:59', 171, 171],
      ['ART2관', '더 랍스터', '', '11:40', '13:48', 42, 48], ['임권택관 ART1관', '더 랍스터', '', '13:50', '15:58', 90, 94],
      ['임권택관 ART1관', '레이오버 호텔', '', '19:15', '21:07', 91, 94],
      ['2관', '로미오와 줄리엣', '', '13:30', '16:15', 168, 171],
      ['ART2관', '마른 잎', '', '14:20', '17:36', 44, 48],
      ['3관 BUSINESS', '명탐정 코난-30호 살인 사건', '더빙', '19:20', '21:03', 164, 165],
      ['SCREENX관', '명탐정 코난-하이웨이의 타천사', 'SCREENX · 자막', '18:45', '20:44', 340, 340], ['SCREENX관', '명탐정 코난-하이웨이의 타천사', 'SCREENX · 자막', '21:05', '23:04', 340, 340], ['4DX관', '명탐정 코난-하이웨이의 타천사', '4DX · 더빙', '12:50', '14:49', 131, 132], ['4DX관', '명탐정 코난-하이웨이의 타천사', '4DX · 더빙', '17:45', '19:44', 130, 132],
      ['8관', '미트 페어런츠 4', '', '10:50', '12:45', 159, 166],
      ['6관', '슬픈 열대', '', '10:40', '12:37', 166, 166], ['9관', '슬픈 열대', '', '11:40', '13:37', 233, 237], ['6관', '슬픈 열대', '', '13:00', '14:57', 163, 166], ['9관', '슬픈 열대', '', '14:00', '15:57', 235, 237], ['6관', '슬픈 열대', '', '15:20', '17:17', 166, 166], ['6관', '슬픈 열대', '', '17:50', '19:47', 165, 166], ['9관', '슬픈 열대', '', '18:40', '20:37', 228, 237], ['6관', '슬픈 열대', '', '20:10', '22:07', 166, 166], ['9관', '슬픈 열대', '', '21:00', '22:57', 236, 237],
      ['3관 BUSINESS', '아름다운 초저녁달', '', '12:30', '14:39', 163, 165],
      ['임권택관 ART1관', '와일드 호스 나인', '', '11:20', '13:26', 88, 94], ['ART2관', '와일드 호스 나인', '', '18:00', '20:06', 33, 48],
      ['9관', '완벽한 집', '', '16:20', '18:05', 235, 237], ['8관', '완벽한 집', '', '22:00', '23:45', 156, 166],
      ['2관', '원스', '', '21:35', '23:11', 167, 171],
      ['SCREENX관', '임영웅│아임 히어로 더 스타디움 2', 'SCREENX', '10:00', '12:34', 335, 340], ['SCREENX관', '임영웅│아임 히어로 더 스타디움 2', 'SCREENX', '12:55', '15:29', 332, 340], ['SCREENX관', '임영웅│아임 히어로 더 스타디움 2', 'SCREENX', '15:50', '18:24', 337, 340],
      ['IMAX관', '임영웅│아임 히어로 더 스타디움 2', 'IMAX', '11:00', '13:34', 356, 358], ['IMAX관', '임영웅│아임 히어로 더 스타디움 2', 'IMAX', '13:55', '16:29', 353, 358], ['IMAX관', '임영웅│아임 히어로 더 스타디움 2', 'IMAX', '16:50', '19:24', 357, 358], ['IMAX관', '임영웅│아임 히어로 더 스타디움 2', 'IMAX', '19:45', '22:19', 347, 358],
      ['임권택관 ART1관', '포킴스-네 남자의 이야기', '', '16:40', '18:52', 93, 94],
      ['4관', '폭설', '', '10:00', '11:39', 235, 237], ['4관', '폭설', '', '12:10', '13:49', 237, 237], ['7관', '폭설', '', '13:10', '14:49', 166, 166], ['4관', '폭설', '', '14:10', '15:49', 237, 237], ['7관', '폭설', '', '15:10', '16:49', 166, 166], ['4관', '폭설', '', '16:10', '17:49', 237, 237], ['7관', '폭설', '', '17:20', '18:59', 164, 166], ['4관', '폭설', '', '18:10', '19:49', 237, 237], ['7관', '폭설', '', '19:30', '21:09', 166, 166], ['4관', '폭설', '', '20:20', '21:59', 237, 237], ['7관', '폭설', '', '21:30', '23:09', 166, 166],
      ['7관', '폴2-데드포인트', '', '11:00', '12:48', 166, 166],
      ['3관 BUSINESS', '하트 오브 비스트', '', '21:25', '23:16', 164, 165],
      ['8관', '헝거게임 50번째 추첨의 날', '', '13:20', '16:08', 155, 166], ['8관', '헝거게임 50번째 추첨의 날', '', '18:50', '21:38', 158, 166],
      ['4DX관', '헥스-마녀왕국', '4DX · 자막', '10:30', '12:29', 129, 132], ['8관', '헥스-마녀왕국', '자막', '16:30', '18:29', 160, 166], ['2관', '헥스-마녀왕국', '자막', '19:10', '21:09', 169, 171]
    ] },
    'CGV 서면삼정타워': { '2026-12-01': [
      ['4관 greencore', '극장판 진격의 거인-자유의 날개', '자막', '18:35', '20:46', 137, 142],
      ['4관 greencore', '극장판 치이카와-인어 섬의 비밀', '자막', '11:15', '13:04', 137, 142], ['4관 greencore', '극장판 치이카와-인어 섬의 비밀', '자막', '16:30', '18:19', 133, 142],
      ['4관 greencore', '라라랜드', '', '21:05', '23:23', 137, 142],
      ['3관', '명탐정 코난-30호 살인 사건', '더빙', '14:45', '16:28', 164, 176], ['3관', '명탐정 코난-30호 살인 사건', '더빙', '19:50', '21:33', 171, 176],
      ['7관 리클라이너', '슬픈 열대', '', '10:45', '12:42', 114, 124], ['7관 리클라이너', '슬픈 열대', '', '13:00', '14:57', 105, 124], ['7관 리클라이너', '슬픈 열대', '', '15:15', '17:12', 104, 124], ['7관 리클라이너', '슬픈 열대', '', '17:30', '19:27', 107, 124], ['7관 리클라이너', '슬픈 열대', '', '19:45', '21:42', 104, 124], ['7관 리클라이너', '슬픈 열대', '', '22:00', '23:57', 112, 124],
      ['6관 리클라이너', '폭설', '', '10:00', '11:39', 113, 124], ['5관 리클라이너', '폭설', '', '10:30', '12:09', 106, 116], ['1관 리클라이너', '폭설', '', '11:00', '12:39', 148, 159], ['8관 리클라이너', '폭설', '', '11:30', '13:09', 108, 116],
      ['6관 리클라이너', '폭설', '', '12:00', '13:39', 112, 124], ['5관 리클라이너', '폭설', '', '12:30', '14:09', 110, 116], ['1관 리클라이너', '폭설', '', '13:00', '14:39', 147, 159], ['8관 리클라이너', '폭설', '', '13:30', '15:09', 106, 116],
      ['6관 리클라이너', '폭설', '', '14:00', '15:39', 110, 124], ['5관 리클라이너', '폭설', '', '14:30', '16:09', 110, 116], ['1관 리클라이너', '폭설', '', '15:00', '16:39', 148, 159], ['8관 리클라이너', '폭설', '', '15:30', '17:09', 107, 116],
      ['6관 리클라이너', '폭설', '', '16:00', '17:39', 113, 124], ['5관 리클라이너', '폭설', '', '16:30', '18:09', 109, 116], ['1관 리클라이너', '폭설', '', '17:00', '18:39', 143, 159], ['8관 리클라이너', '폭설', '', '17:30', '19:09', 108, 116],
      ['6관 리클라이너', '폭설', '', '18:00', '19:39', 110, 124], ['5관 리클라이너', '폭설', '', '18:30', '20:09', 106, 116], ['1관 리클라이너', '폭설', '', '19:00', '20:39', 147, 159], ['8관 리클라이너', '폭설', '', '19:30', '21:09', 103, 116],
      ['6관 리클라이너', '폭설', '', '20:00', '21:39', 111, 124], ['5관 리클라이너', '폭설', '', '20:30', '22:09', 108, 116], ['1관 리클라이너', '폭설', '', '21:00', '22:39', 149, 159], ['8관 리클라이너', '폭설', '', '21:30', '23:09', 108, 116], ['6관 리클라이너', '폭설', '', '22:00', '23:39', 111, 124],
      ['3관', '폴2-데드포인트', '', '10:35', '12:23', 171, 176], ['3관', '폴2-데드포인트', '', '12:40', '14:28', 170, 176], ['3관', '폴2-데드포인트', '', '21:50', '23:38', 171, 176],
      ['4관 greencore', '헝거게임 50번째 추첨의 날', '', '13:25', '16:13', 133, 142], ['3관', '헝거게임 50번째 추첨의 날', '', '16:45', '19:33', 173, 176],
      ['2관', '헥스-마녀왕국', '자막', '12:30', '14:29', 169, 176], ['2관', '헥스-마녀왕국', '자막', '14:50', '16:49', 170, 176], ['2관', '헥스-마녀왕국', '자막', '17:10', '19:09', 173, 176], ['2관', '헥스-마녀왕국', '자막', '19:30', '21:29', 166, 176], ['2관', '헥스-마녀왕국', '자막', '21:50', '23:49', 173, 176]
    ] },
    'CGV 센텀시티': { '2026-12-01': [
      ['4DX관', '극장판 진격의 거인-자유의 날개', '4DX · 자막', '13:15', '15:26', 124, 128], ['4DX관', '극장판 진격의 거인-자유의 날개', '4DX · 자막', '18:25', '20:36', 114, 128],
      ['5관', '극장판 치이카와-인어 섬의 비밀', '자막', '10:40', '12:29', 276, 278], ['5관', '극장판 치이카와-인어 섬의 비밀', '자막', '12:50', '14:39', 278, 278], ['6관', '극장판 치이카와-인어 섬의 비밀', '자막', '17:50', '19:39', 328, 333],
      ['2관 SCREENX', '명탐정 코난-하이웨이의 타천사', 'SCREENX · 자막', '11:00', '12:59', 123, 124], ['2관 SCREENX', '명탐정 코난-하이웨이의 타천사', 'SCREENX · 자막', '22:25', '24:24', 124, 124], ['4DX관', '명탐정 코난-하이웨이의 타천사', 'ULTRA 4DX · 자막', '15:50', '17:49', 122, 128], ['4DX관', '명탐정 코난-하이웨이의 타천사', 'ULTRA 4DX · 자막', '21:00', '22:59', 126, 128],
      ['7관 리클라이너', '미트 페어런츠 4', '', '10:20', '12:15', 89, 93],
      ['템퍼 시네마', '슬픈 열대', 'CINE de CHEF', '13:20', '15:12', 30, 30], ['템퍼 시네마', '슬픈 열대', 'CINE de CHEF', '20:40', '22:32', 22, 30], ['스트레스리스 시네마', '슬픈 열대', 'CINE de CHEF', '17:10', '19:02', 60, 60],
      ['3관 리클라이너', '슬픈 열대', '', '09:40', '11:37', 140, 142], ['3관 리클라이너', '슬픈 열대', '', '12:00', '13:57', 128, 142], ['3관 리클라이너', '슬픈 열대', '', '14:20', '16:17', 127, 142], ['3관 리클라이너', '슬픈 열대', '', '16:40', '18:37', 140, 142], ['3관 리클라이너', '슬픈 열대', '', '19:10', '21:07', 131, 142], ['6관', '슬픈 열대', '', '20:00', '21:57', 329, 333], ['3관 리클라이너', '슬픈 열대', '', '21:35', '23:32', 141, 142], ['6관', '슬픈 열대', '', '22:30', '24:27', 333, 333],
      ['2관 SCREENX', '임영웅│아임 히어로 더 스타디움 2', 'SCREENX', '13:40', '16:14', 106, 124], ['2관 SCREENX', '임영웅│아임 히어로 더 스타디움 2', 'SCREENX', '16:35', '19:09', 121, 124], ['2관 SCREENX', '임영웅│아임 히어로 더 스타디움 2', 'SCREENX', '19:30', '22:04', 124, 124],
      ['IMAX관', '임영웅│아임 히어로 더 스타디움 2', 'IMAX LASER', '09:50', '12:24', 411, 422], ['IMAX관', '임영웅│아임 히어로 더 스타디움 2', 'IMAX LASER', '12:45', '15:19', 408, 422], ['IMAX관', '임영웅│아임 히어로 더 스타디움 2', 'IMAX LASER', '15:40', '18:14', 413, 422], ['IMAX관', '임영웅│아임 히어로 더 스타디움 2', 'IMAX LASER', '18:35', '21:09', 419, 422], ['IMAX관', '임영웅│아임 히어로 더 스타디움 2', 'IMAX LASER', '21:30', '24:04', 420, 422],
      ['템퍼 시네마', '폭설', 'CINE de CHEF', '10:40', '12:14', 28, 30], ['스트레스리스 시네마', '폭설', 'CINE de CHEF', '12:30', '14:04', 60, 60], ['스트레스리스 시네마', '폭설', 'CINE de CHEF', '19:40', '21:14', 60, 60],
      ['4관 리클라이너', '폭설', '', '11:50', '13:29', 156, 169], ['4관 리클라이너', '폭설', '', '13:50', '15:29', 165, 169], ['5관', '폭설', '', '15:00', '16:39', 277, 278], ['4관 리클라이너', '폭설', '', '16:00', '17:39', 159, 169], ['5관', '폭설', '', '17:00', '18:39', 277, 278], ['4관 리클라이너', '폭설', '', '18:00', '19:39', 167, 169], ['5관', '폭설', '', '19:00', '20:39', 276, 278], ['4관 리클라이너', '폭설', '', '20:10', '21:49', 162, 169], ['5관', '폭설', '', '21:10', '22:49', 278, 278], ['4관 리클라이너', '폭설', '', '22:10', '23:49', 167, 169],
      ['6관', '폴2-데드포인트', '', '11:00', '12:48', 332, 333],
      ['7관 리클라이너', '하트 오브 비스트', '', '16:10', '18:01', 92, 93],
      ['템퍼 시네마', '헝거게임 50번째 추첨의 날', 'CINE de CHEF', '16:20', '19:03', 30, 30], ['7관 리클라이너', '헝거게임 50번째 추첨의 날', '', '12:35', '15:23', 91, 93], ['7관 리클라이너', '헝거게임 50번째 추첨의 날', '', '20:50', '23:38', 88, 93],
      ['4DX관', '헥스-마녀왕국', '4DX · 자막', '10:50', '12:49', 128, 128], ['스트레스리스 시네마', '헥스-마녀왕국', 'CINE de CHEF · 자막', '10:00', '11:54', 60, 60], ['스트레스리스 시네마', '헥스-마녀왕국', 'CINE de CHEF · 자막', '14:40', '16:34', 60, 60],
      ['6관', '헥스-마녀왕국', '자막', '13:10', '15:09', 332, 333], ['7관 리클라이너', '헥스-마녀왕국', '자막', '18:30', '20:29', 89, 93], ['6관', '헥스-마녀왕국', '더빙', '15:30', '17:29', 331, 333]
    ] }
  };
  // 12/2(수) · 12/3(목) 실제 시간표 (11/30 CGV 사이트에서 확인)
  Object.entries({"CGV 센텀시티|2026-12-02":[["5관","극장판 진격의 거인-자유의 날개","자막","12:00","14:11",278,278],["6관","극장판 치이카와-인어 섬의 비밀","자막","11:00","12:49",236,333],["6관","극장판 치이카와-인어 섬의 비밀","자막","15:30","17:19",331,333],["5관","극장판 치이카와-인어 섬의 비밀","자막","19:00","20:49",277,278],["IMAX관","듄-파트 2 특별판","IMAX LASER","10:30","13:35",287,422],["IMAX관","듄-파트 2 특별판","IMAX LASER","16:50","19:55",301,422],["IMAX관","듄-파트 2 특별판","IMAX LASER","20:15","23:20",283,422],["7관 리클라이너","러브 와이파이 궁","","15:00","16:59",75,93],["7관 리클라이너","러브 와이파이 궁","","17:20","19:19",78,93],["템퍼 시네마 CINE de CHEF","슬픈 열대","","19:40","21:32",30,30],["스트레스리스 시네마 CINE de CHEF","슬픈 열대","","12:30","14:22",60,60],["7관 리클라이너","슬픈 열대","","10:00","11:57",89,93],["3관 리클라이너","슬픈 열대","","11:10","13:07",138,142],["3관 리클라이너","슬픈 열대","","13:30","15:27",138,142],["3관 리클라이너","슬픈 열대","","16:00","17:57",135,142],["3관 리클라이너","슬픈 열대","","18:20","20:17",139,142],["3관 리클라이너","슬픈 열대","","20:40","22:37",136,142],["7관 리클라이너","완벽한 초대","","12:40","14:37",87,93],["7관 리클라이너","완벽한 초대","","19:50","21:47",92,93],["7관 리클라이너","완벽한 초대","","22:10","24:07",93,93],["2관 SCREENX 리클라이너","임영웅│아임 히어로 더 스타디움 2","SCREENX","10:00","12:34",115,124],["2관 SCREENX 리클라이너","임영웅│아임 히어로 더 스타디움 2","SCREENX","12:55","15:29",122,124],["2관 SCREENX 리클라이너","임영웅│아임 히어로 더 스타디움 2","SCREENX","15:50","18:24",123,124],["2관 SCREENX 리클라이너","임영웅│아임 히어로 더 스타디움 2","SCREENX","18:50","21:24",123,124],["2관 SCREENX 리클라이너","임영웅│아임 히어로 더 스타디움 2","SCREENX","21:45","24:19",124,124],["IMAX관","임영웅│아임 히어로 더 스타디움 2","IMAX LASER","13:55","16:29",407,422],["5관","최종면접","","14:40","16:37",278,278],["4DX관","폭설","4DX","09:50","11:29",128,128],["템퍼 시네마 CINE de CHEF","폭설","","10:40","12:14",26,30],["템퍼 시네마 CINE de CHEF","폭설","","17:00","18:34",28,30],["4관 리클라이너","폭설","","12:10","13:49",165,169],["4관 리클라이너","폭설","","14:10","15:49",166,169],["4관 리클라이너","폭설","","16:10","17:49",160,169],["5관","폭설","","17:00","18:39",278,278],["4관 리클라이너","폭설","","18:10","19:49",163,169],["4관 리클라이너","폭설","","20:20","21:59",163,169],["5관","폭설","","21:20","22:59",278,278],["4관 리클라이너","폭설","","22:30","24:09",168,169],["5관","폴2-데드포인트","","09:50","11:38",278,278],["템퍼 시네마 CINE de CHEF","헝거게임 50번째 추첨의 날","","13:20","16:03",28,30],["스트레스리스 시네마 CINE de CHEF","헥스-마녀왕국","자막","10:00","11:54",60,60],["6관","헥스-마녀왕국","자막","13:10","15:09",333,333],["6관","헥스-마녀왕국","자막","17:40","19:39",330,333],["4DX관","호프","ULTRA 4DX","11:50","14:36",124,128],["4DX관","호프","ULTRA 4DX","15:10","17:56",126,128],["4DX관","호프","ULTRA 4DX","18:30","21:16",128,128],["4DX관","호프","ULTRA 4DX","21:50","24:36",128,128]],"CGV 센텀시티|2026-12-03":[["4관 리클라이너","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","10:50","12:41",160,169],["4관 리클라이너","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","15:20","17:11",165,169],["4관 리클라이너","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","17:35","19:26",169,169],["4관 리클라이너","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","19:50","21:41",156,169],["4관 리클라이너","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","22:05","23:56",167,169],["4관 리클라이너","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","자막","13:05","14:56",164,169],["6관","극장판 치이카와-인어 섬의 비밀","자막","11:20","13:09",332,333],["6관","극장판 치이카와-인어 섬의 비밀","자막","18:10","19:59",333,333],["IMAX관","듄-파트 2 특별판","IMAX LASER","10:30","13:35",350,422],["IMAX관","듄-파트 2 특별판","IMAX LASER","16:50","19:55",336,422],["IMAX관","듄-파트 2 특별판","IMAX LASER","20:15","23:20",331,422],["7관 리클라이너","러브 와이파이 궁","","14:15","16:14",70,93],["7관 리클라이너","러브 와이파이 궁","","16:40","18:39",93,93],["7관 리클라이너","서울의 밤","","12:30","13:52",87,93],["템퍼 시네마 CINE de CHEF","슬픈 열대","","19:50","21:42",30,30],["스트레스리스 시네마 CINE de CHEF","슬픈 열대","","12:30","14:22",60,60],["5관","슬픈 열대","","10:50","12:47",278,278],["5관","슬픈 열대","","13:10","15:07",270,278],["5관","슬픈 열대","","15:30","17:27",276,278],["5관","슬픈 열대","","20:10","22:07",275,278],["5관","슬픈 열대","","22:30","24:27",278,278],["7관 리클라이너","완벽한 초대","","19:10","21:07",93,93],["7관 리클라이너","완벽한 초대","","21:30","23:27",93,93],["2관 SCREENX 리클라이너","임영웅│아임 히어로 더 스타디움 2","SCREENX","10:00","12:34",121,124],["2관 SCREENX 리클라이너","임영웅│아임 히어로 더 스타디움 2","SCREENX","12:55","15:29",122,124],["2관 SCREENX 리클라이너","임영웅│아임 히어로 더 스타디움 2","SCREENX","16:00","18:34",124,124],["2관 SCREENX 리클라이너","임영웅│아임 히어로 더 스타디움 2","SCREENX","18:55","21:29",120,124],["2관 SCREENX 리클라이너","임영웅│아임 히어로 더 스타디움 2","SCREENX","21:50","24:24",124,124],["IMAX관","임영웅│아임 히어로 더 스타디움 2","IMAX LASER","13:55","16:29",408,422],["4DX관","폭설","4DX","11:00","12:39",128,128],["템퍼 시네마 CINE de CHEF","폭설","","10:40","12:14",30,30],["템퍼 시네마 CINE de CHEF","폭설","","13:20","14:54",30,30],["스트레스리스 시네마 CINE de CHEF","폭설","","18:40","20:14",60,60],["스트레스리스 시네마 CINE de CHEF","폭설","","20:50","22:24",60,60],["7관 리클라이너","폭설","","10:10","11:49",92,93],["3관 리클라이너","폭설","","12:10","13:49",140,142],["6관","폭설","","15:50","17:29",331,333],["3관 리클라이너","폭설","","17:40","19:19",141,142],["3관 리클라이너","폭설","","19:40","21:19",140,142],["6관","폭설","","20:30","22:09",333,333],["3관 리클라이너","폭설","","21:40","23:19",142,142],["6관","폭설","","22:30","24:09",333,333],["3관 리클라이너","폴2-데드포인트","","10:00","11:48",142,142],["템퍼 시네마 CINE de CHEF","헝거게임 50번째 추첨의 날","","16:10","18:53",30,30],["스트레스리스 시네마 CINE de CHEF","헥스-마녀왕국","자막","10:00","11:54",60,60],["6관","헥스-마녀왕국","자막","13:30","15:29",333,333],["5관","헥스-마녀왕국","자막","17:50","19:49",276,278],["4DX관","호프","ULTRA 4DX","13:20","16:06",128,128],["4DX관","호프","ULTRA 4DX","16:30","19:16",127,128],["4DX관","호프","ULTRA 4DX","20:00","22:46",127,128]],"CGV 서면삼정타워|2026-12-02":[["4관 greencore관","극장판 치이카와-인어 섬의 비밀","자막","11:45","13:34",131,142],["4관 greencore관","극장판 치이카와-인어 섬의 비밀","자막","16:30","18:19",137,142],["4관 greencore관","극장판 치이카와-인어 섬의 비밀","자막","21:15","23:04",139,142],["3관","라라랜드","","15:40","17:58",165,176],["3관","라라랜드","","20:35","22:53",171,176],["4관 greencore관","머지않아, 이별입니다","","13:55","16:10",128,142],["4관 greencore관","머지않아, 이별입니다","","18:40","20:55",120,142],["7관 리클라이너","슬픈 열대","","10:45","12:42",113,124],["7관 리클라이너","슬픈 열대","","13:00","14:57",105,124],["7관 리클라이너","슬픈 열대","","15:15","17:12",108,124],["7관 리클라이너","슬픈 열대","","17:30","19:27",111,124],["7관 리클라이너","슬픈 열대","","19:45","21:42",103,124],["7관 리클라이너","슬픈 열대","","22:00","23:57",111,124],["6관 리클라이너","폭설","","10:00","11:39",113,124],["8관 리클라이너","폭설","","10:30","12:09",108,116],["5관 리클라이너","폭설","","11:00","12:39",109,116],["1관 리클라이너","폭설","","11:30","13:09",149,159],["6관 리클라이너","폭설","","12:00","13:39",113,124],["8관 리클라이너","폭설","","12:30","14:09",108,116],["5관 리클라이너","폭설","","13:00","14:39",110,116],["1관 리클라이너","폭설","","13:30","15:09",151,159],["6관 리클라이너","폭설","","14:00","15:39",111,124],["8관 리클라이너","폭설","","14:30","16:09",106,116],["5관 리클라이너","폭설","","15:00","16:39",103,116],["1관 리클라이너","폭설","","15:30","17:09",150,159],["6관 리클라이너","폭설","","16:00","17:39",113,124],["8관 리클라이너","폭설","","16:30","18:09",108,116],["5관 리클라이너","폭설","","17:00","18:39",108,116],["1관 리클라이너","폭설","","17:30","19:09",149,159],["6관 리클라이너","폭설","","18:00","19:39",113,124],["8관 리클라이너","폭설","","18:30","20:09",106,116],["5관 리클라이너","폭설","","19:00","20:39",108,116],["1관 리클라이너","폭설","","19:30","21:09",142,159],["6관 리클라이너","폭설","","20:00","21:39",109,124],["8관 리클라이너","폭설","","20:30","22:09",108,116],["5관 리클라이너","폭설","","21:00","22:39",109,116],["1관 리클라이너","폭설","","21:30","23:09",151,159],["6관 리클라이너","폭설","","22:00","23:39",113,124],["2관","폴2-데드포인트","","11:25","13:13",173,176],["2관","폴2-데드포인트","","13:30","15:18",173,176],["2관","폴2-데드포인트","","21:45","23:33",173,176],["2관","헝거게임 50번째 추첨의 날","","15:35","18:23",171,176],["2관","헝거게임 50번째 추첨의 날","","18:40","21:28",169,176],["3관","헥스-마녀왕국","자막","11:00","12:59",173,176],["3관","헥스-마녀왕국","자막","13:20","15:19",172,176],["3관","헥스-마녀왕국","자막","18:15","20:14",173,176]],"CGV 서면삼정타워|2026-12-03":[["5관 리클라이너","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","10:30","12:21",106,116],["6관 리클라이너","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","11:35","13:26",113,124],["5관 리클라이너","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","12:40","14:31",108,116],["6관 리클라이너","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","13:45","15:36",113,124],["5관 리클라이너","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","14:50","16:41",96,116],["6관 리클라이너","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","15:55","17:46",111,124],["5관 리클라이너","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","17:00","18:51",91,116],["6관 리클라이너","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","18:05","19:56",113,124],["5관 리클라이너","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","19:10","21:01",78,116],["6관 리클라이너","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","20:15","22:06",111,124],["5관 리클라이너","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","21:20","23:11",104,116],["4관 greencore관","극장판 치이카와-인어 섬의 비밀","자막","11:45","13:34",138,142],["4관 greencore관","극장판 치이카와-인어 섬의 비밀","자막","16:30","18:19",139,142],["4관 greencore관","극장판 치이카와-인어 섬의 비밀","자막","21:15","23:04",138,142],["2관","라라랜드","","16:55","19:13",173,176],["4관 greencore관","머지않아, 이별입니다","","13:55","16:10",138,142],["4관 greencore관","머지않아, 이별입니다","","18:40","20:55",137,142],["2관","머지않아, 이별입니다","","19:30","21:45",173,176],["3관","슬픈 열대","","15:50","17:47",167,176],["3관","슬픈 열대","","20:25","22:22",171,176],["1관 리클라이너","폭설","","10:00","11:39",151,159],["1관 리클라이너","폭설","","12:00","13:39",151,159],["7관 리클라이너","폭설","","12:40","14:19",114,124],["8관 리클라이너","폭설","","13:20","14:59",108,116],["1관 리클라이너","폭설","","14:00","15:39",148,159],["7관 리클라이너","폭설","","14:40","16:19",114,124],["8관 리클라이너","폭설","","15:20","16:59",107,116],["1관 리클라이너","폭설","","16:00","17:39",151,159],["7관 리클라이너","폭설","","16:40","18:19",114,124],["8관 리클라이너","폭설","","17:20","18:59",108,116],["1관 리클라이너","폭설","","18:00","19:39",150,159],["7관 리클라이너","폭설","","18:40","20:19",114,124],["8관 리클라이너","폭설","","19:20","20:59",107,116],["1관 리클라이너","폭설","","20:00","21:39",149,159],["7관 리클라이너","폭설","","20:40","22:19",110,124],["8관 리클라이너","폭설","","21:20","22:59",105,116],["1관 리클라이너","폭설","","22:00","23:39",151,159],["2관","폴2-데드포인트","","11:45","13:33",172,176],["2관","폴2-데드포인트","","22:00","23:48",173,176],["2관","헝거게임 50번째 추첨의 날","","13:50","16:38",173,176],["3관","헥스-마녀왕국","자막","11:00","12:59",173,176],["3관","헥스-마녀왕국","자막","18:05","20:04",173,176]],"CGV 서면|2026-12-02":[["ART2관","고래의 바다","","20:00","21:41",42,48],["7관","극장판 진격의 거인-자유의 날개","자막","11:10","13:21",160,166],["4관","극장판 치이카와-인어 섬의 비밀","자막","10:00","11:49",225,237],["9관","극장판 치이카와-인어 섬의 비밀","자막","17:20","19:09",233,237],["7관","내일의 민재","","16:35","18:24",165,166],["7관","내일의 민재","","21:25","23:14",166,166],["임권택관 ART1관","더 랍스터","","20:35","22:43",93,94],["IMAX관","듄-파트 2 특별판","IMAX","10:00","13:05",296,358],["IMAX관","듄-파트 2 특별판","IMAX","16:20","19:25",329,358],["IMAX관","듄-파트 2 특별판","IMAX","19:45","22:50",310,358],["3관 BUSINESS","러브 와이파이 궁","","12:45","14:44",141,165],["8관","러브 와이파이 궁","","17:00","18:59",143,166],["8관","러브 와이파이 궁","","19:20","21:19",152,166],["ART2관","마른 잎","","11:00","14:16",38,48],["8관","머지않아, 이별입니다","","11:30","13:45",124,166],["8관","머지않아, 이별입니다","","21:40","23:55",149,166],["3관 BUSINESS","박쥐","","17:30","19:53",135,165],["7관","베헤모스!","","13:55","16:12",160,166],["7관","베헤모스!","","18:45","21:02",166,166],["4관","베헤모스!","","20:45","23:02",236,237],["ART2관","스윙걸즈","","14:40","16:33",40,48],["9관","슬픈 열대","","10:20","12:17",237,237],["9관","슬픈 열대","","12:40","14:37",220,237],["9관","슬픈 열대","","15:00","16:57",228,237],["9관","슬픈 열대","","19:40","21:37",234,237],["9관","슬픈 열대","","22:00","23:57",237,237],["6관","연지구 디 오리지널 4K","","14:00","15:47",161,166],["2관","연지구 디 오리지널 4K","","19:50","21:37",168,171],["임권택관 ART1관","와일드 호스 나인","","10:30","12:36",89,94],["임권택관 ART1관","완벽한 초대","","15:15","17:12",80,94],["2관","완벽한 초대","","11:20","13:17",158,171],["6관","완벽한 초대","","21:10","23:07",165,166],["ART2관","유레카","","16:55","19:32",36,48],["임권택관 ART1관","인사이드 르윈","","13:00","14:55",1,94],["3관 BUSINESS","인사이드 르윈","","15:10","17:05",143,165],["4관","인사이드 르윈","","18:30","20:25",223,237],["SCREENX관","임영웅│아임 히어로 더 스타디움 2","SCREENX","11:10","13:44",329,340],["SCREENX관","임영웅│아임 히어로 더 스타디움 2","SCREENX","14:15","16:49",340,340],["SCREENX관","임영웅│아임 히어로 더 스타디움 2","SCREENX","17:10","19:44",338,340],["SCREENX관","임영웅│아임 히어로 더 스타디움 2","SCREENX","20:05","22:39",340,340],["IMAX관","임영웅│아임 히어로 더 스타디움 2","IMAX","13:25","15:59",345,358],["6관","전자오락수호대","","18:50","20:50",2,166],["3관 BUSINESS","토니 에드만","","20:10","23:02",151,165],["임권택관 ART1관","패러렐 테일즈-데칼로그","","17:40","20:11",49,94],["8관","패러렐 테일즈-데칼로그","","14:05","16:36",90,166],["4DX관","폭설","4DX","10:10","11:49",131,132],["2관","폭설","","13:40","15:19",170,171],["4관","폭설","","14:30","16:09",236,237],["2관","폭설","","15:40","17:19",171,171],["4관","폭설","","16:30","18:09",237,237],["2관","폭설","","17:50","19:29",171,171],["2관","폭설","","22:00","23:39",169,171],["4관","폴2-데드포인트","","12:20","14:08",237,237],["6관","헝거게임 50번째 추첨의 날","","10:50","13:38",166,166],["3관 BUSINESS","헥스-마녀왕국","자막","10:25","12:24",160,165],["6관","헥스-마녀왕국","자막","16:30","18:29",166,166],["4DX관","호프","4DX","12:10","14:56",132,132],["4DX관","호프","4DX","15:30","18:16",132,132],["4DX관","호프","4DX","18:40","21:26",131,132],["4DX관","호프","4DX","21:50","24:36",132,132]],"CGV 서면|2026-12-03":[["ART2관","고래의 바다","","16:30","18:11",44,48],["7관","극장판 진격의 거인-자유의 날개","자막","11:10","13:21",136,166],["2관","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","자막","10:20","12:11",169,171],["2관","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","자막","14:55","16:46",171,171],["2관","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","12:35","14:26",171,171],["2관","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","17:15","19:06",168,171],["2관","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","19:30","21:21",167,171],["2관","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","21:45","23:36",171,171],["9관","극장판 치이카와-인어 섬의 비밀","자막","10:20","12:09",237,237],["9관","극장판 치이카와-인어 섬의 비밀","자막","17:10","18:59",237,237],["8관","내일의 민재","","10:40","12:29",158,166],["임권택관 ART1관","더 랍스터","","11:20","13:28",94,94],["IMAX관","듄-파트 2 특별판","IMAX","10:00","13:05",345,358],["IMAX관","듄-파트 2 특별판","IMAX","16:20","19:25",340,358],["IMAX관","듄-파트 2 특별판","IMAX","19:45","22:50",339,358],["3관 BUSINESS","러브 와이파이 궁","","12:45","14:44",155,165],["8관","러브 와이파이 궁","","15:40","17:39",141,166],["8관","러브 와이파이 궁","","18:00","19:59",150,166],["ART2관","레이오버 호텔","","10:45","12:37",42,48],["ART2관","마른 잎","","18:50","22:06",39,48],["4관","머지않아, 이별입니다","","13:00","15:15",216,237],["7관","머지않아, 이별입니다","","16:35","18:50",156,166],["8관","머지않아, 이별입니다","","20:20","22:35",147,166],["3관 BUSINESS","미치광이 피에로","","20:40","22:41",149,165],["7관","베헤모스!","","13:55","16:12",164,166],["7관","베헤모스!","","21:30","23:47",165,166],["9관","슬픈 열대","","12:30","14:27",236,237],["9관","슬픈 열대","","14:50","16:47",235,237],["9관","슬픈 열대","","19:20","21:17",230,237],["9관","슬픈 열대","","21:40","23:37",234,237],["7관","연지구 디 오리지널 4K","","19:10","20:57",165,166],["임권택관 ART1관","완벽한 초대","","13:50","15:47",88,94],["ART2관","유레카","","13:15","15:52",38,48],["임권택관 ART1관","인사이드 르윈","","16:10","18:05",65,94],["임권택관 ART1관","인사이드 르윈","","21:20","23:15",84,94],["3관 BUSINESS","인사이드 르윈","","15:10","17:05",151,165],["SCREENX관","임영웅│아임 히어로 더 스타디움 2","SCREENX","11:30","14:04",337,340],["SCREENX관","임영웅│아임 히어로 더 스타디움 2","SCREENX","14:25","16:59",337,340],["SCREENX관","임영웅│아임 히어로 더 스타디움 2","SCREENX","17:20","19:54",340,340],["SCREENX관","임영웅│아임 히어로 더 스타디움 2","SCREENX","20:15","22:49",340,340],["IMAX관","임영웅│아임 히어로 더 스타디움 2","IMAX","13:25","15:59",353,358],["3관 BUSINESS","토니 에드만","","17:30","20:22",152,165],["임권택관 ART1관","패러렐 테일즈-데칼로그","","18:25","20:56",42,94],["8관","패러렐 테일즈-데칼로그","","12:50","15:21",110,166],["4DX관","폭설","4DX","10:10","11:49",130,132],["4관","폭설","","11:00","12:39",237,237],["4관","폭설","","15:50","17:29",237,237],["4관","폭설","","17:50","19:29",237,237],["4관","폭설","","19:55","21:34",235,237],["4관","폭설","","22:00","23:39",237,237],["6관","폴2-데드포인트","","14:00","15:48",166,166],["6관","헝거게임 50번째 추첨의 날","","10:50","13:38",165,166],["3관 BUSINESS","헥스-마녀왕국","자막","10:10","12:09",164,165],["4DX관","호프","4DX","12:10","14:56",132,132],["4DX관","호프","4DX","15:30","18:16",132,132],["4DX관","호프","4DX","18:40","21:26",130,132],["4DX관","호프","4DX","21:50","24:36",132,132]],"CGV 대연|2026-12-02":[["6관","극장판 치이카와-인어 섬의 비밀","자막","15:20","17:09",121,122],["6관","극장판 치이카와-인어 섬의 비밀","자막","20:00","21:49",122,122],["6관","극장판 치이카와-인어 섬의 비밀","더빙","17:40","19:29",121,122],["3관","내일의 민재","","14:00","15:49",135,135],["3관","내일의 민재","","18:45","20:34",135,135],["4관","러브 와이파이 궁","","14:00","15:59",128,136],["4관","러브 와이파이 궁","","16:20","18:19",135,136],["4관","러브 와이파이 궁","","18:40","20:39",132,136],["4관","러브 와이파이 궁","","21:00","22:59",136,136],["3관","머지않아, 이별입니다","","16:10","18:25",124,135],["3관","머지않아, 이별입니다","","21:00","23:15",133,135],["8관","슬픈 열대","","13:00","14:57",131,136],["8관","슬픈 열대","","15:20","17:17",135,136],["8관","슬픈 열대","","17:40","19:37",135,136],["8관","슬픈 열대","","20:00","21:57",134,136],["2관","최종면접","","14:00","15:57",122,122],["5관","폭설","","13:00","14:39",279,279],["1관","폭설","","14:00","15:39",107,107],["5관","폭설","","15:20","16:59",279,279],["1관","폭설","","16:20","17:59",107,107],["5관","폭설","","17:40","19:19",279,279],["1관","폭설","","18:40","20:19",107,107],["5관","폭설","","20:00","21:39",278,279],["1관","폭설","","21:00","22:39",107,107],["6관","폴2-데드포인트","","13:00","14:48",122,122],["2관","폴2-데드포인트","","16:20","18:08",122,122],["2관","헝거게임 50번째 추첨의 날","","18:40","21:28",121,122],["7관","헥스-마녀왕국","자막","13:00","14:59",134,134],["7관","헥스-마녀왕국","자막","17:40","19:39",134,134],["7관","헥스-마녀왕국","자막","20:00","21:59",134,134],["7관","헥스-마녀왕국","더빙","15:20","17:19",134,134]],"CGV 대연|2026-12-03":[["8관","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","13:00","14:51",136,136],["4관","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","14:00","15:51",128,136],["4관","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","16:20","18:11",136,136],["4관","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","18:40","20:31",131,136],["4관","극장판 짱구는 못말려-기기괴괴! 나의 요괴 바캉스","더빙","21:00","22:51",136,136],["6관","극장판 치이카와-인어 섬의 비밀","자막","15:20","17:09",122,122],["6관","극장판 치이카와-인어 섬의 비밀","자막","20:00","21:49",122,122],["6관","극장판 치이카와-인어 섬의 비밀","더빙","17:40","19:29",122,122],["3관","내일의 민재","","14:00","15:49",135,135],["3관","내일의 민재","","18:45","20:34",135,135],["1관","러브 와이파이 궁","","14:00","15:59",104,107],["1관","러브 와이파이 궁","","16:20","18:19",104,107],["1관","러브 와이파이 궁","","18:40","20:39",105,107],["1관","러브 와이파이 궁","","21:00","22:59",104,107],["3관","머지않아, 이별입니다","","16:10","18:25",134,135],["3관","머지않아, 이별입니다","","21:00","23:15",133,135],["8관","슬픈 열대","","15:20","17:17",131,136],["8관","슬픈 열대","","17:40","19:37",133,136],["8관","슬픈 열대","","20:00","21:57",130,136],["2관","최종면접","","14:00","15:57",122,122],["5관","폭설","","13:00","14:39",279,279],["5관","폭설","","15:20","16:59",275,279],["5관","폭설","","17:40","19:19",279,279],["5관","폭설","","20:00","21:39",277,279],["6관","폴2-데드포인트","","13:00","14:48",122,122],["2관","폴2-데드포인트","","16:20","18:08",122,122],["2관","헝거게임 50번째 추첨의 날","","18:40","21:28",122,122],["7관","헥스-마녀왕국","자막","13:00","14:59",134,134],["7관","헥스-마녀왕국","자막","17:40","19:39",134,134],["7관","헥스-마녀왕국","자막","20:00","21:59",134,134],["7관","헥스-마녀왕국","더빙","15:20","17:19",134,134]]}).forEach(([k, v]) => { const [th, d] = k.split('|'); (CX_REAL[th] = CX_REAL[th] || {})[d] = v; });
  // 시간표 영화 제목 → 사이트 영화 찾기 (없으면 제목만 있는 영화로 보여 줘요)
  const CX_EXTRA = {};
  const titleKey = (s) => String(s || '').replace(/[\s:·\-│|〈〉<>!?,.]/g, '').replace(/^극장판/, '').toLowerCase();
  const CX_POSTER = { '거짓말-4K 무삭제 완전판': 'images/cx/45043.jpg', '고래의 바다': 'images/cx/1706662.jpg', '극장판 진격의 거인-자유의 날개': 'images/cx/330081.jpg', '내일의 민재': 'images/cx/1384112.jpg', '눈 내리는 여름, 너에게': 'images/cx/1756431.jpg', '더 랍스터': 'images/cx/254320.jpg', '듄-파트 2 특별판': 'images/cx/693134.jpg', '라라랜드': 'images/cx/313369.jpg', '러브 와이파이 궁': 'images/cx/1802305.jpg', '레이오버 호텔': 'images/cx/1454819.jpg', '로미오와 줄리엣': 'images/cx/454.jpg', '마른 잎': 'images/cx/1057888.jpg', '머지않아, 이별입니다': 'images/cx/1559123.jpg', '명탐정 코난-하이웨이의 타천사': 'images/cx/1545621.jpg', '미치광이 피에로': 'images/cx/2786.jpg', '박쥐': 'images/cx/22536.jpg', '서울의 밤': 'images/cx/1600554.jpg', '스윙걸즈': 'images/cx/36592.jpg', '아름다운 초저녁달': 'images/cx/1410955.jpg', '연지구 디 오리지널 4K': 'images/cx/68883.jpg', '완벽한 집': 'images/cx/1535897.jpg', '원스': 'images/cx/5723.jpg', '유레카': 'images/cx/38047.jpg', '인사이드 르윈': 'images/cx/86829.jpg', '임영웅│아임 히어로 더 스타디움 2': 'images/cx/1809304.jpg', '전자오락수호대': 'images/cx/1688392.jpg', '토니 에드만': 'images/cx/374475.jpg', '패러렐 테일즈-데칼로그': 'images/cx/1157869.jpg', '포킴스-네 남자의 이야기': 'images/cx/1812380.jpg', '호프': 'images/cx/1058424.jpg' };
  function cxMovieFor(title, all) {
    const k = titleKey(title);
    const hit = all.find(m => titleKey(m.title) === k) || all.find(m => { const t = titleKey(m.title); return t.length >= 3 && k.length >= 3 && (t.includes(k) || k.includes(t)); });
    if (hit) return hit;
    const id = 'cgv' + [...k].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36);
    return CX_EXTRA[id] || (CX_EXTRA[id] = { id, title, en: '', rel: 0, c: palette(id), extra: true, ...(CX_POSTER[title] ? { poster: CX_POSTER[title] } : {}) });
  }
  const cxFind = (id) => findMovie(id) || CX_EXTRA[id] || null;
  const scrOrder = (s) => { const n = parseInt(s, 10); return isNaN(n) ? 100 + String(s).charCodeAt(0) : n; };
  const CX_SCREENS = { 'CGV 대연': 8, 'CGV 서면': 10, 'CGV 서면삼정타워': 9, 'CGV 센텀시티': 10, 'CGV 해운대': 7, 'CGV 남포': 7, 'CGV 동래': 6, 'CGV 아시아드': 8, 'CGV 하단아트몰링': 8, 'CGV 화명': 7 };
  const CX_AREA = { 'CGV 대연': '남구', 'CGV 서면': '부산진구', 'CGV 서면삼정타워': '부산진구', 'CGV 센텀시티': '해운대구', 'CGV 해운대': '해운대구', 'CGV 남포': '중구', 'CGV 동래': '동래구', 'CGV 아시아드': '연제구', 'CGV 하단아트몰링': '사하구', 'CGV 화명': '북구' };
  const hhmm = (x) => `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`;
  function cxShows() { const out = []; reviewDocs.forEach(doc => Object.entries(doc.cx || {}).forEach(([k, v]) => { if (v && v.t === 's' && v.mv) out.push({ ...v, key: k, uid: doc.uid }); })); return out; }
  function cxSchedule(th, d, all) {
    const realDay = (CX_REAL[th] || {})[d];
    if (realDay) {   // 실제 시간표
      const map = {};
      realDay.forEach(([scr, title, tag, st, en, left, total]) => {
        const m = cxMovieFor(title, all); const k = scr + '|' + m.id + '|' + tag;
        const row = map[k] || (map[k] = { scr, m, tag, times: [], seats: {}, custom: false, real: true });
        if (!row.times.includes(st)) row.times.push(st); row.seats[st] = [left, total];
      });
      const rows = Object.values(map);
      cxShows().filter(s => s.th === th && s.d === d).forEach(s => { const m = all.find(x => x.id === s.mv); if (!m) return; let row = rows.find(x => x.custom && x.scr === s.scr && x.m.id === m.id); if (!row) { row = { scr: s.scr, m, times: [], custom: true }; rows.push(row); } if (!row.times.includes(s.tm)) row.times.push(s.tm); });
      rows.forEach(x => x.times.sort());
      return rows.sort((a, b) => (b.custom - a.custom) || scrOrder(a.scr) - scrOrder(b.scr) || a.scr.localeCompare(b.scr) || a.m.title.localeCompare(b.m.title));
    }
    const r = seeded(th + '|' + d);
    const nowM = all.filter(m => m.rel <= 0).sort((a, b) => popScore(b) - popScore(a) || b.rel - a.rel);
    const rows = [];
    if (nowM.length) {
      const n = CX_SCREENS[th] || 7;
      for (let i = 0; i < n; i++) {
        const m = nowM[i < Math.min(3, nowM.length) ? i : Math.floor(r() * nowM.length)];   // 인기작은 여러 관에서 상영
        const step = Math.ceil(((+m.run || 110) + 20) / 10) * 10;   // 상영 시간 + 정리 시간
        const times = []; for (let t = 9 * 60 + Math.floor(r() * 10) * 10; t <= 23 * 60 + 40; t += step) times.push(hhmm(t));
        rows.push({ scr: `${i + 1}관`, m, times, custom: false });
      }
    }
    cxShows().filter(s => s.th === th && s.d === d).forEach(s => {   // 직접 추가한 회차
      const m = all.find(x => x.id === s.mv); if (!m) return;
      let row = rows.find(x => x.custom && x.scr === s.scr && x.m.id === m.id);
      if (!row) { row = { scr: s.scr, m, times: [], custom: true }; rows.push(row); }
      if (!row.times.includes(s.tm)) row.times.push(s.tm);
    });
    rows.forEach(x => x.times.sort());
    return rows.sort((a, b) => (b.custom - a.custom) || (parseInt(a.scr) - parseInt(b.scr)));
  }
  // 넓은 화면: 시간표(왼쪽) 옆에 좌석판(오른쪽)이 바로 나와요. 좁은 화면은 아래로 이어져요
  const cxSideBySide = () => { try { return window.matchMedia('(min-width: 1024px)').matches; } catch { return false; } };
  function pageCxList(all) {
    const { waits, drops } = cxAll();
    const live = drops.filter(dropLive).sort((a, b) => b.at - a.at);
    const lw = waits.filter(cxLive);
    const mine = lw.filter(w => w.uid === myId);
    const myDrops = live.filter(d => d.uid === myId);   // 내가 올린 취소표 (취소표 내놓기)
    const myN = mine.length + myDrops.length;
    const pth = cxUI.pth;
    if (!cxUI.d) cxUI.d = ymd(new Date());
    const thStat = (th) => ({ n: new Set(lw.filter(w => w.th === th).map(w => w.uid)).size, d: live.filter(x => x.th === th).length });
    const head = `<div class="cx-head cx-sum"><div class="cx-head-top"><b>🧍 지금 <span class="cx-n">${new Set(lw.map(w => w.uid)).size}</span>명이 취소표를 기다리고 있어요</b><button type="button" class="cx-cancel-all" data-cx-cancel-all${myN ? '' : ' disabled title="설정한 취소표가 없어요"'}>🔕 내 취소표 설정 취소${myN ? ` <span>${myN}</span>` : ''}</button></div><span class="muted">${live.length ? `🎟️ 방금 나온 취소표 ${live.length}장 · 30분 동안 보여요` : '극장 → 회차를 고르고 원하는 구역을 정하면, 그 자리가 나왔을 때 바로 알려 드려요.'}</span></div>
      ${live.length ? `<div class="cx-drops">${live.map(d => `<div class="cx-drop"><span class="cx-new">🎟️ 취소표</span><b>${esc(d.title || '')}</b><span>${esc(d.th)} · ${fmtMD(d.d)} ${esc(d.tm)} · ${esc(dropLabel(d))}</span><span class="muted">${agoText(d.at)}</span>${d.uid === myId ? `<button type="button" class="cx-drop-del" data-cx-del2="${esc(d.key)}" title="내가 올린 취소표를 내려요">취소표 취소</button>` : ''}<a class="link" href="https://www.cgv.co.kr/ticket/" target="_blank" rel="noopener">CGV에서 잡기 ↗</a></div>`).join('')}</div>` : ''}
      ${mine.length ? `<div class="cx-mine"><span class="muted">내가 기다리는 회차</span>${mine.map(w => `<span class="cx-chip">${esc(w.title || '')} · ${esc(w.th)} ${fmtMD(w.d)} ${esc(w.tm)} · ${esc(waitLabel(w))}<button type="button" data-cx-del2="${esc(w.key)}" title="그만 기다리기" aria-label="그만 기다리기">✕</button></span>`).join('')}</div>` : ''}`;
    // ① 극장
    const step1 = `<div class="group-label cx-step"><span>① 극장 고르기</span><span>부산 CGV</span></div>
      <div class="cx-theaters${pth ? ' picked' : ''}">${CX_THEATERS.map(th => { const st = thStat(th); return `<button type="button" class="cx-th${pth === th ? ' on' : ''}" data-cx-th-pick="${esc(th)}"><b>${esc(th.replace('CGV ', ''))}</b>${st.n || st.d ? `<span class="cx-th-n">${st.d ? `🎟️ ${st.d}` : ''}${st.d && st.n ? ' · ' : ''}${st.n ? `🧍 ${st.n}` : ''}</span>` : ''}</button>`; }).join('')}</div>`;
    if (!pth) return listIntro('취소표 줍기', '매진된 회차의 취소표를 함께 기다려요. 먼저 극장을 골라 주세요.', null) + subNav('movies-cx') + `<div class="list-gap"></div>` + head + step1;
    // ② 상영관별 영화 · 시간
    const days = [0, 1, 2].map(k => { const dt = addDays(new Date(), k); return { d: ymd(dt), label: k === 0 ? '오늘' : k === 1 ? '내일' : '모레', md: `${dt.getMonth() + 1}/${dt.getDate()}`, wd: '일월화수목금토'[dt.getDay()] }; });
    const rows = cxSchedule(pth, cxUI.d, all);
    const isReal = !!(CX_REAL[pth] || {})[cxUI.d];
    const chip = (m, scr, tm, row) => {
      const st = row && row.seats && row.seats[tm];
      const past = !cxLive({ d: cxUI.d, tm });
      const nw = new Set(lw.filter(w => w.mv === m.id && w.th === pth && w.d === cxUI.d && w.tm === tm).map(w => w.uid)).size;
      const nd = live.filter(x => x.mv === m.id && x.th === pth && x.d === cxUI.d && x.tm === tm).length;
      const on = cxUI.mv === m.id && cxUI.tm === tm && cxUI.scr === scr && cxUI.th === pth;
      return `<button type="button" class="cx-tm${on ? ' on' : ''}${nd ? ' drop' : ''}" data-cx-show="${esc(m.id)}|${esc(scr)}|${esc(tm)}" data-cx-total="${st ? st[1] : ''}" ${past ? 'disabled' : ''}><b>${esc(tm)}</b>${st ? `<small>${st[0]}/${st[1]}석</small>` : ''}${nd ? `<span>🎟️ ${nd}</span>` : nw ? `<span>🧍 ${nw}</span>` : ''}</button>`;
    };
    const step2 = `<div class="group-label cx-step" id="cx-step2"><span>② ${esc(pth)} · 상영관과 시간 고르기</span><span>${isReal ? `✅ 실제 시간표 · ${CX_REAL_NOTE}` : '예시 시간표'}</span></div>
      <div class="cx-days">${days.map(x => `<button type="button" class="tag-btn" data-cx-day="${x.d}" aria-pressed="${cxUI.d === x.d}">${x.label} ${x.md} (${x.wd})${(CX_REAL[pth] || {})[x.d] ? ' ✅' : ''}</button>`).join('')}</div>
      <div class="cx-sched">${rows.length ? rows.map(x => `<div class="cx-scr${x.custom ? ' custom' : ''}"><div class="cx-scr-h"><span class="cx-scr-n">${esc(x.scr)}</span>${frame(x.m, 'poster', 1)}<div><b>${esc(x.m.title)}</b><span class="muted">${[x.tag, x.m.rate ? rateLabel(x.m.rate) : '', x.m.run ? x.m.run + '분' : '', x.custom ? '직접 추가한 회차' : ''].filter(Boolean).map(esc).join(' · ')}</span></div></div><div class="cx-times">${x.times.map(tm => chip(x.m, x.scr, tm, x)).join('')}</div></div>`).join('') : '<div class="note">상영 중인 영화가 없어요.</div>'}</div>
      <details class="cx-add"><summary>＋ 실제 회차 직접 추가하기 <span class="muted">CGV 앱에서 본 회차가 위에 없으면 넣어 주세요</span></summary>
        <div class="cx-add-f"><label><span>영화</span><select id="cxa-mv">${all.filter(m => m.rel <= 0).map(m => `<option value="${esc(m.id)}">${esc(m.title)}</option>`).join('')}</select></label>
          <label><span>상영관</span><input type="text" id="cxa-scr" maxlength="10" placeholder="예: 3관"></label>
          <label><span>시간</span><input type="time" id="cxa-tm"></label>
          <button type="button" class="submit" data-cx-addshow>추가</button></div></details>
      <div class="hint cx-note">${isReal ? `✅ ${CX_REAL_NOTE}한 실제 시간표예요. 좌석 수는 <b>남은 좌석 / 전체 좌석</b>이고 확인한 시점 기준이라, 지금은 다를 수 있어요.` : '⚠️ 이 날짜는 실제 시간표가 없어서 상영 중인 영화로 만든 <b>예시 시간표</b>예요. 매진 여부와 정확한 시간은 CGV 앱에서 확인해 주세요.'}</div>`;
    // ③ 구역 · 인원
    const m = cxUI.mv && cxUI.th === pth ? cxFind(cxUI.mv) : null;
    const step3 = m && cxUI.tm ? `<div class="group-label cx-step" id="cx-step3"><span>③ 구역 · 인원 정하고 기다리기</span><span>🎟️</span></div><div id="cx-box">${cxBoxHTML(m, { fixed: true })}</div>` : '';
    return listIntro('취소표 줍기', '매진된 회차의 취소표를 함께 기다려요. 극장 → 상영관과 시간 → 구역 순서로 골라 주세요.', null) + subNav('movies-cx') + `<div class="list-gap"></div>` + head + step1
      + `<div class="cx-split${step3 ? ' has3' : ''}"><div class="cx-left">${step2}</div><div class="cx-right">${step3 || '<div class="cx-right-empty">🎟️<b>왼쪽 시간표에서 회차를 눌러 주세요</b><span>그 상영관의 좌석판이 여기에 나와요</span></div>'}</div></div>`;
  }
  document.addEventListener('click', async (e) => {
    if (e.target.closest('[data-goto-cx], [data-cxcol] a[href^="#movie-"]')) scrollTarget = 'cx-sec';
    const del = e.target.closest('[data-cx-del2]'); if (del) await cxDel(del.dataset.cxDel2);
    if (e.target.closest('[data-cx-cancel-all]')) await cxDelAll();
  }, true);
  document.addEventListener('click', async (e) => {
    const r = currentRoute(); if (!(r.view === 'list' && r.kind === 'movies-cx')) return;
    let b;
    if ((b = e.target.closest('[data-cx-th-pick]'))) { const rd = Object.keys(CX_REAL[b.dataset.cxThPick] || {}).sort().find(x => x >= ymd(new Date())); Object.assign(cxUI, { pth: b.dataset.cxThPick, mv: null, tm: '', scr: '', sel: [], msg: '' }, rd ? { d: rd } : {}); rerenderKeep(); setTimeout(() => $('cx-step2')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); return; }
    if ((b = e.target.closest('[data-cx-day]'))) { Object.assign(cxUI, { d: b.dataset.cxDay, mv: null, tm: '', scr: '', sel: [] }); rerenderKeep(); return; }
    if ((b = e.target.closest('[data-cx-show]'))) { const [mv, scr, tm] = b.dataset.cxShow.split('|'); Object.assign(cxUI, { mv, scr, tm, th: cxUI.pth, sel: [], msg: '', total: +b.dataset.cxTotal || 0 }); { const avail = cxAvailZones(); cxUI.zs = cxUI.zs.filter(z => avail.includes(z)); if (!avail.includes(cxUI.gz)) cxUI.gz = cxUI.zs[0] || avail[0]; } rerenderKeep(); if (!cxSideBySide()) setTimeout(() => $('cx-step3')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); return; }
    if (e.target.closest('[data-cx-addshow]')) {
      const mv = $('cxa-mv')?.value, scr = ($('cxa-scr')?.value || '').trim().slice(0, 10), tm = $('cxa-tm')?.value;
      if (!mv || !scr || !tm) { toast('영화 · 상영관 · 시간을 모두 넣어 주세요'); return; }
      if (!(myId && canWrite && storeState === 'ready')) { toast('로그인하면 회차를 추가할 수 있어요'); return; }
      const cx = cxClean({ ...(myDoc().cx || {}) });
      cx['s' + Date.now().toString(36)] = { t: 's', th: cxUI.pth, d: cxUI.d, scr: /관$/.test(scr) ? scr : scr + '관', mv, tm, at: Date.now() };
      try { await saveMyDoc({ cx }); Object.assign(cxUI, { mv, scr: /관$/.test(scr) ? scr : scr + '관', tm, th: cxUI.pth }); toast('회차를 추가했어요'); } catch { toast('추가하지 못했어요'); }
    }
  });
  // 좌석판: 마우스를 올리면 좌석 하나가 아니라 그 구역 전체가 한꺼번에 표시돼요
  document.addEventListener('mouseover', e => {
    const map = document.querySelector('.sb-map'); if (!map) return;
    const s = e.target.closest && e.target.closest('.sb-s, .sb-zones [data-cx-zone]');
    if (!s && e.target.closest('.sb-map')) return;
    const z = s ? s.dataset.cxZone : '';
    if (map.dataset.hz === z) return; map.dataset.hz = z;
    map.classList.toggle('hovering', !!z);
    map.querySelectorAll('.sb-s').forEach(b => b.classList.toggle('hov', b.dataset.cxZone === z));
    document.querySelectorAll('.sb-zones [data-cx-zone]').forEach(b => b.classList.toggle('hov', b.dataset.cxZone === z));
    const h = document.getElementById('sb-hint'); if (!h) return;
    const chip = z && document.querySelector('.sb-zones [data-cx-zone="' + z + '"]');
    h.classList.toggle('on', !!z);
    h.textContent = z ? `👆 ${chip ? chip.textContent : zoneName(z)} — ${cxUI.zs.includes(z) ? '누르면 이 구역 선택이 풀려요' : cxUI.zs.length >= CX_MAX_ZONES ? `이미 ${CX_MAX_ZONES}개를 골랐어요 · 하나를 풀고 눌러 주세요` : '누르면 이 구역이 통째로 골라져요'}` : '마우스를 올리면 구역마다 다른 색으로 표시돼요';
  });
  /*CX-END*/

  /* ---------- 리뷰 ---------- */
  // reviews/<viewerId> 문서 하나에 { films: { <영화id>: {rating, text, at}, ... } }
  const form = { filmId: null, nick: '', rating: 0, verdict: '', title: '', text: '', editing: false, busy: false, msg: '', err: false, confirmDel: null, filter: 'all', sort: 'new', open: null };
  Object.assign(form, { cmOpen: null, cmText: '', cmBusy: false, cmMsg: '', cmConfirm: null });
  const syncForm = () => { if ($('rv-text')) form.text = $('rv-text').value; if ($('rv-title')) form.title = $('rv-title').value; if ($('cm-text')) form.cmText = $('cm-text').value; if ($('rv-nick')) form.nick = $('rv-nick').value; };
  function reviewsFor(filmId) {
    const out = [];
    reviewDocs.forEach(d => { const r = d.films && d.films[filmId]; if (r && r.rating) out.push({ uid: d.uid, ...r }); });
    return out.sort((a, b) => (b.at || 0) - (a.at || 0));
  }
  const myFilms = () => (reviewDocs.find(d => d.uid === myId)?.films) || {};
  const starsRead = (n) => `<span class="stars-read" aria-label="별점 ${n}점">${'★'.repeat(n)}<span class="off">${'★'.repeat(5 - n)}</span></span>`;

  // 👍/👎: 직접 고른 값이 없으면(예전 리뷰) 별점 3점 이상을 👍로 봄
  // 추천: 각 사람의 reviews/<id> 문서 안 likes 맵에 "작성자id~영화id": true 로 저장
  const likeKey = (uid, filmId) => uid + '~' + filmId;
  const myDoc = () => reviewDocs.find(d => d.uid === myId) || { films: {}, likes: {}, comments: {}, hype: {}, seats: {}, taste: {}, cx: {} };
  // 기대돼요: 각 사람의 reviews/<id> 문서 안 hype 맵에 "영화id": true
  const hypeCount = (filmId) => reviewDocs.filter(d => d.hype && d.hype[filmId]).length;
  const myHype = (filmId) => !!(myDoc().hype || {})[filmId];
  function renderHype() {
    const box = $('hype-box'); if (!box) return;
    const id = currentRoute().id;
    const n = hypeCount(id), on = myHype(id);
    const can = myId && canWrite && storeState === 'ready';
    box.innerHTML = `<div class="rate-box"><div><span class="muted">기대지수</span>
      <div class="avg-big">${n}<small>명이 기대하고 있어요</small></div></div>
      <div><span class="muted">나도</span>${can
        ? `<button class="hype-btn" data-hype="${esc(id)}" aria-pressed="${on}"><span class="em">🍿</span> ${on ? '기대 중이에요' : '기대돼요'}</button><div class="muted">${on ? '다시 누르면 취소돼요.' : '개봉을 기다린다면 눌러 주세요.'}</div>`
        : `<div class="muted" style="padding-top:6px">${storeState === 'loading' ? '불러오는 중…' : (storeState === 'off' || !myId) ? '로그인하면 누를 수 있어요.' : '누를 권한이 없어요.'}</div>`}</div></div>`;
  }
  const myLikes = () => myDoc().likes || {};
  const likeCount = (uid, filmId) => { const k = likeKey(uid, filmId); return reviewDocs.filter(d => d.likes && d.likes[k]).length; };
  const docBody = (d, patch) => { const b = { films: d?.films || {}, likes: d?.likes || {}, comments: d?.comments || {}, hype: d?.hype || {} }; if (d?.nick) b.nick = d.nick; if (d?.seats && Object.keys(d.seats).length) b.seats = d.seats; if (d?.taste && Object.keys(d.taste).length) b.taste = d.taste; if (d?.cx && Object.keys(d.cx).length) b.cx = d.cx; /* 좌석 후기가 있을 때만 보냄 (예전 보안 규칙에서도 영화 리뷰는 저장되도록) */ return { ...b, ...patch }; };
  let useNick = false;   // GitHub 버전: 이름 대신 닉네임을 써요
  const savedNick = () => { try { return localStorage.getItem('smo.nick') || ''; } catch { return ''; } };
  const nickHTML = () => useNick ? `<input type="text" id="rv-nick" class="rv-title" maxlength="20" placeholder="닉네임 (다른 사람에게 보이는 이름, 20자까지)" value="${esc(form.nick || myDoc().nick || savedNick())}">` : '';
  async function saveMyDoc(patch) { await db.doc('reviews/' + myId).set(docBody(myDoc(), patch)); }
  // 댓글: 댓글 쓴 사람의 reviews/<id> 문서 안 comments 맵에 "리뷰작성자id~영화id~댓글id": {text, at}
  function commentsFor(authorUid, filmId) {
    const pre = authorUid + '~' + filmId + '~';
    const out = [];
    reviewDocs.forEach(d => Object.entries(d.comments || {}).forEach(([k, v]) => { if (k.startsWith(pre) && v && v.text) out.push({ key: k, by: d.uid, text: v.text, at: v.at || 0 }); }));
    return out.sort((a, b) => a.at - b.at);
  }
  const verdictOf = (r) => r.verdict === 'good' || r.verdict === 'bad' ? r.verdict : (r.rating >= 3 ? 'good' : 'bad');
  const vtag = (r) => verdictOf(r) === 'good' ? '<span class="vtag" role="img" aria-label="좋아요" title="좋아요">👍</span>' : '<span class="vtag" role="img" aria-label="싫어요" title="싫어요">👎</span>';
  function statsFor(id) {
    const list = reviewsFor(id);
    const n = list.length;
    const avg = n ? list.reduce((s, x) => s + x.rating, 0) / n : 0;
    const good = list.filter(r => verdictOf(r) === 'good').length;
    const dist = [5, 4, 3, 2, 1].map(s => [s, list.filter(r => r.rating === s).length]);
    const posts = list.filter(r => r.text || r.title);   // 별점만 준 사람은 평균에만 들어가고 글 목록에는 안 나옴
    return { list, n, avg, good, bad: n - good, dist, posts };
  }
  function ratingBoxHTML(id) {
    const st = statsFor(id);
    const mine = myId ? myFilms()[id] : null;
    const my = mine?.rating || 0;
    const can = myId && canWrite && storeState === 'ready';
    const why = storeState === 'loading' ? '불러오는 중…' : (storeState === 'off' || !myId) ? '로그인하면 별점을 매길 수 있어요.' : '별점을 매길 권한이 없어요.';
    return `<div class="rate-box">
      <div><span class="muted">평균 별점</span><div class="avg-big">${st.n ? '★ ' + st.avg.toFixed(1) : '–'}<small>${st.n ? `/ 5 · ${st.n}명 참여` : '아직 없어요'}</small></div></div>
      <div><span class="muted">내 별점</span>${can
        ? `<div class="stars quick" role="radiogroup" aria-label="내 별점">${[1, 2, 3, 4, 5].map(n => `<button type="button" role="radio" aria-checked="${my === n}" aria-label="${n}점" data-quick="${n}" class="${n <= my ? 'on' : ''}">★</button>`).join('')}</div><div class="muted">${my ? `${my}점을 줬어요. 다시 누르면 바뀌어요.` : '별을 눌러 별점을 매겨 주세요.'}</div>`
        : `<div class="muted" style="padding-top:6px">${why}</div>`}</div>
    </div>`;
  }
  function summaryHTML(st) {
    if (!st.n) return '';
    const gp = Math.round(st.good / st.n * 100);
    return `<div class="rv-sum">
      <div class="rv-score">${st.avg.toFixed(1)}<small>/ 5 · ${st.n}명</small></div>
      <div class="rv-bars">
        <div class="split" role="img" aria-label="좋아요 ${gp}퍼센트, 싫어요 ${100 - gp}퍼센트"><span class="good" style="width:${gp}%"></span></div>
        <div class="split-lbl"><span>👍 좋아요 ${gp}% (${st.good})</span><span>👎 싫어요 ${100 - gp}% (${st.bad})</span></div>
        <div class="dist">${st.dist.map(([s, c]) => `<span>${s}★</span><span class="dbar"><i style="width:${c / st.n * 100}%"></i></span><span class="muted">${c}</span>`).join('')}</div>
      </div></div>`;
  }
  function pickCard(r, kind) {
    const label = kind === 'good' ? '최근 👍 리뷰' : '최근 👎 리뷰';
    if (!r) return `<div class="pick"><span class="muted">${label}</span><span class="muted">아직 ${kind === 'good' ? '👍' : '👎'} 리뷰가 없어요.</span></div>`;
    return `<div class="pick"><span class="muted">${label}</span><div>${vtag(r)} ${starsRead(r.rating)}</div>${r.title ? `<b>${esc(r.title)}</b>` : ''}${r.text ? `<p>${esc(r.text)}</p>` : ''}<span class="muted"><span data-name="${esc(r.uid)}">관람객</span> · ${r.at ? fmtDate(new Date(r.at)) : ''}</span></div>`;
  }
  function renderSummary() {
    const box = $('review-summary'); if (!box) return;
    const id = form.filmId;
    const st = statsFor(id);
    let body;
    if (storeState === 'off') body = `<div class="note">리뷰는 claude.ai에 로그인한 상태에서 보고 쓸 수 있어요.</div>`;
    else if (storeState === 'loading') body = `<div class="note">리뷰를 불러오는 중…</div>`;
    else if (storeState === 'error') body = `<div class="note">리뷰를 불러오지 못했어요. 페이지를 다시 열어 주세요.</div>`;
    else if (!st.n) body = `<div class="note">아직 리뷰가 없어요. 첫 리뷰를 남겨 보세요.</div>`;
    else body = summaryHTML(st) + `<div class="rv-pick">${pickCard(st.posts.find(r => verdictOf(r) === 'good'), 'good')}${pickCard(st.posts.find(r => verdictOf(r) === 'bad'), 'bad')}</div>`;
    box.innerHTML = body + `<a class="rv-cta" href="#reviews-${id}"><span>${st.posts.length ? `리뷰 ${st.posts.length}개 모두 보기 · 리뷰 쓰기` : '리뷰 쓰러 가기'}</span><span>→</span></a>`;
    const rb = $('rating-box'); if (rb) rb.innerHTML = ratingBoxHTML(id);
    fillNames(st.list.map(r => r.uid));
  }

  function renderReviews() {
    const box = $('reviews'); if (!box) return;
    const id = form.filmId;
    const st = statsFor(id);
    const all = st.posts;
    const goodN = all.filter(r => verdictOf(r) === 'good').length;
    let list = all.filter(r => form.filter === 'all' || verdictOf(r) === form.filter);
    if (form.sort === 'likes') list = [...list].sort((a, b) => likeCount(b.uid, id) - likeCount(a.uid, id) || (b.at || 0) - (a.at || 0));
    else if (form.sort === 'high') list =[...list].sort((a, b) => b.rating - a.rating || (b.at || 0) - (a.at || 0));
    else if (form.sort === 'low') list = [...list].sort((a, b) => a.rating - b.rating || (b.at || 0) - (a.at || 0));
    const mine = myId ? myFilms()[id] : null;
    const hasPost = !!(mine && (mine.text || mine.title));
    const showForm = !hasPost || form.editing;
    if (mine && !hasPost && !form.rating) form.rating = mine.rating;   // 별점만 줬던 사람은 그 별점이 미리 채워짐

    let formHTML = '';
    if (storeState === 'off') formHTML = `<div class="note">리뷰는 claude.ai에 로그인한 상태에서 보고 쓸 수 있어요.</div>`;
    else if (!myId) formHTML = `<div class="note">리뷰를 쓰려면 로그인한 계정으로 열어 주세요.</div>`;
    else if (!canWrite) formHTML = `<div class="note">이 페이지에서 리뷰를 쓸 권한이 없어요. 페이지 주인에게 참여자(Contributor) 이상 권한을 요청해 주세요.</div>`;
    else if (showForm) formHTML = `<form class="rv-form" id="rv-form">
        <span class="muted">${hasPost ? '내 리뷰 고치기' : '리뷰 쓰기'}</span>
        <div class="fields">
          <div class="verdict" role="radiogroup" aria-label="좋아요 또는 싫어요">
            <button type="button" role="radio" class="good" data-verdict="good" aria-checked="${form.verdict === 'good'}" aria-pressed="${form.verdict === 'good'}"><span class="em">👍</span> 좋아요</button>
            <button type="button" role="radio" class="bad" data-verdict="bad" aria-checked="${form.verdict === 'bad'}" aria-pressed="${form.verdict === 'bad'}"><span class="em">👎</span> 싫어요</button>
          </div>
          <div class="stars" role="radiogroup" aria-label="별점">${[1,2,3,4,5].map(n => `<button type="button" role="radio" aria-checked="${form.rating === n}" aria-label="${n}점" data-star="${n}" class="${n <= form.rating ? 'on' : ''}">★</button>`).join('')}</div>
          ${nickHTML()}
          <input type="text" id="rv-title" class="rv-title" maxlength="60" placeholder="제목 (예: 올해 최고의 반전, 기대보다 아쉬웠던 후반부)" value="${esc(form.title)}">
          <textarea id="rv-text" maxlength="1000" placeholder="${form.verdict === 'bad' ? '아쉬웠던 점을 솔직하게 적어 주세요. 스포일러는 피해 주세요.' : '영화를 보고 나서 어땠나요? 스포일러는 피해 주세요.'}">${esc(form.text)}</textarea>
          <div class="form-row">
            <span class="msg ${form.err ? 'err' : ''}">${esc(form.msg) || '<span id="rv-count">' + form.text.length + '</span> / 1000'}</span>
            <span style="display:flex;gap:14px;align-items:center">${hasPost ? `<button type="button" class="link muted" id="rv-cancel">취소</button>` : ''}<button type="submit" class="submit" ${form.busy ? 'disabled' : ''}>${hasPost ? '수정 저장' : '리뷰 등록'}</button></span>
          </div>
        </div>
      </form>`;

    let listHTML;
    if (storeState === 'loading') listHTML = `<div class="note">리뷰를 불러오는 중…</div>`;
    else if (storeState === 'slow' && !list.length) listHTML = `<div class="note">리뷰 서버에 아직 연결되지 않았어요. 잠시 후 다시 확인해 주세요.</div>`;
    else if (storeState === 'error') listHTML = `<div class="note">리뷰를 불러오지 못했어요. 페이지를 다시 열어 주세요.</div>`;
    else if (storeState === 'off') listHTML = '';
    else if (!all.length) listHTML = `<div class="note">아직 리뷰가 없어요. 첫 리뷰를 남겨 보세요.</div>`;
    else if (!list.length) listHTML = `<div class="note">${form.filter === 'good' ? '👍' : '👎'} 리뷰가 아직 없어요.</div>`;
    else listHTML = list.map(r => {
      const isMe = r.uid === myId;
      const confirming = form.confirmDel === r.uid;
      const acts = confirming
        ? `<span>이 리뷰를 삭제할까요?</span><button class="danger" data-act="del-yes" data-uid="${esc(r.uid)}">삭제</button><button data-act="del-no">취소</button>`
        : (isMe ? `<button data-act="edit">수정</button><button data-act="del" data-uid="${esc(r.uid)}">삭제</button>`
                : (isOwner ? `<button data-act="del" data-uid="${esc(r.uid)}">삭제 (관리자)</button>` : ''));
      const k = likeKey(r.uid, id);
      const n = likeCount(r.uid, id);
      const liked = !!myLikes()[k];
      const open = form.open === r.uid;
      const cms = commentsFor(r.uid, id);
      const cmOpen = form.cmOpen === r.uid;
      const canComment = myId && canWrite && storeState === 'ready';
      const cmHTML = !cmOpen ? '' : `<div class="cm-box">
          ${cms.length ? cms.map(c => {
            const mineC = c.by === myId;
            const confirmingC = form.cmConfirm === c.key;
            const delC = confirmingC
              ? `<span>삭제할까요?</span><button class="danger" data-cm-del="${esc(c.key)}" data-cm-by="${esc(c.by)}">삭제</button><button data-cm-cancel>취소</button>`
              : (mineC || isOwner ? `<button data-cm-ask="${esc(c.key)}">삭제${mineC ? '' : ' (관리자)'}</button>` : '');
            return `<div class="cm">
              <div class="cm-meta"><img alt="" data-avatar="${esc(c.by)}" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="><span data-name="${esc(c.by)}">관람객</span>${c.by === r.uid ? '<span class="cm-author">작성자</span>' : ''}${mineC ? '<span>(나)</span>' : ''}<span>·</span><span>${c.at ? fmtDate(new Date(c.at)) : ''}</span><span class="cm-acts">${delC}</span></div>
              <p>${esc(c.text)}</p></div>`;
          }).join('') : `<div class="muted cm-empty">아직 댓글이 없어요.</div>`}
          ${canComment ? `<form class="cm-form" id="cm-form" data-target="${esc(r.uid)}">
            <textarea id="cm-text" maxlength="300" rows="2" placeholder="댓글을 남겨 주세요. 서로 존중하는 대화를 부탁드려요.">${esc(form.cmText)}</textarea>
            <button type="submit" class="submit" ${form.cmBusy ? 'disabled' : ''}>등록</button>
          </form>${form.cmMsg ? `<div class="msg err">${esc(form.cmMsg)}</div>` : ''}` : `<div class="muted cm-empty">댓글을 쓰려면 로그인한 계정으로, 참여자(Contributor) 이상 권한이 있어야 해요.</div>`}
        </div>`;
      return `<article class="post ${open ? 'open' : ''}">
        <div class="lk"><b>${n}</b><span>공감</span></div>
        <div class="body">
          <div class="pt">${vtag(r)} <span>${esc(r.title || (r.text || '').slice(0, 30) || '제목 없음')}${cms.length ? ` <em class="cm-count">[${cms.length}]</em>` : ''}</span></div>
          ${r.text ? `<p class="ex" data-open="${esc(r.uid)}" title="${open ? '접기' : '전체 보기'}">${esc(r.text)}</p>` : ''}
          <div class="meta">${starsRead(r.rating)}<span>·</span><img alt="" data-avatar="${esc(r.uid)}" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="><span data-name="${esc(r.uid)}">관람객</span>${isMe ? '<span>(나)</span>' : ''}<span>·</span><span class="when">${r.at ? fmtDate(new Date(r.at)) : ''}</span></div>
          <div class="acts">
            ${!isMe && myId && canWrite && storeState === 'ready' ? `<button class="like-btn" data-like="${esc(r.uid)}" aria-pressed="${liked}">♥ ${liked ? '공감함' : '공감'} ${n}</button>` : ''}
            <button class="cm-toggle" data-cm-toggle="${esc(r.uid)}" aria-expanded="${cmOpen}">댓글 ${cms.length}${cmOpen ? ' 접기' : ''}</button>
            ${acts}
          </div>
          ${cmHTML}
        </div>
      </article>`;
    }).join('');

    const tools = all.length ? `<div class="rv-tools">
        <div class="seg" role="group" aria-label="리뷰 종류">${[['all', '전체', all.length], ['good', '👍 좋아요', goodN], ['bad', '👎 싫어요', all.length - goodN]].map(([k, l, c]) => `<button data-filter="${k}" aria-pressed="${form.filter === k}">${l} ${c}</button>`).join('')}</div>
        <div class="seg" role="group" aria-label="정렬">${[['new', '최신순'], ['likes', '공감순'], ['high', '별점 높은순'], ['low', '별점 낮은순']].map(([k, l]) => `<button data-sort="${k}" aria-pressed="${form.sort === k}">${l}</button>`).join('')}</div>
      </div>` : '';
    box.innerHTML = `${summaryHTML(st)}${formHTML}${tools}${listHTML}`;
    fillNames([...new Set([...all.map(r => r.uid), ...(form.cmOpen ? commentsFor(form.cmOpen, id).map(c => c.by) : [])])]);
  }
  async function fillNames(ids) {
    if (!user || !ids.length) return;
    const ps = await user.profiles(ids);
    document.querySelectorAll('[data-name]').forEach(el => { const p = ps[el.dataset.name]; if (p) el.textContent = p.name || '관람객'; });
    document.querySelectorAll('[data-avatar]').forEach(el => { const p = ps[el.dataset.avatar]; if (p) el.src = p.avatarUrl; });
  }

  /* ---------- 이벤트 ---------- */
  document.addEventListener('click', async (e) => {
    if (vs.f && currentRoute().view === 'venue' && e.target.closest('#page') && await seatClick(e)) return;
    const mAct = e.target.closest('[data-movie-act]');
    if (mAct) {
      const r = currentRoute();
      if (mAct.dataset.movieAct === 'del') { confirmDelMovie = r.id; render(); }
      else if (mAct.dataset.movieAct === 'del-no') { confirmDelMovie = null; render(); }
      else if (mAct.dataset.movieAct === 'del-yes') await deleteMovie(r.id);
      return;
    }
    const vb = e.target.closest('#rv-form [data-verdict]');
    if (vb) { form.verdict = vb.dataset.verdict; syncForm(); form.msg = ''; form.err = false; renderReviews(); return; }
    const fb = e.target.closest('[data-filter]');
    if (fb) { syncForm(); form.filter = fb.dataset.filter; renderReviews(); return; }
    const sb = e.target.closest('[data-sort]');
    if (sb) { syncForm(); form.sort = sb.dataset.sort; renderReviews(); return; }
    const hb = e.target.closest('[data-hype]');
    if (hb) {
      if (hb.disabled) return;
      hb.disabled = true;
      const fid = hb.dataset.hype;
      const hype = { ...(myDoc().hype || {}) };
      const turningOn = !hype[fid];
      if (turningOn) hype[fid] = true; else delete hype[fid];
      try { await saveMyDoc({ hype }); toast(turningOn ? '🍿 기대돼요를 눌렀어요' : '기대돼요를 취소했어요'); }
      catch (err) { if (err?.code === 'invalid_argument') canWrite = false; toast('저장하지 못했어요.'); renderHype(); }
      return;
    }
    const qb = e.target.closest('[data-quick]');
    if (qb) {
      const n = +qb.dataset.quick;
      const cur = myFilms()[form.filmId];
      if (cur?.rating === n) return;
      const entry = { ...(cur || {}), rating: n, at: cur?.at || Date.now() };
      document.querySelectorAll('[data-quick]').forEach(b => { b.classList.toggle('on', +b.dataset.quick <= n); b.disabled = true; });
      try { await saveMyDoc({ films: { ...myFilms(), [form.filmId]: entry } }); toast(`별점 ${n}점을 줬어요`); }
      catch (err) { if (err?.code === 'invalid_argument') canWrite = false; toast('별점을 저장하지 못했어요.'); renderSummary(); }
      return;
    }
    const ct = e.target.closest('[data-cm-toggle]');
    if (ct) { syncForm(); const u = ct.dataset.cmToggle; if (form.cmOpen !== u) { form.cmText = ''; form.cmMsg = ''; } form.cmOpen = form.cmOpen === u ? null : u; form.cmConfirm = null; renderReviews(); if (form.cmOpen) $('cm-text')?.focus({ preventScroll: true }); return; }
    const ca = e.target.closest('[data-cm-ask]');
    if (ca) { syncForm(); form.cmConfirm = ca.dataset.cmAsk; renderReviews(); return; }
    if (e.target.closest('[data-cm-cancel]')) { syncForm(); form.cmConfirm = null; renderReviews(); return; }
    const cd = e.target.closest('[data-cm-del]');
    if (cd) {
      syncForm();
      const key = cd.dataset.cmDel, by = cd.dataset.cmBy;
      const doc = reviewDocs.find(d => d.uid === by);
      const comments = { ...(doc?.comments || {}) }; delete comments[key];
      form.cmConfirm = null;
      try { await db.doc('reviews/' + by).set(docBody(doc, { comments })); toast('댓글을 삭제했어요'); }
      catch { toast('댓글을 삭제하지 못했어요.'); renderReviews(); }
      return;
    }
    const ob = e.target.closest('[data-open]');
    if (ob) { syncForm(); form.open = form.open === ob.dataset.open ? null : ob.dataset.open; renderReviews(); return; }
    const lb = e.target.closest('[data-like]');
    if (lb) {
      if (lb.disabled) return;
      lb.disabled = true; syncForm();
      const k = likeKey(lb.dataset.like, form.filmId);
      const likes = { ...myLikes() };
      if (likes[k]) delete likes[k]; else likes[k] = true;
      try { await saveMyDoc({ likes }); }
      catch (err) { if (err?.code === 'invalid_argument') canWrite = false; toast('공감하지 못했어요. 권한이 없거나 연결이 끊겼어요.'); renderReviews(); }
      return;
    }
    const star = e.target.closest('#rv-form [data-star]');
    if (star) { const n = +star.dataset.star; form.rating = form.rating === n ? 0 : n; syncForm(); form.msg = ''; form.err = false; renderReviews(); return; }
    if (e.target.id === 'rv-cancel') { form.editing = false; form.msg = ''; renderReviews(); return; }
    const act = e.target.closest('[data-act]'); if (!act) return;
    const a = act.dataset.act;
    if (a === 'edit') { const m = myFilms()[form.filmId]; form.editing = true; form.rating = m.rating; form.verdict = verdictOf(m); form.title = m.title || ''; form.text = m.text || ''; form.msg = ''; renderReviews(); $('rv-form')?.scrollIntoView({ block: 'center' }); }
    else if (a === 'del') { form.confirmDel = act.dataset.uid; renderReviews(); }
    else if (a === 'del-no') { form.confirmDel = null; renderReviews(); }
    else if (a === 'del-yes') {
      const uid = act.dataset.uid; form.confirmDel = null;
      const doc = reviewDocs.find(d => d.uid === uid);
      const films = { ...(doc?.films || {}) }; delete films[form.filmId];
      try { await db.doc('reviews/' + uid).set(docBody(doc, { films })); toast('리뷰를 삭제했어요'); }
      catch { toast('삭제하지 못했어요. 권한이 없거나 연결이 끊겼어요.'); renderReviews(); }
    }
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'rv-text') { form.text = e.target.value; const c = $('rv-count'); if (c) c.textContent = form.text.length; }
    if (e.target.id === 'f-trailer') {
      const v = e.target.value.trim(); const h = $('trailer-hint');
      h.textContent = !v ? 'YouTube에서 예고편 영상을 열고 주소창의 주소나 ‘공유’ 링크를 붙여 넣어 주세요.' : ytId(v) ? '✓ YouTube 영상 주소가 확인됐어요.' : 'YouTube 영상 주소가 아니에요. youtube.com/watch?v=… 또는 youtu.be/… 형태여야 해요.';
    }
  });
  document.addEventListener('change', (e) => {
    if (e.target.id !== 'f-poster') return;
    const f = e.target.files && e.target.files[0]; if (!f) return;
    if (!/^image\/(png|jpeg|webp|gif)$/.test(f.type)) { editorMsg('JPG, PNG, WEBP, GIF 이미지만 올릴 수 있어요.', true); return; }
    if (f.size > 20 * 1024 * 1024) { editorMsg('이미지가 20MB보다 커요. 더 작은 파일을 골라 주세요.', true); return; }
    if (ed.previewUrl) URL.revokeObjectURL(ed.previewUrl);
    ed.file = f; ed.previewUrl = URL.createObjectURL(f);
    $('poster-preview').innerHTML = frame({ id: 'preview', title: '' }, 'poster', 1, { src: ed.previewUrl });
    editorMsg('저장하면 이 포스터가 올라가요.');
  });
  document.addEventListener('submit', async (e) => {
    if (e.target.id === 'movie-form') { e.preventDefault(); await saveMovie(); return; }
    if (e.target.id === 'seat-form') { e.preventDefault(); const v = VENUES.find(x => x.id === currentRoute().id); if (v) await saveSeat(v); return; }
    if (e.target.id === 'seat-cm-form') { e.preventDefault(); await seatCommentSubmit(e.target); return; }
    if (e.target.id === 'cm-form') {
      e.preventDefault();
      if (form.cmBusy) return;
      syncForm();
      const text = form.cmText.trim();
      if (text.length < 2) { form.cmMsg = '댓글을 2자 이상 써 주세요.'; renderReviews(); $('cm-text')?.focus(); return; }
      const target = e.target.dataset.target;
      const cid = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const comments = { ...(myDoc().comments || {}), [target + '~' + form.filmId + '~' + cid]: { text, at: Date.now() } };
      form.cmBusy = true; form.cmMsg = ''; renderReviews();
      const cpatch = { comments };
      if (useNick && !myDoc().nick && savedNick()) cpatch.nick = savedNick().slice(0, 20);
      try { await saveMyDoc(cpatch); form.cmText = ''; toast('댓글을 등록했어요'); }
      catch (err) { if (err?.code === 'invalid_argument') canWrite = false; form.cmMsg = err?.code === 'quota_exceeded' ? '저장 공간이 가득 찼어요.' : '댓글을 등록하지 못했어요.'; }
      finally { form.cmBusy = false; renderReviews(); }
      return;
    }
    if (e.target.id !== 'rv-form') return;
    e.preventDefault();
    form.text = $('rv-text').value.trim();
    form.title = $('rv-title').value.trim();
    if (!form.verdict) { form.msg = '👍 좋아요인지 👎 싫어요인지 골라 주세요.'; form.err = true; renderReviews(); return; }
    if (!form.rating) { form.msg = '별점을 골라 주세요.'; form.err = true; renderReviews(); return; }
    if (form.title.length < 2) { form.msg = '제목을 2자 이상 써 주세요.'; form.err = true; renderReviews(); return; }
    if (form.text.length < 5) { form.msg = '리뷰를 5자 이상 써 주세요.'; form.err = true; renderReviews(); return; }
    form.busy = true; form.msg = ''; form.err = false; renderReviews();
    const films = { ...myFilms(), [form.filmId]: { rating: form.rating, verdict: form.verdict, title: form.title, text: form.text, at: Date.now() } };
    const patch = { films };
    if (useNick && $('rv-nick')) {
      const nick = $('rv-nick').value.trim().slice(0, 20);
      form.nick = nick;
      if (nick) { patch.nick = nick; try { localStorage.setItem('smo.nick', nick); } catch {} }
    }
    try {
      await saveMyDoc(patch);
      const wasEdit = form.editing;
      form.editing = false; form.rating = 0; form.verdict = ''; form.title = ''; form.text = '';
      toast(wasEdit ? '리뷰를 고쳤어요' : '리뷰를 등록했어요');
    } catch (err) {
      if (err?.code === 'invalid_argument') canWrite = false;
      else { form.msg = err?.code === 'quota_exceeded' ? '저장 공간이 가득 찼어요.' : '저장하지 못했어요. 잠시 후 다시 시도해 주세요.'; form.err = true; }
    } finally { form.busy = false; renderReviews(); }
  });

  /* ---------- 저장소 연결 ---------- */
  /* ---------- GitHub Pages용 저장소 ----------
     영화 목록은 js/data.js 에서 읽고, 별점·리뷰·추천·댓글은 이 브라우저(localStorage)에 저장해요.
     서버가 없어서 다른 사람과 공유되지는 않아요. */
  function staticBackend() {
    const KEY = 'smo.reviews.v1';
    const ME = 'me';
    const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
    const save = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch {} };
    const listeners = [];
    const snap = (entries) => ({ docs: entries.map(([id, d]) => ({ id, data: () => d })), metadata: { fromCache: false } });
    const emit = () => { const all = Object.entries(load()); listeners.forEach(cb => cb(snap(all))); };
    const blank = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
    const sdb = {
      collection: (p) => ({
        onSnapshot: (cb) => {
          if (p === 'movies') setTimeout(() => cb(snap((window.SMO_MOVIES || []).map(m => [m.id, m]))), 0);
          else { listeners.push(cb); setTimeout(emit, 0); }
          return () => {};
        }
      }),
      doc: (path) => {
        const [col, id] = path.split('/');
        return {
          set: async (body) => { if (col !== 'reviews' || id !== ME) throw { code: 'invalid_argument' }; const all = load(); all[id] = body; save(all); emit(); },
          delete: async () => { throw { code: 'invalid_argument' }; }
        };
      }
    };
    const suser = {
      id: async () => ME, isOwner: async () => false, canEdit: async () => false,
      profiles: async (ids) => { const all = load(); return Object.fromEntries([].concat(ids).map(i => [i, { id: i, name: (all[i] || {}).nick || (i === ME ? '나' : '관람객'), avatarUrl: blank, isMe: i === ME }])); }
    };
    return { db: sdb, user: suser };
  }

  /* ---------- Firebase 저장소 (js/firebase-config.js 에 설정이 있을 때) ----------
     익명 로그인으로 방문자마다 id를 받고, Firestore의 reviews/<id> 문서에 별점·리뷰·추천·댓글·기대돼요·닉네임을 저장해요.
     모든 방문자가 같은 데이터를 봐요. */
  const nicks = {};   // 방문자 id → 닉네임 (리뷰 문서의 nick)
  async function firebaseBackend() {
    const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(window.SMO_FIREBASE_CONFIG);
    const auth = firebase.auth(app);
    const fs = firebase.firestore(app);
    const cred = await Promise.race([
      auth.currentUser ? Promise.resolve({ user: auth.currentUser }) : auth.signInAnonymously(),
      new Promise((_, rej) => setTimeout(() => rej(new Error('auth timeout')), 8000))
    ]);
    const uid = cred.user.uid;
    const blank = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
    const mapErr = (e) => ({ code: e && e.code === 'permission-denied' ? 'invalid_argument' : e && e.code === 'resource-exhausted' ? 'quota_exceeded' : 'unavailable' });
    const fdb = {
      collection: (p) => ({
        onSnapshot: (cb, onErr) => {
          if (p === 'movies') { setTimeout(() => cb({ docs: (window.SMO_MOVIES || []).map(m => ({ id: m.id, data: () => m })), metadata: { fromCache: false } }), 0); return () => {}; }
          return fs.collection(p).onSnapshot({ includeMetadataChanges: false }, (s) => {
            s.docs.forEach(d => { const n = (d.data() || {}).nick; if (n) nicks[d.id] = n; else delete nicks[d.id]; });
            cb({ docs: s.docs.map(d => ({ id: d.id, data: () => d.data() })), metadata: { fromCache: s.metadata.fromCache } });
          }, (e) => { console.warn('Firestore', e); onErr && onErr(mapErr(e)); });
        }
      }),
      doc: (path) => {
        const [col, id] = path.split('/');
        return {
          set: async (body) => { if (col !== 'reviews') throw { code: 'invalid_argument' }; try { await fs.collection(col).doc(id).set(body); } catch (e) { console.warn('Firestore', e); throw mapErr(e); } },
          delete: async () => { throw { code: 'invalid_argument' }; }
        };
      }
    };
    const fuser = {
      id: async () => uid, isOwner: async () => false, canEdit: async () => false,
      profiles: async (ids) => Object.fromEntries([].concat(ids).map(i => [i, { id: i, name: nicks[i] || (i === uid ? '나' : '관람객'), avatarUrl: blank, isMe: i === uid }]))
    };
    return { db: fdb, user: fuser, kind: 'firebase' };
  }

  async function initStore() {
    if (!window.claude?.use) {
      let s = null;
      if (window.SMO_FIREBASE_CONFIG && window.firebase) {
        try { s = await firebaseBackend(); }
        catch (e) { console.warn('Firebase 연결 실패, 이 브라우저 저장으로 바꿔요.', e); toast('공유 저장소에 연결하지 못해서, 이 브라우저에만 저장돼요.'); }
      }
      if (!s) s = { ...staticBackend(), kind: 'local' };
      db = s.db; user = s.user; assets = null; useNick = true;
      const note = $('store-note');
      if (note) note.textContent = s.kind === 'firebase' ? '별점·리뷰·댓글은 모든 방문자와 공유돼요.' : '별점·리뷰·댓글은 이 브라우저에만 저장돼요.';
    } else {
      try { [db, user, assets] = await Promise.all(['db', 'user', 'assets'].map(n => window.claude?.use?.(n) ?? null)); } catch { db = null; }
    }
    if (!db) { storeState = 'off'; movieState = 'off'; render(); return; }
    try { myId = user ? await user.id() : null; isOwner = user ? await user.isOwner() : false; isAdmin = user ? await user.canEdit() : false; } catch {}
    const timer = setTimeout(() => {
      if (storeState === 'loading') storeState = 'slow';
      if (movieState === 'loading') movieState = 'off';
      render();
    }, 10000);
    db.collection('movies').onSnapshot(snap => {
      registered = snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(m => m.title && m.date);
      movieState = 'ready';
      if (!snap.metadata.fromCache) clearTimeout(timer);
      render(true);
    }, () => { movieState = 'off'; render(true); });
    db.collection('reviews').onSnapshot(snap => {
      reviewDocs = snap.docs.map(d => { const x = d.data() || {}; return { uid: d.id, films: x.films || {}, likes: x.likes || {}, comments: x.comments || {}, hype: x.hype || {}, seats: x.seats || {}, taste: x.taste || {}, cx: x.cx || {}, nick: x.nick || '' }; });
      const wasReady = storeState === 'ready';
      try { cxCheck(); } catch {}   // 내가 기다리는 취소표가 나왔는지
      storeState = 'ready';
      const r = currentRoute();
      if (r.view === 'movie') { renderSummary(); renderHype(); renderCx(); }
      else if (r.view === 'venue') { if (!wasReady) renderSeatForm(); renderVenueLive(); }
      else if (r.view === 'reviews') { const a = document.activeElement?.id; if (a !== 'rv-text' && a !== 'rv-title' && a !== 'cm-text') renderReviews(); }
      else if (r.view === 'list') render(true);
      else if (r.view === 'home') { const n = $('home-news'); if (n) n.innerHTML = homeNewsHTML(); }
    }, () => { storeState = 'error'; renderReviews(); renderSummary(); });
  }

  /* ---------- 상단 메뉴 패널 ---------- */
  const FOCUS = { movies: 'sec-movies', concerts: 'sec-concerts', 'movies-now': 'grp-now', 'movies-soon': 'grp-soon' };
  // 특전 항목: 글자만 있어도 되고, { text, link(출처·사진 페이지), img(사진 파일) } 형태도 돼요
  const perksOf = (m) => {
    const raw = Array.isArray(m.perks) ? m.perks : (m.perks ? String(m.perks).split('\n') : []);
    return raw.map(p => typeof p === 'string' ? { text: p.trim() } : (p && (p.text || p.t)) ? { text: String(p.text || p.t).trim(), link: p.link || '', img: p.img || '' } : null).filter(p => p && p.text);
  };
  const shortDate = (d) => `${d.getMonth() + 1}.${String(d.getDate()).padStart(2, '0')}`;
  const cut = (s, n) => s.length > n ? s.slice(0, n) + '…' : s;
  // 특전 기간 계산: "(11/11~11/17)" 같은 날짜가 있으면 그대로, "3주차"처럼 주차만 있으면 개봉일 기준으로 계산
  function perkInfo(m, p) {
    const rel = m.relDate || today;
    const y = rel.getFullYear();
    const mk = (mo, d) => { const x = new Date(y, mo - 1, d); if (x < addDays(rel, -60)) x.setFullYear(y + 1); return x; };
    let start = null, end = null;
    const r = p.text.match(/\(\s*(?:(\d{1,2})\/(\d{1,2}))?\s*~\s*(?:(\d{1,2})\/(\d{1,2}))?/);
    if (r && (r[1] || r[3])) {
      if (r[1]) start = mk(+r[1], +r[2]);
      if (r[3]) end = mk(+r[3], +r[4]);
      if (!start) start = new Date(0);            // "(~11/17)" → 지금부터 11/17까지
    } else {
      const w = p.text.match(/(\d+)\s*주차/);
      const n = w ? +w[1] : (/개봉주/.test(p.text) ? 1 : 0);
      start = n ? addDays(rel, 7 * (n - 1)) : rel;  // 주차 정보도 없으면 개봉 첫 주로 봄
    }
    if (!end) end = addDays(start.getTime() ? start : rel, 6);
    const status = today < start ? 'soon' : today > end ? 'past' : 'now';
    return { ...p, start, end, status };
  }
  const perkLabel = { now: '증정 중', soon: '예정', past: '종료' };
  function perkRowHTML(m) {
    const list = perksOf(m).map(p => perkInfo(m, p));
    const cur = list.filter(x => x.status !== 'past').sort((a, b) => (a.status === 'now' ? 0 : 1) - (b.status === 'now' ? 0 : 1));
    const past = list.filter(x => x.status === 'past');
    const safeUrl = (u) => /^(https?:\/\/|images\/|\/_blob\/)/.test(u || '') ? u : '';
    const li = (x) => {
      const link = safeUrl(x.link), img = safeUrl(x.img);
      return `<li class="perk ${x.status}"><span class="perk-tag ${x.status}">${perkLabel[x.status]}</span>
        <span class="perk-t">${esc(x.text)}${link ? ` <a class="perk-link" href="${esc(link)}" target="_blank" rel="noopener">사진·자세히 ↗</a>` : ''}
        ${img ? `<button type="button" class="perk-img" data-zoom="${esc(img)}" aria-label="특전 사진 크게 보기"><img src="${esc(img)}" alt="${esc(x.text)} 사진" loading="lazy"></button>` : ''}</span></li>`;
    };
    return `<div class="perks">
      ${cur.length ? `<ul>${cur.map(li).join('')}</ul>` : `<div class="muted">지금 증정 중인 특전이 없어요.</div>`}
      ${past.length ? `<div class="perk-past-label">지난 특전 ${past.length}</div><ul class="past">${past.map(li).join('')}</ul>` : ''}
    </div>`;
  }
  // "2주차 주말(11/14~11/17) A3 티저 포스터 · CGV" → "A3 티저 포스터"
  const perkShort = (p) => p.replace(/^[^)]*\)\s*/, '').replace(/^(개봉\s*)?\d*\s*주차\s*(평일|주말)?\s*|^개봉주\s*/, '').split(' · ')[0].trim() || p;
  const flyItem = (href, name, meta) => `<li><a href="${href}"><span class="n fit" data-min="10">${esc(name)}</span>${meta ? `<span class="x">${meta}</span>` : ''}</a></li>`;
  const flyCol = (title, href, items, empty) => `<div class="fly-col"><h4>${href ? `<a href="${href}">${title}</a>` : title}</h4>${items.length ? `<ul>${items.join('')}</ul>` : `<div class="fly-empty">${empty}</div>`}</div>`;
  function flyHTML(kind) {
    if (kind === 'movies') {
      const all = allMovies();
      if (!all.length) return `<div class="fly-col"><div class="fly-empty">영화 목록을 불러오는 중이에요…</div></div>`;
      const now = all.filter(m => m.rel <= 0).sort((a, b) => b.rel - a.rel);
      const soon = all.filter(m => m.rel > 0).sort((a, b) => a.rel - b.rel);
      // 추천: 평균 별점이 높은 상영작 → 부족하면 최신 개봉작으로 채움
      const rated = now.map(m => ({ m, a: avgOf(m.id) })).filter(x => x.a).sort((a, b) => b.a - a.a);
      // 추천: 사용자가 고른 장르 취향을 반영 (없으면 평균 별점순)
      // 후기: 가장 최근에 쓰인 리뷰
      const recent = [];
      reviewDocs.forEach(d => Object.entries(d.films || {}).forEach(([fid, r]) => { if (r && (r.title || r.text)) { const m = all.find(x => x.id === fid); if (m) recent.push({ m, r, uid: d.uid, likes: likeCount(d.uid, fid) }); } }));
      recent.sort((a, b) => (b.r.at || 0) - (a.r.at || 0));
      // 특전: 지금 증정 중인 영화 → 곧 시작하는 영화 → 지난 특전만 있는 영화 순서
      const rank = { now: 0, soon: 1, past: 2 };
      const perkMovies = all.map(m => {
        const list = perksOf(m).map(p => perkInfo(m, p));
        const cur = list.find(i => i.status === 'now') || list.find(i => i.status === 'soon') || list[0];
        return { m, cur };
      }).filter(x => x.cur).sort((a, b) => rank[a.cur.status] - rank[b.cur.status]);
      return [
        `<div class="fly-col fly-reco"><h4><a href="#movies-picks">추천</a></h4>
          <a class="reco-cta" href="#movies-picks"><span class="reco-msg"><span class="fit" data-min="11">보고 싶은 영화가 없나요?</span><span class="fit" data-min="11">추천해 드리겠습니다!</span></span><span class="reco-go">취향 고르러 가기 →</span></a></div>`,
        flyCol('개봉작', '#movies-now', now.slice(0, 6).map(m => flyItem(`#movie-${m.id}`, m.title, shortDate(m.relDate))), '상영중인 영화가 없어요.'),
        flyCol('개봉예정작', '#movies-soon', soon.slice(0, 6).map(m => { const h = hypeCount(m.id); return flyItem(`#movie-${m.id}`, m.title, `D-${m.rel}${h ? ` · 🍿${h}` : ''}`); }), '개봉 예정인 영화가 없어요.'),
        (() => {   // 후기: 공감 많은 후기 3개 + 최근 후기 3개
          const rv = (x) => flyItem(`#reviews-${x.m.id}`, x.r.title || cut(x.r.text || '', 20), `${verdictOf(x.r) === 'good' ? '👍' : '👎'} ${esc(cut(x.m.title, 8))}${x.likes ? ` · ♥ ${x.likes}` : ''}`);
          const top = recent.filter(x => x.likes > 0).sort((a, b) => b.likes - a.likes || (b.r.at || 0) - (a.r.at || 0)).slice(0, 3);
          const topKeys = new Set(top.map(x => x.uid + x.m.id));
          const latest = recent.filter(x => !topKeys.has(x.uid + x.m.id)).slice(0, 3);
          return `<div class="fly-col"><h4><a href="#movies-reviews">후기</a></h4>
            <div class="fly-sub">🔥 공감 많은 후기</div>${top.length ? `<ul>${top.map(rv).join('')}</ul>` : `<div class="fly-empty">아직 공감받은 후기가 없어요.</div>`}
            <div class="fly-sub">🆕 최근 후기</div>${latest.length ? `<ul>${latest.map(rv).join('')}</ul>` : `<div class="fly-empty">${recent.length ? '새 후기를 기다리고 있어요.' : '아직 후기가 없어요.'}</div>`}</div>`;
        })(),
        flyCol('특전', '#movies-perks', perkMovies.slice(0, 7).map(({ m, cur }) => flyItem(`#movie-${m.id}`, m.title, cur.status === 'past' ? '지난 특전' : (cur.status === 'soon' ? '예정 · ' : '') + esc(cut(perkShort(cur.text), 12)))), '특전 정보가 없어요.'),
        (() => {   // 취소표 줍기: 취소표가 나왔거나 기다리는 사람이 많은 영화
          const { waits, drops } = cxAll(); const lw = waits.filter(cxLive), ld = drops.filter(dropLive);
          const items = all.filter(m => m.rel <= 3).map(m => ({ m, n: new Set(lw.filter(w => w.mv === m.id).map(w => w.uid)).size, d: ld.filter(x => x.mv === m.id).length })).filter(x => x.n || x.d).sort((a, b) => b.d - a.d || b.n - a.n).slice(0, 6);
          return flyCol('취소표 줍기', '#movies-cx', items.map(x => flyItem('#movies-cx', x.m.title, x.d ? `🎟️ 취소표 ${x.d}장` : `🧍 ${x.n}명 대기`)), '아직 기다리는 사람이 없어요. 눌러서 둘러보기').replace('<div class="fly-col">', '<div class="fly-col" data-cxcol>');
        })()
      ].join('');
    }
    const list = [...CONCERTS].sort((a, b) => a.d - b.d);
    const count = (key) => { const o = {}; list.forEach(c => { o[c[key]] = (o[c[key]] || 0) + 1; }); return Object.entries(o); };
    return [
      `<div class="fly-col fly-big"><a href="#concerts">전체 공연</a></div>`,
      flyCol('다가오는 공연', '', list.slice(0, 6).map(c => flyItem(`#concert-${c.id}`, c.title, `${shortDate(c.dateObj)} ${esc(c.city)}`)), '예정된 공연이 없어요.'),
      flyCol('장르', '', count('genre').map(([g, n]) => flyItem('#concerts', g, n)), '정보가 없어요.'),
      `<div class="fly-col"><h4><a href="#concerts">지역</a></h4>${regionChips(list, '', true)}</div>`,
      flyCol('공연장 · 좌석 후기', '#venues', VENUES.map(v => { const n = seatReviews(v.id).length; return flyItem(`#venue-${v.id}`, v.name, n ? `💬 ${n}` : esc(regionName(v.region))); }), '')
    ].join('');
  }
  /* ---------- 긴 제목 맞추기: 잘리거나 줄이 바뀌지 않게 한 줄에 들어갈 때까지 글자를 줄임 ---------- */
  function fitText(root) {
    (root || document).querySelectorAll('.fit').forEach(el => {
      el.style.fontSize = ''; el.style.transform = '';
      const avail = el.clientWidth;
      if (!avail) return;                                    // 화면에 없는 요소는 건너뜀
      const min = parseFloat(el.dataset.min || '9');
      let size = parseFloat(getComputedStyle(el).fontSize);
      let guard = 0;
      while (el.scrollWidth > avail + 0.5 && size > min && guard++ < 80) { size = Math.max(min, size - 0.5); el.style.fontSize = size + 'px'; }
      if (el.scrollWidth > avail + 0.5) {                    // 최소 크기로도 넘치면 글자 폭을 살짝 좁혀서 맞춤
        el.style.transformOrigin = 'left center';
        el.style.transform = `scaleX(${Math.max(0.55, avail / el.scrollWidth).toFixed(3)})`;
      }
    });
  }
  let fitQueued = false;
  const queueFit = () => { if (fitQueued) return; fitQueued = true; setTimeout(() => { fitQueued = false; fitText(); }, 30); };
  new MutationObserver(queueFit).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', queueFit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queueFit);

  /* ---------- 라이트 / 다크 전환 (기본: 라이트, 고른 값은 브라우저에 기억) ---------- */
  const themeBtn = $('theme-btn');
  function applyTheme(t) {
    const dark = t === 'dark';
    if (dark) document.documentElement.setAttribute('data-smo-theme', 'dark'); else document.documentElement.removeAttribute('data-smo-theme');
    if (themeBtn) {
      themeBtn.textContent = dark ? '☀️ 라이트' : '🌙 다크';
      themeBtn.setAttribute('aria-label', dark ? '라이트 모드로 바꾸기' : '다크 모드로 바꾸기');
      themeBtn.setAttribute('aria-pressed', String(dark));
    }
  }
  applyTheme((() => { try { return localStorage.getItem('smo.theme') || 'light'; } catch { return 'light'; } })());
  themeBtn?.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-smo-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('smo.theme', next); } catch {}
  });

  /* ---------- 사진 크게 보기 (원본 해상도) ---------- */
  const lightbox = document.createElement('div');
  lightbox.className = 'lightbox'; lightbox.hidden = true;
  lightbox.setAttribute('role', 'dialog'); lightbox.setAttribute('aria-label', '사진 크게 보기');
  lightbox.innerHTML = '<img alt=""><button type="button" class="lb-close" aria-label="닫기">닫기 ✕</button>';
  document.body.appendChild(lightbox);
  let lbReturn = null;
  document.addEventListener('click', (e) => {
    const z = e.target.closest('[data-zoom]');
    if (z) { lbReturn = z; const im = lightbox.querySelector('img'); im.src = z.dataset.zoom; im.alt = z.querySelector('img')?.alt || ''; lightbox.hidden = false; lightbox.querySelector('.lb-close').focus(); return; }
    if (!lightbox.hidden && (e.target === lightbox || e.target.closest('.lb-close'))) { lightbox.hidden = true; lbReturn?.focus(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lightbox.hidden) { lightbox.hidden = true; lbReturn?.focus(); } });

  const flyout = $('flyout'), scrim = $('scrim'), topBar = $('top');
  let flyOpen = null, flyTimer = null;
  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  function openFly(kind) {
    if (!flyout) return;
    clearTimeout(flyTimer);
    flyout.innerHTML = `<div class="flyout-inner ${kind}">${flyHTML(kind)}</div>`;
    flyOpen = kind;
    flyout.classList.add('open'); scrim.classList.add('open');
    document.querySelectorAll('[data-menu]').forEach(a => { const on = a.dataset.menu === kind; a.classList.toggle('hot', on); a.setAttribute('aria-expanded', String(on)); });
  }
  function closeFly(now) {
    if (!flyout) return;
    clearTimeout(flyTimer);
    const f = () => { flyOpen = null; flyout.classList.remove('open'); scrim.classList.remove('open'); document.querySelectorAll('[data-menu]').forEach(a => { a.classList.remove('hot'); a.setAttribute('aria-expanded', 'false'); }); };
    if (now) f(); else flyTimer = setTimeout(f, 200);
  }
  if (flyout && scrim && topBar) {
    document.querySelectorAll('[data-menu]').forEach(a => {
      a.addEventListener('mouseenter', () => { if (!canHover) return; if (flyOpen !== a.dataset.menu) openFly(a.dataset.menu); else clearTimeout(flyTimer); });
      a.addEventListener('click', (e) => {
        if (!canHover) { e.preventDefault(); if (flyOpen === a.dataset.menu) closeFly(true); else openFly(a.dataset.menu); }   // 터치: 한 번 누르면 메뉴, 다시 누르면 닫힘
        else closeFly(true);
      });
      a.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); openFly(a.dataset.menu); flyout.querySelector('a')?.focus(); } });
    });
    topBar.addEventListener('mouseleave', () => { if (canHover && flyOpen) closeFly(); });
    topBar.addEventListener('mouseenter', () => clearTimeout(flyTimer));
    scrim.addEventListener('click', () => closeFly(true));
    flyout.addEventListener('click', (e) => { if (e.target.closest('a')) closeFly(true); });
    topBar.addEventListener('focusout', (e) => { if (flyOpen && !topBar.contains(e.relatedTarget)) closeFly(true); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && flyOpen) { const k = flyOpen; closeFly(true); document.querySelector(`[data-menu="${k}"]`)?.focus(); } });
  }

  /* ---------- 라우팅 ---------- */
  let hoverRoute = null;
  let started = false;
  function currentRoute() {
    const h = (hoverRoute || location.hash).slice(1);   /* hoverRoute: menu hovered (works inside claude.ai too) */
    // 첫 화면: 영화와 콘서트를 한 페이지에 함께 보여 줌 (#movies / #concerts 는 해당 구역으로 이동)
    // 첫 화면: 영화 / 콘서트 두 항목만. 누르면 목록(#movies / #concerts)으로 이동
    if (!started || h === '' || h === 'home') return { view: 'home' };
    if (LISTS[h]) return { view: 'list', kind: h };
    let rg = h.match(/^concerts-r-([a-z]+)$/); if (rg && regionName(rg[1])) return { view: 'list', kind: 'concerts', region: rg[1] };
    rg = h.match(/^venue-([a-z]+)$/); if (rg && VENUES.find(v => v.id === rg[1])) return { view: 'venue', id: rg[1] };
    if (h === 'movie-new') return { view: 'editor', id: null };
    let m = h.match(/^edit-([A-Za-z0-9]+)$/); if (m) return { view: 'editor', id: m[1] };
    m = h.match(/^reviews-([A-Za-z0-9]+)$/); if (m) return { view: 'reviews', id: m[1] };
    m = h.match(/^movie-([A-Za-z0-9]+)$/); if (m) return { view: 'movie', id: m[1] };
    m = h.match(/^concert-([A-Za-z0-9]+)$/); if (m && CONCERTS.find(x => x.id === m[1])) return { view: 'concert', id: m[1] };
    return { view: 'home' };
  }
  function pageHome() {
    homeOpen = null;
    return `<div class="home-wrap" id="home-wrap">
      <div class="home2">
        <a class="choice2" href="#movies" data-home="movies" aria-haspopup="true" aria-expanded="false"><span class="lbl">영화</span><span class="word">Movie</span></a>
        <a class="choice2" href="#concerts" data-home="concerts" aria-haspopup="true" aria-expanded="false"><span class="lbl">콘서트</span><span class="word">Concert</span></a>
      </div>
      <div class="marquee">${marqueeHTML()}</div>
      <div class="home-sub" id="home-sub"></div>
    </div>
    <div class="home-news" id="home-news">${homeNewsHTML()}</div>`;
  }

  /* ---------- 첫 화면: 흐르는 포스터 띠 (평소: 영화+콘서트 / 영화에 올리면 영화 / 콘서트에 올리면 콘서트) ---------- */
  const mqMovie = (m) => `<a class="mq-item" href="#movie-${m.id}" tabindex="-1">${frame(m, 'poster', 1)}</a>`;
  const mqConcert = (c) => `<a class="mq-concert" href="#concert-${c.id}" tabindex="-1"><span class="mq-cp">${frame(c, 'poster', 1)}</span>
    <span class="mq-ci"><b class="fit" data-min="10">${esc(c.title)}</b><span>${fmtKo(c.dateObj)}${c.tm ? ' ' + esc(c.tm) : ''}</span><span>${esc(c.venue)}</span></span></a>`;
  function marqueeHTML() {
    const all = allMovies();
    if (!all.length && !CONCERTS.length) return '';
    const now = all.filter(m => m.rel <= 0), soon = all.filter(m => m.rel > 0);
    const cons = [...CONCERTS].sort((a, b) => a.d - b.d);
    const fill = (arr, min) => { let out = [...arr]; while (arr.length && out.length < min) out = out.concat(arr); return out; };
    // 같은 목록을 두 번 이어 붙여서 끊김 없이 계속 흐르게 함
    const row = (items, render, rev, secPerItem) => {
      const list = fill(items, 10);
      const html = list.map(render).join('');
      return `<div class="mq-row"><div class="mq-track${rev ? ' rev' : ''}" style="--dur:${Math.max(24, list.length * secPerItem)}s">${html}${html}</div></div>`;
    };
    return `<div class="mq-stage" aria-hidden="true">
      <div class="mq-set on" data-set="mix">${row(all, mqMovie, false, 3.5)}${row(cons, mqConcert, true, 6)}</div>
      <div class="mq-set" data-set="movies">${row(now.length ? now : all, mqMovie, false, 3.5)}${row(soon.length ? soon : all, mqMovie, true, 3.5)}</div>
      <div class="mq-set" data-set="concerts">${row(cons, mqConcert, false, 6)}${row([...cons].reverse(), mqConcert, true, 6)}</div>
    </div>`;
  }
  function setMarquee(kind) {
    document.querySelectorAll('.mq-set').forEach(s => s.classList.toggle('on', s.dataset.set === (kind || 'mix')));
  }

  /* ---------- 첫 화면: 오늘의 SMO 소식 ---------- */
  function homeNewsHTML() {
    const all = allMovies();
    const card = (href, label, main, sub) => `<a class="hn-card" href="${href}"><span class="hn-label">${label}</span><span class="hn-main fit" data-min="11">${esc(main)}</span><span class="hn-sub">${esc(sub)}</span></a>`;
    const out = [];
    const topRate = all.filter(m => m.stats && m.stats.rate).sort((a, b) => b.stats.rate.pct - a.stats.rate.pct)[0];
    if (topRate) out.push(card(`#movie-${topRate.id}`, '🎟️ 예매율 1위', topRate.title, `${topRate.stats.rate.pct}% · ${String(topRate.stats.rate.basis || '').split('·').pop().trim()}`));
    const soon = all.filter(m => m.rel > 0).sort((a, b) => a.rel - b.rel);
    if (soon.length) { const same = soon.filter(m => m.rel === soon[0].rel).length; out.push(card(`#movie-${soon[0].id}`, '🗓️ 개봉 임박', soon[0].title, `D-${soon[0].rel}${same > 1 ? ` · 같은 날 ${same - 1}편 더` : ''}`)); }
    const recent = [];
    reviewDocs.forEach(d => Object.entries(d.films || {}).forEach(([fid, r]) => { if (r && (r.title || r.text)) { const m = all.find(x => x.id === fid); if (m) recent.push({ m, r }); } }));
    recent.sort((a, b) => (b.r.at || 0) - (a.r.at || 0));
    out.push(recent.length
      ? card(`#reviews-${recent[0].m.id}`, `💬 최근 후기 · 전체 ${recent.length}개`, recent[0].r.title || cut(recent[0].r.text || '', 24), `${recent[0].m.title} · ★${recent[0].r.rating}`)
      : card('#movies-reviews', '💬 최근 후기', '첫 후기를 남겨 보세요', '영화를 보고 리뷰를 써 주세요'));
    const perkNow = all.reduce((s, m) => s + perksOf(m).map(p => perkInfo(m, p)).filter(x => x.status === 'now').length, 0);
    out.push(card('#movies-perks', '🎁 지금 받을 수 있는 특전', `${perkNow}개`, '극장별 선착순 증정'));
    return out.join('');
  }
  /* 첫 화면: 영화 / 콘서트에 마우스를 올리면 아래로 하위 항목이 펼쳐짐 (터치: 한 번 누르면 펼침, 두 번째에 이동) */
  let homeOpen = null, homeTimer = null;
  function openHome(kind) {
    const sub = $('home-sub'); if (!sub) return;
    clearTimeout(homeTimer);
    if (homeOpen !== kind) {
      const all = kind === 'movies' ? '영화 전체 보기' : '공연 전체 보기';
      sub.innerHTML = `<div class="home-sub-head"><a href="#${kind}">${all} →</a></div><div class="flyout-inner ${kind}">${flyHTML(kind)}</div>`;
      homeOpen = kind;
    }
    sub.classList.add('open');
    setMarquee(kind);
    $('home-wrap')?.classList.add('has-open');
    document.querySelectorAll('.choice2').forEach(c => { const on = c.dataset.home === kind; c.classList.toggle('hot', on); c.setAttribute('aria-expanded', String(on)); });
  }
  function closeHome(now) {
    clearTimeout(homeTimer);
    const f = () => {
      homeOpen = null;
      $('home-sub')?.classList.remove('open');
      setMarquee('mix');
      $('home-wrap')?.classList.remove('has-open');
      document.querySelectorAll('.choice2').forEach(c => { c.classList.remove('hot'); c.setAttribute('aria-expanded', 'false'); });
    };
    if (now) f(); else homeTimer = setTimeout(f, 250);
  }
  const homeHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  document.addEventListener('mouseover', (e) => {
    if (!homeHover || !$('home-wrap')) return;
    const c = e.target.closest('.choice2');
    if (c) { openHome(c.dataset.home); return; }
    if (e.target.closest('#home-wrap')) { clearTimeout(homeTimer); return; }
    if (homeOpen) closeHome();
  });
  document.addEventListener('click', (e) => {
    const c = e.target.closest('.choice2');
    if (c && !homeHover && homeOpen !== c.dataset.home) { e.preventDefault(); openHome(c.dataset.home); }
  });
  document.addEventListener('focusin', (e) => { const c = e.target.closest('.choice2'); if (c) openHome(c.dataset.home); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && homeOpen) closeHome(true); });
  /* ---------- 예매 현황 (예매율 · 성별 · 연령대) ---------- */
  const AGE_EMOJI = { '10대': '🧒', '20대': '🧑', '30대': '🧑‍💼', '40대': '🧔', '40대 이상': '🧔', '50대': '🧓', '50대 이상': '🧓', '기타': '❔' };
  function statsHTML(m) {
    const s = m.stats; if (!s) return '';
    const num = (v) => Math.max(0, Math.min(100, +v || 0));
    const src = (o) => o && (o.basis || o.link) ? `<div class="st-src">${esc(o.basis || '')}${o.link && /^https?:\/\//.test(o.link) ? ` <a class="perk-link" href="${esc(o.link)}" target="_blank" rel="noopener">출처 ↗</a>` : ''}</div>` : '';
    let html = '';
    if (s.rate) html += `<div class="st-card"><div class="st-head">🎟️ 예매율</div>
      <div class="st-big">${num(s.rate.pct)}%${s.rate.rank ? `<small>🏆 전체 ${+s.rate.rank}위</small>` : ''}</div>
      ${s.rate.audience ? `<div class="muted">예매 관객 ${(+s.rate.audience).toLocaleString()}명</div>` : ''}${src(s.rate)}</div>`;
    if (s.gender) {
      const f = num(s.gender.f), mm = num(s.gender.m);
      html += `<div class="st-card"><div class="st-head">성별</div>
        <div class="st-gender"><span>🙋‍♀️ 여성 <b>${f}%</b></span><span>🙋‍♂️ 남성 <b>${mm}%</b></span></div>
        <div class="st-split" role="img" aria-label="여성 ${f}퍼센트, 남성 ${mm}퍼센트"><i class="f" style="width:${f}%"></i><i class="m" style="width:${mm}%"></i></div>${src(s.gender)}</div>`;
    }
    if (s.ages && Array.isArray(s.ages.list) && s.ages.list.length) {
      const list = s.ages.list.map(([l, p]) => [String(l), num(p)]);
      const max = Math.max(...list.filter(([l]) => l !== '기타').map(a => a[1]));
      html += `<div class="st-card st-wide"><div class="st-head">연령대</div><ul class="st-ages">${list.map(([l, p]) => {
        const top = l !== '기타' && p === max;
        return `<li class="${top ? 'top' : ''}${l === '기타' ? ' etc' : ''}"><span class="st-age">${AGE_EMOJI[l] || '🙂'} ${esc(l === '기타' ? '그 밖의 연령' : l)}</span>
          <span class="st-bar"><i style="width:${p}%"></i></span><b>${p}%</b><span class="st-crown">${top ? '👑' : ''}</span></li>`;
      }).join('')}</ul>${src(s.ages)}</div>`;
    }
    if (!html) return '';
    return `<div class="stats-wrap">${html}</div>
      <div class="st-note">🎟️ 예매율은 영화관입장권통합전산망(KOBIS) 기준으로 CGV·롯데시네마·메가박스 등 전국 극장을 합산한 값이에요. 성별·연령 분포는 공개된 CGV 예매 통계 기준이에요. 숫자는 집계 시점마다 달라질 수 있어요.</div>`;
  }

  /* 후기 화면 정렬: 최신순 / 공감순 */
  let revSort = 'new';
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rsort]');
    if (b) { revSort = b.dataset.rsort; const y = window.scrollY; render(); window.scrollTo(0, y); }
  });

  /*RECO-START*/
  /* ---------- 영화 추천: 취향 고르기(흥행작) + 비슷한 영화 + 비슷한 관객 ---------- */
  // 장르는 7개로 묶어요
  const G7 = [['action', '💥', '액션'], ['comedy', '😂', '코미디'], ['drama', '🎭', '드라마·실화'], ['thriller', '😱', '스릴러·공포'], ['sf', '🚀', 'SF·판타지'], ['anim', '🎨', '애니메이션'], ['music', '🎵', '음악·로맨스']];
  const G7_WORDS = { action: ['액션', '범죄', '전쟁', '무협', '첩보', '어드벤처', '모험', '느와르'], comedy: ['코미디', '코믹'], drama: ['드라마', '실화', '역사', '사극', '휴먼', '가족', '전기', '다큐'],
    thriller: ['스릴러', '공포', '호러', '미스터리', '추리', '오컬트', '재난', '좀비', '서스펜스', '서바이벌', '생존'], sf: ['SF', '판타지', '히어로', '우주'], anim: ['애니'], music: ['음악', '뮤지컬', '로맨스', '멜로', '공연', '콘서트'] };
  const g7Label = (k) => { const g = G7.find(x => x[0] === k); return g ? `${g[1]} ${g[2]}` : ''; };
  const g7Of = (m) => { if (m.g7) return [m.g7]; const s = String(m.genre || ''); const ks = G7.map(g => g[0]).filter(k => G7_WORDS[k].some(w => s.includes(w))); return ks.length ? ks : ['drama']; };
  const MOODS = ['통쾌한', '웃긴', '감동', '눈물', '실화', '긴장감', '무서운', '반전', '영상미', '스케일', '설렘', '음악', '가족', '생각할 거리'];
  const MOOD_FROM = { '통쾌한': ['액션', '범죄', '히어로'], '웃긴': ['코미디'], '감동': ['드라마', '휴먼', '가족', '애니'], '실화': ['실화', '역사', '전기'], '긴장감': ['스릴러', '미스터리', '재난', '서바이벌'],
    '무서운': ['공포', '호러', '오컬트', '좀비'], '설렘': ['로맨스', '멜로'], '음악': ['음악', '뮤지컬', '공연'], '가족': ['가족', '애니'] };   // '스케일' · '영상미'는 장르만 보고 붙이지 않아요 (엉뚱한 추천 방지)
  const moodOf = (m) => {
    if (Array.isArray(m.mood) && m.mood.length) return m.mood;
    const s = String(m.genre || ''); const out = Object.keys(MOOD_FROM).filter(k => MOOD_FROM[k].some(w => s.includes(w)));
    if (/실화|실제 사건/.test(m.syn || '') && !out.includes('실화')) out.push('실화');
    return out;
  };
  // 취향 고르기에 쓰는 흥행작 20편
  const SEEDS = [
    ['s01', '범죄도시 2', 2022, 'action', '이상용', ['마동석', '손석구', '최귀화'], ['통쾌한', '웃긴']],
    ['s02', '베테랑', 2015, 'action', '류승완', ['황정민', '유아인'], ['통쾌한', '웃긴']],
    ['s03', '탑건: 매버릭', 2022, 'action', '조셉 코신스키', ['톰 크루즈', '마일즈 텔러'], ['통쾌한', '스케일', '영상미']],
    ['s04', '극한직업', 2019, 'comedy', '이병헌', ['류승룡', '이하늬', '진선규'], ['웃긴', '통쾌한']],
    ['s05', '엑시트', 2019, 'comedy', '이상근', ['조정석', '윤아'], ['웃긴', '긴장감', '가족']],
    ['s06', '7번방의 선물', 2013, 'drama', '이환경', ['류승룡', '갈소원'], ['눈물', '감동', '가족']],
    ['s07', '서울의 봄', 2023, 'drama', '김성수', ['황정민', '정우성'], ['실화', '긴장감', '생각할 거리']],
    ['s08', '명량', 2014, 'drama', '김한민', ['최민식', '류승룡'], ['실화', '스케일', '감동']],
    ['s09', '기생충', 2019, 'thriller', '봉준호', ['송강호', '이선균', '조여정', '최우식'], ['반전', '긴장감', '생각할 거리']],
    ['s10', '파묘', 2024, 'thriller', '장재현', ['최민식', '김고은', '유해진', '이도현'], ['무서운', '긴장감', '반전']],
    ['s11', '부산행', 2016, 'thriller', '연상호', ['공유', '정유미', '마동석'], ['긴장감', '무서운', '눈물']],
    ['s12', '어벤져스: 엔드게임', 2019, 'sf', '안소니 루소, 조 루소', ['로버트 다우니 주니어', '크리스 에반스'], ['스케일', '감동', '통쾌한']],
    ['s13', '인터스텔라', 2014, 'sf', '크리스토퍼 놀란', ['매튜 맥커너히', '앤 해서웨이'], ['영상미', '감동', '생각할 거리']],
    ['s14', '신과함께-죄와 벌', 2017, 'sf', '김용화', ['하정우', '차태현', '주지훈'], ['스케일', '눈물', '가족']],
    ['s15', '겨울왕국 2', 2019, 'anim', '크리스 벅, 제니퍼 리', [], ['음악', '영상미', '가족']],
    ['s16', '엘리멘탈', 2023, 'anim', '피터 손', [], ['설렘', '감동', '영상미']],
    ['s17', '스즈메의 문단속', 2023, 'anim', '신카이 마코토', [], ['영상미', '감동', '설렘']],
    ['s18', '보헤미안 랩소디', 2018, 'music', '브라이언 싱어', ['라미 말렉'], ['음악', '실화', '감동']],
    ['s19', '라라랜드', 2016, 'music', '데이미언 셔젤', ['라이언 고슬링', '엠마 스톤'], ['음악', '설렘', '영상미']],
    ['s20', '어바웃 타임', 2013, 'music', '리처드 커티스', ['도널 글리슨', '레이첼 맥아담스'], ['설렘', '감동', '가족']]
  ].map(([id, title, year, g7, dir, cast, mood]) => ({ id, title, en: String(year), year, g7, dir, cast, mood, seed: true }));
  const SEED_COLORS = { action: ['#1B1B1B', '#C1121F'], comedy: ['#3A2E00', '#FFB703'], drama: ['#1D2D44', '#748CAB'], thriller: ['#0B0B0B', '#4A4E69'], sf: ['#03045E', '#0096C7'], anim: ['#5A189A', '#F72585'], music: ['#3C096C', '#FF9E00'] };
  SEEDS.forEach(s => { s.c = SEED_COLORS[s.g7]; });
  // OTT에서 볼 수 있는 영화 (TMDB · JustWatch 기준 목록)
  const OTT_LIST = (window.SMO_OTT || []).map(o => ({ ...o, en: String(o.year), isOtt: true, c: SEED_COLORS[g7Of(o)[0]] || SEED_COLORS.drama }));
  // 추천 사유에 붙는 배경 한마디(p)와 시리즈(s). 같은 시리즈를 좋아했으면 후속작을 더 앞에 추천해요.
  // 영화 등록·수정 화면의 '추천 한마디'를 적으면 그게 먼저 쓰여요.
  const PITCH = {
    // 상영 중 · 개봉 예정
    mvndoomsday: { s: 'avengers', p: '〈어벤져스: 엔드게임〉 이후 7년 만의 어벤져스 정식 후속작이에요. 로버트 다우니 주니어가 이번엔 악당 닥터 둠으로 돌아와요.' },
    mvndune3: { s: 'dune', p: '드니 빌뇌브의 〈듄〉 3부작 완결편이에요. 소설 「듄 메시아」를 바탕으로 황제가 된 폴의 이야기를 마무리해요.' },
    mvmwam1gkqvcr6: { s: 'hunger', p: '〈헝거게임〉 1편보다 24년 앞선 이야기예요. 캣니스의 멘토 헤이미치가 참가했던 50번째 헝거게임을 그린 프리퀄이에요.' },
    mvnfall2: { s: 'fall', p: '600m 철탑 꼭대기에 고립되는 생존 스릴러 〈폴〉(2022)의 속편이에요.' },
    mvmwalwfvkni78: { s: 'tazza', p: '〈타짜〉 시리즈의 네 번째 영화예요. 〈국가부도의 날〉의 최국희 감독이 연출했어요.' },
    mvclfocker: { s: 'fockers', p: '〈미트 페어런츠〉 시리즈가 16년 만에 돌아온 네 번째 이야기예요. 로버트 드 니로와 벤 스틸러가 다시 만나요.' },
    mvclmadoka: { s: 'madoka', p: '2013년 극장판 〈반역의 이야기〉 이후 13년 만에 나온 〈마법소녀 마도카☆마기카〉의 완전 신작 극장판이에요.' },
    mvmwaloqmsn1as: { s: 'conan', p: '해마다 새 이야기로 돌아오는 〈명탐정 코난〉 극장판 시리즈의 최신작이에요.' },
    mvt1598766: { s: 'shinchan', p: '해마다 새 이야기로 돌아오는 〈짱구는 못말려〉 극장판의 신작이에요. 이번엔 요괴들과의 여름 휴가 이야기예요.' },
    mvt1457866: { s: 'ouatih', p: '〈원스 어폰 어 타임 인 할리우드〉에서 브래드 피트가 연기한 스턴트맨 클리프 부스가 주인공인 후속작이에요. 쿠엔틴 타란티노가 각본을, 데이비드 핀처가 연출을 맡았어요.' },
    mvmwaltzmbbcyx: { p: '〈쓰리 빌보드〉, 〈이니셰린의 밴시〉로 아카데미 후보에 오른 마틴 맥도나 감독의 신작이에요.' },
    mvmwakx9e1idzq: { p: '〈퓨리〉의 데이비드 에이어 감독과 브래드 피트가 다시 만난 생존 스릴러예요.' },
    mvclmothermary: { p: '〈고스트 스토리〉, 〈그린 나이트〉의 데이빗 로워리 감독이 만든 A24 영화예요. 앤 해서웨이가 팝스타로 나와요.' },
    mvcldaynight: { p: '〈최악의 하루〉, 〈조제〉의 김종관 감독이 만든 잔잔한 대화 영화예요.' },
    mvclcatinhat: { p: '닥터 수스의 고전 그림책 「모자 쓴 고양이」를 새 애니메이션으로 옮긴 가족 영화예요.' },
    mvmwakt0bnl6z5: { p: 'SNS 연재 만화에서 시작해 일본 최고 인기 캐릭터가 된 〈치이카와〉의 첫 극장판이에요.' },
    mvmwalyw856aen: { p: '데뷔작 〈소리도 없이〉로 주목받은 홍의정 감독의 신작이에요.' },
    mvnhexed: { p: '〈주토피아〉, 〈엔칸토〉를 만든 디즈니 애니메이션 스튜디오의 새 오리지널 작품이에요.' },
    mvt791523: { p: '〈코렐라인〉, 〈쿠보와 전설의 악기〉를 만든 스톱모션 명가 라이카 스튜디오의 신작이에요.' },
    mvt950028: { p: '〈북스마트〉, 〈돈 워리 달링〉의 올리비아 와일드가 감독과 주연을 함께 맡은 어른들의 코미디예요.' },
    mvt1214931: { p: '나치 전범을 심판한 뉘른베르크 재판이 배경이에요. 러셀 크로우가 헤르만 괴링을, 라미 말렉이 그를 면담한 정신과 의사를 연기해요.' },
    mvt1421903: { p: '〈더 위치〉, 〈노스페라투〉의 로버트 에거스 감독이 만든 중세 늑대인간 공포 영화예요.' },
    mvt1294380: { p: '백영옥 작가의 동명 소설을 영화로 옮겼어요. 실연의 아픔을 가진 사람들이 아침 모임에서 만나는 이야기예요.' },
    mvt1317410: { p: '〈신세계〉, 〈마녀〉의 박훈정 감독이 만든 범죄 액션 신작이에요.' },
    mvt1452168: { p: '〈마이클 클레이튼〉의 감독이자 드라마 〈안도르〉를 만든 토니 길로이의 신작이에요.' },
    mvt940009: { p: '〈인크레더블〉, 〈라따뚜이〉의 브래드 버드 감독이 오랜만에 내놓은 애니메이션이에요.' },
    mvt1765072: { p: '〈더 리허설〉로 유명한 네이선 필더가 공동 연출한 다큐멘터리예요.' },
    // OTT
    ott1726: { s: 'avengers', p: '마블 시네마틱 유니버스(MCU)를 연 첫 작품이에요. 어벤져스 시리즈를 처음 본다면 여기서 시작하면 좋아요.' },
    ott24428: { s: 'avengers', p: '아이언맨, 캡틴 아메리카, 토르, 헐크가 처음 한 팀이 된 작품이에요.' },
    ott299536: { s: 'avengers', p: '타노스와의 전쟁을 그린 〈엔드게임〉의 바로 앞 이야기예요. 충격적인 결말로 유명해요.' },
    ott299534: { s: 'avengers', p: '10년 넘게 이어진 인피니티 사가의 완결편이에요.' },
    ott70160: { s: 'hunger', p: '제니퍼 로렌스를 스타로 만든 〈헝거게임〉 시리즈의 첫 편이에요.' },
    ott131631: { s: 'hunger', p: '〈헝거게임〉 시리즈 세 번째 이야기로, 캣니스가 반란의 상징이 되는 과정을 그려요.' },
    ott131634: { s: 'hunger', p: '〈판엠의 불꽃〉부터 이어진 캣니스 4부작의 완결편이에요.' },
    ott695721: { s: 'hunger', p: '독재자 스노우 대통령의 젊은 시절을 그린 〈헝거게임〉 프리퀄이에요.' },
    ott83533: { s: 'avatar', p: '제임스 카메론의 〈아바타〉 시리즈 세 번째 이야기예요.' },
    ott1084244: { s: 'toystory', p: '우디와 버즈가 돌아온 〈토이 스토리〉 시리즈 다섯 번째 이야기예요.' },
    ott155: { p: '크리스토퍼 놀란 감독의 배트맨 3부작 중 두 번째 작품이에요. 히스 레저의 조커 연기와 함께 역대 최고의 히어로 영화로 꼽혀요.' },
    ott27205: { p: '꿈속의 꿈을 설계하는 크리스토퍼 놀란의 대표작이에요. 아카데미 4관왕을 차지했어요.' },
    ott157336: { p: '물리학자 킵 손의 자문으로 블랙홀과 시간의 비밀을 그린 크리스토퍼 놀란의 우주 SF예요.' },
    ott940721: { p: '아카데미 시각효과상을 받은 일본 고질라 영화예요. 전쟁 직후 일본을 배경으로 한 드라마도 깊어요.' },
    ott354912: { p: '멕시코 ‘죽은 자의 날’을 배경으로 한 픽사 작품이에요. 아카데미 장편 애니메이션상과 주제가상을 받았어요.' },
    ott129: { p: '미야자키 하야오의 대표작으로, 아카데미 장편 애니메이션상과 베를린 영화제 황금곰상을 받았어요.' },
    ott432836: { p: '김영하 작가의 소설이 원작이에요. 알츠하이머에 걸린 전직 연쇄살인범을 설경구가 연기해요.' },
    ott278: { p: '스티븐 킹 원작으로, 영화 평점 사이트 IMDb에서 오랫동안 역대 1위를 지킨 명작이에요.' },
    ott238: { p: '역대 최고의 영화를 꼽을 때 늘 맨 앞에 오는 마피아 영화예요. 아카데미 작품상을 받았어요.' },
    ott1366: { p: '실베스터 스탤론의 출세작이자 아카데미 작품상 수상작이에요. 스포츠 영화의 교과서로 불려요.' },
    ott496243: { p: '봉준호 감독의 작품으로, 비영어 영화 최초로 아카데미 작품상을 받았어요.' },
    ott603: { p: '‘현실이 가상이라면?’이라는 질문으로 SF 액션의 판도를 바꾼 작품이에요.' },
    ott671: { s: 'hp', p: '전 세계를 사로잡은 〈해리 포터〉 시리즈 8편의 첫 이야기예요.' },
    ott533535: { p: '라이언 레이놀즈의 데드풀과 휴 잭맨의 울버린이 처음 한 영화에 만났어요. 역대 청소년관람불가 영화 흥행 1위를 기록했어요.' },
    ott1083381: { p: '유튜브에서 화제가 된 케인 파슨스의 웹 공포 시리즈 〈백룸〉을 A24가 영화로 만들었어요.' },
    ott1148365: { p: '장난감 자동차 ‘매치박스’를 영화로 옮긴 액션 어드벤처로, 〈익스트랙션〉의 샘 하그레이브 감독이 연출했어요.' },
    ott1108427: { p: '디즈니 애니메이션 〈모아나〉를 실사로 다시 만든 작품이에요.' },
    ott755898: { p: 'H. G. 웰스의 고전 SF 「우주전쟁」을 컴퓨터 화면 속 이야기로 다시 만든 작품이에요.' },
    // 취향 고르기 영화(시리즈 연결용)
    s12: { s: 'avengers' }, s13: {}, s01: {}
  };
  const pitchOf = (m) => m.pitch || (PITCH[m.id] || {}).p || '';
  const seriesOf = (m) => m.series || (PITCH[m.id] || {}).s || '';
  const MIN_TASTE = 3;

  // 저장: 취향 답(seed id → 1 좋았어요 / -1 별로 / 0 안 봤어요)은 이 브라우저와 내 리뷰 문서(taste)에 함께 저장
  const PICK_KEY = 'smo.pick.v2', TASTE_KEY = 'smo.taste.v1', HIDE_KEY = 'smo.hide.v1';
  const loadJSON = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
  const saveJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const pick = (() => { const s = loadJSON(PICK_KEY, {}); return { like: new Set(s.like || []), dislike: new Set(s.dislike || []), soon: s.soon !== false }; })();
  const savePick = () => saveJSON(PICK_KEY, { like: [...pick.like], dislike: [...pick.dislike], soon: pick.soon });
  let localTaste = loadJSON(TASTE_KEY, {});
  let hidden = new Set(loadJSON(HIDE_KEY, []));
  const recoUI = { open: null, pair: null, confirmReset: false, deck: [] };
  function myTaste() { const t = myDoc().taste; return t && Object.keys(t).length ? { ...t, ...localTaste } : localTaste; }   // 이 브라우저에서 방금 누른 답이 우선
  const seenV = (v) => v === 1 || v === -1 || v === 2;   // 본 영화(좋았어요 · 별로였어요 · 그냥 그랬어요)
  const tasteAnswered = () => Object.keys(myTaste()).filter(k => SEEDS.some(s => s.id === k)).length;
  async function setTaste(sid, v, force) {
    const t = { ...myTaste() };
    [].concat(sid).forEach(id => { if (!force && t[id] === v) delete t[id]; else t[id] = v; });
    localTaste = t; saveJSON(TASTE_KEY, t);
    if (myId && canWrite && storeState === 'ready') { try { await saveMyDoc({ taste: t }); } catch {} }
  }

  // 사람마다 "어떤 영화를 얼마나 좋아하는지"(-1 ~ 1)를 모아요
  function signalsOf(doc, taste, isMe) {
    const s = new Map();
    Object.entries(taste || {}).forEach(([k, v]) => { if (v === 1 || v === -1) s.set(k, v); else if (v === 2) s.set(k, 0); });   // 2 = 그냥 그랬어요: 본 영화로는 세지만 취향 점수에는 중립
    Object.entries(doc?.films || {}).forEach(([k, r]) => { if (!r || !r.rating) return; let v = (r.rating - 3) / 2; if (!v) v = r.verdict === 'bad' ? -0.25 : 0.25; s.set(k, v); });
    Object.keys(doc?.hype || {}).forEach(k => { if (doc.hype[k] && !s.has(k)) s.set(k, 0.5); });
    if (isMe) hidden.forEach(k => { if (!s.has(k)) s.set(k, -0.6); });
    return s;
  }
  const nameKey = (x) => String(x || '').replace(/\s+/g, '');
  // 영화의 특징: 장르 · 감독 · 배우 · 분위기
  function featsOf(m) {
    const f = new Map();
    const add = (k, w) => f.set(k, (f.get(k) || 0) + w);
    const gs = g7Of(m); gs.forEach(g => add('g:' + g, 1 / gs.length));
    const sr = seriesOf(m); if (sr) add('s:' + sr, 2.2);   // 같은 시리즈
    String(m.dir || '').split(/[,/&·]+/).map(nameKey).filter(Boolean).forEach(d => add('d:' + d, 1.6));
    (m.cast || []).slice(0, 4).map(c => nameKey(typeof c === 'string' ? c : c.name)).filter(Boolean).forEach(c => add('c:' + c, 0.7));
    moodOf(m).forEach(x => add('m:' + x, 0.35));
    return f;
  }
  const itemIndex = (all) => { const ix = new Map(); OTT_LIST.forEach(o => ix.set(o.id, o)); SEEDS.forEach(s => ix.set(s.id, s)); all.forEach(m => ix.set(m.id, m)); return ix; };

  // 1) 비슷한 영화: 내가 좋아한/싫어한 영화의 특징을 모아 취향 프로필을 만들어요
  function buildProfile(sig, ix) {
    const prof = new Map(), src = new Map(); let total = 0;
    sig.forEach((w, id) => {
      const it = ix.get(id); if (!it) return; total += Math.abs(w);
      featsOf(it).forEach((fw, k) => {
        prof.set(k, (prof.get(k) || 0) + w * fw);
        if (w > 0) { if (!src.has(k)) src.set(k, []); src.get(k).push({ w: w * fw, title: it.title }); }
      });
    });
    return { prof, src, total: Math.max(1, total) };
  }
  function cbScore(m, P) {
    // 장르가 내 취향과 안 맞으면(예: 라라랜드만 좋아했는데 공포 영화) 분위기·배우가 겹쳐도 거의 추천하지 않아요
    const ga = Math.max(...g7Of(m).map(g => P.prof.get('g:' + g) || 0));
    const gate = ga > 0.05 ? 1 : 0.2;
    let s = 0, best = null;
    featsOf(m).forEach((fw, k) => { const p = P.prof.get(k) || 0; let c = p * fw; if (c > 0 && (k[0] === 'm' || k[0] === 'c')) c *= gate; s += c; const pref = { s: 3.5, d: 2.2, c: 1.7, m: 1.4, g: 1 }[k[0]] || 1; if (c > 0 && (gate === 1 || k[0] === 'd' || k[0] === 's') && (!best || c * pref > best.c * best.pref)) best = { k, c, pref }; });   // 이유는 감독 · 배우 · 분위기처럼 구체적인 것을 먼저
    return { v: Math.tanh(0.9 * s / Math.sqrt(P.total)), best };
  }
  function reasonFrom(best, P, mid) {
    if (!best) return '';
    const cand = (P.src.get(best.k) || []).slice().sort((a, b) => b.w - a.w).filter((x, i, arr) => x.w >= arr[0].w * 0.6);   // 비슷하게 좋아한 영화가 여럿이면 돌아가며 이유로 써요
    const src = cand.length ? cand[[...String(mid || '')].reduce((h, ch) => h + ch.charCodeAt(0), 0) % cand.length].title : '';
    const [t, ...rest] = best.k.split(':'); const v = rest.join(':');
    if (t === 's') return `〈${src}〉에서 이어지는 시리즈`;
    if (t === 'd') return `〈${src}〉 팬이라면`;
    if (t === 'c') { const it = [...SEEDS].find(s => s.title === src); const name = (it?.cast || []).find(c => nameKey(c) === v) || v; return `〈${src}〉의 ${name} 출연`; }
    if (t === 'g') return `〈${src}〉처럼 ${g7Label(v)}`;
    if (t === 'm') return `〈${src}〉처럼 ‘${v}’ 분위기`;
    return '';
  }
  // 2) 비슷한 관객: 같은 영화에 비슷하게 답한 사람을 찾아요 (코사인 유사도)
  function neighbors(mySig) {
    const out = [];
    reviewDocs.forEach(d => {
      if (d.uid === myId) return;
      const s = signalsOf(d, d.taste, false); if (s.size < 2) return;
      let dot = 0, a = 0, b = 0, n = 0;
      mySig.forEach((x, k) => { if (s.has(k)) { const y = s.get(k); dot += x * y; a += x * x; b += y * y; n++; } });
      if (n < 2 || !a || !b) return;
      const sim = dot / Math.sqrt(a * b) * (n / (n + 2));
      if (sim > 0.15) out.push({ uid: d.uid, sim, sig: s, doc: d });
    });
    return out.sort((x, y) => y.sim - x.sim).slice(0, 15);
  }
  function cfScore(id, nb) {
    let num = 0, den = 0, k = 0, stars = [];
    nb.forEach(u => { if (u.sig.has(id)) { num += u.sim * u.sig.get(id); den += u.sim; k++; const r = u.doc.films?.[id]?.rating; if (r) stars.push(r); } });
    return k ? { v: num / den, k, star: stars.length ? stars.reduce((a, b) => a + b, 0) / stars.length : 0 } : null;
  }
  const popScore = (m) => { const st = statsFor(m.id); return (st.n ? (st.avg - 3) / 2 * Math.min(1, st.n / 3) : 0) + Math.min(1, hypeCount(m.id) / 5) * 0.5 + st.n * 0.05; };

  function recoData(all) {
    const ix = itemIndex(all);
    const me = myDoc();
    const mySig = signalsOf(me, myTaste(), true);
    const P = buildProfile(mySig, ix);
    const nb = neighbors(mySig);
    const pool = all.filter(m => !hidden.has(m.id) && !(me.films || {})[m.id]?.rating)
      .filter(m => !g7Of(m).some(g => pick.dislike.has(g)));
    const items = pool.map(m => {
      const cb = cbScore(m, P), cf = cfScore(m.id, nb), pop = popScore(m);
      const liked = pick.like.size && g7Of(m).some(g => pick.like.has(g)) ? 0.25 : 0;
      const score = (cf ? 0.45 * cb.v + 0.55 * cf.v : cb.v) + 0.12 * pop + liked + (m.rel <= 0 && m.rel > -14 ? 0.04 : 0);
      const why = cf && cf.v > 0.2 && (!cb.best || cf.v >= cb.v) ? `취향 비슷한 관객 ${cf.k}명이 좋아했어요${cf.star ? ` · ★${cf.star.toFixed(1)}` : ''}` : (reasonFrom(cb.best, P, m.id) || (liked ? `고른 장르 ${g7Of(m).map(g7Label).join(' ')}` : (pop > 0.2 ? 'SMO 관객 평이 좋은 영화예요' : '')));
      return { m, score, cb, cf, pop, why, match: Math.max(50, Math.min(99, Math.round(58 + 41 * Math.tanh(score * 1.2)))) };
    });
    // OTT 영화: 취향 고르기에서 이미 본 영화는 빼요
    const seenTitles = new Set(SEEDS.filter(s => seenV(myTaste()[s.id])).map(s => s.title));
    const ott = OTT_LIST.filter(o => !hidden.has(o.id) && !seenTitles.has(o.title) && !g7Of(o).some(g => pick.dislike.has(g))).map(o => {
      const cb = cbScore(o, P), cf = cfScore(o.id, nb);
      const liked = pick.like.size && g7Of(o).some(g => pick.like.has(g)) ? 0.25 : 0;
      const score = (cf ? 0.45 * cb.v + 0.55 * cf.v : cb.v) + 0.08 * ((o.vote || 7) - 7) + liked;
      return { m: o, score, cb, cf, why: reasonFrom(cb.best, P, o.id) || `TMDB 평점 ★${((o.vote || 0) / 2).toFixed(1)}`, match: Math.max(50, Math.min(99, Math.round(58 + 41 * Math.tanh(score * 1.2)))) };
    });
    return { mySig, P, nb, items, ix, ott };
  }
  function similarTo(item, all) {
    const fa = featsOf(item); const na = Math.sqrt([...fa.values()].reduce((s, x) => s + x * x, 0)) || 1;
    return all.filter(m => m.id !== item.id && !hidden.has(m.id)).map(m => {
      const fb = featsOf(m); let dot = 0; let shared = null;
      fb.forEach((w, k) => { if (fa.has(k)) { dot += w * fa.get(k); if (!shared || w * fa.get(k) > shared.c) shared = { k, c: w * fa.get(k) }; } });
      const nbb = Math.sqrt([...fb.values()].reduce((s, x) => s + x * x, 0)) || 1;
      return { m, sim: dot / (na * nbb), shared };
    }).filter(x => x.sim > 0.12).sort((a, b) => b.sim - a.sim);
  }
  const sharedLabel = (sh) => { if (!sh) return ''; const [t, ...r] = sh.k.split(':'); const v = r.join(':'); return t === 'd' ? '같은 감독' : t === 'c' ? '같은 배우 출연' : t === 'g' ? g7Label(v) : `‘${v}’ 분위기`; };

  /* ----- 화면 ----- */
  const recCard = (m, why, match) => `<div class="rec-item"><a class="work" href="#movie-${m.id}">${frame(m, 'poster', 1)}<div class="work-head"><span class="t fit" data-min="9">${esc(m.title)}</span>
      ${match ? `<span class="rec-match">${match}% 일치${m.rel > 0 ? ` · D-${m.rel}` : ''}</span>` : (m.rel > 0 ? `<span class="muted">D-${m.rel}</span>` : '')}<span class="pk-why">${esc(why || '')}</span>${pitchOf(m) ? `<span class="rec-pitch">${esc(pitchOf(m))}</span>` : ''}</div></a>
      <button type="button" class="rec-x" data-hide="${esc(m.id)}" title="관심 없음" aria-label="${esc(m.title)} 관심 없음">✕</button></div>`;
  // OTT 서비스 바로가기: 배지를 누르면 그 서비스에서 영화 제목으로 바로 검색해요
  const OTT_SITES = { '넷플릭스': (q) => `https://www.netflix.com/search?q=${q}`, '디즈니+': (q) => `https://www.disneyplus.com/ko-kr/search?q=${q}`, '티빙': (q) => `https://www.tving.com/search?keyword=${q}`, '웨이브': (q) => `https://www.wavve.com/search?searchWord=${q}`,
    '왓챠': (q) => `https://watcha.com/search?query=${q}`, '쿠팡플레이': () => 'https://www.coupangplay.com/', '프라임 비디오': (q) => `https://www.primevideo.com/search?phrase=${q}`, '애플TV+': (q) => `https://tv.apple.com/kr/search?term=${q}` };
  const ottUrl = (name, title) => OTT_SITES[name] ? OTT_SITES[name](encodeURIComponent(title)) : '';
  const OTT_LOGOS = { '넷플릭스': 'images/ott-logos/netflix.png', '디즈니+': 'images/ott-logos/disney.png', '티빙': 'images/ott-logos/tving.png', '웨이브': 'images/ott-logos/wavve.png', '왓챠': 'images/ott-logos/watcha.png', '프라임 비디오': 'images/ott-logos/prime.png' };   // TMDB 제공 서비스 로고
  const ottCard = (o, why, match) => {
    const svc = o.ott || []; const first = ottUrl(svc[0], o.title);
    return `<div class="rec-item ott-item"><a class="work" href="${esc(first)}" target="_blank" rel="noopener" title="${esc(svc[0] || '')}에서 보기">${frame(o, 'poster', 1, { src: o.poster })}<div class="work-head"><span class="t fit" data-min="9">${esc(o.title)}</span>
      ${match ? `<span class="rec-match">${match}% 일치 · ${o.year}</span>` : `<span class="muted">${o.year}</span>`}</div></a>
      <div class="ott-badges">${svc.map(n => `<a href="${esc(ottUrl(n, o.title))}" target="_blank" rel="noopener" title="${esc(n)}에서 ‘${esc(o.title)}’ 보기">${OTT_LOGOS[n] ? `<img src="${esc(OTT_LOGOS[n])}" alt="" aria-hidden="true">` : ''}<span>${esc(n)}</span></a>`).join('')}</div>
      <span class="pk-why">${esc(why || '')}</span>${pitchOf(o) ? `<span class="rec-pitch">${esc(pitchOf(o))}</span>` : ''}
      <button type="button" class="rec-x" data-hide="${esc(o.id)}" title="관심 없음" aria-label="${esc(o.title)} 관심 없음">✕</button></div>`;
  };const recRow = (icon, title, sub, cards, empty) => `<section class="rec-row"><div class="rec-row-head"><h3>${icon} ${title}</h3>${sub ? `<span class="muted">${sub}</span>` : ''}</div>
      ${cards.length ? `<div class="rec-strip">${cards.join('')}</div>` : `<div class="note">${empty}</div>`}</section>`;
  // 취향 고르기: 장르가 다른 두 영화를 나란히 보여 주는 이지선다 (10쌍)
  const SEED_POSTERS = window.SMO_SEED_POSTERS || {};
  // 흥행작 20편 중에서 장르가 다른 두 편을 무작위로 뽑아요. 본 영화가 있는 쌍을 5번 답하면 끝나요.
  // '둘 다 안 봤어요'는 횟수에 세지 않고 새 두 편을 보여 줘요. 지난번에 나왔던 영화는 뒤로 미뤄요.
  const TARGET = 5, LAST_KEY = 'smo.lastdeck.v1';
  const seedById = (id) => SEEDS.find(s => s.id === id);
  const pairDone = (p, t) => p.some(id => id in t);   // 두 영화 중 하나라도 답하면 다음 쌍으로
  const pairCounts = (p, t) => p.some(id => seenV(t[id]));   // 본 영화가 있는 쌍만 셈
  const countedPairs = (t) => recoUI.deck.filter(p => pairCounts(p, t)).length;
  function shuffled(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function nextPair(t) {
    const inDeck = new Set(recoUI.deck.flat());
    const last = loadJSON(LAST_KEY, []);
    const order = (ids) => shuffled(ids).sort((x, y) => last.indexOf(x) - last.indexOf(y));   // 안 나왔던 영화(-1) → 오래전에 나온 영화 순
    let pool = order(SEEDS.filter(s => !(s.id in t) && !inDeck.has(s.id)).map(s => s.id));
    if (pool.length < 2) pool = order(SEEDS.filter(s => !inDeck.has(s.id)).map(s => s.id));   // 다 답했으면 답을 고칠 수 있게 다시 보여 줘요
    for (let i = 0; i < pool.length; i++) for (let j = i + 1; j < pool.length; j++) if (seedById(pool[i]).g7 !== seedById(pool[j]).g7) return [pool[i], pool[j]];
    return pool.length >= 2 ? [pool[0], pool[1]] : null;
  }
  function saveLast() { const ids = recoUI.deck.flat(); saveJSON(LAST_KEY, loadJSON(LAST_KEY, []).filter(x => !ids.includes(x)).concat(ids)); }
  function curPair(t) {
    if (!recoUI.deck.length) { const np = nextPair(t); if (np) { recoUI.deck.push(np); saveLast(); } }
    if (recoUI.pair != null && recoUI.deck[recoUI.pair]) return recoUI.pair;
    const i = recoUI.deck.findIndex(p => !pairDone(p, t)); return i < 0 ? Math.max(0, recoUI.deck.length - 1) : i;
  }
  function advance(from) {   // 다음 쌍으로: 덱에 남은 쌍 → 없으면 새로 뽑기 → 5쌍을 채웠으면 추천 화면
    const t = myTaste(); const seen = SEEDS.filter(s => seenV(t[s.id])).length;
    if (countedPairs(t) >= TARGET && seen >= MIN_TASTE) { recoUI.mode = 'result'; window.scrollTo(0, 0); return; }
    const nx = recoUI.deck.findIndex((p, k) => k > from && !pairDone(p, t));
    if (nx >= 0) { recoUI.pair = nx; return; }
    const np = nextPair(t);
    if (np && !recoUI.deck.some(p => p[0] === np[0] && p[1] === np[1])) { recoUI.deck.push(np); recoUI.pair = recoUI.deck.length - 1; saveLast(); return; }
    if (seen >= MIN_TASTE) { recoUI.mode = 'result'; window.scrollTo(0, 0); }
  }
  function duelCard(s, v) {
    const b = (val, label, cls) => `<button type="button" class="sd-btn ${cls}" data-taste="${s.id}|${val}" aria-pressed="${v === val}">${label}</button>`;
    const g = G7.find(x => x[0] === s.g7) || ['', '🎬', ''];
    const poster = SEED_POSTERS[s.id];
    const who = s.cast.length ? s.cast.slice(0, 2).join(' · ') : '목소리 출연';
    return `<div class="duel-card ${v === 1 ? 'is-like' : v === -1 ? 'is-dislike' : v === 2 ? 'is-meh' : v === 0 ? 'is-unseen' : ''}">
      <div class="dc-art${poster ? ' has-poster' : ''}" style="background:linear-gradient(150deg, ${s.c[0]}, ${s.c[1]})"><span class="dc-emoji">${g[1]}</span>${poster ? `<img class="dc-bg" src="${esc(poster)}" alt="" aria-hidden="true" onerror="this.remove()"><img class="dc-fg" src="${esc(poster)}" alt="${esc(s.title)} 포스터" onerror="this.parentElement.classList.remove('has-poster'); this.remove()">` : ''}
        <span class="dc-genre">${g[1]} ${g[2]}</span>${v === 1 ? '<span class="dc-mark">👍</span>' : v === -1 ? '<span class="dc-mark">👎</span>' : v === 2 ? '<span class="dc-mark">😐</span>' : v === 0 ? '<span class="dc-mark small">안 봤어요</span>' : ''}</div>
      <div class="dc-body"><b class="dc-title">${esc(s.title)}</b><span class="sd-meta">${s.year} · ${esc(String(s.dir).split(',')[0])}</span><span class="sd-meta">${esc(who)}</span></div>
      <div class="sd-btns">${b(1, '👍 좋았어요', 'like')}${b(-1, '👎 별로였어요', 'dislike')}${b(2, '😐 그냥 그랬어요', 'meh')}${b(0, '안 봤어요', 'unseen')}</div></div>`;
  }
  function tasteBox() {
    const t = myTaste(); const rated = SEEDS.filter(s => seenV(t[s.id])).length;
    const done = countedPairs(t);
    const ready = rated >= MIN_TASTE;
    const open = recoUI.open ?? !ready;
    const i = curPair(t); const [a, b] = (recoUI.deck[i] || []).map(seedById);
    return `<section class="taste-box" id="taste-box">
      <div class="taste-top"><span><b>🎬 취향 고르기</b> <span class="muted">${ready ? `${rated}편에 답했어요 · ${done < TARGET ? '더 고르면 추천이 더 정확해져요' : '답을 고치거나 아래 추천 보기를 눌러 주세요'}` : `두 영화씩 보여 드려요. 본 영화는 어땠는지 골라 주세요. ${MIN_TASTE}편 이상이면 맞춤 추천이 시작돼요.`}</span></span>
        <span class="taste-prog"><i style="width:${Math.min(100, rated / MIN_TASTE * 100)}%"></i></span><span class="taste-n">${rated} / ${MIN_TASTE}</span></div>
      <div class="duel">
        <div class="duel-head"><span class="duel-step"><b>${Math.min(done + (pairCounts(recoUI.deck[i] || [], t) ? 0 : 1), TARGET)}</b> / ${TARGET}</span><span class="muted">${done >= TARGET ? `${TARGET}쌍을 모두 골랐어요. 고치고 싶은 답이 있으면 다시 눌러 주세요.` : '장르가 다른 두 영화예요. 본 영화를 골라 답하면 다음으로 넘어가요.'}</span></div>
        <div class="duel-cards">${duelCard(a, t[a.id])}<span class="duel-vs">VS</span>${duelCard(b, t[b.id])}</div>
        <div class="duel-nav"><button type="button" class="link muted" data-duel="prev" ${i === 0 ? 'disabled' : ''}>← 이전</button>
          <button type="button" class="duel-skip" data-duel="skip">🙈 둘 다 안 봤어요 · 다른 영화 보기</button>
          <button type="button" class="link muted" data-duel="next" ${i === recoUI.deck.length - 1 && !pairDone(recoUI.deck[i] || [], t) ? 'disabled' : ''}>다음 →</button></div>
        <div class="duel-dots" aria-hidden="true">${Array.from({ length: TARGET }, (_, k) => `<span class="dot ${k < done ? 'done' : ''} ${k === Math.min(done, TARGET - 1) ? 'cur' : ''}"></span>`).join('')}</div>
        <div class="duel-reset">${recoUI.confirmReset ? `<span class="muted">지금까지 고른 답을 모두 지우고 처음부터 할까요?</span><button type="button" class="link danger" data-duel="reset-yes">처음부터 다시</button><button type="button" class="link" data-duel="reset-no">취소</button>` : `<button type="button" class="link muted" data-duel="reset">↺ 처음부터 다시 고르기</button>`}</div>
      </div>
      <div class="hint">취향 답은 이 브라우저${myId && storeState === 'ready' ? '와 내 리뷰 기록' : ''}에 저장돼요. 같은 버튼을 다시 누르면 취소돼요.</div>
      <div class="taste-go">${ready ? `<button type="button" class="submit" data-duel="done">추천 보기 →</button>` : `<span class="muted">본 영화 ${MIN_TASTE - rated}편만 더 답하면 추천을 볼 수 있어요</span>`}</div>
    </section>`;
  }
  function profileChips(P) {
    const top = (pre, sign) => [...P.prof.entries()].filter(([k, v]) => k.startsWith(pre) && v * sign > 0.15).sort((a, b) => (b[1] - a[1]) * sign);
    const g = top('g:', 1).slice(0, 3).map(([k]) => g7Label(k.slice(2)));
    const gx = top('g:', -1).slice(0, 2).map(([k]) => g7Label(k.slice(2)));
    const md = top('m:', 1).slice(0, 3).map(([k]) => '‘' + k.slice(2) + '’');
    if (!g.length && !md.length) return '';
    return `<div class="taste-profile"><span class="muted">내 취향</span>${g.map(x => `<span class="tp like">${esc(x)}</span>`).join('')}${md.map(x => `<span class="tp">${esc(x)}</span>`).join('')}${gx.map(x => `<span class="tp dislike">${esc(x)} 별로</span>`).join('')}</div>`;
  }
  function genreFilter() {
    const chip = (k, e, l, kind) => { const on = (kind === 'like' ? pick.like : pick.dislike).has(k); const other = (kind === 'like' ? pick.dislike : pick.like).has(k);
      return `<button type="button" class="pk-chip ${kind} ${on ? 'on' : ''} ${other ? 'other' : ''}" data-pk="${kind}" data-genre="${k}" aria-pressed="${on}">${kind === 'dislike' && on ? '✕ ' : ''}${e} ${l}</button>`; };
    return `<details class="picker-box" ${pick.like.size || pick.dislike.size ? 'open' : ''}><summary>장르로 거르기${pick.like.size || pick.dislike.size ? ` <span class="muted">· ${pick.like.size ? '👍 ' + pick.like.size : ''} ${pick.dislike.size ? '🙅 ' + pick.dislike.size : ''}</span>` : ''}</summary><div class="picker">
      <div class="pk-row"><div class="pk-label">👍 지금 보고 싶은 장르 <small>고르면 이 장르를 더 앞에 보여 줘요</small></div><div class="pk-chips">${G7.map(([k, e, l]) => chip(k, e, l, 'like')).join('')}</div></div>
      <div class="pk-row"><div class="pk-label">🙅 빼고 싶은 장르 <small>이 장르 영화는 추천에서 빠져요</small></div><div class="pk-chips">${G7.map(([k, e, l]) => chip(k, e, l, 'dislike')).join('')}</div></div>
      <div class="pk-row pk-opts">
        ${pick.like.size || pick.dislike.size ? `<button type="button" class="link muted" data-pk-reset>선택 초기화</button>` : ''}
        ${hidden.size ? `<button type="button" class="link muted" data-unhide>관심 없음으로 숨긴 영화 ${hidden.size}편 되돌리기</button>` : ''}</div>
    </div></details>`;
  }
  function tasteSummary(rated) {
    return `<div class="taste-summary"><span>🎬 취향 고르기에서 답한 <b>${rated}편</b>을 바탕으로 추천했어요</span><span class="ts-acts">${recoUI.confirmReset ? `<span class="muted">답을 모두 지울까요?</span><button type="button" class="link danger" data-duel="reset-yes">처음부터 다시</button><button type="button" class="link" data-duel="reset-no">취소</button>` : `<button type="button" class="link" data-duel="edit">✏️ 답 고치기</button><button type="button" class="link muted" data-duel="reset">↺ 처음부터 다시</button>`}</span></div>`;
  }
  function pageReco(all) {
    const D = recoData(all);
    const rated = SEEDS.filter(s => seenV(myTaste()[s.id])).length;
    const myFilmN = Object.values(myDoc().films || {}).filter(r => r && r.rating).length;
    const ready = rated >= MIN_TASTE || myFilmN >= 3;
    const pickMode = recoUI.mode === 'result' ? !ready : (recoUI.mode === 'pick' || !ready);   // 고르는 동안에는 고르기 화면만 보여 줘요
    const byScore = [...D.items].sort((a, b) => b.score - a.score);
    const rows = []; let hero = '';
    if (ready) {
      // 맞춤 추천: 상영 중 · 개봉 예정 · OTT — 칸에 마우스를 올리면 그 칸의 영화가 나와요 (취향과 맞는 영화만)
      // '다른 영화도 추천해 줘요'를 누르면 다음 3편(OTT는 9편): 점수 순서대로 넘기되, 한 장에 같은 장르만 몰리지 않게 골고루 섞어요
      const good = (x) => x.score > 0.05;
      const pagesOf = (list, size = 3) => { const rest = [...list]; const pages = []; while (rest.length) { const pg = []; while (pg.length < size && rest.length) { let bi = 0, bs = -Infinity; rest.forEach((x, j) => { const same = pg.filter(y => g7Of(y.m)[0] === g7Of(x.m)[0]).length; const s = x.score - same * 0.2; if (s > bs) { bs = s; bi = j; } }); pg.push(rest.splice(bi, 1)[0]); } pages.push(pg); } return pages; };
      recoUI.page = recoUI.page || {};
      const pageOf = (k, list, size = 3) => { const pages = pagesOf(list, size); const n = pages.length; const p = n ? (recoUI.page[k] || 0) % n : 0; return { list: pages[p] || [], p, n, total: list.length }; };
      const tabs = [
        ['now', '🎬', '지금 상영 중', '극장에서 볼 수 있어요', pageOf('now', byScore.filter(x => x.m.rel <= 0 && good(x))), recCard, '취향에 맞는 상영작을 찾지 못했어요.'],
        ['soon', '🗓️', '개봉 예정', '곧 극장에 걸려요', pageOf('soon', byScore.filter(x => x.m.rel > 0 && good(x))), recCard, '취향에 맞는 개봉 예정작이 아직 없어요.'],
        ['ott', '📺', 'OTT', '구독 서비스로 볼 수 있어요', pageOf('ott', [...D.ott].filter(good).sort((a, b) => b.score - a.score), 9), ottCard, '취향에 맞는 OTT 영화를 찾지 못했어요.']];
      const cur = tabs.some(t => t[0] === recoUI.tab) ? recoUI.tab : 'now';
      hero = `<section class="reco-hero"><h3 class="rh-title">🎯 나를 위한 맞춤 추천</h3><p class="muted rh-sub">칸에 마우스를 올리면 그 칸의 추천 영화가 나와요</p>
        <div class="rh-tabs" role="tablist">${tabs.map(([k, e, l, sub, pg]) => `<button type="button" class="rh-tab${k === cur ? ' on' : ''}" data-rtab="${k}" role="tab" aria-selected="${k === cur}"><span class="rh-e">${e}</span><b>${l}</b><span class="muted">${sub} · ${pg.total}편</span></button>`).join('')}</div>
        <div class="rh-panels">${tabs.map(([k, , , , pg, card, empty]) => `<div class="rh-panel${k === cur ? ' on' : ''}" data-rpanel="${k}" role="tabpanel">${pg.list.length ? `<div class="rh-cards">${pg.list.map(x => card(x.m, x.why, x.match)).join('')}</div>
          <div class="rh-more">${pg.n > 1 ? `<button type="button" class="rh-more-btn" data-rmore="${k}">🔄 다른 영화도 추천해 줘요</button><span class="muted">${pg.p + 1} / ${pg.n}</span>` : `<span class="muted">취향에 맞는 영화를 모두 보여 드렸어요</span>`}</div>` : `<div class="note">${empty}</div>`}</div>`).join('')}</div></section>`;
const cf = D.items.filter(x => x.cf && x.cf.v > 0).sort((a, b) => b.cf.v - a.cf.v || b.cf.k - a.cf.k);
      rows.push(recRow('👥', '취향이 비슷한 관객이 좋아한 영화', D.nb.length ? `나와 비슷한 관객 ${D.nb.length}명을 찾았어요` : '',
        cf.slice(0, 10).map(x => recCard(x.m, `비슷한 관객 ${x.cf.k}명이 좋아했어요${x.cf.star ? ` · ★${x.cf.star.toFixed(1)}` : ''}`, x.match)),
        D.nb.length ? '비슷한 관객이 아직 상영작을 평가하지 않았어요.' : '아직 나와 취향이 비슷한 관객을 찾지 못했어요. 더 많은 사람이 취향을 고르고 별점을 남기면 나타나요.'));
      // 가장 최근에 좋아한 영화(별점) → 없으면 취향 고르기에서 좋다고 한 영화
      const lastFilm = Object.entries(myDoc().films || {}).filter(([, r]) => r && r.rating >= 4).sort((a, b) => (b[1].at || 0) - (a[1].at || 0)).map(([id]) => D.ix.get(id)).find(Boolean);
      const likedSeeds = SEEDS.filter(s => myTaste()[s.id] === 1);
      const anchor = lastFilm || likedSeeds[Math.floor(Date.now() / 86400000) % Math.max(1, likedSeeds.length)];
      if (anchor) {
        const sims = similarTo(anchor, all.filter(m => !(myDoc().films || {})[m.id]?.rating)).slice(0, 10);
        rows.push(recRow('🎬', `〈${esc(anchor.title)}〉을(를) 좋아했다면`, '장르 · 감독 · 배우 · 분위기가 닮은 영화', sims.map(x => recCard(x.m, sharedLabel(x.shared), 0)), '닮은 영화를 찾지 못했어요.'));
      }
    }
    const pop = [...all].filter(m => !hidden.has(m.id)).sort((a, b) => popScore(b) - popScore(a) || b.rel - a.rel).slice(0, 10);
    rows.push(recRow('🔥', '지금 SMO에서 인기', '별점 · 리뷰 · 기대돼요 기준', pop.map(m => { const st = statsFor(m.id); const h = hypeCount(m.id); return recCard(m, st.n ? `★${st.avg.toFixed(1)} · 리뷰 ${st.n}` : h ? `🍿 기대 ${h}` : (m.rel > 0 ? '개봉 예정' : '상영 중'), 0); }), '영화가 없어요.'));
    return listIntro('추천', '재밌게 본 영화를 몇 편 골라 주면, 비슷한 영화와 나와 취향이 비슷한 관객이 좋아한 영화를 찾아 드려요. 넷플릭스처럼 별점을 남길수록 더 잘 맞아져요.', null) + subNav('movies-picks') + `<div class="list-gap"></div>` +
      (pickMode ? tasteBox() : tasteSummary(rated) + hero + profileChips(D.P) + genreFilter() + rows.join(''));
  }
  const rerenderKeep = () => { const y = window.scrollY; render(); window.scrollTo(0, y); };
  document.addEventListener('click', async (e) => {
    const tb = e.target.closest('[data-taste]');
    if (tb) {
      const [sid, v] = tb.dataset.taste.split('|'); recoUI.open = true; recoUI.mode = 'pick'; await setTaste(sid, +v);
      const pi = recoUI.deck.findIndex(p => p.includes(sid)); const t = myTaste();
      recoUI.pair = pi; rerenderKeep();
      if (pi >= 0 && pairDone(recoUI.deck[pi], t)) setTimeout(() => { if (recoUI.pair === pi) { advance(pi); rerenderKeep(); } }, 450);
      return;
    }
    const dv = e.target.closest('[data-duel]');
    if (dv) {
      const [act, k] = dv.dataset.duel.split('|');
      if (act === 'reset' || act === 'reset-no') { recoUI.confirmReset = act === 'reset'; rerenderKeep(); return; }
      if (act === 'done') { recoUI.mode = 'result'; rerenderKeep(); window.scrollTo(0, 0); return; }
      if (act === 'edit') { recoUI.mode = 'pick'; recoUI.pair = null; rerenderKeep(); window.scrollTo(0, 0); return; }
      if (act === 'reset-yes') {   // 취향 답을 모두 지우고 첫 쌍부터
        localTaste = {}; saveJSON(TASTE_KEY, {});
        if (myId && canWrite && storeState === 'ready') { try { await saveMyDoc({ taste: {} }); } catch {} }
        Object.assign(recoUI, { pair: null, deck: [], page: {}, open: true, confirmReset: false, mode: 'pick' });   // 새 덱: 지난번에 안 나온 영화부터
        toast('취향 답을 지웠어요. 처음부터 다시 골라 주세요'); rerenderKeep(); document.getElementById('taste-box')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return;
      }
      const i = curPair(myTaste());
      if (act === 'prev') recoUI.pair = Math.max(0, i - 1);
      else if (act === 'next') { if (i < recoUI.deck.length - 1) recoUI.pair = i + 1; else advance(i); }
      else if (act === 'skip') { await setTaste(recoUI.deck[i], 0, true); advance(i); }
      rerenderKeep(); return;
    }
    const rm = e.target.closest('[data-rmore]');
    if (rm) { const k = rm.dataset.rmore; recoUI.page = recoUI.page || {}; recoUI.page[k] = (recoUI.page[k] || 0) + 1; recoUI.tab = k; rerenderKeep(); try { dropIn(document.querySelector('[data-rpanel="' + k + '"]')); } catch {} return; }
    const hb = e.target.closest('[data-hide]');
    if (hb) { e.preventDefault(); hidden.add(hb.dataset.hide); saveJSON(HIDE_KEY, [...hidden]); toast('이 영화는 추천에서 뺐어요'); rerenderKeep(); return; }
    if (e.target.closest('[data-unhide]')) { hidden = new Set(); saveJSON(HIDE_KEY, []); rerenderKeep(); return; }
    const c = e.target.closest('[data-pk]');
    if (c) {
      const g = c.dataset.genre, kind = c.dataset.pk;
      const set = kind === 'like' ? pick.like : pick.dislike, other = kind === 'like' ? pick.dislike : pick.like;
      if (set.has(g)) set.delete(g); else { set.add(g); other.delete(g); }
      savePick(); rerenderKeep(); return;
    }
    if (e.target.closest('[data-pk-reset]')) { pick.like.clear(); pick.dislike.clear(); savePick(); rerenderKeep(); }
  });
  // 맞춤 추천 칸: 마우스를 올리거나(데스크톱) 누르면(휴대폰) 그 칸의 영화로 바꿔요
  function showRTab(k) {
    recoUI.tab = k;
    document.querySelectorAll('[data-rtab]').forEach(b => { const on = b.dataset.rtab === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
    document.querySelectorAll('[data-rpanel]').forEach(p => p.classList.toggle('on', p.dataset.rpanel === k));
    try { fitText(document.querySelector('.rh-panels')); } catch {}
  }
  ['mouseover', 'focusin', 'click'].forEach(ev => document.addEventListener(ev, (e) => { const b = e.target.closest?.('[data-rtab]'); if (b && (ev === 'click' || recoUI.tab !== b.dataset.rtab)) showRTab(b.dataset.rtab); }));  document.addEventListener('toggle', (e) => { if (e.target.id === 'taste-box') recoUI.open = e.target.open; }, true);
  document.addEventListener('change', (e) => {
    if (e.target.id === 'pk-soon') { pick.soon = e.target.checked; savePick(); rerenderKeep(); }
  });
  /*RECO-END*/

  /* ---------- 두 번째 화면: 고른 항목만 보여 주는 목록 ---------- */
  const LISTS = { movies: 1, 'movies-picks': 1, 'movies-now': 1, 'movies-soon': 1, 'movies-reviews': 1, 'movies-perks': 1, 'movies-cx': 1, concerts: 1, venues: 1 };
  // 하위 항목에 마우스를 올리면 그 목록을 바로 보여 주고, 포스터·카드가 위에서 차례로 떨어지듯 나와요
  function dropIn(root) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    root.querySelectorAll('.works > .work, .rv-card, .perk-movie, .pm, .rec-item, .venue-card, .rec-row, .taste-box, .reco-hero, .group-label, .note').forEach((el, i) => {
      el.style.animation = `dropIn .5s cubic-bezier(.2,.7,.2,1) ${Math.min(i, 24) * 40}ms backwards`;
    });
  }
  document.addEventListener('click', (e) => { const a = e.target.closest('.subnav a[href^="#"]'); if (!a) return; const t = a.getAttribute('href'); if (location.hash === t && hoverRoute && hoverRoute !== t) { e.preventDefault(); hoverRoute = null; render(); } });
  window.addEventListener('hashchange', () => { hoverRoute = null; const pg = document.getElementById('page'); if (pg) pg.style.minHeight = ''; });
  let subHoverTimer = null;
  document.addEventListener('mouseover', (e) => {
    const a = e.target.closest('.subnav a[href^="#"]');
    if (!a || a.getAttribute('aria-current') === 'page') return;
    clearTimeout(subHoverTimer);
    subHoverTimer = setTimeout(() => {   // 잠깐(0.12초) 머물렀을 때만 바꿔요 (지나가기만 하면 그대로)
      const target = a.getAttribute('href');
      if ((hoverRoute || location.hash) === target) return;
      hoverRoute = target; try { history.replaceState(null, '', target); } catch {}
      const pg = $('page'); if (pg) pg.style.minHeight = Math.max(pg.offsetHeight, parseFloat(pg.style.minHeight) || 0) + 'px';   /* keep height: no jump */
      started = true; render(); dropIn($('page'));
      document.querySelectorAll('.subnav a').forEach(x => { if (x.getAttribute('href') === target) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    }, 180);
  });
  document.addEventListener('mouseout', (e) => { if (e.target.closest('.subnav a')) clearTimeout(subHoverTimer); });  function subNav(kind) {
    const tabs = [['movies', '전체'], ['movies-picks', '추천'], ['movies-now', '개봉작'], ['movies-soon', '개봉예정작'], ['movies-reviews', '후기'], ['movies-perks', '특전'], ['movies-cx', '취소표 줍기']];
    return `<nav class="subnav" aria-label="영화 목록 종류">${tabs.map(([k, l]) => `<a href="#${k}"${k === kind ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>`;
  }
  const listIntro = (title, desc, count) => `<div class="intro"><h1>${title}${count != null ? ` (${count})` : ''}</h1><div><p>${desc}</p></div></div>`;
  const posterGrid = (list, empty) => list.length ? `<div class="works">${list.map(movieWork).join('')}</div>` : `<div class="note">${empty}</div>`;
  function pageList(kind, route) {
    if (kind === 'concerts') return pageConcerts(route && route.region);
    if (kind === 'venues') return pageVenues();
    if (kind === 'movies') return pageMovies();
    if (movieState === 'loading') return listIntro('영화', '영화 목록을 불러오는 중이에요…');
    const all = allMovies();
    const now = all.filter(m => m.rel <= 0).sort((a, b) => b.rel - a.rel);
    const soon = all.filter(m => m.rel > 0).sort((a, b) => a.rel - b.rel);
    if (kind === 'movies-cx') return pageCxList(all);
    if (kind === 'movies-now')
      return listIntro('개봉작', '지금 극장에서 상영 중인 영화예요. 포스터를 누르면 시놉시스, 예고편, 정보, 리뷰를 볼 수 있어요.', now.length) + subNav(kind) + `<div class="list-gap"></div>` + posterGrid(now, '상영 중인 영화가 없어요.');
    if (kind === 'movies-soon')
      return listIntro('개봉예정작', '곧 개봉하는 영화예요. 🍿 기대돼요를 눌러 기대지수를 올려 보세요.', soon.length) + subNav(kind) + `<div class="list-gap"></div>` + posterGrid(soon, '개봉 예정인 영화가 없어요.');
    if (kind === 'movies-picks') return pageReco(all);
    if (kind === 'movies-reviews') {
      const recent = [];
      reviewDocs.forEach(d => Object.entries(d.films || {}).forEach(([fid, r]) => { if (r && (r.title || r.text)) { const m = all.find(x => x.id === fid); if (m) recent.push({ m, r, uid: d.uid }); } }));
      recent.forEach(x => { x.likes = likeCount(x.uid, x.m.id); });
      if (revSort === 'likes') recent.sort((a, b) => b.likes - a.likes || (b.r.at || 0) - (a.r.at || 0));
      else recent.sort((a, b) => (b.r.at || 0) - (a.r.at || 0));
      const cards = recent.slice(0, 40).map(({ m, r, uid, likes }) => `<a class="rv-card" href="#reviews-${m.id}">
          <div class="rv-card-poster">${frame(m, 'poster', 1)}</div>
          <div class="rv-card-body"><span class="muted">${esc(m.title)}</span>
            <b>${vtag(r)} ${esc(r.title || cut(r.text || '', 30))}</b>
            ${r.text ? `<p>${esc(r.text)}</p>` : ''}
            <span class="muted">${starsRead(r.rating)} · <span data-name="${esc(uid)}">관람객</span> · ${r.at ? fmtDate(new Date(r.at)) : ''}${likes ? ` · <span class="rv-like">♥ 공감 ${likes}</span>` : ''}</span></div></a>`).join('');
      const sortTabs = `<div class="seg rv-sort" role="group" aria-label="후기 정렬">${[['new', '🆕 최신순'], ['likes', '🔥 공감순']].map(([k, l]) => `<button type="button" data-rsort="${k}" aria-pressed="${revSort === k}">${l}</button>`).join('')}</div>`;
      return listIntro('후기', '관람객들이 남긴 리뷰예요. 최신순이나 공감을 많이 받은 순서로 볼 수 있고, 누르면 그 영화의 리뷰 페이지로 이동해요.', recent.length) + subNav(kind) + `<div class="list-gap"></div>` + (recent.length ? sortTabs : '') +
        (storeState === 'loading' ? `<div class="note">후기를 불러오는 중이에요…</div>` : cards ? `<div class="rv-cards">${cards}</div>` : `<div class="note">아직 후기가 없어요. 영화를 보고 첫 리뷰를 남겨 보세요.</div>`);
    }
    if (kind === 'movies-perks') {
      const rank = { now: 0, soon: 1, past: 2 };
      const items = all.map(m => { const list = perksOf(m).map(p => perkInfo(m, p)); const best = list.reduce((b, x) => Math.min(b, rank[x.status]), 3); return { m, best }; })
        .filter(x => x.best < 3).sort((a, b) => a.best - b.best);
      const rows = items.map(({ m }) => `<div class="perk-movie"><a class="pm-poster" href="#movie-${m.id}">${frame(m, 'poster', 1)}</a>
          <div class="pm-body"><a href="#movie-${m.id}"><h3>${esc(m.title)}</h3></a>${perkRowHTML(m)}</div></div>`).join('');
      return listIntro('특전', '극장 특전을 영화별로 모았어요. 지금 증정 중인 특전이 위에, 끝난 특전은 아래에 흐리게 보여요. 대부분 선착순이라 일찍 끝날 수 있어요.', items.length) + subNav(kind) + `<div class="list-gap"></div>` +
        (rows || `<div class="note">특전 정보가 없어요.</div>`);
    }
    return pageMovies();
  }
  function pageAll() {
    return `<section id="sec-movies">${pageMovies()}</section><section id="sec-concerts" class="sec-concerts">${pageConcerts()}</section>`;
  }
  // fromData: 데이터가 바뀌어 다시 그릴 때(입력 중인 폼은 건드리지 않음)
  function render(fromData) {
    const r = currentRoute();
    $('view-home').hidden = true;
    $('inner').hidden = false;
    document.body.classList.toggle('is-home', r.view === 'home');
    const tab = r.view === 'concert' || r.view === 'venue' || r.kind === 'concerts' || r.kind === 'venues' ? 'concerts' : r.view === 'home' ? '' : 'movies';
    document.querySelectorAll('header.top nav a').forEach(a => { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const page = $('page');
    if (r.view === 'home') page.innerHTML = pageHome();
    else if (r.view === 'list') {
      page.innerHTML = pageList(r.kind, r);
      if (!fromData) dropIn(page);
      fillNames([...new Set([...page.querySelectorAll('[data-name]')].map(e => e.dataset.name))]);
    }
    else if (r.view === 'venue') {
      if (fromData && $('venue-form')) { renderVenueLive(); return; }
      if (vs.id !== r.id) Object.assign(vs, { id: r.id, fl: '', sec: '', sort: 'new', open: null, cmText: '', confirmDel: null, msg: '', err: false, f: blankSeatForm() });
      page.innerHTML = pageVenue(VENUES.find(x => x.id === r.id));
      renderSeatForm(); renderVenueLive();
    }
    else if (r.view === 'concert') page.innerHTML = pageConcert(CONCERTS.find(x => x.id === r.id));
    else if (r.view === 'movie' || r.view === 'reviews') {
      if (fromData && r.view === 'reviews' && document.activeElement?.id === 'rv-text') return;
      const m = findMovie(r.id);
      if (!m) { page.innerHTML = `<div class="intro"><h1>영화</h1><p>${movieState === 'loading' ? '영화 정보를 불러오는 중이에요…' : '이 영화를 찾을 수 없어요. 삭제되었을 수 있어요.'}</p></div><a class="link muted" href="#movies">← 영화 목록</a>`; return; }
      if (form.filmId !== m.id) Object.assign(form, { filmId: m.id, rating: 0, verdict: '', title: '', text: '', editing: false, msg: '', err: false, confirmDel: null, filter: 'all', sort: 'new', open: null, cmOpen: null, cmText: '', cmMsg: '', cmConfirm: null });
      if (r.view === 'movie') { page.innerHTML = pageMovie(m); renderSummary(); renderHype(); renderCx(); }
      else { page.innerHTML = pageReviews(m); renderReviews(); }
    }
    else if (r.view === 'editor') {
      if (fromData && $('movie-form')) return;
      if (movieState === 'loading') { page.innerHTML = `<div class="intro"><h1>영화</h1><p>불러오는 중이에요…</p></div>`; return; }
      if (!isAdmin) { page.innerHTML = `<div class="intro"><h1>영화 등록</h1><p>영화 등록과 수정은 페이지 주인과 편집자만 할 수 있어요.</p></div><a class="link muted" href="#movies">← 영화 목록</a>`; return; }
      const m = r.id ? registered.find(x => x.id === r.id) : null;
      if (r.id && !m) { page.innerHTML = `<div class="intro"><h1>영화 수정</h1><p>이 영화를 찾을 수 없어요.</p></div><a class="link muted" href="#movies">← 영화 목록</a>`; return; }
      if (ed.id !== (r.id || null)) resetEditor();
      ed.id = r.id || null;
      page.innerHTML = pageEditor(m);
    }
  }
  /* ---------- TMDB: 포스터가 없는 영화는 TMDB에서 자동으로 찾아요 (js/tmdb-config.js 의 키 사용) ---------- */
  const TMDB_KEY = window.SMO_TMDB_KEY || '';
  const tmdbCache = (() => { try { return JSON.parse(localStorage.getItem('smo.tmdb.v1')) || {}; } catch { return {}; } })();
  const tmdbPending = new Set();
  const tmdbKeyOf = (m) => (m.title || '') + '|' + String(m.date || '').slice(0, 4);
  function tmdbPoster(m) { const v = tmdbCache[tmdbKeyOf(m)]; return v ? 'https://image.tmdb.org/t/p/w342' + v : ''; }
  async function tmdbSearch(title, year) {
    const u = `https://api.themoviedb.org/3/search/movie?api_key=${encodeURIComponent(TMDB_KEY)}&language=ko-KR&query=${encodeURIComponent(title)}${year ? '&year=' + year : ''}`;
    const r = await (await fetch(u)).json(); return (r.results || []).find(x => x.poster_path) || null;
  }
  async function tmdbAuto() {
    if (!TMDB_KEY) return;
    const need = allMovies().filter(m => !m.poster && !m.posterId && !(tmdbKeyOf(m) in tmdbCache) && !tmdbPending.has(tmdbKeyOf(m))).slice(0, 12);
    if (!need.length) return;
    need.forEach(m => tmdbPending.add(tmdbKeyOf(m)));
    let changed = false;
    for (const m of need) {
      try { const y = String(m.date || '').slice(0, 4); const hit = (await tmdbSearch(m.title, y)) || (await tmdbSearch(m.title, '')); tmdbCache[tmdbKeyOf(m)] = hit ? hit.poster_path : ''; changed = true; } catch {}
    }
    if (changed) { try { localStorage.setItem('smo.tmdb.v1', JSON.stringify(tmdbCache)); } catch {} renderBase(true); }
  }
  const renderBase = render;
  render = function (fromData) { renderBase(fromData); tmdbAuto(); };
  window.addEventListener('hashchange', () => {
    started = true; confirmDelMovie = null; closeFly(true); render();
    const r = currentRoute();
    const sec = r.view === 'all' && r.focus ? $(FOCUS[r.focus]) : null;
    if (sec) sec.scrollIntoView(); else if (scrollTarget && $(scrollTarget)) $(scrollTarget).scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0);
    scrollTarget = null;
  });

  // 접속하면 항상 첫 화면(영화 + 콘서트)의 맨 위부터 보여 줌
  if (location.hash) { try { history.replaceState(null, '', location.pathname + location.search); } catch {} }
  render();
  initStore();
})();
