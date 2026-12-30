load("config.js");

function execute() {
    var response = fetch(BASE_URL + "/the-loai");
    if (!response.ok) return Response.error("Không tải được danh sách thể loại (" + response.status + ")");

    var doc = response.html();
    var links = doc.select("a[href^='/the-loai/']");
    var genres = [];
    var seen = {};

    for (var i = 0; i < links.size(); i++) {
        var el = links.get(i);
        var href = el.attr("href");
        var title = el.text().trim();
        if (!href || !title || seen[href]) continue;
        seen[href] = true;
        genres.push({
            title: title,
            input: normalizeUrl(href),
            script: "gen.js"
        });
    }

    return Response.success(genres);
}
