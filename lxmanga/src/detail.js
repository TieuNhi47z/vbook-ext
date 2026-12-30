load("config.js");

function execute(url) {
    var target = resolveUrl(url);
    var response = fetch(target, FETCH_OPTIONS);
    if (!response.ok) return Response.error("Không tải được thông tin truyện (" + response.status + ")");

    var doc = response.html();

    var name = "";
    var ogTitle = doc.select("meta[property='og:title']").first();
    if (ogTitle) name = ogTitle.attr("content").trim();
    if (!name) {
        var h1 = doc.select(".mb-4 span, h1").first();
        if (h1) name = h1.text().trim();
    }

    var cover = extractCover(doc);
    if (!cover) {
        var mCov = doc.html().match(/https?:\/\/s3\.lxmanga[^"'\s)]+\/covers\/[^"'\s)]+/i);
        if (mCov && mCov[0]) cover = mCov[0];
    }

    var authors = [];
    var authorEls = doc.select("a[href*='/tac-gia/']");
    var seenAuthor = {};
    for (var i = 0; i < authorEls.size(); i++) {
        var aName = authorEls.get(i).text().trim();
        if (!aName || seenAuthor[aName]) continue;
        seenAuthor[aName] = true;
        authors.push(aName);
    }

    var description = doc.select(".py-4 > p").text().trim();
    if (!description) {
        var ogDesc = doc.select("meta[property='og:description']").first();
        if (ogDesc) description = ogDesc.attr("content").trim();
    }

    var genres = [];
    var genreEls = doc.select("a[href^='/the-loai/']");
    var seenGenre = {};
    for (var g = 0; g < genreEls.size(); g++) {
        var gEl = genreEls.get(g);
        var gHref = gEl.attr("href");
        var gTitle = gEl.text().trim();
        if (!gHref || !gTitle || seenGenre[gHref]) continue;
        seenGenre[gHref] = true;
        genres.push({
            title: gTitle,
            input: resolveUrl(gHref),
            script: "gen.js"
        });
    }

    var bodyText = doc.text() || "";
    var ongoing = bodyText.indexOf("Đã hoàn thành") === -1 && bodyText.indexOf("Hoàn thành") === -1;

    return Response.success({
        name: name,
        cover: cover,
        author: authors.join(", "),
        description: description,
        detail: "Tác giả: " + (authors.length > 0 ? authors.join(", ") : "Đang cập nhật"),
        ongoing: ongoing,
        genres: genres,
        host: BASE_URL,
        type: "comic",
        format: "comic"
    });
}
