var BASE_URL = (typeof CONFIG_URL !== "undefined" && CONFIG_URL)
    ? String(CONFIG_URL).trim().replace(/\/+$/, "")
    : "https://hentaivnreal.com";

if (!/^https?:\/\//i.test(BASE_URL)) {
    BASE_URL = "https://" + BASE_URL;
}

function encodePathSegment(seg) {
    if (!seg) return seg;
    try {
        return encodeURIComponent(decodeURIComponent(seg));
    } catch (e) {
        return encodeURIComponent(seg);
    }
}

function normalizeUrl(url) {
    if (!url) return "";
    url = String(url).trim();
    if (!url) return "";

    if (url.indexOf("//") === 0) {
        url = "https:" + url;
    } else if (url.charAt(0) === "/") {
        url = BASE_URL + url;
    } else if (!/^https?:\/\//i.test(url)) {
        url = BASE_URL + "/" + url;
    }

    var match = url.match(/^(https?:\/\/[^\/?#]+)([^?#]*)(\?[^#]*)?(#.*)?$/i);
    if (!match) return url;

    var origin = match[1];
    var pathname = match[2] || "";
    var query = match[3] || "";
    var hash = match[4] || "";

    var segments = pathname.split("/");
    for (var i = 0; i < segments.length; i++) {
        segments[i] = encodePathSegment(segments[i]);
    }
    return origin + segments.join("/") + query + hash;
}

function normalizeCover(src) {
    if (!src) return "";
    src = String(src).trim();
    if (!src) return "";
    if (src.indexOf("data:") === 0) return "";
    return normalizeUrl(src);
}

function parseListItems(doc) {
    var data = [];
    var items = doc.select("ul.item-list li.item");
    for (var i = 0; i < items.size(); i++) {
        var el = items.get(i);
        var titleEl = el.select(".item-title a").first();
        var coverLinkEl = el.select(".box-cover a").first();
        var linkRaw = "";
        if (titleEl) linkRaw = titleEl.attr("href");
        if (!linkRaw && coverLinkEl) linkRaw = coverLinkEl.attr("href");
        if (!linkRaw) continue;

        var name = titleEl ? titleEl.text().trim() : "";
        var imgEl = el.select(".box-cover img").first();
        var coverRaw = "";
        if (imgEl) {
            coverRaw = imgEl.attr("data-src") || imgEl.attr("data-original") || imgEl.attr("src") || "";
            if (!name) name = imgEl.attr("alt") || "";
        }

        var chapText = el.select(".item-chap").text().trim().replace(/^-\s*/, "");
        var viewText = el.select(".item-views").text().trim();
        var desc = chapText || viewText;

        data.push({
            name: name.trim(),
            link: normalizeUrl(linkRaw),
            cover: normalizeCover(coverRaw),
            description: desc,
            host: BASE_URL
        });
    }
    return data;
}

function findNextPage(doc, currentPage) {
    var nextNum = parseInt(currentPage, 10) + 1;
    var links = doc.select("a[href*=page=" + nextNum + "]");
    if (links && links.size() > 0) {
        return String(nextNum);
    }
    return null;
}

function foldVietnamese(str) {
    if (!str) return "";
    var s = String(str).toLowerCase();
    s = s.replace(/[àáạảãâầấậẩẫăằắặẳẵ]/g, "a");
    s = s.replace(/[èéẹẻẽêềếệểễ]/g, "e");
    s = s.replace(/[ìíịỉĩ]/g, "i");
    s = s.replace(/[òóọỏõôồốộổỗơờớợởỡ]/g, "o");
    s = s.replace(/[ùúụủũưừứựửữ]/g, "u");
    s = s.replace(/[ỳýỵỷỹ]/g, "y");
    s = s.replace(/đ/g, "d");
    s = s.replace(/\s+/g, " ").trim();
    return s;
}
