(() => {
  const ROOT = document.documentElement;
  const AD_CELL_SELECTOR = 'div[data-testid="cellInnerDiv"]';
  const AD_MARKER_SELECTOR = 'div[data-testid="placementTracking"]';
  const SIDEBAR_AD_SELECTOR = '[data-testid="whoToFollowSspAd"]';
  const AD_FLAG_ATTR = 'data-xmate-ad';
  const WEB_AD_FLAG_ATTR = 'data-xmate-web-ad';
  const WEB_AD_LINK_SELECTOR = 'main li[data-index] article a.x-link.text-secondary';
  const POST_MENU = 'button[aria-label]:has(use[href="#icon-more-dots-hor"])';
  const AD_BADGE = /^(?:Ad|Promoted|Anuncio|Anúncio|Promocionado|Promovido|広告|广告|廣告|推广|推廣)$/i;
  const AD_ATTRIBUTION = /^(?:Ad from ([\p{L}\p{N}.-]+)|来自\s*([\p{L}\p{N}.-]+)\s*的广告|來自\s*([\p{L}\p{N}.-]+)\s*的廣告)$/iu;

  // content.css hides plain promoted tweets on its own, but it can't tell a
  // promoted video from an ordinary one — X uses data-testid="placementTracking"
  // both for an ad's impression block and for the wrapper its video player
  // mounts into. The two are distinguishable by position: an ad's block sits
  // outside the tweet's <article>, a video player's sits inside it. Cells that
  // really are ads get flagged here for the CSS to hide.
  function isAdCell(cell) {
    return Array.prototype.some.call(
      cell.querySelectorAll(AD_MARKER_SELECTOR),
      (marker) => !marker.closest('article')
    );
  }

  // The rewritten X site uses a dedicated link next to the post menu or
  // beneath a linked ad card. The text alone is not enough to hide a post.
  function isWebAdLink(link) {
    const label = link.textContent.replace(/\s+/g, ' ').trim();
    if (AD_BADGE.test(label)) return !!link.nextElementSibling?.matches(POST_MENU);

    const attribution = label.match(AD_ATTRIBUTION);
    const card = link.previousElementSibling;
    if (!attribution || link.target !== '_blank' || link.protocol !== 'https:' ||
        link.parentElement.children.length !== 2 || !card) return false;

    const domain = (attribution[1] || attribution[2] || attribution[3]).toLowerCase();
    if (!domain.includes('.')) return false;

    // Video ads put the attribution after the player instead of a linked card.
    if (card.matches('div:has(video, img):has(button)')) return true;

    // Some ads give the card and its caption the same tracking URL, whose
    // host differs from the advertiser domain shown to the reader.
    return card.matches('a.x-link[target="_blank"]') &&
      (card.href === link.href || link.hostname === domain || link.hostname.endsWith(`.${domain}`));
  }

  // Counting is purely for the popup's "ads blocked" stat.
  const seen = new WeakSet();

  function countNewlyBlocked() {
    if (ROOT.getAttribute('data-xmate') !== 'on') return;
    let newly = 0;

    function count(element) {
      if (seen.has(element)) return;
      seen.add(element);
      newly++;
    }

    document.querySelectorAll(AD_CELL_SELECTOR).forEach((cell) => {
      // Cells are recycled by X's virtualized list, so the flag is refreshed
      // every pass rather than only set once.
      if (!isAdCell(cell)) {
        cell.removeAttribute(AD_FLAG_ATTR);
        return;
      }

      cell.setAttribute(AD_FLAG_ATTR, '');
      count(cell);
    });

    const webAds = new Set();
    document.querySelectorAll(WEB_AD_LINK_SELECTOR).forEach((link) => {
      if (isWebAdLink(link)) webAds.add(link.closest('li[data-index]'));
    });
    document.querySelectorAll(`[${WEB_AD_FLAG_ATTR}]`).forEach((cell) => {
      if (!webAds.has(cell)) cell.removeAttribute(WEB_AD_FLAG_ATTR);
    });
    webAds.forEach((cell) => {
      cell.setAttribute(WEB_AD_FLAG_ATTR, '');
      count(cell);
    });

    document.querySelectorAll(SIDEBAR_AD_SELECTOR).forEach(count);

    if (newly > 0) {
      chrome.storage.local.get({ blockedCount: 0 }, (data) => {
        chrome.storage.local.set({ blockedCount: data.blockedCount + newly });
      });
    }
  }

  let scheduled = false;
  function scheduleCount() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(() => {
      scheduled = false;
      countNewlyBlocked();
    }, 500);
  }

  const observer = new MutationObserver(scheduleCount);

  function setEnabled(enabled) {
    ROOT.setAttribute('data-xmate', enabled ? 'on' : 'off');
    if (enabled) countNewlyBlocked();
  }

  function start() {
    countNewlyBlocked();
    observer.observe(document.body, {
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['data-index', 'href'],
      subtree: true,
    });
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.enabled) setEnabled(changes.enabled.newValue);
  });
  chrome.storage.local.get({ enabled: true }, (data) => setEnabled(data.enabled));

  if (document.body) {
    start();
  } else {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  }
})();
