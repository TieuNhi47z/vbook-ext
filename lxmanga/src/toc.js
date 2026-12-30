load("config.js");

function execute(url) {
    var target = resolveUrl(url);
    var response = fetch(target, FETCH_OPTIONS);
    if (!response.ok) return Response.error("Không tải được mục lục (" + response.status + ")");

    var doc = response.html();
    var els = doc.select("ul.overflow-y-auto a[href^='/truyen/']");
    if (!els || els.size() === 0) {
        els = doc.select(".mb-4 ul a[href^='/truyen/']");
    }

    var data = [];
    var seen = {};
    for (var i = els.size() - 1; i >= 0; i--) {
        var e = els.get(i);
        var href = e.attr("href");
        if (!href) continue;
        var fullUrl = resolveUrl(href);
        if (seen[fullUrl]) continue;
        seen[fullUrl] = true;

        var titleEl = e.select("span.text-ellipsis").first();
        var title = titleEl ? titleEl.text().trim() : e.text().replace(/\s+/g, " ").trim();
        if (!title) continue;

        data.push({
            name: title,
            url: fullUrl,
            host: BASE_URL
        });
    }

    return Response.success(data);
}
