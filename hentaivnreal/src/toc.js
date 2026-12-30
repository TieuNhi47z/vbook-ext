load("config.js");

function execute(url) {
    var target = normalizeUrl(url);
    var response = fetch(target);
    if (!response.ok) return Response.error("Không tải được mục lục (" + response.status + ")");

    var doc = response.html();
    var els = doc.select("#chuong table.listing tbody tr td a");
    if (!els || els.size() === 0) {
        els = doc.select("table.listing a");
    }

    var list = [];
    for (var i = els.size() - 1; i >= 0; i--) {
        var el = els.get(i);
        var href = el.attr("href");
        if (!href) continue;
        var title = el.select("h2.chuong_t").text().trim();
        if (!title) title = el.text().trim();
        list.push({
            name: title,
            url: normalizeUrl(href),
            host: BASE_URL
        });
    }

    return Response.success(list);
}
