/* 접는 메뉴 닫힘 (TASK-SITE-2a-2 · 대표 지적 2026-12-06 「열린 뒤 사라지지 않는다」) — 얹기만 한다.
   메뉴는 <details> 라서 이 파일이 없어도 단추로 열고 닫힌다. 이 파일이 더하는 것은 닫힘 넷이다:
     ① 항목을 누름  ② 메뉴 바깥을 누름  ③ (단추를 다시 누름 — <details> 가 스스로 한다)  ④ 화면을 내림  ⑤ 뒤로 가기
   🔴 화면을 덮는 막을 쓰지 않는다 — 닫힌 뒤 화면이 눌리지 않는 상태로 남을 길이 없다.
   ⑤ 뒤로 가기: 열 때 방문 기록에 한 칸을 넣고, 뒤로 가기가 오면 그 칸이 빠지면서 닫힌다.
      다른 까닭으로 닫힐 때는 넣었던 칸을 도로 뺀다(뒤로 가기를 한 번 더 눌러야 하는 일이 없게).
      항목을 눌러 닫힐 때는 그 칸을 가는 곳의 주소로 **바꿔** 쓴다(칸이 남지 않는다). */
(function () {
  var d = document.querySelector("details.more");
  if (!d) return;
  var pushed = false;
  var openY = 0;

  var keepY = null;            // 기록 칸을 뺄 때 브라우저가 화면 자리를 옛 자리로 되돌리지 않게 잡아 둔다

  function drop() {            // 넣었던 기록 칸을 뺀다
    if (!pushed) return;
    pushed = false;
    try {
      if (history.state && history.state.jzMenu) {
        keepY = window.pageYOffset;
        if ("scrollRestoration" in history) history.scrollRestoration = "manual";
        history.back();
      }
    } catch (e) { /* 기록을 못 쓰는 브라우저 — 닫히기만 한다 */ }
  }
  function close(keepEntry) {
    if (d.open) d.open = false;  // toggle 이 불려 아래에서 한 번 더 정리한다
    if (!keepEntry) drop();
  }

  d.addEventListener("toggle", function () {
    if (d.open) {
      openY = window.pageYOffset;
      if (!pushed) {
        try { history.pushState({ jzMenu: 1 }, ""); pushed = true; } catch (e) { pushed = false; }
      }
    } else {
      drop();                    // ③ 단추를 다시 눌러 닫힌 경우도 여기로 온다
    }
  });

  // ① 항목을 누름 — 닫고, 넣어 둔 기록 칸을 가는 곳으로 바꿔 쓴다
  d.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest(".sheet a") : null;
    if (!a) return;
    if (pushed) {
      pushed = false;            // 이 칸은 가는 곳의 주소가 된다 — 빼지 않는다
      d.open = false;
      e.preventDefault();
      location.replace(a.href);
    } else {
      d.open = false;
    }
  });

  // ② 메뉴 바깥을 누름
  document.addEventListener("click", function (e) {
    if (d.open && !d.contains(e.target)) close(false);
  });

  // ④ 화면을 내림(올림) — 손가락이 조금 떨린 것은 치지 않는다
  window.addEventListener("scroll", function () {
    if (d.open && Math.abs(window.pageYOffset - openY) > 24) close(false);
  }, { passive: true });

  // ⑤ 뒤로 가기 — 넣었던 칸이 빠졌다. 닫기만 한다
  window.addEventListener("popstate", function () {
    if (pushed) { pushed = false; if (d.open) d.open = false; }
    if (keepY !== null) {        // 우리가 뺀 칸이다 — 손님이 보던 자리 그대로 둔다
      var y = keepY; keepY = null;
      // 브라우저가 옛 칸의 자리(메뉴를 열기 전)로 화면을 되돌린다 — 그 뒤에 한 번 더 제자리로 놓는다
      var put = function () { try { window.scrollTo({ top: y, behavior: "instant" }); } catch (e) { window.scrollTo(0, y); } };
      put();
      if (window.requestAnimationFrame) window.requestAnimationFrame(function () { put(); window.requestAnimationFrame(put); });
      setTimeout(function () { put(); if ("scrollRestoration" in history) history.scrollRestoration = "auto"; }, 60);
    }
  });

  // 자판 — Esc
  document.addEventListener("keydown", function (e) {
    if (d.open && (e.key === "Escape" || e.key === "Esc")) { close(false); var s = d.querySelector("summary"); if (s) s.focus(); }
  });
})();

/* 매장 소개 글 접기 (TASK-SITE-2b-3) — 휴대폰 너비에서만 두 문단 뒤를 접고 「더 보기」 를 보인다.
   글은 처음부터 HTML 에 있다. 이 파일이 없으면 접지 않는다(다 보인다). 컴퓨터 너비에서는 모양 파일이 접힘을 무시한다. */
(function () {
  var box = document.querySelector("[data-fold]");
  if (!box) return;
  var b = box.querySelector(".more-btn");
  if (!b) return;
  box.classList.add("folded");
  b.hidden = false;
  b.addEventListener("click", function () {
    box.classList.remove("folded");
    b.setAttribute("aria-expanded", "true");
    b.hidden = true;
    var p = box.querySelector(".more-txt p");
    if (p) { p.setAttribute("tabindex", "-1"); p.focus({ preventScroll: true }); }
  });
})();
