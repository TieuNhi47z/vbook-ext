load("config.js");

function execute(url) {
    var target = normalizeUrl(url);
    var response = fetch(target);
    if (!response.ok) return Response.error("Không tải được thông tin truyện (" + response.status + ")");

    var doc = response.html();
    var infoBox = doc.select(".page-info").first();

    var name = doc.select(".page-info h1").text().trim();
    if (!name) name = doc.select("h1").text().trim();

    var cover = "";
    var highImg = doc.select("img[fetchpriority=high], img[fetchPriority=high]").first();
    if (highImg) cover = highImg.attr("src");
    if (!cover) {
        var preload = doc.select("link[rel=preload][as=image]").first();
        if (preload) cover = preload.attr("href");
    }
    if (!cover) {
        var cdnImgs = doc.select("img[src*='cdn.hentaivnreal.com']");
        if (cdnImgs.size() > 0) cover = cdnImgs.get(0).attr("src");
    }

    var authorList = [];
    var suggests = [];
    var genres = [];
    var seenAuthor = {};
    var authorEls = doc.select(".page-info a[href*=/tac-gia/]");
    for (var i = 0; i < authorEls.size(); i++) {
        var aEl = authorEls.get(i);
        var aName = aEl.text().trim();
        var aHref = aEl.attr("href");
        if (aName) authorList.push(aName);
        if (aHref && aName && !seenAuthor[aHref]) {
            seenAuthor[aHref] = true;
            var aUrl = normalizeUrl(aHref);
            genres.push({
                title: "Tác giả: " + aName,
                input: aUrl,
                script: "gen.js"
            });
            suggests.push({
                title: "Cùng tác giả: " + aName,
                input: aUrl,
                script: "gen.js"
            });
        }
    }

    if (authorList.length === 0 && infoBox) {
        var pAuths = infoBox.select("p");
        for (var pa = 0; pa < pAuths.size(); pa++) {
            var paTxt = pAuths.get(pa).text().trim();
            if (paTxt.indexOf("Tác giả:") === 0) {
                var rawAuthor = paTxt.replace(/^Tác giả:\s*/, "").trim();
                if (rawAuthor) authorList.push(rawAuthor);
                break;
            }
        }
    }

    var seenGroup = {};
    var groupEls = doc.select(".page-info a[href*=/nhom-dich/]");
    for (var m = 0; m < groupEls.size(); m++) {
        var nEl = groupEls.get(m);
        var nName = nEl.text().trim();
        var nHref = nEl.attr("href");
        if (nHref && nName && !seenGroup[nHref]) {
            seenGroup[nHref] = true;
            var nUrl = normalizeUrl(nHref);
            genres.push({
                title: "Nhóm dịch: " + nName,
                input: nUrl,
                script: "gen.js"
            });
            suggests.push({
                title: "Cùng nhóm dịch: " + nName,
                input: nUrl,
                script: "gen.js"
            });
        }
    }

    var description = doc.select(".page-info p[style*=pre-wrap]").text().trim();
    if (!description && infoBox) {
        var ps = infoBox.select("p");
        for (var j = 0; j < ps.size(); j++) {
            var txt = ps.get(j).text().trim();
            if (txt.indexOf("Nội dung:") === 0) {
                description = txt.replace(/^Nội dung:\s*/, "").trim();
                break;
            }
        }
    }

    var detailLines = [];
    if (infoBox) {
        var pList = infoBox.select("p");
        for (var k = 0; k < pList.size(); k++) {
            var pTxt = pList.get(k).text().trim();
            if (!pTxt) continue;
            if (
                pTxt.indexOf("Tên Khác:") === 0 ||
                pTxt.indexOf("Nhóm dịch:") === 0 ||
                pTxt.indexOf("Tác giả:") === 0 ||
                pTxt.indexOf("Tình Trạng:") === 0 ||
                pTxt.indexOf("Lượt xem:") === 0
            ) {
                detailLines.push(pTxt.replace("Đăng nhập để theo dõi truyện", "").replace("♡", "").trim());
            }
        }
    }

    var ongoing = true;
    var infoText = infoBox ? infoBox.text() : "";
    if (infoText.indexOf("Đã hoàn thành") !== -1) {
        ongoing = false;
    }

    var pureGenres = [];
    var genreEls = doc.select(".page-info a.tag[href*=/the-loai/]");
    var seenGenre = {};
    for (var g = 0; g < genreEls.size(); g++) {
        var gEl = genreEls.get(g);
        var gHref = gEl.attr("href");
        var gTitle = gEl.text().trim();
        if (!gHref || !gTitle || seenGenre[gHref]) continue;
        seenGenre[gHref] = true;
        var gItem = {
            title: gTitle,
            input: normalizeUrl(gHref),
            script: "gen.js"
        };
        genres.push(gItem);
        pureGenres.push(gItem);
    }

    var maxGenreSuggest = pureGenres.length < 3 ? pureGenres.length : 3;
    for (var s = 0; s < maxGenreSuggest; s++) {
        suggests.push({
            title: "Cùng thể loại: " + pureGenres[s].title,
            input: pureGenres[s].input,
            script: "gen.js"
        });
    }

    return Response.success({
        name: name,
        cover: normalizeCover(cover),
        author: authorList.length > 0 ? authorList.join(", ") : "Đang cập nhật",
        description: description,
        detail: detailLines.join("<br>"),
        ongoing: ongoing,
        genres: genres,
        suggests: suggests,
        host: BASE_URL,
        type: "comic",
        format: "comic"
    });
}
