load("config.js");

function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: BASE_URL + "/danh-sach", script: "gen.js" },
        { title: "Xem nhiều ngày", input: BASE_URL + "/danh-sach?sort=viewed-day", script: "gen.js" },
        { title: "Xem nhiều tuần", input: BASE_URL + "/danh-sach?sort=viewed-week", script: "gen.js" },
        { title: "Xem nhiều tháng", input: BASE_URL + "/danh-sach?sort=viewed-month", script: "gen.js" },
        { title: "Xem nhiều nhất", input: BASE_URL + "/danh-sach?sort=most-viewed", script: "gen.js" },
        { title: "Full Màu", input: BASE_URL + "/the-loai/full-color", script: "gen.js" },
        { title: "Không Che", input: BASE_URL + "/the-loai/khong-che", script: "gen.js" }
    ]);
}
