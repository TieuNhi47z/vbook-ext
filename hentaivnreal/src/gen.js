load("config.js");

function execute(url, page) {
    if (!page) page = "1";
    var target = normalizeUrl(url || (BASE_URL + "/danh-sach"));
    var sep = target.indexOf("?") >= 0 ? "&" : "?";
    if (!/[?&]page=\d+/i.test(target)) {
        target = target + sep + "page=" + encodeURIComponent(page);
    }

    var response = fetch(target);
    if (!response.ok) return Response.error("Không tải được danh sách (" + response.status + ")");

    var doc = response.html();
    var data = parseListItems(doc);
    var next = data.length > 0 ? findNextPage(doc, page) : null;
    return Response.success(data, next);
}
