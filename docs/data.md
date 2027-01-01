# Данные и лицензии

**Natural Earth v5.1.2**, публичное достояние ([Terms of Use](https://www.naturalearthdata.com/about/terms-of-use/)). Данные скачаны 31.12.2026 из тегированной версии репозитория [natural-earth-vector](https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson). В проекте компактный преобразованный JSON: координаты округлены до 0.001°, оставлены только необходимые поля. Атрибуция на карте. Исходные данные повторно не распространяются отдельными файлами; исходные ссылки зафиксированы.

| Набор | Количество | Источник |
|---|---:|---|
| Countries 1:110m | 177 объектов | [ne_110m_admin_0_countries.geojson](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_110m_admin_0_countries.geojson) |
| Populated Places Simple 1:110m | 243 города | [ne_110m_populated_places_simple.geojson](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_110m_populated_places_simple.geojson) |
| Rivers and lake centerlines 1:110m | 13 объектов | [ne_110m_rivers_lake_centerlines.geojson](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_110m_rivers_lake_centerlines.geojson) |
| Lakes 1:110m | 24 объектов | [ne_110m_lakes.geojson](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_110m_lakes.geojson) |

NE отображает фактическое разграничение по своей политике, не юридическое признание государств ([Admin 0 countries](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/)). Мелкие государства могут отсутствовать при данном масштабе. POP_EST / GDP_MD — оценки из исходного датасета, не текущие данные 2027. DEM, EEZ, высокодетальные границы, актуальная климатология, месторождения и сетка морских маршрутов пока не используются.

## Вымышленные данные
10 сценарных географических якорей привязаны к реально существующим островам/прибрежным регионам. Размер предлагаемых участков, исходное население, вероятность рисков, плодородность, пресная вода, месторождения, стоимость и юридические сделки **смоделированы для игры**. Координаты портов — приблизительные привязки к реальным портовым городам; расстояния — геодезические приближения. Не являются реальными предложениями, земельным кадастром, ресурсной разведкой или политической рекомендацией.

## Прочие материалы
Исходный код, оформление, игровые тексты, правила и расчётные параметры созданы для SOVEREIGN; нет чужих игровых ассетов, картинок, музыки или кода. Runtime-зависимостей нет. NE public domain не определяет лицензию оригинального кода: в приватном проекте права остаются у владельца; публичная лицензия исходников не назначена без его решения.

## Воспроизведение
Сохранить четыре GeoJSON по ссылкам выше как `ne-countries.geojson`, `ne-places.geojson`, `ne-rivers.geojson`, `ne-lakes.geojson` в один каталог. Из корня проекта: `python3 scripts/prepare-map.py /path/to/data`, затем `npm run build`. Данные уже включены, загрузка для обычного запуска не нужна.

SHA-256 исходных GeoJSON:
~~~
6866c877d39cba9c357620878839b336d569f8c662d3cfab4cb1dbe2d39c977f  ne-countries.geojson
0dbd25c9ad8bd797ddf164b067f563be5c16be2c002254eb594862377963f9dc  ne-places.geojson
55aa4497405afc07cdc931b7fbe062c4d6693ba2a550c0d24899953f5d507c8d  ne-rivers.geojson
eb02ecc86c82004fccbf979058bfabbbd6c2d07968c7844d38eb1c9152d2ffc9  ne-lakes.geojson
~~~

## 0.2.0 — карта Living World
- Natural Earth, Admin 0 Countries, 1:50m, pinned v5.1.2: https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_50m_admin_0_countries.geojson
- Natural Earth terms of use / public domain: https://www.naturalearthdata.com/about/terms-of-use/
- `scripts/prepare-living-map.py` получает локальный исходный GeoJSON (первый аргумент), сохраняет исходные города/реки/озёра 1:110m и подставляет упрощённые 1:50m государства. Площадь оценочная, population/GDP — поля POP_EST/GDP_MD Natural Earth, не текущие данные 2027 г.
- Геометрия слегка упрощена, используется только как игровой контур. Климат, ресурсы, риск, плотность населения участка и портовый потенциал — вычисленные оценки, не реальные растры. OSM или платные карты не используются.
- esbuild (MIT): https://github.com/evanw/esbuild/blob/main/LICENSE.md, только сборка, не внешний сервис. Источники игровых справочников и исходное исследование остаются в предыдущих разделах.

## 0.3.0 — Foundations
- Natural Earth 1:10m Ports v5.1.2: https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_10m_ports.geojson (public domain). 1,081 source features; 1,079 linked to a polity in the game. Generated data/navigation.json using scripts/prepare-navigation.mjs (local source file). Ports are real mapped points, but ownership/nearest port assignment, estimated coast proxies, capacity, land masking, channel costs and maritime routing are game approximations. 38,273 water nodes at 1° resolution with sampled edges; explicit Suez, Panama, Gibraltar, Bab-el-Mandeb, Danish Straits and Malacca transit thresholds. Not navigation-grade. Narrow straits and small islands can be missed; foreign-foreign trade remains aggregated.
- polygon-clipping 0.15.7 (MIT), splaytree (MIT), robust-predicates (Unlicense): licenses in node_modules and packaged distribution.
- Electron 45.8.3 Windows x64 official runtime, MIT plus bundled Chromium third-party notices retained, https://github.com/electron/electron/releases/tag/v45.8.3. Runtime SHA-256 ecd177071a451c969516cc945187ea1c9dcd5c95804c852081e8d36a994c7600.
- No paid API, web hosting or network service required at runtime.

## 0.4.1 — Gameplay & Visual Overhaul
- `assets/menu-harbor.webp`: original project-specific generated harbour illustration, resized and encoded locally, not a screenshot or asset of another game. Used as the main-menu background.
- `assets/harbor-theme.mp3`: original generated instrumental soundtrack commissioned for this project (approximately 75 seconds; locally encoded and faded). No protected melody, commercial recording, third-party music download or paid service is required. Both assets are bundled inside the offline HTML.
- Regional atlas illustrations, building glyphs, icons, textures and interface design: original project code (`src/region-view.mjs`, `src/overhaul.css`). Natural Earth supplies the coarse coastline only. Terrain contours, trees, facility placement for legacy buildings and links are schematic estimates, **not** surveyed topography or actual infrastructure positions. Existing national schedules, macroeconomic data and routes are model estimates.

## 0.6.1
Three.js r170 (MIT), bundled offline. License in runtime distribution and inline HTML. All local meshes generated by project code. Geographic outlines based on Natural Earth. Elevation, vegetation, materials, relative building scale and legacy site positions are stylised, not measured.
