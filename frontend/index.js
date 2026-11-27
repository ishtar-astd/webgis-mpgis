$(document).ready(function () {
    showGenderStat("StatTab-t1");

    setTimeout(function () {
        showAgeStat("StatTab-b1");
    }, 1000);
});

const TDT_KEY = window.WEBGIS_CONFIG?.tiandituKey || "";

const WFS_URL = new URL(
    "/geoserver/wyf/ows",
    location.port === "5500" ? location.origin : "http://localhost:8080"
).href;

const WFS_NAME = "szry";

function tileUrl(layerName){
    return "https://t0.tianditu.gov.cn/" + layerName + "_w/wmts" +
        "?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0" +
        "&LAYER=" + layerName +
        "&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles" +
        "&TILEMATRIX={level}&TILEROW={row}&TILECOL={col}" +
        "&tk=" + TDT_KEY;
}

require([
    "esri/Map",
    "esri/views/MapView",
    "esri/layers/WebTileLayer",
    "esri/layers/WFSLayer",
    "esri/layers/ogc/wfsUtils",
    "esri/layers/GraphicsLayer",
    "esri/Graphic"
], function (Map, MapView, WebTileLayer, WFSLayer, wfsUtils, GraphicsLayer, Graphic) {

    const baseLayer = new WebTileLayer({
        urlTemplate: tileUrl("vec"),
        title: "天地图矢量底图",
        copyright: "天地图"
    });

    const labelLayer = new WebTileLayer({
        urlTemplate: tileUrl("cva"),
        title: "天地图地名注记",
        copyright: "天地图"
    });

    const map = new Map({
        basemap: {
            baseLayers: [baseLayer, labelLayer]
        }
    });

    const view = new MapView({
        container: "map",
        map: map,
        center: [110, 34],
        zoom: 4
    });

    const highlights = new GraphicsLayer({
        title: "姓名查询结果"
    });
    map.add(highlights);

    let layerInfoRequest;

    function getPeopleLayerInfo() {
        if (!layerInfoRequest) {
            layerInfoRequest = wfsUtils.getCapabilities(WFS_URL)
                .then(capabilities => wfsUtils.getWFSLayerInfo(capabilities, WFS_NAME))
                .catch(error => {
                    layerInfoRequest = undefined;
                    throw error;
                });
        }
        return layerInfoRequest;
    }

    bindNameSearch({
        view,
        highlights,
        Graphic,
        createQueryLayer: async where => {
            const info = await getPeopleLayerInfo();

            return WFSLayer.fromWFSLayerInfo({
                ...info,
                customParameters: { CQL_FILTER: where }
            });
        }
    });

    getPeopleLayerInfo().then(async info => {
        const peopleLayer = WFSLayer.fromWFSLayerInfo(info);
        peopleLayer.title = "失踪人员";
        map.add(peopleLayer, 0);
        await peopleLayer.load();
        console.log("失踪人员图层加载成功");
    }).catch(error => {
        console.error("失踪人员图层加载失败", error);
        });
    });
