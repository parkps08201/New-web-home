/* 모든 페이지가 함께 쓰는 상단 메뉴, 로그인 창, 회원가입 창이에요. */
(function () {
  document.body.insertAdjacentHTML('beforeend', `
  <dialog class="signup" id="loginDialog" aria-labelledby="loginTitle" aria-describedby="loginHint">
    <button class="close-x" type="button" id="closeLogin" aria-label="닫기">✕</button>
    <h2 id="loginTitle">관리자 로그인</h2>
    <p class="sub" id="loginHint">관리자 계정으로 로그인하면 관리자 모드가 열려요. 입력한 정보는 서버로 전송하지 않아요.</p>
    <form id="loginForm" method="dialog">
      <div class="field">
        <label for="loginEmail">아이디</label>
        <input id="loginEmail" type="text" autocomplete="username" required>
      </div>
      <div class="field">
        <label for="loginPassword">비밀번호</label>
        <input id="loginPassword" type="password" autocomplete="current-password" required>
      </div>
      <p class="err" id="loginStatus" role="status"></p>
      <button class="submit" type="submit">로그인</button>
    </form>
  </dialog>

  <dialog class="signup" id="signupDialog" aria-labelledby="signupTitle">
    <button class="close-x" type="button" id="closeSignup" aria-label="닫기">✕</button>
    <h2 id="signupTitle">회원가입</h2>
    <p class="sub">원인 점검과 가이드 소식을 받아보세요.</p>
    <form id="signupForm" novalidate>
      <div class="field"><label for="su-name">이름</label><input id="su-name" name="name" autocomplete="name" required></div>
      <div class="field"><label for="su-email">이메일</label><input id="su-email" name="email" type="email" autocomplete="email" required></div>
      <div class="field"><label for="su-pw">비밀번호 (8자 이상)</label><input id="su-pw" name="pw" type="password" autocomplete="new-password" minlength="8" required></div>
      <div class="field"><label for="su-pw2">비밀번호 확인</label><input id="su-pw2" name="pw2" type="password" autocomplete="new-password" required></div>
      <div class="field"><label for="su-int">관심 카테고리</label>
        <select id="su-int" name="interest">
          <option>유튜브</option><option>인스타그램</option><option>틱톡</option>
          <option>블로그</option><option>제휴마케팅</option><option>디지털 상품</option>
        </select>
      </div>
      <fieldset class="sns-link">
        <legend>SNS 계정 연동 <span class="opt">선택</span></legend>
        <p class="hint">연동하면 홈의 '내 영상 바로가기'에서 내 게시물 현황을 볼 수 있어요. 비워 두고 나중에 연동해도 돼요.</p>
        <div class="field"><label for="su-yt">유튜브 채널 아이디</label><input id="su-yt" name="youtube" placeholder="@mychannel" autocomplete="off"></div>
        <div class="field"><label for="su-ig">인스타그램 아이디</label><input id="su-ig" name="instagram" placeholder="@myinsta" autocomplete="off"></div>
        <div class="field"><label for="su-tt">틱톡 아이디</label><input id="su-tt" name="tiktok" placeholder="@mytiktok" autocomplete="off"></div>
      </fieldset>
      <label class="agree"><input type="checkbox" id="su-agree" required><span>이용약관과 개인정보 수집·이용에 동의합니다.</span></label>
      <p class="err" id="signupErr" role="alert"></p>
      <button class="submit" type="submit">가입하기</button>
    </form>
    <div class="done" id="signupDone" hidden>
      <h2>가입 신청이 접수되었습니다</h2>
      <p class="sub" id="signupDoneMsg">이 화면은 연습용이라 입력한 정보는 저장되거나 전송되지 않습니다.</p>
      <button class="submit" type="button" id="doneClose">닫기</button>
    </div>
  </dialog>
`);

  /* ---- 로그인 팝업 ---- */
  const loginDialog = document.getElementById('loginDialog');
  const loginForm = document.getElementById('loginForm');
  const loginStatus = document.getElementById('loginStatus');
  const loginPassword = document.getElementById('loginPassword');
  const openLogin = document.getElementById('openLogin');
  const adminLink = document.getElementById('adminLink');
  const loginId = document.getElementById('loginEmail');
  const AUTH_KEY = 'drive-site-user';
  const onAdminPage = /\/admin(\.html)?$/.test(location.pathname);
  function renderAuth() {
    const isAdmin = sessionStorage.getItem(AUTH_KEY) === 'admin';
    adminLink.hidden = !isAdmin;
    openLogin.textContent = isAdmin ? '로그아웃' : '로그인';
  }
  renderAuth();
  openLogin.addEventListener('click', () => {
    if (sessionStorage.getItem(AUTH_KEY)) {
      sessionStorage.removeItem(AUTH_KEY);
      if (onAdminPage) location.href = 'index.html';
      else renderAuth();
      return;
    }
    loginForm.reset();
    loginStatus.textContent = '';
    loginDialog.showModal();
    loginId.focus();
  });
  document.getElementById('closeLogin').addEventListener('click', () => loginDialog.close());
  loginDialog.addEventListener('click', e => {
    if (e.target === loginDialog) loginDialog.close();
  });
  loginDialog.addEventListener('close', () => loginForm.reset());
  loginForm.addEventListener('submit', e => {
    e.preventDefault();
    if (loginId.value === 'admin' && loginPassword.value === '1234') {
      sessionStorage.setItem(AUTH_KEY, 'admin');
      location.href = 'admin.html';
      return;
    }
    loginPassword.value = '';
    loginStatus.textContent = '로그인 실패';
  });

  /* ---- 회원가입 팝업 ---- */
  const dlg = document.getElementById('signupDialog');
  const form = document.getElementById('signupForm');
  const done = document.getElementById('signupDone');
  const err = document.getElementById('signupErr');
  function openSignup(){ form.hidden = false; done.hidden = true; err.textContent = ''; form.reset(); dlg.showModal(); }
  document.getElementById('openSignup').addEventListener('click', openSignup);
  document.getElementById('closeSignup').addEventListener('click', () => dlg.close());
  document.getElementById('doneClose').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = id => document.getElementById(id).value.trim();
    if (!v('su-name')) return err.textContent = '이름을 입력해 주세요.';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('su-email'))) return err.textContent = '이메일 형식을 확인해 주세요.';
    if (document.getElementById('su-pw').value.length < 8) return err.textContent = '비밀번호는 8자 이상이어야 해요.';
    if (document.getElementById('su-pw').value !== document.getElementById('su-pw2').value) return err.textContent = '비밀번호가 서로 달라요.';
    if (!document.getElementById('su-agree').checked) return err.textContent = '약관에 동의해 주세요.';
    err.textContent = '';
    /* 실제 가입 처리는 서버가 필요합니다. 지금은 화면만 보여 줍니다.
       SNS 아이디(선택)만 이 브라우저에 저장해서 '내 영상 바로가기' 팝업에서 써요. */
    const links = {};
    [['youtube','su-yt'],['instagram','su-ig'],['tiktok','su-tt']].forEach(([k,id]) => {
      const val = normalizeSnsId(v(id));
      if (val) links[k] = val;
    });
    const n = Object.keys(links).length;
    if (n) saveSnsLinks(Object.assign(loadSnsLinks(), links));
    document.getElementById('signupDoneMsg').textContent = n
      ? `SNS 계정 ${n}개를 연동했어요. 홈의 '내 영상 바로가기'에서 게시물 현황을 볼 수 있어요. (연습용이라 이름·이메일·비밀번호는 저장하지 않아요.)`
      : '이 화면은 연습용이라 입력한 정보는 저장되거나 전송되지 않습니다. SNS 계정은 나중에 내 영상 바로가기에서 연동할 수 있어요.';
    form.hidden = true; done.hidden = false;
    document.dispatchEvent(new CustomEvent('sns-links-changed'));
  });
})();

/* ---- SNS 연동 정보 (이 브라우저에만 저장) ---- */
var SNS_KEY = 'drive-site-sns';
function normalizeSnsId(s) {
  s = (s || '').trim().replace(/^https?:\/\/\S+\//, '').replace(/^@+/, '');
  return s ? '@' + s : '';
}
function loadSnsLinks() {
  try { return JSON.parse(localStorage.getItem(SNS_KEY)) || {}; } catch (e) { return {}; }
}
function saveSnsLinks(obj) { localStorage.setItem(SNS_KEY, JSON.stringify(obj)); }
