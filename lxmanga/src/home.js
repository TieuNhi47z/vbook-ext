load("config.js");

function execute() {
    return Response.success([
        { title: "Mới cập nhật", input: BASE_URL + "/danh-sach?sort=-updated_at", script: "gen.js" },
        { title: "Xem nhiều", input: BASE_URL + "/xem-nhieu", script: "gen.js" },
        { title: "Top ngày", input: BASE_URL + "/xem-nhieu-ngay", script: "gen.js" },
        { title: "Top tuần", input: BASE_URL + "/xem-nhieu-tuan", script: "gen.js" },
        { title: "Top tháng", input: BASE_URL + "/xem-nhieu-thang", script: "gen.js" }
    ]);
}
