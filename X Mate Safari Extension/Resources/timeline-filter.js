(() => {
  'use strict';

  const HOME_TIMELINE = /^https:\/\/(?:api\.)?(?:x\.com|twitter\.com)\/(?:i\/api\/)?graphql\/[^/?]+\/Home(?:Latest)?Timeline(?:Query)?(?:[?#]|$)/;
  const AD_SIGNAL = /promotedMetadata|promoted_metadata|"promotion"|promoted-/i;
  const PROMOTED_ID = /(?:^|-)promoted-/;

  const isEnabled = () => document.documentElement?.getAttribute('data-xmate') === 'on';

  // X has used all three names for the promotion metadata. Look for them on
  // timeline entries or module items, never in the text or media of a post.
  function hasPromotion(content) {
    const metadata = content?.promotedMetadata ?? content?.promoted_metadata ?? content?.promotion;
    return metadata != null && typeof metadata === 'object';
  }

  function isPromoted(entry) {
    return PROMOTED_ID.test(entry?.entryId ?? '') ||
      hasPromotion(entry?.content) ||
      hasPromotion(entry?.content?.itemContent) ||
      hasPromotion(entry?.itemContent) ||
      hasPromotion(entry?.item?.itemContent) ||
      hasPromotion(entry?.item?.content);
  }

  // The response envelope has changed across X releases. Find the timeline
  // instructions without traversing inside individual posts.
  function filterTimeline(payload) {
    let changed = false;
    const pending = [payload?.data];

    function keepEntry(entry) {
      if (isPromoted(entry)) {
        changed = true;
        return false;
      }

      const items = entry?.content?.items;
      if (!Array.isArray(items) || !items.length) return true;
      const kept = items.filter(item => !isPromoted(item));
      if (kept.length === items.length) return true;

      changed = true;
      if (!kept.length) return false;
      entry.content.items = kept;
      return true;
    }

    while (pending.length) {
      const node = pending.pop();
      if (!node || typeof node !== 'object') continue;

      if (!Array.isArray(node.instructions)) {
        pending.push(...Object.values(node));
        continue;
      }

      const instructions = node.instructions.filter(instruction => {
        if (instruction?.entry && !keepEntry(instruction.entry)) return false;
        const entries = instruction?.entries;
        if (Array.isArray(entries)) {
          const kept = entries.filter(keepEntry);
          if (kept.length !== entries.length) instruction.entries = kept;
        }
        return true;
      });
      if (instructions.length !== node.instructions.length) node.instructions = instructions;
    }
    return changed;
  }

  function filterText(raw) {
    if (typeof raw !== 'string' || !AD_SIGNAL.test(raw)) return raw;
    try {
      const payload = JSON.parse(raw);
      return filterTimeline(payload) ? JSON.stringify(payload) : raw;
    } catch {
      return raw;
    }
  }

  // Read the body through the original Response, preserving its URL, headers,
  // streaming behaviour and errors. Only home-timeline reads are filtered.
  const readJSON = Response.prototype.json;
  const readText = Response.prototype.text;

  Response.prototype.json = function json() {
    const result = Reflect.apply(readJSON, this, arguments);
    if (!isEnabled() || !this.ok || !HOME_TIMELINE.test(this.url)) return result;
    return result.then(payload => {
      try {
        filterTimeline(payload);
      } catch {
        return payload;
      }
      return payload;
    });
  };

  Response.prototype.text = function text() {
    const result = Reflect.apply(readText, this, arguments);
    if (!isEnabled() || !this.ok || !HOME_TIMELINE.test(this.url)) return result;
    return result.then(filterText);
  };

  const xhr = XMLHttpRequest.prototype;
  const filteredResponses = new WeakMap();
  for (const property of ['response', 'responseText']) {
    const descriptor = Object.getOwnPropertyDescriptor(xhr, property);
    if (!descriptor?.configurable || !descriptor.get) continue;

    Object.defineProperty(xhr, property, {
      ...descriptor,
      get() {
        const raw = descriptor.get.call(this);
        if (!isEnabled() || this.readyState !== 4 || this.status < 200 || this.status >= 300 ||
            !HOME_TIMELINE.test(this.responseURL)) return raw;

        const cached = filteredResponses.get(this);
        if (cached && cached.raw === raw) return cached.filtered;

        let filtered = raw;
        if (typeof raw === 'string') {
          filtered = filterText(raw);
        } else if (this.responseType === 'json' && raw) {
          try {
            const copy = structuredClone(raw);
            if (filterTimeline(copy)) filtered = copy;
          } catch {
            return raw;
          }
        }
        filteredResponses.set(this, { raw, filtered });
        return filtered;
      },
    });
  }
})();
