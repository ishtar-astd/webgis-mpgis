const STAT_BASE = location.port === "5500"
    ? "/stat"
    : "http://localhost:9999/stat";

function showGenderStat(id){
    $.get(`${STAT_BASE}/gender`, function (response) {
        dataJson = response.result;
        let title = "性别比";
        let options = buildPieOptions(dataJson,title);
        fillCharts(id, options);
    });
}

function showAgeStat(id){
    $.get(`${STAT_BASE}/age?breaks=3,8,10,12`, function (response) {
        dataJson = response.result;
        let title = "年龄比";
        let options = buildPieOptions(dataJson,title);
        fillCharts(id, options);
    });
}

function buildPieOptions(dataJson,title){
    option = {
        title:{
            text: title,
            left: 'center'
        },
        tooltip: {
            trigger: 'item'
        },
        series: [{
            name:"失踪人数",
            type:'pie',
            data:dataJson,
            radius:'50%',
            emphasis:{
                itemStyle:{
                    shadowBlur:10,
                    shadowOffsetX:0,
                    shadowColor:'rgba(0, 0, 0, 0.5)'
                }
            }
        }]
    };
    return option;
}

function fillCharts(id, options){
    var myChart = echarts.init(document.getElementById(id));
    myChart.setOption(options);
}