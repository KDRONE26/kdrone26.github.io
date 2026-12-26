(() => {
  "use strict";
  const noticeText = "© KDRONE26. 본 홈페이지의 사진 및 영상은 KDRONE26의 저작물입니다. 사전 허락 없는 무단 복제·저장·배포 및 상업적 이용을 금합니다.";
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="260" height="150"><text x="12" y="76" transform="rotate(-24 12 76)" fill="white" fill-opacity=".62" font-family="Arial,sans-serif" font-size="19" font-weight="700">KDRONE26</text></svg>';
  const watermark = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';

  function protectImage(img) {
    if (!img || img.dataset.kdroneProtected || !img.parentElement) return;
    const parent = img.parentElement;
    const style = getComputedStyle(parent);
    if (style.position === "static") parent.style.position = "relative";
    img.dataset.kdroneProtected = "1";
    img.draggable = false;
    const mark = document.createElement("span");
    mark.setAttribute("aria-hidden", "true");
    mark.className = "kdrone-image-watermark";
    mark.style.cssText = "position:absolute;pointer-events:none;z-index:5;background-image:" + watermark + ";background-repeat:repeat;background-size:260px 150px;opacity:.42;";
    parent.appendChild(mark);

    const place = () => {
      if (!img.isConnected || !mark.isConnected) return;
      const a = img.getBoundingClientRect();
      const b = parent.getBoundingClientRect();
      mark.style.left = (a.left - b.left + parent.scrollLeft) + "px";
      mark.style.top = (a.top - b.top + parent.scrollTop) + "px";
      mark.style.width = a.width + "px";
      mark.style.height = a.height + "px";
    };
    if (img.complete) place();
    else img.addEventListener("load", place, { once: true });
    window.addEventListener("resize", place, { passive: true });
    if ("ResizeObserver" in window) new ResizeObserver(place).observe(img);
    img.addEventListener("contextmenu", e => e.preventDefault());
    img.addEventListener("dragstart", e => e.preventDefault());
    mark.addEventListener("contextmenu", e => e.preventDefault());
  }

  function init() {
    document.querySelectorAll("img").forEach(protectImage);
    if (!document.querySelector(".kdrone-copyright-notice")) {
      const notice = document.createElement("p");
      notice.className = "kdrone-copyright-notice";
      notice.textContent = noticeText;
      notice.style.cssText = "max-width:1100px;margin:28px auto 18px;padding:12px 18px;text-align:center;font-size:12px;line-height:1.7;color:#666;border-top:1px solid #ddd;";
      document.body.appendChild(notice);
    }
    if (!window.__kdroneImageObserver) {
      window.__kdroneImageObserver = new MutationObserver(records => {
        records.forEach(record => record.addedNodes.forEach(node => {
          if (node.nodeType !== 1) return;
          if (node.matches && node.matches("img")) protectImage(node);
          if (node.querySelectorAll) node.querySelectorAll("img").forEach(protectImage);
        }));
      });
      window.__kdroneImageObserver.observe(document.body, { childList: true, subtree: true });
    }
    document.addEventListener("contextmenu", e => {
      if (e.target.closest && e.target.closest("img,.kdrone-image-watermark")) e.preventDefault();
    });
    document.addEventListener("dragstart", e => {
      if (e.target.closest && e.target.closest("img")) e.preventDefault();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();