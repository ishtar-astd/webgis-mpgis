(function ($) {
    $.fn.jqTable = function (columns, rows) {
        const header = $("<tr>");
        columns.forEach(column => {
            header.append($("<th>").attr("scope", "col").text(column.label));
        });

        const body = $("<tbody>");
        rows.forEach(row => {
            const tr = $("<tr>");

            columns.forEach(column => {
                const value = column.cell(row);
                const td = $("<td>");

                if (value instanceof HTMLElement) {
                    td.append(value);
                } else {
                    td.text(value ?? "—");
                }

                tr.append(td);
            });

            body.append(tr);
        });

        return this.empty().append(
            $("<table>").attr("aria-label", "姓名查询结果").append(
                $("<thead>").append(header),
                body
            )
        );
    };
})(jQuery);

function bindNameSearch({ view, highlights, Graphic, createQueryLayer }) {
    const form = document.getElementById("search-box");
    const input = document.getElementById("sole-input");
    const panel = document.getElementById("result-content");
    const status = document.getElementById("search-status");
    const table = $("#search-table");
    let activeSearch;

    function resetResults() {
        activeSearch?.abort();
        activeSearch = undefined;
        table.empty();
        highlights.removeAll();
    }

    function showPoints(points) {
        highlights.removeAll();
        if (!points.length) return;

        highlights.addMany(points.map(geometry => new Graphic({
            geometry,
            symbol: {
                type: "simple-marker",
                color: "#d62657",
                size: 10,
                outline: { color: "#ffffff", width: 2 }
            }
        })));

        const target = points.length === 1
            ? { target: points[0], zoom: 13 }
            : points;

        view.goTo(target).catch(error => {
            if (error.name !== "AbortError") {
                console.error("地图定位失败", error);
            }
        });
    }

    function renderResults(features) {
        if (!features.length) {
            status.textContent = "没有找到该姓名的记录";
            return;
        }

        status.textContent = `找到 ${features.length} 条记录`;

        table.jqTable([
            { label: "姓名", cell: row => row.attributes.szry_name },
            { label: "性别", cell: row => row.attributes.szry_gender },
            { label: "年龄", cell: row => row.attributes.szsj_miss_age },
            { label: "失踪地点", cell: row => row.attributes.szsj_location_text },
            {
                label: "地图",
                cell: row => {
                    const button = document.createElement("button");
                    button.type = "button";
                    button.textContent = "定位";
                    button.disabled = !row.geometry;
                    button.addEventListener("click", () => {
                        showPoints([row.geometry]);
                    });
                    return button;
                }
            }
        ], features);

        showPoints(features.map(row => row.geometry).filter(Boolean));
    }

    document.getElementById("clear-search").addEventListener("click", () => {
        resetResults();
        input.value = "";
        panel.style.display = "none";
        input.focus();
    });

    form.addEventListener("submit", async event => {
        event.preventDefault();
        resetResults();
        panel.style.display = "block";

        const name = input.value.trim();
        if (!name) {
            status.textContent = "请输入姓名";
            input.focus();
            return;
        }

        const request = new AbortController();
        activeSearch = request;
        status.textContent = "正在查询…";

        const where = "szry_name = '" + name.replaceAll("'", "''") + "'";
        let szryFeatlayer;

        try {
            szryFeatlayer = await createQueryLayer(where);
            if (request.signal.aborted) return;

            const result = await szryFeatlayer.queryFeatures({
                where,
                outFields: [
                    "szry_name",
                    "szry_gender",
                    "szsj_miss_age",
                    "szsj_location_text"
                ],
                returnGeometry: true
            }, { signal: request.signal });

            if (!request.signal.aborted) {
                renderResults(result.features);
            }
        } catch (error) {
            if (!request.signal.aborted) {
                status.textContent = "查询失败，请确认 GeoServer 已启动";
                console.error("姓名查询失败", error);
            }
        } finally {
            szryFeatlayer?.destroy();
            if (activeSearch === request) activeSearch = undefined;
        }
    });
}