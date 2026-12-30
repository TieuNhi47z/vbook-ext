load("config.js");

function execute(url, page) {
    if (!page) page = "1";
    var target = resolveUrl(url || (BASE_URL + "/danh-sach?sort=-updated_at"));
    if (!/[?&]page=\d+/i.test(target)) {
        var sep = target.indexOf("?") >= 0 ? "&" : "?";
        target = target + sep + "page=" + encodeURIComponent(page);
    }

    var response = fetch(target, FETCH_OPTIONS);
    if (!response.ok) return Response.error("Không tải được danh sách (" + response.status + ")");

    var doc = response.html();
    var data = parseListItems(doc);
    var next = data.length > 0 ? detectNextPage(doc, page) : null;
    return Response.success(data, next);
}
