load("config.js");

function execute(key, page) {
    if (!page) page = "1";
    var q = encodeURIComponent(String(key || "").trim());
    var target = BASE_URL + "/tim-kiem?q=" + q + "&page=" + encodeURIComponent(page);

    var response = fetch(target, FETCH_OPTIONS);
    if (!response.ok) return Response.error("Không tìm kiếm được (" + response.status + ")");

    var doc = response.html();
    var data = parseListItems(doc);
    var next = data.length > 0 ? detectNextPage(doc, page) : null;
    return Response.success(data, next);
}
