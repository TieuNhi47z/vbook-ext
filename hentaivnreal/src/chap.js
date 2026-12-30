load("config.js");

function execute(url) {
    var target = normalizeUrl(url);
    var response = fetch(target);
    if (!response.ok) return Response.error("Không tải được chương (" + response.status + ")");

    var doc = response.html();
    var imgs = doc.select("#image img");
    if (!imgs || imgs.size() === 0) {
        imgs = doc.select("div[class*=xem_anhtruyen] img");
    }

    var images = [];
    for (var i = 0; i < imgs.size(); i++) {
        var el = imgs.get(i);
        var src = el.attr("data-src") || el.attr("data-original") || el.attr("src") || "";
        src = src.trim();
        if (!src) continue;
        if (/logo|icon|avatar|sample-cover/i.test(src)) continue;
        var finalUrl = normalizeCover(src);
        if (finalUrl) {
            images.push(finalUrl);
        }
    }

    if (images.length === 0) {
        return Response.error("Không tìm thấy ảnh trong chương này");
    }

    return Response.success(images);
}
