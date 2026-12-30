load("config.js");

function execute(key, page) {
    if (!page) page = "1";
    var rawKey = String(key || "").trim();
    var q = encodeURIComponent(rawKey);
    var target = BASE_URL + "/tim-kiem?q=" + q + "&page=" + encodeURIComponent(page);

    var response = fetch(target);
    if (!response.ok) return Response.error("Không tìm kiếm được (" + response.status + ")");

    var doc = response.html();
    var data = parseListItems(doc);

    if (data.length > 1 && rawKey) {
        var keyLower = rawKey.toLowerCase().replace(/\s+/g, " ");
        var keyFold = foldVietnamese(rawKey);
        var scored = [];
        for (var i = 0; i < data.length; i++) {
            var name = data[i].name || "";
            var nameLower = name.toLowerCase().replace(/\s+/g, " ");
            var nameFold = foldVietnamese(name);
            var score = 1;
            if (nameLower.indexOf(keyLower) !== -1) {
                score = 3;
            } else if (keyFold && nameFold.indexOf(keyFold) !== -1) {
                score = 2;
            }
            scored.push({ item: data[i], score: score, idx: i });
        }
        scored.sort(function (a, b) {
            if (b.score !== a.score) return b.score - a.score;
            return a.idx - b.idx;
        });
        data = [];
        for (var j = 0; j < scored.length; j++) {
            data.push(scored[j].item);
        }
    }

    var next = data.length > 0 ? findNextPage(doc, page) : null;
    return Response.success(data, next);
}
