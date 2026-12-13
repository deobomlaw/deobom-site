(function () {
  "use strict";
  var D = window.DEOBOM;
  var main = document.getElementById("main");

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function cat(id) { for (var i = 0; i < D.categories.length; i++) if (D.categories[i].id === id) return D.categories[i]; return null; }
  function catName(id) { var c = cat(id); return c ? c.name : ""; }
  function fmtDate(s) { return s.replace(/-/g, "."); }
  function byDateDesc(a, b) { return a.posted < b.posted ? 1 : a.posted > b.posted ? -1 : 0; }
  function blogUrl() { return (D.blog && D.blog.url) || ""; }
  function blogLink(label, cls) {
    var u = blogUrl();
    return u ? '<a class="' + (cls || "btn btn-teal") + '" href="' + esc(u) + '" target="_blank" rel="noopener">' + label + '<span class="sr"> (새 창)</span></a>'
             : '<span class="' + (cls || "btn btn-teal") + ' is-pending" title="블로그 주소를 넣으면 연결됩니다">' + label + ' [블로그 주소 입력 예정]</span>';
  }
  function plus() { return '<span class="plus" aria-hidden="true"></span>'; }
  var ICON = {
    search: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    chev: '<svg class="i chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    lock: '<span class="lock" aria-label="비공개"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span>',
    tel: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>'
  };
  function parseHash() {
    var h = location.hash.replace(/^#/, "") || "/";
    var q = {}, qi = h.indexOf("?");
    if (qi > -1) { h.slice(qi + 1).split("&").forEach(function (kv) { var p = kv.split("="); if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || "").replace(/\+/g, " ")); }); h = h.slice(0, qi); }
    return { parts: h.split("/").filter(Boolean), q: q };
  }
  function go(path) { location.hash = "#" + path; }
  function crumb(items) {
    var out = '<nav class="crumb" aria-label="현재 위치"><a href="#/">처음</a>';
    items.forEach(function (it) { out += '<span aria-hidden="true">/</span>' + (it[1] ? '<a href="' + it[1] + '">' + esc(it[0]) + "</a>" : '<span aria-current="page">' + esc(it[0]) + "</span>"); });
    return out + "</nav>";
  }
  function pageHead(items, title, lede) {
    return '<div class="page-head"><div class="wrap">' + crumb(items) + "<h1>" + esc(title) + "</h1>" + (lede ? '<p class="lede">' + lede + "</p>" : "") + "</div></div>";
  }
  function sideNav(base, current, counts, allLabel) {
    var out = '<aside class="side"><h2>업무 분야</h2><ul>';
    if (allLabel) out += '<li><a href="#' + base + '"' + (!current ? ' aria-current="page"' : "") + ">" + plus() + allLabel + (counts ? '<span class="count">' + counts.all + "</span>" : "") + "</a></li>";
    D.categories.forEach(function (c) {
      out += '<li><a href="#' + base + (allLabel ? "?cat=" : "/") + c.id + '"' + (current === c.id ? ' aria-current="page"' : "") + ">" + plus() + esc(c.name) + (counts ? '<span class="count">' + (counts[c.id] || 0) + "</span>" : "") + "</a></li>";
    });
    return out + "</ul></aside>";
  }
  function countBy(list, key) { var c = { all: list.length }; list.forEach(function (x) { c[x[key]] = (c[x[key]] || 0) + 1; }); return c; }

  /* ---------- pieces ---------- */
  function qaItem(g, showCat) {
    return '<li id="' + g.id + '"><details><summary><span class="qmark" aria-hidden="true">Q</span><span class="qtext">' + esc(g.q) + "</span>" + ICON.chev + '</summary><div class="ans"><span class="amark" aria-hidden="true">A</span><div><p>' + esc(g.a) + "</p>" + (showCat ? '<a class="cat-label" href="#/work/' + g.cat + '">' + esc(catName(g.cat)) + " 업무 안내 보기</a>" : "") + "</div></div></details></li>";
  }
  function searchForm(id, value, big) {
    return '<form class="searchbox" role="search" data-search action="#/search"><label class="sr" for="' + id + '">사이트 검색</label><input id="' + id + '" name="q" type="search" autocomplete="off" placeholder="예: 전세보증금, 임원 변경, 소장 받았을 때" value="' + esc(value || "") + '"><button type="submit">' + ICON.search + "<span>검색</span></button></form>";
  }

  /* ---------- views ---------- */
  function viewHome() {
    var picks = ["g12", "g08", "g01", "g05", "g14"].map(function (id) { return D.guides.filter(function (g) { return g.id === id; })[0]; });
    var html = "";
    html += '<section class="hero" aria-labelledby="h-hero"><div class="wrap"><div>';
    html += '<p class="hero-greet"><img src="assets/rep.png" alt="" width="28" height="28">대표법무사 최유진이 직접 상담합니다</p>';
    html += '<h1 id="h-hero" class="sr">법무사사무소 더봄</h1>';
    html += '<p class="lede lede-lead">집을 사거나 회사 임원이 바뀌었을 때, 보증금을 돌려받지 못했거나 소장을 받았을 때. 궁금한 말을 그대로 검색해 보시고, 답이 없으면 전화 한 통이면 됩니다.</p>';
    html += searchForm("q-home");
    html += '<p class="suggest"><span>많이 찾는 말</span><a href="#/search?q=보증금">보증금</a><a href="#/search?q=상속">상속</a><a href="#/search?q=소장">소장 받았을 때</a><a href="#/search?q=임원">임원 변경</a><a href="#/search?q=공탁">공탁</a></p>';
    html += '<div class="hero-contact"><a class="btn btn-teal" href="tel:031-216-3379">' + ICON.tel + "031-216-3379 전화하기</a><a class=\"btn btn-line\" href=\"#/consult\">글로 상담 신청</a></div>";
    html += "</div>";
    html += '<nav class="board-sign" aria-labelledby="h-sign"><h2 id="h-sign">업무 안내 <a href="#/work">전체 보기</a></h2><ol>';
    D.categories.forEach(function (c) { html += '<li><a href="#/work/' + c.id + '">' + plus() + "<strong>" + esc(c.name) + '</strong><span class="d">' + esc(c.short) + "</span></a></li>"; });
    html += '</ol><p class="foot">' + plus() + "광교유니코어 알파동 2층 108호 (광교중앙역 2번 출구)</p></nav>";
    html += "</div></section>";

    html += '<section class="sec blog-band" aria-labelledby="h-blog"><div class="wrap"><div><h2 id="h-blog">최신 판례는 블로그에서 전해 드립니다</h2><p>업무와 관련된 새 판결을 분야별로 쉽게 풀어 블로그에 올리고 있습니다.</p></div>' + blogLink("블로그에서 최신 판례 보기") + '</div></section>';

    html += '<section class="sec" aria-labelledby="h-guide"><div class="wrap cols"><div><div class="sec-head"><div><h2 id="h-guide">많이 헷갈려하시는 것들</h2><p>상담에서 자주 받는 질문을 먼저 정리했습니다.</p></div><a class="more" href="#/guide">안내 전체 보기</a></div><ul class="qa">' + picks.map(function (g) { return qaItem(g, true); }).join("") + "</ul></div>";
    html += '<aside class="consult-panel" aria-labelledby="h-consult"><h2 id="h-consult">글로 상담 신청하기</h2><p>전화가 어려우시면 상황을 적어 보내 주세요. 사무소로 바로 전달되고, 확인 후 남겨 주신 연락처로 연락드립니다.</p><ol class="steps"><li>분야와 상황을 적습니다</li><li>이름과 연락처를 남깁니다</li><li>대표법무사가 확인 후 연락드립니다</li></ol><a class="btn btn-teal" href="#/consult">상담 신청서 쓰기</a><p class="small">급한 일이라면 <a href="tel:031-216-3379">031-216-3379</a>로 전화 주세요.</p></aside></div></section>';

    html += officeBlock();
    return html;
  }
  function officeBlock() {
    var o = D.office;
    return '<section class="office" aria-labelledby="h-office"><div class="wrap"><div class="photo"><img src="assets/rep.png" alt="대표법무사 최유진" width="460" height="606" loading="lazy"></div>' +
      '<div><h2 id="h-office">찾아오시는 길이 어렵지 않게,<br>설명은 끝까지 쉽게.</h2><p class="who">대표법무사 최유진</p><p class="msg">서류 한 장에도 기한과 순서가 있습니다. 처음 오신 분도 지금 무엇을 해야 하는지 알고 돌아가실 수 있도록 설명드리겠습니다.</p><div class="acts"><a class="btn btn-yellow" href="tel:' + o.tel + '">전화 상담</a><a class="btn btn-line" style="background:transparent;color:#fff;border-color:#fff" href="' + esc(o.mapUrl) + '" target="_blank" rel="noopener">네이버 지도</a><a class="btn btn-line" style="background:transparent;color:#fff;border-color:#fff" href="#/about">오시는 길</a></div></div>' +
      '<div><a class="big-tel" href="tel:' + o.tel + '">' + o.tel + '</a><dl><dt>상담 시간</dt><dd>' + esc(o.hours) + '</dd><dt>팩스</dt><dd>' + o.fax + '</dd><dt>이메일</dt><dd><a href="mailto:' + o.email + '">' + o.email + '</a></dd><dt>주소</dt><dd>' + esc(o.addr1) + "<br>" + esc(o.addr2) + "</dd></dl></div></div></section>";
  }

  function viewWork() {
    var html = pageHead([["업무 안내"]], "업무 안내", "여섯 가지 분야로 나누어 안내합니다. 분야를 고르면 하는 일, 준비할 서류, 진행 순서와 관련 판례·안내 글을 한 화면에서 볼 수 있습니다.");
    html += '<div class="wrap" style="padding-top:2rem;padding-bottom:4rem"><ul class="work-list">';
    D.categories.forEach(function (c) {
      var n = D.guides.filter(function (x) { return x.cat === c.id; }).length;
      html += '<li><a href="#/work/' + c.id + '"><strong>' + esc(c.name) + "</strong><span>" + esc(c.short) + "</span><em>안내 글 " + n + "개</em></a></li>";
    });
    return html + "</ul></div>";
  }

  function viewCategory(id) {
    var c = cat(id); if (!c) return viewNotFound();
    var guides = D.guides.filter(function (x) { return x.cat === id; });
    var html = pageHead([["업무 안내", "#/work"], [c.name]], c.name, esc(c.short));
    html += '<div class="wrap with-side">' + sideNav("/work", id) + "<div>";
    html += '<p class="cat-intro">' + esc(c.intro) + "</p>";
    html += '<div class="cat-grid"><div><h3>이런 일을 합니다</h3><ul class="ticks">' + c.items.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul></div><div><h3>보통 이런 서류가 필요합니다</h3><ul class="ticks">' + c.docs.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul><h3 style="margin-top:2rem">진행 순서</h3><ol class="steps">' + c.steps.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol></div></div>";
    html += '<div class="cat-callout"><p>' + esc(c.name) + ' 일로 상담하시겠어요?<small>서류가 없어도 괜찮습니다. 상황만 말씀해 주세요.</small></p><div style="display:flex;gap:.5rem;flex-wrap:wrap"><a class="btn btn-teal" href="tel:031-216-3379">' + ICON.tel + '전화하기</a><a class="btn btn-line" href="#/consult?cat=' + id + '">글로 상담 신청</a></div></div>';
    html += '<section class="related"><div class="sec-head"><h2 class="block-h" style="border:0;padding:0;margin:0">' + esc(c.name) + ' 알기 쉬운 안내</h2><a class="more" href="#/guide?cat=' + id + '">더 보기</a></div><ul class="qa">' + guides.map(function (g) { return qaItem(g, false); }).join("") + "</ul></section>";
    html += '<section class="related blog-line"><p><b>' + esc(c.name) + ' 관련 최신 판례</b>는 블로그에 정리해 올립니다.</p>' + blogLink("블로그에서 보기", "btn btn-line") + '</section>';
    return html + "</div></div>";
  }

  function viewCases() {
    var html = pageHead([["최신 판례"]], "최신 판례", "업무와 관련된 새 판결은 블로그에 분야별로 정리해 올립니다. 어려운 판결문 대신 무엇이 쟁점이었고 나에게 어떤 의미인지를 먼저 적습니다.");
    html += '<div class="wrap" style="padding-top:2.25rem;padding-bottom:4rem"><div class="cat-callout" style="margin-top:0"><p>블로그에서 최신 판례를 확인해 주세요.<small>내 사정에 맞는 판단이 필요하면 상담으로 확인해 드립니다.</small></p><div style="display:flex;gap:.5rem;flex-wrap:wrap">' + blogLink("블로그로 가기") + '<a class="btn btn-line" href="#/guide">알기 쉬운 안내 보기</a></div></div></div>';
    return html;
  }

  function viewGuide(q) {
    var sel = q.cat && cat(q.cat) ? q.cat : "";
    var list = D.guides.filter(function (g) { return !sel || g.cat === sel; });
    var html = pageHead([["알기 쉬운 안내"]], "알기 쉬운 안내", "상담에서 자주 받는 질문을 분야별로 모았습니다. 질문을 누르면 답이 펼쳐집니다. 일반적인 안내이며, 내 사정에 맞는 답은 상담으로 확인해 주세요.");
    html += '<div class="wrap with-side">' + sideNav("/guide", sel, countBy(D.guides, "cat"), "전체 질문") + "<div>";
    html += '<div class="filter-bar"><p class="result"><b>' + list.length + "개 질문</b>" + (sel ? " · " + esc(catName(sel)) : "") + '</p><div style="display:flex;gap:.5rem"><button class="chip" type="button" data-expand="1">모두 펼치기</button><button class="chip" type="button" data-expand="0">모두 접기</button></div></div>';
    if (sel) { html += '<ul class="qa">' + list.map(function (g) { return qaItem(g, false); }).join("") + "</ul>"; }
    else {
      D.categories.forEach(function (c) {
        var gs = list.filter(function (g) { return g.cat === c.id; });
        html += '<section class="related" style="margin-top:2rem"><div class="sec-head" style="margin-bottom:.5rem"><h2 class="block-h" style="border:0;padding:0;margin:0">' + esc(c.name) + '</h2><a class="more" href="#/work/' + c.id + '">업무 안내</a></div><ul class="qa">' + gs.map(function (g) { return qaItem(g, false); }).join("") + "</ul></section>";
      });
    }
    html += '<div class="cat-callout"><p>찾는 질문이 없으신가요?<small>상담 신청서로 보내 주시면 확인 후 연락드리고, 자주 받는 질문은 이곳에 정리해 올립니다.</small></p><a class="btn btn-teal" href="#/consult' + (sel ? "?cat=" + sel : "") + '">상담 신청하기</a></div>';
    return html + "</div></div>";
  }

  function viewNew(q) {
    var sel = q.cat && cat(q.cat) ? q.cat : "";
    var html = pageHead([["상담 신청"]], "상담 신청", "상황을 편하게 적어 주세요. 정리되지 않아도 괜찮습니다. 보내 주신 내용은 공개되지 않고 사무소로만 전달되며, 확인 후 남겨 주신 연락처로 연락드립니다.");
    html += '<div class="wrap" style="padding-top:2rem;padding-bottom:4rem"><form class="form" id="newPost" novalidate>';
    html += '<div class="field"><label for="nCat">어떤 분야인가요?</label><select id="nCat" name="cat" required><option value="">분야를 골라 주세요</option>' + D.categories.map(function (c) { return '<option value="' + c.id + '"' + (sel === c.id ? " selected" : "") + ">" + esc(c.name) + "</option>"; }).join("") + '<option value="etc">잘 모르겠어요</option></select><p class="err">분야를 골라 주세요. 모르시면 \'잘 모르겠어요\'를 고르시면 됩니다.</p></div>';
    html += '<div class="field"><label for="nTitle">제목</label><input id="nTitle" name="title" type="text" maxlength="60" required placeholder="예: 전세 계약 만료 후 보증금을 못 받았어요"><p class="err">제목을 적어 주세요.</p></div>';
    html += '<div class="field"><label for="nBody">상황 설명 <span class="hint">날짜(계약일, 송달일 등)가 있으면 함께 적어 주세요</span></label><textarea id="nBody" name="body" required></textarea><p class="err">상황을 10자 이상 적어 주세요.</p></div>';
    html += '<div class="two"><div class="field"><label for="nName">이름</label><input id="nName" name="name" type="text" required autocomplete="name"><p class="err">이름을 적어 주세요.</p></div><div class="field"><label for="nTel">연락처</label><input id="nTel" name="tel" type="tel" required autocomplete="tel" placeholder="010-0000-0000"><p class="err">연락받으실 번호를 적어 주세요.</p></div></div>';
    html += '<div class="field" id="agreeField"><label class="check" style="font-weight:400"><input type="checkbox" name="agree" required> 상담을 위해 이름과 연락처를 수집·이용하는 데 동의합니다.</label><p class="err">동의해 주셔야 접수할 수 있습니다.</p></div>';
    html += '<p class="notice">신청하시면 내용이 사무소 이메일로 바로 전달되고, 확인 후 남겨 주신 연락처로 연락드립니다. [자리 글] 개인정보 처리방침 전문과 보관 기간을 이곳에 연결해 주세요.</p>';
    html += '<input type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px">';
    html += '<p id="sendStatus" class="send-status" role="alert" tabindex="-1"></p>';
    html += '<div style="display:flex;gap:.6rem;flex-wrap:wrap"><button class="btn btn-teal" type="submit">상담 신청하기</button><a class="btn btn-line" href="tel:031-216-3379">전화로 상담하기</a></div></form></div>';
    return html;
  }

  function viewDone() {
    var html = pageHead([["상담 신청", "#/consult"], ["접수 완료"]], "상담 신청이 접수되었습니다", "");
    html += '<div class="wrap" style="padding-top:2rem;padding-bottom:4rem"><div class="article"><div class="sent-ok" role="status">' + plus() + '<p><b>보내 주신 내용이 사무소로 전달되었습니다.</b><br>확인 후 남겨 주신 연락처로 연락드리겠습니다. 급한 일이라면 ' + D.office.tel + '로 전화 주세요.</p></div><div class="back"><a class="btn btn-teal" href="#/guide">알기 쉬운 안내 보기</a><a class="btn btn-line" href="#/">처음으로</a></div></div></div>';
    return html;
  }

  /* search */
  function norm(s) { return String(s).toLowerCase().replace(/\s+/g, ""); }
  function hit(text, terms) { var n = norm(text); return terms.every(function (t) { return n.indexOf(t) > -1; }); }
  function highlight(text, terms) {
    var out = esc(text);
    terms.forEach(function (t) { if (!t) return; var re = new RegExp("(" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").split("").join("\\s*") + ")", "gi"); out = out.replace(re, "<mark>$1</mark>"); });
    return out;
  }
  function excerpt(text, terms) {
    var i = -1; for (var k = 0; k < terms.length && i < 0; k++) i = text.indexOf(terms[k]);
    if (i < 0) return text.slice(0, 90) + (text.length > 90 ? "…" : "");
    var s = Math.max(0, i - 30); return (s > 0 ? "…" : "") + text.slice(s, s + 100) + (text.length > s + 100 ? "…" : "");
  }
  function viewSearch(q) {
    var raw = (q.q || "").trim();
    var terms = raw.split(/\s+/).filter(Boolean).map(function (t) { return t.toLowerCase(); });
    var html = pageHead([["검색"]], raw ? "‘" + raw + "’ 검색 결과" : "사이트 검색", raw ? "" : "업무 안내와 알기 쉬운 안내를 한 번에 찾아봅니다.");
    html += '<div class="wrap" style="padding-top:1.75rem;padding-bottom:4rem;max-width:880px;margin-left:auto;margin-right:auto">' + searchForm("q-page", raw);
    if (!raw) {
      html += '<p class="suggest" style="margin-top:1.25rem"><span>이런 말로 찾아보세요</span><a href="#/search?q=보증금">보증금</a><a href="#/search?q=확정일자">확정일자</a><a href="#/search?q=등기권리증">등기권리증</a><a href="#/search?q=지급명령">지급명령</a><a href="#/search?q=경매">경매</a></p>';
      return html + "</div>";
    }
    var groups = [
      { key: "work", name: "업무 안내", items: D.categories.filter(function (c) { return hit(c.name + c.short + c.intro + c.items.join(" ") + c.docs.join(" "), terms); }).map(function (c) { return { href: "#/work/" + c.id, cat: "업무", t: c.name, ex: c.intro }; }) },
      { key: "guide", name: "알기 쉬운 안내", items: D.guides.filter(function (g) { return hit(g.q + g.a + catName(g.cat), terms); }).map(function (g) { return { href: "#/guide?cat=" + g.cat + "&open=" + g.id, cat: catName(g.cat), t: g.q, ex: g.a }; }) },
    ];
    var total = groups.reduce(function (s, g) { return s + g.items.length; }, 0);
    var only = q.in || "";
    html += '<div class="s-tabs" role="group" aria-label="결과 종류"><a class="chip" style="display:inline-flex;align-items:center;text-decoration:none" aria-pressed="' + (!only) + '" href="#/search?q=' + encodeURIComponent(raw) + '">전체 <span class="n">' + total + "</span></a>";
    groups.forEach(function (g) { html += '<a class="chip" style="display:inline-flex;align-items:center;text-decoration:none" aria-pressed="' + (only === g.key) + '" href="#/search?q=' + encodeURIComponent(raw) + "&in=" + g.key + '">' + g.name + ' <span class="n">' + g.items.length + "</span></a>"; });
    html += "</div>";
    if (!total) {
      html += '<div class="empty" style="margin-top:1.5rem"><b>‘' + esc(raw) + '’에 맞는 글을 찾지 못했습니다.</b>단어를 짧게 줄여 보시거나(예: ‘보증금 반환’ → ‘보증금’), 바로 전화로 물어보세요.<br><a class="btn btn-teal" href="tel:031-216-3379" style="margin-top:.75rem">031-216-3379 전화하기</a></div>';
    }
    groups.forEach(function (g) {
      if (!g.items.length || (only && only !== g.key)) return;
      html += '<section class="s-group"><h2>' + g.name + ' <span class="n">' + g.items.length + "건</span></h2><ul class=\"rows\" style=\"border-top:0\">";
      g.items.forEach(function (it) { html += '<li class="s-item"><a href="' + it.href + '"><span class="t"><span class="cat-label">' + esc(it.cat) + "</span>" + highlight(it.t, terms) + '</span><p class="ex">' + highlight(excerpt(it.ex, terms), terms) + "</p></a></li>"; });
      html += "</ul></section>";
    });
    return html + "</div>";
  }

  function viewAbout() {
    var o = D.office;
    var html = pageHead([["사무소 안내"]], "사무소 안내와 오시는 길", "광교중앙역 2번 출구에서 가까운 광교유니코어 알파동 2층에 있습니다.");
    html += '<div class="wrap about-grid"><div><table class="info-tbl"><caption class="sr">사무소 정보</caption><tbody>';
    html += "<tr><th scope=\"row\">사무소</th><td>" + esc(o.name) + "</td></tr><tr><th scope=\"row\">대표</th><td>대표법무사 " + esc(o.rep) + "</td></tr>";
    html += '<tr><th scope="row">주소</th><td>' + esc(o.addr1) + "<br>" + esc(o.addr2) + '</td></tr><tr><th scope="row">전화</th><td><a href="tel:' + o.tel + '">' + o.tel + '</a></td></tr><tr><th scope="row">팩스</th><td>' + o.fax + '</td></tr><tr><th scope="row">이메일</th><td><a href="mailto:' + o.email + '">' + o.email + '</a></td></tr><tr><th scope="row">상담 시간</th><td>' + esc(o.hours) + "</td></tr></tbody></table>";
    html += '<div class="rep-row"><img src="assets/rep.png" alt="대표법무사 최유진" width="460" height="606"><div><h2>대표법무사 최유진</h2><p>주요 업무</p><ul class="duties">' + ["소장·준비서면·답변서", "내용증명·지급명령", "가압류·가처분", "경매·공탁", "부동산등기", "상속·증여", "상속포기·한정승인", "유언대용신탁", "법인등기", "성년후견", "회생·파산", "형사소송"].map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></div></div></div>";
    html += '<div><a class="map-card" href="' + esc(o.mapUrl) + '" target="_blank" rel="noopener"><span class="map-pin" aria-hidden="true"><img src="assets/logo-mark.png" alt="" width="56" height="51"></span><span class="map-name">법무사사무소 더봄</span><span class="map-addr">' + esc(o.addr1) + '<br>' + esc(o.addr2) + '</span><span class="btn btn-teal">네이버 지도에서 보기·길찾기<span class="sr"> (새 창)</span></span></a>';
    html += '<h2 class="block-h" style="margin-top:2rem">찾아오시는 방법</h2><ul class="ticks"><li>신분당선 광교중앙역 2번 출구에서 광교유니코어 방향</li><li>알파동 2층 108호</li></ul><h2 class="block-h" style="margin-top:2rem">주차 후 올라오시는 방법</h2><ol class="steps">' + o.parking.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ol></div></div>';
    return html;
  }

  function viewNotFound() {
    return pageHead([["찾을 수 없음"]], "페이지를 찾을 수 없습니다", "주소가 바뀌었거나 삭제된 글일 수 있습니다.") + '<div class="wrap" style="padding:2rem var(--pad) 4rem">' + searchForm("q-404") + '<div class="back"><a class="btn btn-teal" href="#/">처음으로</a></div></div>';
  }

  /* ---------- router ---------- */
  function render() {
    var r = parseHash(), p = r.parts, html, nav = "";
    if (!p.length) html = viewHome();
    else if (p[0] === "work") { nav = "work"; html = p[1] ? viewCategory(p[1]) : viewWork(); }
    else if (p[0] === "cases") { nav = "cases"; html = viewCases(); }
    else if (p[0] === "guide") { nav = "guide"; html = viewGuide(r.q); }
    else if (p[0] === "consult" || p[0] === "board") { nav = "consult"; html = p[1] === "done" ? viewDone() : viewNew(r.q); }
    else if (p[0] === "search") html = viewSearch(r.q);
    else if (p[0] === "about") { nav = "about"; html = viewAbout(); }
    else html = viewNotFound();
    main.innerHTML = html;
    document.querySelectorAll(".gnb a").forEach(function (a) { if (a.getAttribute("data-nav") === nav) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    var h1 = main.querySelector("h1");
    document.title = (p.length && h1 ? h1.textContent + " | " : "") + "법무사사무소 더봄";
    closeDrawer();
    if (r.q.open) { var d = document.getElementById(r.q.open); if (d) { d.querySelector("details").open = true; setTimeout(function () { d.scrollIntoView({ block: "center" }); }, 0); } }
    else window.scrollTo(0, 0);
    if (p.length && !r.q.open) main.focus({ preventScroll: true });
    bind(r);
  }
  function setQuery(base, q) {
    var parts = []; Object.keys(q).forEach(function (k) { if (q[k]) parts.push(k + "=" + encodeURIComponent(q[k])); });
    go(base + (parts.length ? "?" + parts.join("&") : ""));
  }
  function bind(r) {
    main.querySelectorAll("form[data-search]").forEach(function (f) {
      f.addEventListener("submit", function (e) { e.preventDefault(); var v = f.q.value.trim(); go("/search" + (v ? "?q=" + encodeURIComponent(v) : "")); });
    });
    main.querySelectorAll("[data-expand]").forEach(function (b) { b.addEventListener("click", function () { var o = b.getAttribute("data-expand") === "1"; main.querySelectorAll(".qa details").forEach(function (d) { d.open = o; }); }); });
    var nf = document.getElementById("newPost");
    if (nf) nf.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      function check(el, cond) { var f = el.closest(".field"); if (f) f.classList.toggle("invalid", !cond); if (!cond && ok) { el.focus(); ok = false; } }
      check(nf.cat, !!nf.cat.value); check(nf.title, nf.title.value.trim().length > 0); check(nf.body, nf.body.value.trim().length >= 10);
      check(nf.name, nf.name.value.trim().length > 0); check(nf.tel, /\d{2,}/.test(nf.tel.value)); check(nf.agree, nf.agree.checked);
      if (!ok) return;
      if (nf._honey && nf._honey.value) return;
      var name = nf.name.value.trim();
      var d = new Date();
      var catLabel = nf.cat.value === "etc" ? "잘 모르겠어요" : catName(nf.cat.value);
      var post = { title: nf.title.value.trim(), q: nf.body.value.trim() };
      var payload = {
        _subject: "[홈페이지 상담 신청] " + catLabel + " - " + post.title,
        _template: "table", _captcha: "false",
        "분야": catLabel, "제목": post.title, "상황 설명": post.q,
        "이름": name, "연락처": nf.tel.value.trim(),
        "접수 일시": d.toLocaleString("ko-KR")
      };
      var btn = nf.querySelector("button[type=submit]"), status = document.getElementById("sendStatus");
      btn.disabled = true; btn.textContent = "보내는 중…"; status.className = "send-status"; status.textContent = "";
      fetch(D.intake.endpoint + encodeURIComponent(D.intake.to), { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || String(j.success) === "false") throw new Error(j.message || ("HTTP " + r.status)); return j; }); })
        .then(function () {
          nf.reset(); go("/consult/done");
        })
        .catch(function () {
          btn.disabled = false; btn.textContent = "상담 신청하기";
          var mail = "mailto:" + D.office.email + "?subject=" + encodeURIComponent(payload._subject) + "&body=" + encodeURIComponent("분야: " + catLabel + "\n이름: " + name + "\n연락처: " + payload["연락처"] + "\n\n" + post.q);
          status.className = "send-status err";
          status.innerHTML = "접수가 전송되지 않았습니다. 인터넷 연결을 확인하고 다시 눌러 주세요. 계속 안 되면 <a href=\"tel:" + D.office.tel + "\">" + D.office.tel + "</a>로 전화하시거나 <a href=\"" + mail + "\">이메일로 보내기</a>를 눌러 주세요(쓰신 내용이 메일에 담깁니다).";
          status.focus();
        });
    });
  }

  /* drawer */
  var drawer = document.getElementById("drawer"), menuBtn = document.getElementById("menuBtn");
  document.getElementById("drawerCats").innerHTML = D.categories.map(function (c) { return '<a href="#/work/' + c.id + '">' + esc(c.name) + "</a>"; }).join("");
  function openDrawer() { drawer.setAttribute("data-open", "true"); menuBtn.setAttribute("aria-expanded", "true"); document.getElementById("drawerClose").focus(); }
  function closeDrawer() { if (drawer.getAttribute("data-open") === "true") { drawer.setAttribute("data-open", "false"); menuBtn.setAttribute("aria-expanded", "false"); } }
  menuBtn.addEventListener("click", openDrawer);
  document.getElementById("drawerClose").addEventListener("click", function () { closeDrawer(); menuBtn.focus(); });
  drawer.addEventListener("click", function (e) { if (e.target === drawer) closeDrawer(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });

  /* 블로그 주소가 있으면 메뉴의 '최신 판례'가 블로그로 바로 열립니다. */
  if (blogUrl()) document.querySelectorAll('a[href="#/cases"]').forEach(function (l) { l.href = blogUrl(); l.target = "_blank"; l.rel = "noopener"; });
  window.addEventListener("hashchange", render);
  render();
})();
