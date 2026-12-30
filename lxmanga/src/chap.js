load("config.js");

function extractChapterImages(doc) {
    var imgs = [];
    if (!doc) return imgs;
    var seen = {};
    var els = doc.select("#image-container img, img.lazy-image");
    for (var i = 0; i < els.size(); i++) {
        var el = els.get(i);
        var src = el.attr("src") || el.attr("data-src") || "";
        src = String(src).trim();
        if (!src || src.indexOf("http") !== 0) continue;
        if (/load\.gif|\/gifs\/|banner|logo|icon|avatar/i.test(src)) continue;
        if (seen[src]) continue;
        seen[src] = true;
        imgs.push(src);
    }
    return imgs;
}

function execute(url) {
    var target = resolveUrl(url);
    var browser = null;
    try {
        // Khong chan ad/script va khong ep User-Agent de trang tu chay Livewire (lxViewerImagesUnlock)
        browser = Engine.newBrowser();
        var doc = browser.launch(target, 15000);

        var pageCount = 0;
        if (doc) {
            var htmlStr = doc.html() || "";
            var m = htmlStr.match(/"pageCount"\s*:\s*(\d+)/);
            if (m && m[1]) pageCount = parseInt(m[1], 10);
        }

        var bestImgs = [];
        var lastCount = -1;
        var stableRounds = 0;

        for (var i = 0; i < 14; i++) {
            try {
                browser.callJs("window.scrollBy(0, 1200); ''", 1500);
            } catch (eScroll) {}
            doc = browser.html(1200);
            var cur = extractChapterImages(doc);
            if (cur.length > bestImgs.length) {
                bestImgs = cur;
            }
            if (pageCount > 0 && bestImgs.length >= pageCount) {
                break;
            }
            if (cur.length > 0 && cur.length === lastCount) {
                stableRounds++;
                if (stableRounds >= 2) break;
            } else {
                stableRounds = 0;
            }
            lastCount = cur.length;
        }

        browser.close();
        browser = null;

        if (bestImgs.length > 0) {
            return Response.success(bestImgs);
        }
    } catch (e) {
        if (browser) {
            try { browser.close(); } catch (e2) {}
        }
    }

    return Response.error("Không tải được ảnh chương (trang dùng Livewire nạp động)");
}
