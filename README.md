[README.md](https://github.com/user-attachments/files/35505434/README.md)
# WebGIS 失踪人员信息管理及空间可视化系统

一个 WebGIS 课程实验项目，用于在地图上展示失踪人员记录，按姓名查询并定位，以及查看性别和年龄统计。前端使用 ArcGIS Maps SDK for JavaScript、天地图、jQuery 和 ECharts。GeoServer 发布 PostGIS 中的空间数据，Spring Boot 和 MyBatis 提供统计接口，Nginx 统一发布页面并转发请求。

## 功能

- 加载天地图矢量底图、地名注记和 GeoServer WFS 点图层。
- 按完整姓名查询，使用表格展示匹配结果，点击「定位」高亮并缩放到对应点。
- 通过 Ajax 获取性别和年龄分组数据，用 ECharts 绘制饼图。
- 通过本机 Nginx 在同一地址访问页面、地图服务和统计接口。

## 目录结构

| 路径 | 内容 |
| --- | --- |
| `frontend/` | 静态页面、CSS、地图加载、姓名查询和统计图表 |
| `frontend/js/config.example.js` | 天地图令牌配置示例 |
| `backend/` | Spring Boot 项目、MyBatis 映射和 Maven Wrapper |
| `deploy/nginx.conf` | 本地静态发布和反向代理配置 |

## 运行环境

- Java 17，后端使用 Spring Boot 4.0.9 和 MyBatis Spring Boot Starter 4.0.1。
- PostgreSQL + PostGIS、GeoServer 和 Nginx。
- 浏览器能访问 ArcGIS JS 4.34、jQuery 3.6、ECharts 5 的 CDN 以及天地图瓦片服务。
- 自备天地图令牌和本地实验数据。前端直接加载静态文件，可在 Nginx 中运行。

| 服务 | 默认地址 | 用途 |
| --- | --- | --- |
| PostgreSQL | `127.0.0.1:5432/gis_lab` | 存储 `public.szry` |
| GeoServer | `127.0.0.1:8080/geoserver` | 发布 `wyf:szry` |
| Spring Boot | `127.0.0.1:9999` | 性别和年龄统计 |
| Nginx | `127.0.0.1:5500` | 统一访问入口 |

## 本地部署

### 1. 准备数据库和 GeoServer

在 PostgreSQL 中准备启用了 PostGIS 的 `gis_lab` 数据库，将实验数据导入 `public.szry`。代码使用字段 `szry_name`、`szry_gender`、`szsj_miss_age` 和 `szsj_location_text`，地图使用点几何。GeoServer 连接同一数据库，在 `wyf` 工作区发布 `szry`，并提供 **WFS 2.0.0 和 GeoJSON** 输出。实验图层使用 EPSG:4326。

如果数据库地址不同，修改 [application.properties](backend/src/main/resources/application.properties) 中的 JDBC URL。GeoServer 工作区或端口变更时，对应修改 [前端 WFS 地址](frontend/index.js) 和 [Nginx 代理](deploy/nginx.conf)。

### 2. 配置天地图

在仓库根目录运行下面的命令。

```bash
cp frontend/js/config.example.js frontend/js/config.js
```

打开 `frontend/js/config.js`，用自己的令牌替换 `YOUR_TIANDITU_TOKEN`。此文件已加入 `.gitignore`。

### 3. 打包并启动后端

在仓库根目录打开终端，切换到 Java 17 后运行下面的命令。

```bash
cd backend
java -version
export GIS_DB_USER="你的 PostgreSQL 用户名"
printf 'PostgreSQL 密码：'
IFS= read -rs GIS_DB_PASSWORD
printf '\n'
export GIS_DB_PASSWORD

./mvnw -DskipTests package &&
java -jar target/mpgisserver-0.0.1-SNAPSHOT.jar
```

Apple Silicon Mac 使用 Homebrew 的 `openjdk@17` 时，可先将 `JAVA_HOME` 设为 `/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home`，并把 `$JAVA_HOME/bin` 加到 `PATH` 前面。保持后端终端运行。

### 4. 用 Nginx 发布前端

保持 PostgreSQL、GeoServer 和 Spring Boot 运行。另开一个终端，进入仓库根目录，确认 `nginx` 命令可用后运行下面的命令。

```bash
NGINX_DIR="$HOME/webgis-mpgis-runtime"
mkdir -p "$NGINX_DIR/html" "$NGINX_DIR/logs"
cp -R frontend/. "$NGINX_DIR/html/"
cp deploy/nginx.conf "$NGINX_DIR/nginx.conf"

nginx -p "$NGINX_DIR/" -c nginx.conf -t &&
nginx -p "$NGINX_DIR/" -c nginx.conf
```

打开 [http://127.0.0.1:5500/](http://127.0.0.1:5500/)，检查底图、点图层和统计图，再输入本地数据中存在的完整姓名测试查询。修改前端文件后，重新把 `frontend/` 复制到发布目录并刷新页面。

用下面的命令关闭此项目的 Nginx。

```bash
nginx -p "$HOME/webgis-mpgis-runtime/" -c nginx.conf -s quit
```

## 接口验证

以下请求经 Nginx 同源转发。年龄接口的 `breaks` 接收逗号分隔的严格递增整数。

```bash
curl -fsS 'http://127.0.0.1:5500/stat/gender'
curl -fsS 'http://127.0.0.1:5500/stat/age?breaks=3,8,10,12'
curl -fsS 'http://127.0.0.1:5500/geoserver/wyf/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetCapabilities'
```

前两个接口返回 JSON，统计项位于 `result` 数组，每项包含 `name` 和 `value`。第三个请求返回 WFS 能力文档，可搜索 `wyf:szry` 检查图层是否发布。

## 开发调试

- **WebStorm 预览**。用 `http://localhost:63343` 预览时，前端直接请求 GeoServer 的 `8080` 和后端的 `9999`。Spring Boot 已允许该预览来源，GeoServer 也需要为该来源开启 CORS。
- **底图空白**。检查 `config.js` 是否存在、令牌是否有效，以及浏览器能否访问天地图和 ArcGIS CDN。
- **看不到点**。检查 GeoServer 的 `wyf:szry` 是否已发布，以及 WFS 请求是否成功。
- **统计图空白或代理返回 502**。检查 `9999` 后端是否运行，以及 PostgreSQL 连接配置。若 Nginx 启动时提示 `5500` 被占用，先停止占用该端口的旧实例。

实验数据和凭据保存在本机。仓库包含源码、配置示例和部署说明。
