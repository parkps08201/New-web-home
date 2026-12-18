/* 홈 '내 음원 바로가기' → 내 음원 현황 팝업 (멜론 / 스포티파이 / 수노)
   연동 아이디는 auth.js 의 loadSnsLinks / saveSnsLinks 로 이 브라우저에만 저장해요.
   실제 플랫폼 정산 데이터는 서버가 필요해서, 지금은 예시 음원을 보여 줘요. */
(function () {
  const PLATFORMS = [
    { key: 'melon',   name: '멜론',       idLabel: '멜론 아티스트 아이디' },
    { key: 'spotify', name: '스포티파이', idLabel: '스포티파이 아티스트 아이디' },
    { key: 'suno',    name: '수노',       idLabel: '수노 사용자 아이디' }
  ];

  /* 예시 음원: 제목 / 재생 수 / 수익(원) */
  const SAMPLE = {
    melon: [
      { title: '첫눈이 오면', date: '2026-12-01', plays: 48210, revenue: 192840 },
      { title: '새벽 세 시의 편지', date: '2026-10-17', plays: 21530, revenue: 86120 },
      { title: '여름 끝자락 (Acoustic)', date: '2026-08-22', plays: 9874, revenue: 39496 },
      { title: '퇴근길', date: '2026-06-05', plays: 3402, revenue: 13608 }
    ],
    spotify: [
      { title: 'First Snow', date: '2026-12-01', plays: 112540, revenue: 450160 },
      { title: 'Letter at 3AM', date: '2026-10-17', plays: 38760, revenue: 155040 },
      { title: 'End of Summer (Acoustic)', date: '2026-08-22', plays: 15230, revenue: 60920 }
    ],
    suno: [
      { title: 'Lo-fi 공부 BGM #3', date: '2026-12-10', plays: 6420, revenue: 0 },
      { title: '겨울 캐럴 리믹스', date: '2026-12-03', plays: 2875, revenue: 0 },
      { title: '시티팝 드라이브', date: '2026-11-21', plays: 1290, revenue: 0 }
    ]
  };

  document.body.insertAdjacentHTML('beforeend', `
  <dialog class="signup myv" id="myMusicDialog" aria-labelledby="mymTitle">
    <button class="close-x" type="button" id="closeMyMusic" aria-label="닫기">✕</button>
    <h2 id="mymTitle">내 음원 현황</h2>
    <p class="sub">플랫폼별로 내가 올린 음원의 재생 수와 수익을 확인해요.</p>
    <div class="myv-tabs" role="tablist" aria-label="음원 플랫폼">
      ${PLATFORMS.map((p, i) => `<button type="button" role="tab" id="mym-tab-${p.key}" aria-controls="mym-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-key="${p.key}">${p.name}</button>`).join('')}
    </div>
    <div class="myv-panel" id="mym-panel" role="tabpanel" tabindex="0"></div>
  </dialog>`);

  const dlg = document.getElementById('myMusicDialog');
  const panel = document.getElementById('mym-panel');
  const tabs = [...dlg.querySelectorAll('[role="tab"]')];
  let current = PLATFORMS[0].key;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = n => n.toLocaleString('ko-KR');
  const won = n => num(n) + '원';
  const fmtDate = d => d.replace(/-/g, '.');

  function selectTab(key, focus) {
    current = key;
    tabs.forEach(t => {
      const on = t.dataset.key === key;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    panel.setAttribute('aria-labelledby', 'mym-tab-' + key);
    render();
  }

  function render() {
    const p = PLATFORMS.find(x => x.key === current);
    const id = loadSnsLinks()[p.key];

    if (!id) {
      panel.innerHTML = `
        <div class="myv-empty">
          <p><b>${p.name} 계정이 아직 연동되지 않았어요.</b><br>아이디를 입력하면 음원 현황을 볼 수 있어요. 연동은 선택사항이에요.</p>
          <form class="myv-link" id="mymLinkForm">
            <label for="mymLinkInput" class="sr">${p.idLabel}</label>
            <input id="mymLinkInput" placeholder="${p.idLabel} (예: @myid)" autocomplete="off" required>
            <button class="btn" type="submit">연동하기</button>
          </form>
        </div>`;
      document.getElementById('mymLinkForm').addEventListener('submit', e => {
        e.preventDefault();
        const val = normalizeSnsId(document.getElementById('mymLinkInput').value);
        if (!val) return;
        saveSnsLinks(Object.assign(loadSnsLinks(), { [p.key]: val }));
        render();
      });
      return;
    }

    const songs = SAMPLE[p.key];
    const totalPlays = songs.reduce((s, x) => s + x.plays, 0);
    const totalRev = songs.reduce((s, x) => s + x.revenue, 0);

    panel.innerHTML = `
      <div class="myv-account">
        <span><b>${esc(id)}</b> 연동됨</span>
        <button class="plain" type="button" id="mymUnlink">연동 해제</button>
      </div>
      <ul class="myv-stats">
        <li><b>${songs.length}</b>올린 음원</li>
        <li><b>${num(totalPlays)}</b>총 재생</li>
        <li><b>${won(totalRev)}</b>총 수익</li>
      </ul>

      <h3>내가 올린 음원 <span class="muted">${songs.length}</span></h3>
      <table class="mym-table keep">
        <thead><tr><th scope="col">제목</th><th scope="col">재생</th><th scope="col">수익</th></tr></thead>
        <tbody>
          ${songs.map(x => `
          <tr>
            <td><b>${esc(x.title)}</b><span class="meta">${fmtDate(x.date)} 발매</span></td>
            <td>${num(x.plays)}</td>
            <td>${won(x.revenue)}</td>
          </tr>`).join('')}
        </tbody>
      </table>
      ${p.key === 'suno' ? '<p class="myv-note">수노는 직접 정산이 없어서 수익이 0원으로 보여요. 유통사를 통해 발매하면 멜론·스포티파이 탭에서 수익을 확인할 수 있어요.</p>' : ''}
      <p class="myv-note">연습용 화면이라 실제 계정 대신 예시 음원을 보여 줘요. 수익은 정산 전 예상 금액이에요.</p>`;

    document.getElementById('mymUnlink').addEventListener('click', () => {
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

  document.getElementById('openMyMusic').addEventListener('click', () => {
    const links = loadSnsLinks();
    const first = PLATFORMS.find(p => links[p.key]) || PLATFORMS[0];
    selectTab(first.key);
    dlg.showModal();
  });
  document.getElementById('closeMyMusic').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();
