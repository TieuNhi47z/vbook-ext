var BASE_URL = (typeof CONFIG_URL !== "undefined" && CONFIG_URL)
    ? String(CONFIG_URL).trim().replace(/\/+$/, "")
    : "https://lxmanga.top";

if (!/^https?:\/\//i.test(BASE_URL)) {
    BASE_URL = "https://" + BASE_URL;
}

var FETCH_OPTIONS = {
    headers: {
        "Referer": BASE_URL + "/"
    }
};

function resolveUrl(url) {
    if (!url) return "";
    url = String(url).trim();
    if (!url) return "";
    if (url.indexOf("//") === 0) return "https:" + url;
    if (url.charAt(0) === "/") return BASE_URL + url;
    if (!/^https?:\/\//i.test(url)) return BASE_URL + "/" + url;
    return url;
}

function normalizeCover(src) {
    if (!src) return "";
    src = String(src).trim();
    if (!src) return "";
    if (src.indexOf("data:") === 0) return "";
    if (/load\.gif|favicon\.jpg/i.test(src)) return "";
    return resolveUrl(src);
}

function extractCover(el) {
    if (!el) return "";
    var coverDiv = el.select(".cover").first();
    if (coverDiv) {
        var bg = coverDiv.attr("data-bg") || coverDiv.attr("data-src") || "";
        var cleanBg = normalizeCover(bg);
        if (cleanBg) return cleanBg;

        var style = coverDiv.attr("style") || "";
        var m = style.match(/url\(['"]?([^'")]+)['"]?\)/i);
        if (m && m[1]) {
            var cleanStyle = normalizeCover(m[1]);
            if (cleanStyle) return cleanStyle;
        }
    }

    var img = el.select("img").first();
    if (img) {
        var imgSrc = img.attr("data-src") || img.attr("src") || "";
        var cleanImg = normalizeCover(imgSrc);
        if (cleanImg) return cleanImg;
    }

    return "";
}

function parseListItems(doc) {
    var data = [];
    if (!doc) return data;
    var seen = {};
    var items = doc.select(".manga-vertical");
    for (var i = 0; i < items.size(); i++) {
        var e = items.get(i);
        var titleEl = e.select("a.text-ellipsis").first();
        var href = titleEl ? titleEl.attr("href") : "";
        if (!href) {
            var anyA = e.select("a[href^='/truyen/']").first();
            if (anyA) href = anyA.attr("href");
        }
        if (!href) continue;

        var link = resolveUrl(href);
        if (seen[link]) continue;
        seen[link] = true;

        var name = titleEl ? titleEl.text().trim() : "";
        if (!name) {
            var covEl = e.select(".cover").first();
            if (covEl) name = (covEl.attr("aria-label") || "").trim();
        }
        if (!name) continue;

        var descEl = e.select("a.text-white span.text-ellipsis").first();
        if (!descEl) descEl = e.select("a.text-white").first();
        var desc = descEl ? descEl.text().trim() : "";

        data.push({
            name: name,
            link: link,
            cover: extractCover(e),
            description: desc,
            host: BASE_URL
        });
    }
    return data;
}

function detectNextPage(doc, currentPage) {
    if (!doc) return null;
    var nextNum = parseInt(currentPage || "1", 10) + 1;
    var links = doc.select("a[href*='page=" + nextNum + "']");
    if (links && links.size() > 0) {
        return String(nextNum);
    }
    return null;
}
