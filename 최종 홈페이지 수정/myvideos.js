/* 홈 '내 영상 바로가기' → 내 영상 현황 팝업 (유튜브 / 인스타그램 / 틱톡)
   연동 아이디는 auth.js 의 loadSnsLinks / saveSnsLinks 로 이 브라우저에만 저장해요.
   실제 플랫폼 API 연결은 서버가 필요해서, 지금은 아이디별 예시 게시물을 보여 줘요. */
(function () {
  const PLATFORMS = [
    { key: 'youtube',   name: '유튜브',     unit: '조회수' },
    { key: 'instagram', name: '인스타그램', unit: '좋아요' },
    { key: 'tiktok',    name: '틱톡',       unit: '조회수' }
  ];

  /* 예시 게시물. status: live(게시 중) / held(게시 보류) / removed(삭제됨) */
  const SAMPLE = {
    youtube: [
      { title: '겨울 브이로그 | 첫눈 오는 날 카페 투어', date: '2026-12-14', count: 12840, status: 'live' },
      { title: '10분 홈트레이닝 루틴 (초보자용)', date: '2026-12-09', count: 8213, status: 'live' },
      { title: '자취방 랜선 집들이', date: '2026-11-28', count: 23105, status: 'live' },
      { title: '연말 플레이리스트 모음', date: '2026-12-11', count: 0, status: 'removed', reason: '저작권 신고 — 배경 음원 권리자 요청으로 삭제' },
      { title: '게임 하이라이트 모음 #12', date: '2026-12-05', count: 0, status: 'held', reason: '수익 창출 제한 — 콘텐츠 ID 자동 인식, 검토 중' },
      { title: '라이브 다시보기 12/01', date: '2026-12-01', count: 0, status: 'held', reason: '연령 제한 검토 중' }
    ],
    instagram: [
      { title: '오늘의 코디 🧣', date: '2026-12-15', count: 642, status: 'live' },
      { title: '성수동 팝업스토어 릴스', date: '2026-12-10', count: 1580, status: 'live' },
      { title: '주말 브런치 기록', date: '2026-12-06', count: 388, status: 'live' },
      { title: '인기 음원 커버 댄스 릴스', date: '2026-12-08', count: 0, status: 'removed', reason: '음악 사용 제한 — 해당 지역에서 이용 불가한 음원' },
      { title: '공구 안내 게시물', date: '2026-12-03', count: 0, status: 'held', reason: '커뮤니티 가이드라인 검토 중 (판매·홍보)' }
    ],
    tiktok: [
      { title: '1분 요리: 계란말이 김밥', date: '2026-12-16', count: 45210, status: 'live' },
      { title: '강아지 산책 브이로그', date: '2026-12-12', count: 9876, status: 'live' },
      { title: '챌린지 따라하기 🔥', date: '2026-12-07', count: 0, status: 'removed', reason: '커뮤니티 가이드 위반 — 위험한 행위' },
      { title: '드라마 명장면 리액션', date: '2026-12-04', count: 0, status: 'removed', reason: '지식재산권 침해 신고' },
      { title: '라이브 하이라이트', date: '2026-11-30', count: 0, status: 'held', reason: '음원 이용 제한 — 소리 없이 게시 대기' }
    ]
  };
  const STATUS_LABEL = { live: '게시 중', held: '게시 보류', removed: '삭제됨' };

  document.body.insertAdjacentHTML('beforeend', `
  <dialog class="signup myv" id="myVideosDialog" aria-labelledby="myvTitle">
    <button class="close-x" type="button" id="closeMyVideos" aria-label="닫기">✕</button>
    <h2 id="myvTitle">내 영상 현황</h2>
    <p class="sub">플랫폼별로 내가 올린 게시물과 보류·삭제된 게시물을 확인해요.</p>
    <div class="myv-tabs" role="tablist" aria-label="플랫폼">
      ${PLATFORMS.map((p, i) => `<button type="button" role="tab" id="myv-tab-${p.key}" aria-controls="myv-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-key="${p.key}">${p.name}</button>`).join('')}
    </div>
    <div class="myv-panel" id="myv-panel" role="tabpanel" tabindex="0"></div>
  </dialog>`);

  const dlg = document.getElementById('myVideosDialog');
  const panel = document.getElementById('myv-panel');
  const tabs = [...dlg.querySelectorAll('[role="tab"]')];
  let current = PLATFORMS[0].key;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtDate = d => d.replace(/-/g, '.');

  function selectTab(key, focus) {
    current = key;
    tabs.forEach(t => {
      const on = t.dataset.key === key;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    panel.setAttribute('aria-labelledby', 'myv-tab-' + key);
    render();
  }

  function render() {
    const p = PLATFORMS.find(x => x.key === current);
    const id = loadSnsLinks()[p.key];

    if (!id) {
      panel.innerHTML = `
        <div class="myv-empty">
          <p><b>${p.name} 계정이 아직 연동되지 않았어요.</b><br>아이디를 입력하면 게시물 현황을 볼 수 있어요. 연동은 선택사항이에요.</p>
          <form class="myv-link" id="myvLinkForm">
            <label for="myvLinkInput" class="sr">${p.name} 아이디</label>
            <input id="myvLinkInput" placeholder="${p.name} 아이디 (예: @myid)" autocomplete="off" required>
            <button class="btn" type="submit">연동하기</button>
          </form>
        </div>`;
      document.getElementById('myvLinkForm').addEventListener('submit', e => {
        e.preventDefault();
        const val = normalizeSnsId(document.getElementById('myvLinkInput').value);
        if (!val) return;
        saveSnsLinks(Object.assign(loadSnsLinks(), { [p.key]: val }));
        render();
      });
      return;
    }

    const posts = SAMPLE[p.key];
    const live = posts.filter(x => x.status === 'live');
    const gone = posts.filter(x => x.status !== 'live');
    const held = gone.filter(x => x.status === 'held').length;

    panel.innerHTML = `
      <div class="myv-account">
        <span><b>${esc(id)}</b> 연동됨</span>
        <button class="plain" type="button" id="myvUnlink">연동 해제</button>
      </div>
      <ul class="myv-stats">
        <li><b>${live.length}</b>게시 중</li>
        <li><b>${held}</b>게시 보류</li>
        <li><b>${gone.length - held}</b>삭제됨</li>
      </ul>

      <h3>내가 올린 게시물 <span class="muted">${live.length}</span></h3>
      <ul class="myv-list">
        ${live.map(x => `
          <li>
            <span class="myv-thumb" aria-hidden="true"></span>
            <div><b>${esc(x.title)}</b><span class="meta">${fmtDate(x.date)} · ${p.unit} ${x.count.toLocaleString('ko-KR')}</span></div>
            <span class="myv-badge live">${STATUS_LABEL.live}</span>
          </li>`).join('')}
      </ul>

      <h3>게시 보류·삭제된 게시물 <span class="muted">${gone.length}</span></h3>
      ${gone.length ? `<ul class="myv-list">
        ${gone.map(x => `
          <li>
            <span class="myv-thumb off" aria-hidden="true"></span>
            <div><b>${esc(x.title)}</b><span class="meta">${fmtDate(x.date)} · ${esc(x.reason)}</span>
              <a class="myv-why" href="check.html">이유 확인하기 →</a></div>
            <span class="myv-badge ${x.status}">${STATUS_LABEL[x.status]}</span>
          </li>`).join('')}
      </ul>` : '<p class="muted">보류되거나 삭제된 게시물이 없어요.</p>'}
      <p class="myv-note">연습용 화면이라 실제 계정 대신 예시 게시물을 보여 줘요.</p>`;

    document.getElementById('myvUnlink').addEventListener('click', () => {
      const links = loadSnsLinks();
      delete links[p.key];
      saveSnsLinks(links);
      render();
    });
  }

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(t.dataset.key));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      selectTab(tabs[(i + d + tabs.length) % tabs.length].dataset.key, true);
    });
  });

  document.getElementById('openMyVideos').addEventListener('click', () => {
    const links = loadSnsLinks();
    const first = PLATFORMS.find(p => links[p.key]) || PLATFORMS[0];
    selectTab(first.key);
    dlg.showModal();
  });
  document.getElementById('closeMyVideos').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  document.addEventListener('sns-links-changed', () => { if (dlg.open) render(); });
})();
