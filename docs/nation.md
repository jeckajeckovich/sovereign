# A Living Nation · 0.7.0 DEV

Незавершённая тестовая ветка. Распакуйте архив целиком и откройте SOVEREIGN.exe. Используйте новую кампанию и резервные копии. Формат сохраняет совместимость чтения 0.6.1, обратный перенос не гарантируется.
Windows 10/11 x64, WebGL 2. WASD, Q/E, правая кнопка мыши, колесо. Выберите объект снизу, щёлкните по земле, R меняет ориентацию, подтвердите и запустите время. Кнопка сетки включает привязку. Выберите готовый дорожный узел для управления связью. Esc возвращает к 2D. FPS открывает синтетические сцены на 10 секунд. Производительность зависит от оборудования.

Development build. Extract the entire ZIP, run SOVEREIGN.exe and start a fresh game. Back up saves first. WASD moves, right drag orbits, wheel zooms. Select a building, click land, rotate with R, confirm and unpause. Use the grid toggle for snapping. Select a completed road node to close or upgrade its link. Esc returns to Canvas. FPS opens synthetic 10-second tests. Terrain and legacy layouts are procedural.

Incomplete: starter facilities may share depot space, local routes cover recipe processors and construction only. New shipments respect road closures, committed loads keep their dispatched paths. No bridges, zoning, sewer or refuse systems yet. Trade and saves use the existing 2D panels. Tutorial covers the first construction steps. No release or hardware performance guarantee.

## Протокол проверки

Игровые прогоны через Playwright в промежуточных сборках до окончательного переноса стартовых складов. Запись из Тасмании 312 секунд, без ускорения, без звука, без аппаратного GPU. Это демонстрация разработки, не эталон для сравнения железа. Цвет почвы Тасмании затем скорректирован. Для сцен 100/500/1000 (1280×720, SwiftShader, параллельная запись другой сессии) 1.8/2.0/1.0 FPS. Городская сцена с шаблонными домами остаётся условной.

* Тасмания. Дорога, жильё, ферма, лесопилка и насосы. Проект порта отклонён из-за нехватки оборудования. После загрузки в августе 2034 года 2405 человек, $4409978, вода 76%, питание и электричество 0%.
* Сааремаа. Ферма и вода, поставка досок 14.966 т. За годы 1–3 население 11012, 11083, 11152, казна $4775220 → $4544299.
* Панама. Дорога и лесопилка, поставка досок 14.968 т. За годы 1–3 население 13092, 13177, 13260, казна $4753011 → $4573233.

Финальная проверка движка, seed 1, Тасмания. Запуск из корня через node scripts/check-town.mjs или node docs/nation/compare.mjs с необязательным флагом --farm. Скрипт перезапишет соответствующее тестовое сохранение в docs/nation. Распакуйте .gz перед импортом. Оба варианта начинают с заказа 25 т оборудования, на шестом месяце строят водоснабжение и солнечную станцию. Через 120 месяцев без дополнительной фермы 2639 человек, с ней 2765. Первый провал питания без фермы на 105-м месяце. При бездействии 1842 жителя против 1738 в 0.6.1. Самостоятельный долгосрочный рост частной экономики не подтверждён.
