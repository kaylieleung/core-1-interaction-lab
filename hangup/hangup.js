(function () {
  let inPreview = false;
  try {
    inPreview = window.parent !== window && !!window.parent.document.querySelector(".preview");
  } catch (err) {}
  if (inPreview) return;

  const here = document.currentScript.src;
  const ink = document.currentScript.dataset.ink || "#000000";
  const home = new URL("../index.html", here).href;
  const art = new URL("hangup-phone.png", here).href;

  const style = document.createElement("style");
  style.textContent = `
    .hangup-phone {
      position: fixed;
      right: 16px;
      bottom: 16px;
      z-index: 2147483647;
      display: flex;
      align-items: flex-end;
      gap: 8px;
      color: ${ink};
      text-decoration: none;
      font-family: "P22 Folk Art Cross", "p22-folk-art-cross", "p22-folk-art", ui-monospace, monospace;
      font-size: 12px;
      line-height: 1;
      letter-spacing: 0.04em;
      -webkit-text-stroke: 0.4px currentColor;
      text-transform: uppercase;
      opacity: 0.45;
      transition: opacity 0.25s;
    }

    .hangup-phone:hover {
      opacity: 1;
    }

    .hangup-art {
      width: 44px;
      aspect-ratio: 736 / 533;
      background: currentColor;
      -webkit-mask: url(${art}) center / contain no-repeat;
      mask: url(${art}) center / contain no-repeat;
    }

    .hangup-label {
      order: -1;
      max-width: 0;
      overflow: hidden;
      white-space: nowrap;
      text-box: trim-end alphabetic;
      transition: max-width 0.3s;
    }

    .hangup-phone:hover .hangup-label {
      max-width: 8em;
    }

    .hangup-phone:hover .hangup-art {
      animation: hangup-ring 0.5s infinite;
    }

    @keyframes hangup-ring {
      0%,
      100% {
        rotate: 0deg;
      }
      25% {
        rotate: -6deg;
      }
      75% {
        rotate: 6deg;
      }
    }

    @media print {
      .hangup-phone {
        display: none;
      }
    }
  `;
  document.head.appendChild(style);

  const link = document.createElement("a");
  link.className = "hangup-phone";
  link.href = home;
  link.setAttribute("aria-label", "hang up and go back home");
  link.innerHTML = "<span class=\"hangup-label\">hang up?</span><span class=\"hangup-art\"></span>";
  document.body.appendChild(link);
})();
