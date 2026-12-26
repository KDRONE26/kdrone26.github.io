(() => {
  "use strict";
  const noticeText = "© KDRONE26. 본 홈페이지의 사진 및 영상은 KDRONE26의 저작물입니다. 사전 허락 없는 무단 복제·저장·배포 및 상업적 이용을 금합니다.";
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="180"><text x="14" y="92" transform="rotate(-24 14 92)" fill="white" fill-opacity=".72" font-family="Arial,sans-serif" font-size="22" font-weight="700">KDRONE26</text></svg>';
  const watermark = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  const tracked = new WeakMap();

  function protectImage(img) {
    if (!img || tracked.has(img)) return;
    img.draggable = false;
    img.setAttribute("draggable", "false");
    img.addEventListener("contextmenu", e => e.preventDefault(), true);
    img.addEventListener("dragstart", e => e.preventDefault(), true);

    const mark = document.createElement("span");
    mark.className = "kdrone-image-watermark";
    mark.setAttribute("aria-hidden", "true");
    mark.style.cssText = "position:fixed;display:block;pointer-events:none;z-index:2147483646;background-image:" + watermark + ";background-repeat:repeat;background-size:300px 180px;opacity:.48;overflow:hidden;";
    document.body.appendChild(mark);

    const place = () => {
      if (!img.isConnected || !mark.isConnected) { mark.style.display = "none"; return; }
      const r = img.getBoundingClientRect();
      if (!r.width || !r.height || getComputedStyle(img).display === "none") { mark.style.display = "none"; return; }
      mark.style.display = "block";
      mark.style.left = r.left + "px";
      mark.style.top = r.top + "px";
      mark.style.width = r.width + "px";
      mark.style.height = r.height + "px";
    };
    tracked.set(img, {mark, place});
    img.addEventListener("load", place);
    img.addEventListener("error", () => { mark.style.display = "none"; });
    if ("ResizeObserver" in window) new ResizeObserver(place).observe(img);
    place();
  }

  function refreshMarks() {
    document.querySelectorAll("img").forEach(img => {
      if (!tracked.has(img)) protectImage(img);
      const item = tracked.get(img);
      if (item) item.place();
    });
  }

  function init() {
    refreshMarks();
    if (!document.querySelector(".kdrone-copyright-notice")) {
      const notice = document.createElement("p");
      notice.className = "kdrone-copyright-notice";
      notice.textContent = noticeText;
      notice.style.cssText = "max-width:1100px;margin:28px auto 18px;padding:12px 18px;text-align:center;font-size:12px;line-height:1.7;color:#666;border-top:1px solid #ddd;";
      document.body.appendChild(notice);
    }
    window.addEventListener("resize", refreshMarks, {passive:true});
    window.addEventListener("scroll", refreshMarks, {passive:true, capture:true});
    document.addEventListener("click", () => requestAnimationFrame(refreshMarks), true);
    document.addEventListener("contextmenu", e => {
      if (e.target.closest && e.target.closest("img,.kdrone-image-watermark")) e.preventDefault();
    }, true);
    document.addEventListener("dragstart", e => {
      if (e.target.closest && e.target.closest("img")) e.preventDefault();
    }, true);
    if (!window.__kdroneImageObserver) {
      window.__kdroneImageObserver = new MutationObserver(() => refreshMarks());
      window.__kdroneImageObserver.observe(document.body, {childList:true,subtree:true,attributes:true,attributeFilter:["src","class","style"]});
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, {once:true});
  else init();
})();