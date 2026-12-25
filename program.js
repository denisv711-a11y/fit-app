/* Данные программы и чистая логика: прогрессия, e1ПМ, статистика. Без DOM.
   Программа 11.10 (PID 3): три дня A-B-C, всё тело + акцент дня, сборка по r26/r27 (частота 2–3×/нед на мышцу, 7–10 подходов/нед на группу,
   прогрессия как у Nuckols/GZCLP). Запрет Дениса: присед со штангой, становая, жим стоя, выпады, гакк — колени/поясница.
   Ниже — история: PID 2 была Greg Nuckols Beginner Program, вариант Strength (Boostcamp, сверка — research/r17-nuckols-verify.md):
   четыре тренировки A-B-C по кругу, 3 раза в неделю; в каждом упражнении 3 подхода со своим диапазоном повторов
   и своим весом. Денис 10.10: без тяг с пола и приседа со штангой — «где я могу потянуть». Замены автора (поле alternatives в данных
   программы): присед -> гакк-присед, тяга в наклоне -> тяга гантелей с упором грудью, Good Morning -> гиперэкстензия. Становая: у автора
   замены без штанги нет — стоят сгибания ног в тренажёре (выбор наш). У сгибаний и гиперэкстензии диапазоны изоляции (тоже наше). */
const Fit = (() => {
  const PID = 3; // метка программы в записи тренировки: круг A-B-C считается только по ним
  /* v117 (Денис 10.11: «добавь стандартные тренировки: грудь+бицепс, спина+трицепс, ноги+плечи… иногда 2 дня подряд»): два режима.
     FULL — всё тело A-B-C, SPLIT — три дня по мышцам 1-2-3 (ключи S1-S3). В сохранённой программе лежат оба, ORDER — дни активного режима
     (один и тот же массив, меняется setMode): круг, «Сегодня», объём недели и замены идут по нему. Таблицы по упражнениям (CAT, MAIN, проверка
     раскладки, перенос весов) — по ALL. */
  const rr = (r) => (!r ? '—' : r[0] === r[1] ? String(r[0]) : r[0] + '–' + r[1]); // v119: «10–10» → «10»
  const FULL = ['A', 'B', 'C'], SPLIT = ['S1', 'S2', 'S3'], HOME = ['H1', 'H2', 'H3'], ALL = [...FULL, ...SPLIT, ...HOME];
  const ORDER = FULL.slice(); // версия 57: всё тело 3× (раньше, версия 56, — раздельные дни A грудь+бицепс, B ноги+плечи, C спина+трицепс)
  const LAYOUT = 57; // флаг раскладки в данных (S.lay): телефон с меньшим числом переносится через split
  // диапазоны по подходам: c — базовые, i — изоляция
  const RANGES = { c: [[5, 8], [5, 8], [5, 8]], i: [[8, 12], [8, 12], [8, 12]], // 20.10 Денис: «лесенка — полная херня» → прямые подходы одним весом и одним диапазоном (Nippard r39-nippard.md:38; ACSM 2009 8–12)
    w: [[10, 20], [10, 20], [10, 20]] }; // w (версия 57): предплечья и пресс — 10–20 повторов (Nippard, предплечья 10–20; research/r40-abs.md, пресс 10–20)
  // ex: [id, имя, диапазоны, шаг кг, отдых с, свой вес?]. Шаг — «5–10 lbs» автора: 2,5 кг, ноги и тяги с пола 5 кг.
  // Отдых у автора «от 1 до 5 минут, сколько нужно»; здесь старт таймера: база 2,5–3 мин, изоляция 1,5 мин.
  /* Версия 57 (Денис 15.10 одобрил): всё тело 3× в неделю, большой акцент на руки и предплечья. Раскладка — research/r39-ИТОГ.md, r40-arms.md, r40-abs.md
     (tools/v57_sheet.py, PLAN). Порядок в тренировке = порядок строк: большие мышцы, ноги, руки, предплечья последними (хват для тяг). Подходов в неделю
     (главная мышца 1, вторая 0,5): грудь 10, спина 10, квадрицепс 10, задняя сторона бедра 7, бицепс 14 прямых (+ от тяг), трицепс 12, предплечья 10
     (Nuckols 10–12, RP MAV 8–24), пресс 2×3. Повторы 10–20 («w») — предплечья (Nippard) и пресс (r40-abs). Седьмое поле — подходов, если не 3.
     Версия 98 (Денис 22.10: «акцент на предплечье прям сильно»): предплечья 10 → 26 в неделю — приоритет RP (MAV*P 24–30, 3–6 сессий в неделю,
     research/r40-arms.md:61); Nippard — минимум сгибание + разгибание запястья, 2–3 упражнения за тренировку (r40-arms.md:65). Каждый день сгибание и
     разгибание: A 4+4, B 4+4, C обратные сгибания 4 + 3+3. Суперсетом не ставим: пары на одну мышцу — меньше объёма (SS ниже).
     Один и тот же id в нескольких днях (жим ногами A/C, махи в стороны A/B/C, трицепс с гантелью A/C) — вес каждый день берётся по id (split/migrate). */
  const RAW = {
    A: [ // грудь, спина, ноги, руки, предплечья, пресс
      ['chestpress', 'Жим в тренажёре от груди', 'c', 2.5, 150, 0, 4],
      ['latpull', 'Тяга верхнего блока', 'c', 2.5, 150, 0, 4],
      ['legpress', 'Жим ногами', 'c', 5, 180],
      ['seatcurl', 'Сгибания ног сидя в тренажёре', 'i', 2.5, 90],
      ['glutemach', 'Ягодичный мост в тренажёре', 'i', 5, 120], // v116: «всё в тренажёрах»; v115 (Денис 24.10 «мост и икры»): ягодицы 1,5 → 9,5 в неделю, RP MEV 6–8 (research/r39-rp.md:24)
      ['cablelat', 'Махи в стороны на блоке', 'i', 1, 90],
      ['dbcurl', 'Сгибания на бицепс с гантелями', 'i', 2.5, 90, 0, 5],
      ['dbtri', 'Разгибания на трицепс с гантелью', 'i', 2.5, 90, 0, 4],
      ['wristcurl', 'Сгибания запястий с гантелями сидя', 'w', 1, 90, 0, 4], // ладони вверх
      ['revwrist', 'Разгибания запястий с гантелями сидя', 'w', 1, 90, 0, 4], // версия 98: предплечья в приоритете
      ['floorcrunch', 'Скручивания на полу', 'w', 2.5, 90, 1],
    ],
    B: [
      ['decpress', 'Жим вниз в тренажёре (decline)', 'i', 2.5, 120], // v120: был «Наклонный жим» — наклонного у Дениса нет (10.11), 20.10 он делал тут decline
      ['leverrow', 'Тяга с упором грудью в тренажёре', 'c', 2.5, 150], // вес — на одну руку
      ['legext', 'Разгибания ног в тренажёре', 'i', 2.5, 90],
      ['legcurl', 'Сгибания ног в тренажёре', 'i', 2.5, 90, 0, 4],
      ['glutemach', 'Ягодичный мост в тренажёре', 'i', 5, 120], // v115: мост 2 дня — RP по ягодицам 2–5 сессий в неделю
      ['cablelat', 'Махи в стороны на блоке', 'i', 1, 90],
      ['cablecurl', 'Сгибания на бицепс на блоке', 'i', 2.5, 90, 0, 5],
      ['pushdown', 'Разгибания на блоке', 'i', 2.5, 90, 0, 4],
      ['revwrist', 'Разгибания запястий с гантелями сидя', 'w', 1, 90, 0, 4], // ладони вниз
      ['wristcurl', 'Сгибания запястий с гантелями сидя', 'w', 1, 90, 0, 4], // версия 98
      ['calf', 'Икры в тренажёре', 'i', 5, 90],
      ['revfly', 'Обратные разведения в тренажёре', 'i', 2.5, 90, 0, 4], // задняя дельта; v115: 3 → 4 — норма RP MEV 0–4 (r39-rp.md:18)
    ],
    C: [
      ['shpress', 'Жим на плечи в тренажёре', 'c', 2.5, 150],
      ['cablefly', 'Сведения рук на блоках', 'i', 2.5, 90],
      ['leverpull', 'Тяга сверху в рычажном тренажёре', 'i', 2.5, 120], // Денис 15.10: Т5 = Life Fitness Insignia Dual Axis Pulldown, грузоблок — вес общий по стопке
      ['legpress', 'Жим ногами', 'c', 5, 180, 0, 4],
      ['calf', 'Икры в тренажёре', 'i', 5, 90], // v115: икры 3 → 6 в неделю, RP MEV 4–6 (r39-rp.md:25)
      ['cablelat', 'Махи в стороны на блоке', 'i', 1, 90],
      ['hammer', 'Молотки', 'i', 2.5, 90, 0, 4],
      ['dbtri', 'Разгибания на трицепс с гантелью', 'i', 2.5, 90, 0, 4],
      ['revcurl', 'Сгибания рук обратным хватом', 'w', 2.5, 90, 0, 4], // штанга, хват сверху
      ['wristcurl', 'Сгибания запястий с гантелями сидя', 'w', 1, 90], // версия 98
      ['revwrist', 'Разгибания запястий с гантелями сидя', 'w', 1, 90], // версия 98
      ['legraise', 'Подъёмы ног в висе', 'w', 0, 90, 1],
    ],
    /* v117: дни по мышцам — Shaun's 3 Day (Shaun McEwan, Muscle & Strength; Boostcamp boostcamp.app/users/QhdurZ-shauns-3day, неделя 1;
       research/r-split-117/ПРОГРАММЫ.md). Порядок дней, упражнений и подходы×повторы — автора (восьмое поле — повторы [от, до]). Замены только
       по правилам Дениса: присед/становая запрещены (колени/поясница), грудь/спина/плечи/ноги — тренажёры и блоки (v116). Отдых у автора
       не указан — наш по упражнению (Nuckols «1–5 мин»). */
    S1: [ // день 1: грудь + бицепс
      // v119 (Денис 10.11 «наклонный — у меня нету, я же говорил»; 20.10 «первое» было DECLINE, IMG_0458): Incline Bench Press (Smith) 4×10 убран — грудь 14 → 10 в неделю, норма 10–20 (Schoenfeld 2017), RP MAV 6–16 (r39-rp.md:15)
      // v120 (Денис 10.11 «жим от скамьи обычный, что ты не добавил»; штангу жал 13.10 — памятка 47,5 на 3–5): Bench Press (Barbell) 4×10 — как у автора.
      // Наклонного тренажёра нет → на место Incline Bench Press (Smith) 4×10 жим в тренажёре 4×10. Грудь 10 → 14 в неделю, как у автора (норма 10–20, Schoenfeld 2017).
      ['bench', 'Жим лёжа', 'c', 2.5, 180, 0, 4, [10, 10]], // Bench Press (Barbell) 4×10
      ['chestpress', 'Жим в тренажёре от груди', 'c', 2.5, 150, 0, 4, [10, 10]], // Incline Bench Press (Smith) 4×10 — наклонного нет
      ['decpress', 'Жим вниз в тренажёре (decline)', 'i', 2.5, 120, 0, 3, [10, 10]], // Dip 3×10 → низ груди, тренажёр зала Дениса
      ['pecdeck', 'Сведения в тренажёре «бабочка»', 'i', 2.5, 90, 0, 3, [12, 12]], // Pec Deck 3×12
      ['cablecurl', 'Сгибания на бицепс на блоке', 'i', 2.5, 90, 0, 3, [10, 10]], // Bicep Curl (EZ Bar) 3×10
      ['dbcurl', 'Сгибания на бицепс с гантелями', 'i', 2.5, 90, 0, 3, [10, 10]], // Concentration Curl 3×10
      ['revcurl', 'Сгибания рук обратным хватом', 'w', 2.5, 90, 0, 3, [12, 12]], // Reverse Bicep Curl (EZ Bar) 3×12
      ['floorcrunch', 'Скручивания на полу', 'w', 2.5, 90, 1], // v118 (10.11): у автора нет — по RP добавлено: пресс прямой работой (ab-hypertrophy-training-tips, r39-rp.md:26, r40-abs.md:7), предплечья 1 упражнение за сессию, 2–3 разных в неделю (RP Forearm Guide, r40-arms.md:61); строки как в «всё тело»
    ],
    S2: [ // день 2: ноги + плечи
      ['legpress', 'Жим ногами', 'c', 5, 180, 0, 5, [10, 10]], // Squat (Barbell) 5×10 — присед запрещён → жим ногами
      ['legext', 'Разгибания ног в тренажёре', 'i', 2.5, 90, 0, 4, [10, 10]], // Leg Press 4×10 — жим уже стоит первым → разгибания (замена жима в нашем списке)
      ['legcurl', 'Сгибания ног в тренажёре', 'i', 2.5, 90, 0, 4, [8, 8]], // Stiff Leg Deadlift 4×8 — становая запрещена → сгибания ног
      ['seatcalf', 'Икры сидя', 'i', 5, 90, 0, 3, [12, 12]], // Seated Calf Raise 3×12
      ['cablekick', 'Отведение ноги назад на блоке', 'i', 2.5, 90, 0, 3, [10, 10]], // Glute Kickback (Cable) 3×10
      ['shpress', 'Жим на плечи в тренажёре', 'c', 2.5, 150, 0, 4, [10, 10]], // Seated Shoulder Press (DB) 4×10 → тренажёр
      ['cablelat', 'Махи в стороны на блоке', 'i', 1, 90, 0, 3, [10, 10]], // Lateral Raise (DB) 3×10 → блок
      ['revfly', 'Обратные разведения в тренажёре', 'i', 2.5, 90, 0, 3, [10, 10]], // Rear Delt Fly (Cable) 3×10 → тот же мах в тренажёре
      ['cableshrug', 'Шраги на нижнем блоке', 'i', 2.5, 90, 0, 4, [10, 10]], // Shrug (DB) 4×10 → блок
      ['wristcurl', 'Сгибания запястий с гантелями сидя', 'w', 1, 90, 0, 4], // v118: предплечья, см. S1
    ],
    S3: [ // день 3: спина + трицепс
      ['leverpull', 'Тяга сверху в рычажном тренажёре', 'i', 2.5, 120, 0, 4, [8, 12]], // Wide Grip Pull-Up 4×8–12 → рычажная тяга сверху
      ['latpull', 'Тяга верхнего блока', 'c', 2.5, 150, 0, 4, [10, 10]], // Lat Pulldown 4×10
      ['leverrow', 'Тяга с упором грудью в тренажёре', 'c', 2.5, 150, 0, 4, [10, 10]], // Single Arm Row (DB) 4×10 → тренажёр, вес на одну руку
      ['seatrow', 'Тяга сидя в тренажёре', 'i', 2.5, 120, 0, 4, [10, 10]], // T-Bar Row 4×10 → тяга сидя
      ['skull', 'Разгибания лёжа с EZ-грифом', 'i', 2.5, 90, 0, 3, [10, 10]], // Lying Tricep Extension (Barbell) 3×10
      ['pushdown', 'Разгибания на блоке', 'i', 2.5, 90, 0, 3, [12, 12]], // Tricep Rope Push Down 3×12
      ['ropeover', 'Разгибания из-за головы на блоке', 'i', 2.5, 90, 0, 3, [12, 12]], // у автора Single Arm Tricep Extension (Cable) 3×12; v130 (Денис 13.11: «тут надо замену») — тот же блок, рука над головой: Maeo 2023 (PMID 35819335) +19,9 % трицепса против +13,9 % у разгибаний вниз
      ['revwrist', 'Разгибания запястий с гантелями сидя', 'w', 1, 90, 0, 4], // v118: предплечья, см. S1
      ['legraise', 'Подъёмы ног в висе', 'w', 0, 90, 1], // v118: пресс, см. S1
    ],
    /* v159: домашняя программа 3 дня (гантели до 20 кг + регулируемая скамья + свой вес).
       Всё тело с акцентами (Д1 грудь+руки, Д2 ноги+плечи, Д3 спина+руки/предплечья), бережёт поясницу и колени, 100% упражнений с цветными фото в app/tech/. */
    H1: [ // Дома 1: грудь и руки
      ['incdbbench', 'Жим гантелей на наклонной', 'c', 2.5, 120, 0, 4],
      ['pushup', 'Отжимания от пола', 'w', 0, 90, 1, 3, [10, 15]],
      ['dbrow', 'Тяга гантели одной рукой с упором в скамью', 'c', 2.5, 120, 0, 3],
      ['glutebridge', 'Ягодичный мостик с гантелью', 'i', 2.5, 90, 0, 3, [12, 15]],
      ['inccurl', 'Сгибания на бицепс на наклонной скамье', 'i', 2.5, 90, 0, 4],
      ['dbover2', 'Французский жим гантелью двумя руками сидя', 'i', 2.5, 90, 0, 4],
      ['wcbench', 'Сгибания кистей с гантелями на скамье', 'w', 1, 60, 0, 3],
    ],
    H2: [ // Дома 2: ноги и плечи
      ['splitsq', 'Сплит-присед с гантелями', 'c', 2.5, 120, 0, 3],
      ['stepup', 'Зашагивания на скамью с гантелями', 'i', 2.5, 90, 0, 3, [10, 12]],
      ['dbpress', 'Жим гантелей сидя', 'c', 2.5, 120, 0, 4],
      ['seatlat', 'Махи гантелями в стороны сидя', 'i', 1, 90, 0, 4, [12, 15]],
      ['reardbsit', 'Разведения на заднюю дельту сидя', 'i', 1, 90, 0, 3, [12, 15]],
      ['dbcurl', 'Сгибания на бицепс с гантелями', 'i', 2.5, 90, 0, 3],
      ['floorcrunch', 'Скручивания на полу', 'w', 0, 60, 1, 3],
    ],
    H3: [ // Дома 3: спина, руки и предплечья
      ['csrow', 'Тяга гантелей с упором грудью', 'c', 2.5, 120, 0, 4],
      ['pullover', 'Пуловер с гантелью лёжа', 'i', 2.5, 90, 0, 3, [10, 15]],
      ['dbfly', 'Разводка гантелей лёжа', 'i', 2.5, 90, 0, 3, [10, 15]],
      ['benchdip', 'Обратные отжимания от скамьи', 'w', 0, 90, 1, 3, [10, 15]],
      ['inchammer', 'Молотки на наклонной скамье', 'i', 2.5, 90, 0, 4],
      ['dbtri', 'Разгибания на трицепс с гантелью', 'i', 2.5, 90, 0, 3],
      ['rwbench', 'Разгибания кистей с гантелями на скамье', 'w', 1, 60, 0, 3],
    ],
  };

  /* карта 3.12 (Денис 13.10: «взял одну базу и на всех натягиваешь, под каждое упражнение своя методика»): диапазон — по упражнению,
     а не только по слоту. Лесенка автора 3–5 / 5–8 / 8–10 остаётся у штанги и подтягиваний; тренажёры, блоки и гантели в «тяжёлом» слоте
     идут 8–10 / 10–12 / 12–15. Nuckols (strongerbyscience.com/hypertrophy-range-fact-fiction): «low reps on machines just seems silly»,
     тяги 8–15, «Dumbbell pressing of all sorts: Sets of 8-15», подтягивания 5–10; RP (back-training-tips-hypertrophy): тяги вниз и машинные
     тяги 10–30; ACSM 2009 новичку и вернувшемуся после перерыва: 8–12. Сверка — research/r36. Буквы 'c'/'i' в RAW не трогаем:
     по ним считаются главные упражнения (MAIN), цель и проверка силы. */
  const SLOT_KIND = {}; ALL.forEach((d) => { SLOT_KIND[d] = {}; RAW[d].forEach((e) => { SLOT_KIND[d][e[0]] = e[2]; }); });
  const REPS = {}; ALL.forEach((d) => { REPS[d] = {}; RAW[d].forEach((e) => { if (e[7]) REPS[d][e[0]] = e[7]; }); }); // v117: повторы автора дня
  const isHeavy = (id) => EQ[id] === 'b' || id === 'pullup';
  const rkind = (id, sk) => (sk === 'c' && !isHeavy(id) ? 'i' : sk);
  // диапазоны упражнения id в слоте slot дня day; n — сколько подходов уже стоит (4-й добавляется по факту, повторяет последний)
  const rangesFor = (day, slot, id, n = 3) => { const r = (REPS[day] || {})[slot]; if (r) return Array.from({ length: Math.max(n, 3) }, () => r.slice()); const b = RANGES[rkind(id, (SLOT_KIND[day] || {})[slot] || 'i')]; return Array.from({ length: Math.max(n, b.length) }, (_, i) => b[Math.min(i, b.length - 1)].slice()); };
  const round25 = (x) => Math.round(x / 2.5) * 2.5;
  // следующий подход «примерно на 10 % легче» (заметка автора к неделе 1); до 20 кг округляем до 1 кг, дальше до 2,5
  const stepDown = (kg) => { const x = kg * 0.9; return x >= 20 ? round25(x) : Math.round(x); };

  // kgs — вес каждого подхода; null — «подбери» на первой тренировке; свой вес — 0 (в поле пишется добавочный)
  const mkEx = (d, [id, name, r, incKg, restSec, bw, n = 3]) => { const ranges = rangesFor(d, id, id, n); return { id, name, ranges, incKg, group: id, restSec, bw: !!bw, kgs: ranges.map(() => (bw ? 0 : null)) }; };
  function buildProgram() {
    const p = {};
    for (const d of ALL) p[d] = RAW[d].map((row) => mkEx(d, row));
    return p;
  }
  /* карта 2.10: упражнения, дописанные в конец дня (руки в дне B), доезжают в сохранённую программу добавкой — то, что уже стоит, не трогаем
     (замены, веса, порядок). Вес берём у этого же упражнения из другого дня, если повторы те же, иначе «подбери». Повторно — без изменений. */
  /* версия 54 (Денис 14.10: «такое ощущение, что ты напихал рандомно… перепроверь, что ставил чётко по дням»). Добавки дописывались в конец дня, и в днях A и C
     мышцы шли вперемешку: в дне A тяга сидя стояла после бицепса, грудь и спина были разорваны руками. SEQ — порядок в тренировке и на экране: сначала большие
     мышцы блоком (грудь, спина), потом ноги, плечи, руки в конце — «large muscle group before small, multiple-joint before single-joint» (ACSM 2009, PMID 19204579).
     Ключ — слот. Сохранённая программа и RAW остаются в порядке добавления: isCurrent сверяет их по местам, arms дописывает в конец. День B уже шёл так. */
  const SEQ = {}; // версия 56: RAW уже стоит в порядке тренировки
  function seq(day, list) {
    const o = SEQ[day]; if (!o) return list.slice();
    const at = (e) => { const i = o.indexOf(e.slot || e.id); return i < 0 ? o.length : i; };
    return list.map((e, i) => [e, i]).sort((a, b) => at(a[0]) - at(b[0]) || a[1] - b[1]).map((x) => x[0]);
  }
  const BASE_N = Object.fromEntries(ALL.map((d) => [d, RAW[d].length])); // версия 57: добавок нет — программа та же, только если дни совпадают целиком
  function arms(prog) {
    const p = { ...prog }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    for (const d of ALL) for (let i = (prog[d] || []).length; i < RAW[d].length; i++) {
      const e = mkEx(d, RAW[d][i]), twin = ALL.flatMap((x) => prog[x] || []).find((x) => x.id === e.id && same(x.ranges, e.ranges) && x.kgs.some((k) => k != null)); // версия 54: и у того, что стоит заменой (тяга сидя в дне C)
      if (twin) e.kgs = twin.kgs.slice();
      if (p[d] === prog[d]) p[d] = prog[d].slice();
      p[d].push(e);
    }
    return p;
  }
  const isCurrent = (prog) => !!(prog && ALL.every((d) => Array.isArray(prog[d]) && prog[d].length >= BASE_N[d] && prog[d].length <= RAW[d].length && prog[d].every((e, i) => e.ranges && e.kgs && (e.id === RAW[d][i][0] || e.slot === RAW[d][i][0]))));
  // прежний состав -> текущий: веса упражнений, которые остались, переезжают по id; из совсем старой A/B — в упражнение
  // с тем же названием (первый подход, дальше −10 %); у новых упражнений вес «подбери»
  function migrate(old) {
    const p = buildProgram(), was = {}, kept = {}, inDay = {}, has = (kgs) => kgs && kgs.some((k) => k != null);
    for (const d in old || {}) for (const e of old[d] || []) { if (e && Array.isArray(e.kgs)) { if (has(e.kgs) || !kept[e.id]) kept[e.id] = e.kgs; if (has(e.kgs)) inDay[d + ':' + e.id] = e.kgs; } else if (e && e.kg > 0) was[e.name] = e.kg; } // версия 56: пустой вес из другого дня не затирает записанный
    for (const d of ALL) for (const e of p[d]) {
      const k = inDay[d + ':' + e.id] || kept[e.id] || (e.id === 'decpress' ? kept.incmach : null); // v120: «наклонный» 20.10 = decline // упражнение в двух днях (сгибания ног B×4 и C×3) — вес своего дня, нет — из другого
      if (has(k)) e.kgs = e.kgs.map((_, i) => k[Math.min(i, k.length - 1)]); // подходов стало больше — лишний с весом последнего, как addSet
      else if (was[e.name]) { const w = was[e.name], ks = [w, w, w]; e.kgs = e.kgs.map((_, i) => ks[Math.min(i, 2)]); }
    }
    // версия 98: замена (slot) остаётся заменой — раньше перенос возвращал исходное упражнение и терял вес замены (махи в дне B у Дениса)
    for (const d of ALL) for (const o of (old || {})[d] || []) {
      if (!o || !o.slot || !Array.isArray(o.kgs) || !CAT[o.id]) continue;
      if (!(ALT[o.slot] || '').split(' ').includes(o.id)) continue; // v115: замены, которой больше нет в списке слота (разгибания ног вместо жима ногами), — назад к упражнению программы
      const i = p[d].findIndex((e) => e.id === o.slot); if (i < 0) continue;
      const n = p[d][i].kgs.length, ranges = rangesFor(d, o.slot, o.id, n);
      p[d][i] = { ...o, ranges, restSec: p[d][i].restSec, kgs: ranges.map((_, j) => o.kgs[Math.min(j, o.kgs.length - 1)]) };
    }
    return p;
  }
  /* версия 56: что Денис сделал во вторник 13.10 (день C) — его слова: вес × повторы и как далось. Где после переноса вес «подбери», ставим расчёт
     кнопки «Подобрать вес» (startKg). Как далось → кнопка «Сколько ещё мог сделать»: «легко» — «ещё 3 и больше», «средне», «выше среднего» и без оценки — «ещё 1–2».
     Вес у тяг в рычажных тренажёрах — на одну руку. Бицепс стоя гантелями 10 кг — это dbcurl (в дне A). Вес, который уже стоит, не трогаем. */
  const TUE = { latpull: [40, 10, 1], leverrow: [15, 10, 3], leverpull: [20, 10, 1], dbcurl: [10, 10, 1], legcurl: [35, 8, 1], dbtri: [14, 10, 3], pushdown: [30, 10, 1], revfly: [20, 12, 1] };
  function split(old, keep) {
    const p = migrate(old);
    for (const d of ALL) p[d] = p[d].map((e) => { const t = TUE[e.id]; if (!t || e.kgs.some((k) => k != null)) return e; const r = startKg(e, t[0], t[1], t[2], keep); return r ? { ...e, kgs: r.kgs } : e; });
    return p;
  }
  const rangeOf = (ex, i) => ex.ranges[Math.min(i, ex.ranges.length - 1)];

  /* v140+v143: Динамическая двойная прогрессия (Dynamic Double Progression, Nippard/RP):
     когда выполнены все плановые подходы, каждый подход, дошедший до верха диапазона (reps >= max), на следующей тренировке получает +incKg,
     а остальные подходы остаются на прежнем весе, пока не догонят.
     При неполном плане (!full): на первой тренировке (все kgs == null) фиксируем maxKg; при keep=true сохраняем поштучные ex.kgs
     (поднимая лишь если пользователь сам взял больше); при keep=false обновляем только выполненные индексы, не затирая остальные. */
  const canDoubleStep = (kg, inc) => inc > 0 && inc <= 2.5 && kg > 0 && (2 * inc) / kg <= 0.2;
  const stepUp = (kg, inc, rir) => (rir != null && rir >= 3 && canDoubleStep(kg, inc) ? kg + 2 * inc : kg + inc);

  function progress(ex, done, keep) {
    const ok = done.filter((s) => s && s.kg != null); if (!ok.length) return { ...ex, kgs: ex.kgs.slice() };
    // v146: режим Myo-reps — если упражнение выполнено серией 'm' (без обычных подходов), прогрессия считается по активационному (первому) m-подходу
    const hasMyo = ok.some((s) => s.t === 'm'), hasStd = ok.some((s) => s.t !== 'm' && s.t !== 'w' && s.t !== 'd');
    if (hasMyo && !hasStd) {
      const act = ok.find((s) => s.t === 'm');
      const r0 = (ex.ranges && ex.ranges[0]) || [8, 12], rir = act.rir != null ? +act.rir : null;
      const cur0 = ex.kgs.find((k) => k != null);
      let n = act.kg;
      if (ex.incKg > 0 && act.reps >= r0[1]) n = stepUp(act.kg, ex.incKg, rir);
      else if (rir === 0 && act.reps < r0[0] && cur0 != null && n < cur0) n = cur0;
      if (keep && cur0 != null && n < cur0) n = cur0;
      return { ...ex, kgs: ex.kgs.map((cur) => (keep && cur != null && n < cur ? cur : n)) };
    }
    if (hasStd && hasMyo) done = done.filter((s, j) => !isMyoMini(done, j));
    const okStd = done.filter((s) => s && s.kg != null);
    const maxKg = Math.max(...okStd.map((s) => s.kg));
    const full = done.length >= ex.ranges.length && ex.ranges.every((_, i) => done[i] && done[i].kg != null);
    if (!full) {
      if (ex.kgs.every((k) => k == null)) return { ...ex, kgs: ex.kgs.map(() => maxKg) };
      const kgs = ex.kgs.map((cur, i) => {
        const s = done[i];
        if (keep) {
          if (cur == null) return maxKg;
          return s && s.kg != null && s.kg > cur ? s.kg : cur;
        }
        return s && s.kg != null ? s.kg : (cur != null ? cur : maxKg);
      });
      return { ...ex, kgs };
    }
    const kgs = ex.ranges.map((r, i) => {
      const s = done[i], cur = ex.kgs[Math.min(i, ex.kgs.length - 1)];
      const rir = s.rir != null ? +s.rir : null;
      let n = s.kg;
      if (ex.incKg > 0 && s.reps >= r[1]) n = stepUp(s.kg, ex.incKg, rir);
      else if (rir === 0 && s.reps < r[0] && cur != null && n < cur) n = cur; // v145: тяжёлый отказ ниже цели — держим вес без паники
      if (keep && cur != null && n < cur) n = cur;
      return n;
    });
    return { ...ex, kgs };
  }
  // v145: подсказки по RIR для карточки упражнения и итога (двойной шаг / жёсткий отказ на базе / удержание веса)
  function rirHint(ex, done) {
    const cs = (done || []).filter((s) => s && counted(s));
    let fastUp = false, grind = false, hold = false;
    cs.forEach((s, i) => {
      if (s.rir == null) return;
      const r = rangeOf(ex, i), rir = +s.rir;
      if (s.reps >= r[1] && rir >= 3 && canDoubleStep(s.kg, ex.incKg)) fastUp = true;
      if (MULTI.has(ex.id) && s.reps >= r[1] && rir === 0) grind = true;
      if (s.reps < r[0] && rir === 0) hold = true;
    });
    return { fastUp, grind, hold };
  }
  // v143: синхронизация рабочих весов между днями активного режима для дублей (legpress, cablelat, dbtri) с пересекающимся диапазоном повторов
  function syncTwins(prog, day, ex) {
    if (!prog || !ex || !ex.kgs || !ex.kgs.some((k) => k != null) || !ex.ranges || !ex.ranges.length) return prog;
    const r1 = ex.ranges[0];
    for (const d of ORDER) {
      if (d === day || !prog[d]) continue;
      for (let i = 0; i < prog[d].length; i++) {
        const e = prog[d][i];
        if (!e || e.id !== ex.id || !e.ranges || !e.ranges.length) continue;
        const r2 = e.ranges[0];
        if (Math.max(r1[0], r2[0]) <= Math.min(r1[1], r2[1])) {
          prog[d][i] = { ...e, kgs: e.ranges.map((_, j) => ex.kgs[Math.min(j, ex.kgs.length - 1)]) };
        }
      }
    }
    return prog;
  }
  // сохранённая программа с лесенкой → один диапазон и один вес (первый подход, самый тяжёлый); повторно — без изменений
  function flat(prog) {
    const p = {}; for (const d in prog || {}) p[d] = (prog[d] || []).map((e) => { if (!e || !e.ranges) return e;
      const w = e.ranges[0][0] === 10 && e.ranges[0][1] === 20, r = w ? [10, 20] : e.ranges[0][0] <= 5 ? [5, 8] : [8, 12], k = (e.kgs || []).find((x) => x != null);
      return { ...e, ranges: e.ranges.map(() => r.slice()), kgs: (e.kgs || []).map((x) => (k == null ? x : k)) }; });
    return p;
  }
  // сколько повторов ставить в подход i: на один больше прошлого раза с тем же весом, но не выше верха (20.10: прибавка — когда все подходы до верха); вес новый — низ диапазона;
  // первая тренировка — верх (вес подбирается так, чтобы весь диапазон дался с запасом 1–2 повтора)
  function targetReps(ex, i, last) {
    const [min, max] = rangeOf(ex, i), kg = ex.kgs[Math.min(i, ex.kgs.length - 1)];
    if (kg == null || !last) return max;
    return last.kg === kg ? Math.max(min, Math.min(max, last.reps + 1)) : kg < last.kg ? max : min; // 22.10: вес легче прошлого (C 12 кг после A 16×12) — верх, не низ
  }

  /* 22.10 обход: подход i сравниваем с прошлым подходом на ТОМ ЖЕ весе. В A Денис разгонялся (30 → 37,5×12×12), и первый подход на 37,5
     получал «новый вес — низ диапазона» (×8), хотя 37,5×12 уже сделано. На этом весе прошлых подходов нет — как раньше, по счёту. */
  const lastAt = (last, i, kg) => (last[i] && last[i].kg === kg ? last[i] : last.filter((s) => s.kg === kg).sort((a, b) => b.reps - a.reps)[0] || last[i]);

  // Epley, только 1–8 повторов
  const e1rm = (kg, r) => (kg > 0 && r >= 1 && r <= 8 ? kg * (1 + r / 30) : null);
  // лучший оценочный 1ПМ записи: по зачётным подходам, у каждого свой вес
  function bestE1(e) {
    let b = null;
    for (const x of setsOf(e)) { const v = counted(x) ? e1rm(x.kg, x.reps) : null; if (v != null && (b == null || v > b)) b = v; }
    return b;
  }
  function e1Series(sessions, name) {
    const s = [];
    for (const se of sessions) {
      const e = se.exercises.find((x) => x.name === name);
      const v = e && bestE1(e);
      if (v != null) s.push(v);
    }
    return s;
  }

  /* Тип подхода: '' обычный, 'w' разминка, 'f' до отказа, 'd' дроп-сет — меню по тапу на номер, как у Hevy
     (hevyapp.com/features/workout-set-types). Что считать — как в IronTrack src/performance.js (MIT):
     рекорды без разминки (workingSets, 13–17), прогрессия без разминки и дропов (COUNTED, 92). */
  const TYPES = { w: 'Разминка', '': 'Обычный', f: 'До отказа', d: 'Дроп-сет', m: 'Быстрая добивка' };
  const MYO_REST = 15;
  const counted = (s) => s.t !== 'w' && s.t !== 'd';
  // v146+v147: короткий добивочный подход — любой 'm', перед которым уже есть обычный рабочий подход или первый 'm'
  const isMyoMini = (sets, j) => !!(sets && sets[j] && sets[j].t === 'm' && sets.slice(0, j).some((x) => x && (x.t === 'm' || counted(x))));
  // v147: где реально можно и нужно делать Быструю добивку — безопасная изоляция (не многосуставная база MULTI)
  const canMyo = (ex) => !!(ex && !MULTI.has(ex.id));
  // все подходы записи: с типами лежат в sets [{t, kg, reps}], у старых записей — только kg и reps
  const setsOf = (e) => e.sets || e.reps.map((r) => ({ t: '', kg: e.kg || 0, reps: r }));
  // запись упражнения из отмеченных подходов: kg — вес первого зачётного, reps — зачётные, sets — все, если есть тип или свой вес
  function record(name, kg, done) {
    const sets = done.map((s) => ({ t: s.t || '', kg: s.kg != null ? s.kg : kg, reps: s.reps, ...(s.rir != null ? { rir: +s.rir } : {}) }));
    const out = { name, kg, reps: sets.filter(counted).map((s) => s.reps) };
    if (sets.some((s) => s.t || s.kg !== kg || s.rir != null)) out.sets = sets;
    return out;
  }
  // с каким подходом прошлого раза сравнивать подход j: тот же по счёту среди разминочных или среди остальных; -1 — не с чем
  function prevIndex(entry, sets, j) {
    if (!entry) return -1;
    const warm = (s) => s.t === 'w', w = warm(sets[j]);
    let n = 0;
    for (let i = 0; i < j; i++) if (warm(sets[i]) === w) n++;
    for (let i = 0; i < entry.sets.length; i++) if (warm(entry.sets[i]) === w && n-- === 0) return i;
    return -1;
  }

  /* Рекорд на подходе — порт epley1RM (src/model.js) и compareSet (src/performance.js) из SKR18156592/IronTrack
     (MIT, © 2026 Suman Kumar Raj, текст лицензии — THIRD_PARTY_NOTICES.md). Здесь Эпли без потолка повторов: сравниваем подход с подходом. */
  const epley = (kg, r) => (r === 1 ? kg : kg * (1 + r / 30));
  // { best: лучший оценочный 1ПМ за всю историю, sets: подходы прошлого раза [{kg, reps}] }; null — упражнения в истории нет
  function perfEntry(sessions, name) {
    let entry = null;
    for (let i = sessions.length - 1; i >= 0; i--) {
      const e = sessions[i].exercises.find((x) => x.name === name);
      const logged = e ? setsOf(e).filter((s) => s.reps > 0) : [];
      if (!logged.length) continue;
      if (!entry) { entry = { best: 0, sets: logged.map((s) => (s.t ? { kg: s.kg || 0, reps: s.reps, t: s.t } : { kg: s.kg || 0, reps: s.reps })) }; if (e.note) entry.note = e.note; } // заметка прошлого раза — подсказкой на один раз
      for (const s of logged) if (counted(s)) entry.best = Math.max(entry.best, epley(s.kg || 0, s.reps)); // v143: разминка и дроп-сеты в рекорд не идут
    }
    return entry;
  }
  // 'pr' — выше лучшего оценочного 1ПМ; 'up' — лучше того же подхода в прошлый раз (вес больше или тот же вес и больше повторов)
  function compareSet(entry, setIndex, kg, reps) {
    const w = +kg || 0, r = +reps;
    if (!entry || !(r > 0)) return null;
    if (entry.best > 0 && epley(w, r) > entry.best + 1e-9) return 'pr';
    const last = entry.sets[setIndex];
    if (last && (w > last.kg || (w === last.kg && r > last.reps))) return 'up';
    return null;
  }
  // объём = сумма вес × повторы (как в шапке записи тренировки у Hevy)
  const volume = (kg, reps) => (+kg || 0) * reps.reduce((a, b) => a + b, 0);
  const sessionVolume = (s) => s.exercises.reduce((a, e) => a + setsOf(e).reduce((v, x) => v + (+x.kg || 0) * x.reps, 0), 0);

  /* ---------- тренер (app-014): прогресс, застой, замер, цель. Источники и цитаты — research/r19-progress-goals.md ---------- */
  /* Прогресс упражнения — что Hevy показывает на его экране (hevyapp.com/features/exercise-performance): «the heaviest weight used,
     your true or projected 1RM, and your best set and session volume», Set Records — «the maximum amount of weight you've lifted for
     a given number of reps», у своего веса — «the most reps you've done in a set and a workout». Разминка не считается, как в рекордах.
     Точка на тренировку: top — топ-подход, kg — тяжелейший вес, e1 — расчётный 1ПМ, set — лучший подход (кг × повт), vol — объём. */
  function exLog(sessions, name) {
    const out = [];
    for (const se of sessions) {
      const e = se.exercises.find((x) => x.name === name);
      const raw = e ? setsOf(e).filter((s) => s.t !== 'w' && s.reps > 0) : [];
      const sets = raw.filter((s, j) => counted(s) && !isMyoMini(raw, j)).map((s) => ({ kg: +s.kg || 0, reps: s.reps })); // v143+v146: дроп-сеты ('d') и мини-подходы Myo-reps не идут в topSet/e1/stallTops
      if (!sets.length) continue;
      const top = topSet(sets), bset = sets.reduce((b, s) => (s.kg * s.reps > b.kg * b.reps ? s : b));
      out.push({ t: Date.parse(se.date), sets, top, bset, test: !!e.test, dl: !!e.dl, kg: top.kg, e1: Math.max(...sets.map((s) => epley(s.kg, Math.min(s.reps, 15)))), set: bset.kg * bset.reps,
        vol: raw.reduce((v, s) => v + (+s.kg || 0) * s.reps, 0), reps: Math.max(...sets.map((s) => s.reps)), allReps: raw.reduce((v, s) => v + s.reps, 0) });
    }
    return out;
  }
  function records(log) {
    const r = { kg: 0, e1: 0, set: 0, vol: 0, reps: 0, allReps: 0, bset: null, byReps: {} };
    for (const p of log) {
      if (p.set > r.set) r.bset = p.bset;
      for (const k of ['kg', 'e1', 'set', 'vol', 'reps', 'allReps']) r[k] = Math.max(r[k], p[k]);
      for (const s of p.sets) if (s.kg > 0 && s.kg > (r.byReps[s.reps] || 0)) r.byReps[s.reps] = s.kg;
    }
    return r;
  }

  /* v81 (Денис 21.10, №6 листа app-092): рекорды одной тренировки — правила Live PR (liveRecord): тяжелейший вес, иначе расчётный 1ПМ, у своего веса — повторы;
     первая запись упражнения — не рекорд. more — сколько повторов прибавилось на том же весе (по Set Records, byReps). Одна запись на упражнение. */
  function sessionRecords(sessions, se) {
    const t = Date.parse(se.date), out = [];
    for (const e of se.exercises) {
      const log = exLog(sessions, e.name), now = log.find((p) => p.t === t), prev = log.filter((p) => p.t < t); if (!now || !prev.length) continue;
      const rec = records(prev), base = { id: NAME_ID[e.name], name: e.name, date: se.date, set: now.top };
      const at = (k) => { const p = prev.filter((x) => x[k] >= rec[k] - 1e-9).pop(); return p ? dayKey(p.t) : null; };
      if (rec.kg > 0 && now.kg > rec.kg + 1e-9) out.push({ ...base, type: 'kg', now: now.kg, was: rec.kg, wasDate: at('kg') });
      else if (rec.e1 > 0 && now.e1 > rec.e1 + 1e-9) {
        // только ровно этот вес: 60×3 → 50×12 — не «+9 повт., было 50 × 3» (50 кг раньше не жал), а рост 1ПМ
        const r0 = Math.max(0, ...prev.flatMap((p) => p.sets).filter((s) => Math.abs(s.kg - now.top.kg) < 1e-9).map((s) => s.reps)), more = r0 && now.top.reps > r0 ? now.top.reps - r0 : 0;
        out.push({ ...base, type: 'e1', now: Math.round(now.e1 * 10) / 10, was: Math.round(rec.e1 * 10) / 10, more, wasDate: at('e1') });
      } else if (!(rec.kg > 0) && !(now.kg > 0) && now.reps > rec.reps) out.push({ ...base, type: 'reps', now: now.reps, was: rec.reps, wasDate: at('reps') });
    }
    return out;
  }

  /* Застой — порт AndreiBautin/LiftOS (MIT, © 2026 Andrei Bautin, текст лицензии — THIRD_PARTY_NOTICES.md):
     src/domain/logging/versus-last.ts — versusLast (35–47), topSet (54–64), isProgress (102–104);
     src/domain/programs/stall.ts — STALL_SESSIONS, RESET_SHARE, sessionsWithoutProgress, isStalled, resetLoad (25–62), FATIGUE_STALLS, RECENT_DAYS (99–102).
     Застой — три тренировки подряд, не побившие ЛУЧШИЙ топ-подход до них (вес выше или тот же вес и больше повторов; не «прошлый раз»:
     повторы 6, 5, 6 иначе читались бы как прогресс). Вес легче — новый подъём, счёт с нуля. Сброс −10 % предлагается, сам не применяется.
     То же правило у StrongLifts (support.stronglifts.com/article/71-progression): три срыва подряд -> −10 %. */
  const STALL_SESSIONS = 3, RESET_SHARE = 0.9, FATIGUE_STALLS = 3, RECENT_DAYS = 21;
  function versus(now, last) {
    const d = Math.round(((now.kg || 0) - (last.kg || 0)) * 100) / 100; // сотые: 2,5 и 1,25 вычитаются точно
    if (d > 0) return 'heavier';
    if (d < 0) return 'lighter';
    return now.reps > last.reps ? 'more' : now.reps < last.reps ? 'fewer' : 'same';
  }
  // топ-подход тренировки: самый тяжёлый вес и больше всего повторов с ним
  function topSet(sets) { return sets.reduce((b, s) => (!b || s.kg > b.kg || (s.kg === b.kg && s.reps > b.reps) ? s : b), null); }
  // сколько тренировок подряд, считая последнюю, не побили лучший топ-подход до них; tops — от старых к новым
  function stalledFor(tops) {
    let best = tops[0], n = 0;
    for (const now of tops.slice(1)) {
      const v = versus(now, best);
      if (v === 'heavier' || v === 'more' || v === 'lighter') { best = now; n = 0; } else n++;
    }
    return n;
  }
  const isStalled = (tops) => stalledFor(tops) >= STALL_SESSIONS;
  // версия 57: тренировки разгрузочной недели в счёт застоя не идут (вес и подходы там снижены нарочно)
  const stallTops = (log) => log.filter((p) => !p.dl).map((p) => p.top);
  // вес после сброса: девять десятых, вниз до шага
  const resetKg = (kg, inc) => Number((Math.floor((kg * RESET_SHARE) / inc) * inc).toFixed(4));

  /* Чек-ин перед тренировкой (app-021). Порт gymcoach-app/gymcoach lib/progression.ts (MIT; с живым репо сверено 13.10): пороги — строки 43–58,
     решение — assessRecovery, 209–230. Готовность 1 (выжат) … 5 (заряжен); боль в главной мышце упражнения 1 (нет) … 5 (еле двигается).
     Готовность ≤ 2 или боль ≥ 4 — вес без прибавки; готовность 1 или боль 5 — один шаг −10 %. Чек-ин только держит или снижает,
     старше 36 ч не считается. 10 % — выбор автора gymcoach без ссылки на исследование: ориентир, так и пишем в листе.
     Сон у gymcoach в правило не входит (lib/coach.ts — уходит тренеру в контекст); у нас так же — в чат.
     Наше: вес считается на каждый подход (движок такой); «без прибавки» — вернуть вес прошлой тренировки этого дня, если программа его
     подняла; лёгкий день веса программы вниз не переписывает (progress(…, keep)) и замер не ставит. */
  const CI_HOURS = 36, CI_HOLD = 2, CI_DELOAD = 1, SORE_HOLD = 4, SORE_DELOAD = 5;
  const ciFresh = (ci, now) => !!ci && ci.ready >= 1 && now - ci.t <= CI_HOURS * 3600e3;
  // v145: стрик провалов сна по привычке S.habits[day].sleep за последние 3 дня
  function badSleepStreak(habits, now = Date.now()) {
    if (!habits) return 0;
    let n = 0;
    for (let i = 0; i < 3; i++) {
      const d = dstr(new Date(now - i * DAY)), h = habits[d];
      if (h && typeof h === 'object' && Object.keys(h).length > 0 && !h.sleep) n++;
      else break;
    }
    return n;
  }
  // что чек-ин (+ привычка сна) значит для упражнения: { mode: 'ok' | 'hold' | 'deload', why: 'ready' | 'sore' | 'sleep' | 'sleepStreak', g?, v }
  function recovery(ci, id, now, habits) {
    const streak = badSleepStreak(habits, now);
    if (!ciFresh(ci, now)) return streak >= 3 ? { mode: 'hold', why: 'sleepStreak', v: streak } : { mode: 'ok' };
    const g = (MUSCLE[id] || [])[0], sore = g && ci.sore ? +ci.sore[g] || 0 : 0, sl = ci.sleep != null ? +ci.sleep : null;
    const by = (ready) => (ready ? { why: 'ready', v: ci.ready } : { why: 'sore', g, v: sore });
    if (ci.ready <= CI_DELOAD || sore >= SORE_DELOAD) return { mode: 'deload', ...by(ci.ready <= CI_DELOAD) };
    if (sl === 1 && ci.ready <= 2) return { mode: 'deload', why: 'sleep', v: sl };
    if (ci.ready <= CI_HOLD || sore >= SORE_HOLD) return { mode: 'hold', ...by(ci.ready <= CI_HOLD) };
    if (sl != null && sl <= 2 && ci.ready <= 3) return { mode: 'hold', why: 'sleep', v: sl };
    if (streak >= 3 && ci.ready <= 3) return { mode: 'hold', why: 'sleepStreak', v: streak };
    return { mode: 'ok' };
  }
  // v145: приоритет весов сессии (делоад / вкатная / чек-ин): при вкатной + красном/жёлтом чек-ине берём более щадящий вес
  function sessionKgs(ex, { last = null, dl = false, re = null, rcMode = 'ok', inc } = {}) {
    if (dl) return easeKgs(ex, last, 'deload');
    const kCi = easeKgs(ex, last, rcMode || 'ok');
    if (re && re.on) {
      const kRe = reentryKgs(ex, inc), step = inc || ex.incKg || 2.5;
      if (!rcMode || rcMode === 'ok') return kRe;
      return kRe.map((kr, i) => {
        const kc = kCi[i];
        if (kr == null || kc == null || kr <= 0 || kc <= 0) return kr != null ? kr : kc;
        const m = Math.min(kr, kc);
        return rcMode === 'deload' && m === kr && kr > step ? easeKg(kr, step) : m;
      });
    }
    return kCi;
  }
  // зачётные подходы прошлой тренировки ЭТОГО дня программы: от них видно, поднят ли вес (одно упражнение бывает в двух днях с разными весами)
  function dayLast(sessions, day, name) {
    for (let i = sessions.length - 1; i >= 0; i--) {
      if (sessions[i].p !== PID || sessions[i].day !== day) continue;
      const e = sessions[i].exercises.find((x) => x.name === name);
      if (e) return setsOf(e).filter(counted);
    }
    return null;
  }
  // −10 % на снаряде с шагом inc — как selectDirectionalWeight у gymcoach (lib/gym-loads.ts 139–159): из весов НИЖЕ текущего ближайший
  // к цели, при равенстве — меньший; ниже некуда — вес остаётся. 80 → 72,5; гантели 10 при шаге 2,5 → 7,5 (меньше шага не снять)
  function easeKg(kg, inc) {
    const t = kg * RESET_SHARE, lo = Math.floor(t / inc + 1e-9) * inc, c = [lo, lo + inc].map((v) => Number(v.toFixed(4))).filter((v) => v > 0 && v < kg - 1e-9);
    return c.length ? c.reduce((b, v) => (Math.abs(v - t) < Math.abs(b - t) - 1e-9 ? v : b)) : kg;
  }
  // веса подходов на сегодня: hold — прибавку снять; deload — после этого ещё −10 % до шага снаряда. Свой вес и «подбери» не трогаем
  function easeKgs(ex, last, mode) {
    return ex.kgs.map((kg, i) => {
      if (mode === 'ok' || !(kg > 0)) return kg;
      const l = last && last[i], held = l && l.kg > 0 && Math.abs(l.kg + ex.incKg - kg) < 1e-6 ? l.kg : kg;
      return mode === 'deload' ? easeKg(held, ex.incKg) : held;
    });
  }

  /* Суперсеты (app-022). Механика Hevy (hevyapp.com/features/what-are-supersets, открыта 13.10): ⋮ → «+ Add To Superset» → выбрать пару; в суперсете
     может быть больше двух; «Remove From Superset»; у каждого суперсета свой цвет; Smart Superset Scrolling — после отметки подхода экран едет к следующему
     упражнению суперсета, после последнего — обратно к первому. Что с чем: «agonist-antagonist muscles (for example, the biceps and triceps)», «isolation
     exercises». Отдых: «not resting between sets is the most time-efficient… you can add up to 60-90 seconds» — у нас отдых после круга.
     Мета-анализ 2025 (PMID 39903375, 19 работ, n = 313): повторы и объём те же (SMD −0,03 / 0,05), сила и масса те же (0,10 / −0,05), занятие короче,
     по ощущению тяжелее (RPE SMD 0,77); пары антагонистов — больше повторов (0,68), пары на одну мышцу — меньше объёма (−1,08).
     SS — пары, которые тренер предлагает (сам не ставит): соседние изоляции на разные мышцы; выбор пар наш. Группы лежат отдельно от программы
     (S.ss[день] = [[ключ, ключ…]…], ключ — слот упражнения): порядок программы не трогаем, isCurrent сверяет её по местам. */
  /* v144+v147: специально подобранные пары суперсетов-антагонистов для FULL (A/B/C) и SPLIT (S1/S2/S3). */
  const SS = {
    A: [['chestpress', 'latpull'], ['legpress', 'seatcurl'], ['dbcurl', 'dbtri'], ['wristcurl', 'revwrist']],
    B: [['decpress', 'leverrow'], ['legext', 'legcurl'], ['cablecurl', 'pushdown'], ['revwrist', 'wristcurl']],
    C: [['cablefly', 'leverpull'], ['hammer', 'dbtri'], ['wristcurl', 'revwrist']],
    S1: [['decpress', 'cablecurl'], ['pecdeck', 'dbcurl'], ['revcurl', 'floorcrunch']],
    S2: [['legext', 'legcurl'], ['seatcalf', 'cablekick'], ['revfly', 'wristcurl']],
    S3: [['leverrow', 'skull'], ['seatrow', 'pushdown'], ['revwrist', 'legraise']],
    H1: [['incdbbench', 'dbrow'], ['inccurl', 'dbover2']],
    H2: [['splitsq', 'dbpress'], ['seatlat', 'reardbsit'], ['dbcurl', 'floorcrunch']],
    H3: [['csrow', 'dbfly'], ['inchammer', 'benchdip']],
  };
  /* v144: умный отдых — снимаем жёсткий потолок 60 с.
     fast (≤ 50 мин): многосуставные 90 с, изоляция 60 с, после круга суперсета 75 с (база) / 60 с (изоляция).
     max (60–75 мин, макс. гипертрофия): многосуставные 150 с, изоляция 90 с. */
  const REST_MODES = {
    fast: { compound: 90, iso: 60, ssCompound: 75, ssIso: 60 },
    max: { compound: 150, iso: 90, ssCompound: 120, ssIso: 90 },
  };
  function restSecFor(ex, mode = 'fast', afterSsRound = false, setType = '') {
    if (setType === 'm') return MYO_REST;
    const cfg = REST_MODES[mode === 'max' ? 'max' : 'fast'];
    const id = (ex && (ex.id || ex.slot)) || '';
    const isMulti = MULTI.has(id) || kindOf(ex || {}) === 'c';
    if (afterSsRound) return isMulti ? cfg.ssCompound : cfg.ssIso;
    return isMulti ? cfg.compound : cfg.iso;
  }
  const ssKey = (it) => it.slot || it.id;
  // расставить группы и порядок в идущей тренировке: участники суперсета встают подряд на месте первого из них
  function ssApply(items, groups) {
    const g = (groups || []).map((x) => x.filter((k) => items.some((it) => ssKey(it) === k))).filter((x) => x.length > 1), out = [];
    for (const it of items) {
      if (out.includes(it)) continue;
      const x = g.find((y) => y.includes(ssKey(it)));
      if (!x) { it.group = it.id; out.push(it); continue; }
      for (const k of x) { const m = items.find((i) => ssKey(i) === k); m.group = 'ss:' + x[0]; out.push(m); }
    }
    return out;
  }
  // группы после «добавить key в суперсет к to» и после «убрать key»
  const ssRemove = (groups, key) => (groups || []).map((x) => x.filter((k) => k !== key)).filter((x) => x.length > 1);
  function ssAdd(groups, key, to) {
    const g = (groups || []).map((x) => x.filter((k) => k !== key)), t = g.find((x) => x.includes(to));
    if (t) t.push(key); else g.push([to, key]);
    return g.filter((x) => x.length > 1);
  }
  // чей ход после отметки зачётного подхода упражнения k: { k, rest }; rest false — сразу, без отдыха; null — не суперсет или всё сделано
  function ssTurn(items, k) {
    const g = items.map((it, i) => i).filter((i) => items[i].group === items[k].group);
    if (g.length < 2) return null;
    const n = (i) => items[i].sets.filter((s) => counted(s) && s.done).length, open = (i) => items[i].sets.some((s) => counted(s) && !s.done);
    const next = g.filter((i) => i > k).find((i) => open(i) && n(i) < n(k));
    if (next != null) return { k: next, rest: false };
    const first = g.find(open);
    return first == null ? null : { k: first, rest: true };
  }
  // сколько минут экономит пара: отдых после подходов первого упражнения не нужен
  const ssSave = (a, b) => (Math.min(a.ranges.length, b.ranges.length) * a.restSec) / 60;

  /* Рекорд сразу при отметке подхода — Live PR у Hevy (hevyapp.com/features/live-pr, открыта 13.10): «instantly lets you know when you've achieved
     a new best 1RM, heaviest weight lifted for multiple reps, set volume, most reps, or duration… you're presented with a banner».
     Берём расчётный 1ПМ и тяжелейший вес, у своего веса — повторы. «Объём подхода» и «больше повторов» с весом не показываем: при двойной
     прогрессии они срабатывают от снижения веса. Первая запись упражнения — не рекорд.
     rec — records(exLog) до тренировки; before — зачётные подходы, уже сделанные сегодня [{kg, reps}]: планка поднимается по ходу тренировки. */
  function liveRecord(rec, before, kg, reps) {
    const w = +kg || 0, r = +reps, out = [];
    if (!rec || !(r > 0) || !(rec.reps > 0)) return out;
    const bar = (k, f) => Math.max(rec[k], ...before.map(f));
    if (w > 0) {
      const k0 = bar('kg', (s) => +s.kg || 0), e0 = bar('e1', (s) => epley(+s.kg || 0, s.reps)), e1 = epley(w, r);
      if (k0 > 0 && w > k0 + 1e-9) out.push({ type: 'kg', now: w, was: k0 });
      if (e0 > 0 && e1 > e0 + 1e-9) out.push({ type: 'e1', now: e1, was: e0 });
    } else if (!(rec.kg > 0)) {
      const r0 = bar('reps', (s) => s.reps);
      if (r > r0) out.push({ type: 'reps', now: r, was: r0 });
    }
    return out;
  }

  /* Замер. Fitbod «Max Effort Day» (fitbod.me/blog/fitbod-algorithm): «Every few workouts, one or two exercises will be flagged …
     you're asked to do as many reps as possible on the final set». Где остановиться — GZCLP у Liftosaur (liftosaur.com/programs/gzclp):
     «stop when you can't maintain good form for another rep». Замеряем базовые упражнения: первый заход — база (Денис 10.10: силовые
     замерить в зале на первой неделе), дальше раз в TEST_DAYS и не больше TEST_MAX за тренировку. 28 дней — число наше. */
  const MAIN = new Set(ALL.flatMap((d) => RAW[d]).filter((e) => e[2] === 'c').map((e) => e[0]));
  const isMain = (id) => MAIN.has(id); // для заменённого упражнения передавать слот (e.slot || e.id): диапазоны и замер идут от слота
  const TEST_DAYS = 28, TEST_MAX = 2;
  // log — exLog упражнения; due: 'first' — замера ещё не было, 'again' — прошло TEST_DAYS, null — рано
  function testDue(log, now) {
    let last = 0;
    for (const p of log) if (p.test) last = p.t;
    if (!log.length) return { last, due: null }; // упражнение ещё не делал — замер не ставим: первый раз подбираем вес (Денис 12.10)
    return { last, due: !last ? 'first' : now - last >= TEST_DAYS * DAY ? 'again' : null };
  }
  // кого замерять сегодня: все первые замеры, повторные — самые давние, пока всего не станет TEST_MAX
  function pickTests(cands) {
    const first = cands.filter((c) => c.due === 'first').map((c) => c.id);
    const again = cands.filter((c) => c.due === 'again').sort((a, b) => a.last - b.last).slice(0, Math.max(0, TEST_MAX - first.length)).map((c) => c.id);
    return [...first, ...again];
  }

  /* Цель «расчётный 1ПМ X кг к дате» — как у StrengthLog (help.strengthlog.com/help-article/how-to-set-up-a-goal/, тип «Estimated 1RM»:
     «start and end dates», «What is your goal?», стартовое значение — от него считается процент; r20 §2). Наше, не из StrengthLog: цель ставится
     сама после первой записи, отметка «где надо быть сегодня», срок обязателен. Прогноза даты нет ни у кого. Прибавка по умолчанию — Gentil et al. 2010
     (J Strength Cond Res 24(1):37–42, PMID 19966591; нетренированные мужчины, 12 недель, 2 раза в неделю): жим лёжа 1ПМ +10,5…14,4 %,
     жим ногами +17,5…17,8 %. Жим лёжа распространён на весь верх — допущение. У своего веса цели нет. План на сегодня — прямая от старта к цели. */
  const GOAL_WEEKS = 12, GAIN = { leg: 0.175, up: 0.125 }, LEGS = ['hack', 'legpress', 'hipthrust'];
  const half = (x) => Math.round(x * 2) / 2;
  // slot — место в программе (e.slot): у замены главного упражнения цель остаётся (карта 2.9: жим в тренажёре на месте жима лёжа)
  const hasGoal = (id, slot) => (MAIN.has(id) || MAIN.has(slot)) && !!EQ[id];
  function goalDefault(id, e1, now) {
    return { from: Math.round(e1 * 10) / 10, t0: now, kg: half(e1 * (1 + (LEGS.includes(id) ? GAIN.leg : GAIN.up))), by: dstr(now + GOAL_WEEKS * 7 * DAY) };
  }
  // pct — доля пути от старта до цели; plan — где надо быть сегодня; delta — насколько впереди (+) или позади (−) плана
  function goalState(g, e1, now) {
    const t1 = new Date(g.by + 'T12:00:00').getTime(), span = g.kg - g.from;
    const k = Math.max(0, Math.min(1, (now - g.t0) / Math.max(1, t1 - g.t0))), plan = g.from + span * k;
    return { pct: span > 0 ? Math.max(0, Math.min(1, (e1 - g.from) / span)) : 1, k, plan, delta: e1 - plan, left: g.kg - e1, days: Math.ceil((t1 - now) / DAY), done: e1 >= g.kg };
  }

  // следующая по кругу активного режима (A-B-C или 1-2-3) после последней тренировки этого режима; записи старой программы A/B и другого режима круг не двигают
  function nextDay(sessions) {
    for (let i = sessions.length - 1; i >= 0; i--) if (sessions[i].p === PID && ORDER.includes(sessions[i].day)) return ORDER[(ORDER.indexOf(sessions[i].day) + 1) % ORDER.length];
    return ORDER[0];
  }
  // v117+v159: режим 'split' — по мышцам, 'home' — дома (гантели+скамья), иначе всё тело; меняет ORDER на месте
  const isSplit = () => ORDER[0] === SPLIT[0];
  const isHome = () => ORDER[0] === HOME[0];
  const getMode = () => (isSplit() ? 'split' : isHome() ? 'home' : 'full');
  function setMode(mode) { ORDER.splice(0, ORDER.length, ...(mode === 'split' ? SPLIT : mode === 'home' ? HOME : FULL)); return ORDER; }
  const TAG = { S1: '1', S2: '2', S3: '3', H1: 'Д1', H2: 'Д2', H3: 'Д3' }, tag = (d) => TAG[d] || d; // как день подписан на экране
  // v159: дописать домашние дни H1-H3 в сохранённую программу без сброса зальных A-C / S1-S3
  function ensureHome(prog) {
    if (!prog || HOME.every((d) => Array.isArray(prog[d]) && prog[d].length === RAW[d].length)) return prog;
    const p = { ...prog };
    for (const d of HOME) if (!Array.isArray(p[d]) || p[d].length !== RAW[d].length) p[d] = RAW[d].map((row) => mkEx(d, row));
    return syncMode(p, [...FULL, ...SPLIT], HOME);
  }
  // при смене режима веса едут по id из режима, в котором занимался, в новый: пересекающийся диапазон — тот же вес; не трогал — остаётся как было
  function syncMode(prog, from, to) {
    if (!prog) return prog;
    const p = { ...prog }, has = (k) => k && k.some((x) => x != null && x > 0), src = {};
    const overlap = (a, b) => !!(a && b && a[0] <= b[1] && b[0] <= a[1]);
    for (const d of from) for (const e of prog[d] || []) if (e && has(e.kgs) && !src[e.id]) src[e.id] = e;
    for (const d of to) p[d] = (prog[d] || []).map((e) => { const o = e && src[e.id];
      if (!o || !overlap(o.ranges[0], e.ranges[0])) return e;
      const k = o.kgs.find((x) => x != null && x > 0); return { ...e, kgs: e.kgs.map(() => k) }; });
    return p;
  }

  /* v144: баланс объёма FULL (подрезаем мусорный объём рук/предплечий под ≤ 50 мин) и SPLIT (закрываем провалы ниже MEV: плечи, задняя бедра, икры, задняя дельта).
     Одноразовая миграция S.f144: сохраняет текущие рабочие веса kgs и слоты (isCurrent не ломается). */
  function balance144(prog) {
    if (!prog) return prog;
    const p = { ...prog };
    const resize = (ex, n) => {
      if (!ex || !ex.ranges || ex.ranges.length === n) return ex;
      if (ex.ranges.length > n) return { ...ex, ranges: ex.ranges.slice(0, n), kgs: ex.kgs.slice(0, n) };
      const ranges = ex.ranges.slice(), kgs = ex.kgs.slice();
      while (ranges.length < n) { ranges.push(ranges[ranges.length - 1].slice()); kgs.push(kgs[kgs.length - 1]); }
      return { ...ex, ranges, kgs };
    };
    // v151+v155: акцент на огромные руки в FULL (бицепс/трицепс в верху MAV) и минимум 4 подхода везде в SPLIT (+5 на бицепс/трицепс/махи плеч)
    const fullTarget = {
      dbcurl: 4, cablecurl: 4, hammer: 4, ezcurl: 4, preacher: 4, inccurl: 4, ropecurl: 4,
      bbcurl: 4, seatdbcurl: 4, conccurl: 4, spidercurl: 4, machcurl: 4, highcablecurl: 4, preacherdb: 4,
      crosshammer: 4, inchammer: 4, preacherhammer: 4,
      dbtri: 4, pushdown: 4, skull: 4, vpushdown: 4, dipmach: 4, ropeover: 4,
      dbover2: 4, ezover: 4, cableincline: 4, cgbp: 4, dips: 4, benchdip: 4, dbkickback: 4, revpushdown: 4, machtri: 4,
      revcurl: 3, revcurlez: 3, revcurldb: 3, revpreacher: 3, zottman: 3, wristcurl: 3, wcbar: 3, revwrist: 3, rwbar: 3,
    };
    for (const d of FULL) {
      if (!Array.isArray(p[d])) continue;
      p[d] = p[d].map((e) => {
        if (!e || !e.ranges) return e;
        if (fullTarget[e.id] && e.ranges.length !== fullTarget[e.id]) return resize(e, fullTarget[e.id]);
        return e.ranges.length > VOL_MAX_SETS ? resize(e, VOL_MAX_SETS) : e;
      });
    }
    const splitTarget = {
      // Руки (приоритет): 5 на главные, 4 на добивку
      cablecurl: 5, dbcurl: 5, hammer: 5, ezcurl: 5, preacher: 5, inccurl: 5, ropecurl: 5,
      bbcurl: 5, seatdbcurl: 5, conccurl: 5, spidercurl: 5, machcurl: 5, highcablecurl: 5, preacherdb: 5,
      crosshammer: 5, inchammer: 5, preacherhammer: 5,
      revcurl: 4, revcurlez: 4, revcurldb: 4, revpreacher: 4, zottman: 4,
      dbtri: 5, skull: 5, pushdown: 5, vpushdown: 5, dipmach: 5, ropeover: 4,
      dbover2: 5, ezover: 5, cableincline: 4, cgbp: 5, dips: 5, benchdip: 4, dbkickback: 4, revpushdown: 4, machtri: 5,
      wristcurl: 4, wcbar: 4, revwrist: 4, rwbar: 4,
      // Плечи (ширина): 5 на среднюю дельту, 4 на жим и заднюю
      cablelat: 5, latmach: 5, latlever: 5, latraise: 5, seatlat: 5,
      shpress: 4, dbpress: 4, ohp: 4, kbpress: 4, arnold: 4, smithohp: 4, revfly: 4, rearcable: 4, reardb: 4, reardbsit: 4,
    };
    for (const d of SPLIT) {
      if (!Array.isArray(p[d])) continue;
      p[d] = p[d].map((e) => {
        if (!e || !e.ranges) return e;
        const tgt = splitTarget[e.id] || 4; // минимум 4 подхода везде в SPLIT
        return e.ranges.length !== tgt ? resize(e, tgt) : e;
      });
    }
    return p;
  }

  const DAY = 864e5;
  const dstr = (d) => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };

  // Вес: среднее по окнам по 7 дней, [0]=последние 7, [1]=предыдущие и т.д.
  function weightStats(weights, now = Date.now()) {
    const avg = (i) => {
      const lo = now - (i + 1) * 7 * DAY, hi = i === 0 ? now + DAY : now - i * 7 * DAY;
      const v = weights.filter((w) => { const t = new Date(w.date + 'T12:00:00').getTime(); return t > lo && t <= hi; }).map((w) => w.kg);
      return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
    };
    const a0 = avg(0), a1 = avg(1), a2 = avg(2);
    const pct = a0 != null && a1 ? ((a0 - a1) / a1) * 100 : null;
    let warn = null;
    if (pct != null && pct > 0.5) warn = 'cut';
    else if (pct != null && pct < 0 && a2 && a1 < a2) warn = 'add';
    return { avg: a0, pct, warn };
  }

  // tdee — измеренный расход (Coach), если уже откалиброван; иначе формула вес × 33
  // версия 58: набор +0,25–0,5 % массы в неделю (Iraki 2019, PMID 31247944); взвешиваться раз в неделю, утром
  const PROT_LO = 1.6, PROT_HI = 2.2, GAIN_LO = 0.25, GAIN_HI = 0.5;
  const PHASES = { bulk: 'Набор', recomp: 'Рекомп', cut: 'Сушка' };
  const gainKg = (kg) => ({ lo: Math.round(kg * GAIN_LO * 10) / 1000, hi: Math.round(kg * GAIN_HI * 10) / 1000 });
  function targets(p, tdee, phase) {
    const w = +p.weight || 0, base = tdee > 0 ? tdee : w * 33;
    const ph = phase === 'cut' || phase === 'recomp' || phase === 'bulk' ? phase : (p && PHASES[p.phase] ? p.phase : 'bulk');
    // v146: фазы bulk (+10..15%, белок 1.8), recomp (±0..3%, белок 1.9), cut (−15..20%, белок 2.0–2.2 г/кг)
    const cfg = ph === 'cut'
      ? { lo: 0.80, hi: 0.85, prot: 2.1, pLo: 2.0, pHi: 2.2 }
      : ph === 'recomp'
        ? { lo: 0.97, hi: 1.03, prot: 1.9, pLo: 1.8, pHi: 2.2 }
        : { lo: 1.10, hi: 1.15, prot: 1.8, pLo: PROT_LO, pHi: PROT_HI };
    return { kcalLo: Math.round(base * cfg.lo), kcalHi: Math.round(base * cfg.hi), base: Math.round(base), protein: Math.round(w * cfg.prot), proteinLo: Math.round(w * cfg.pLo), proteinHi: Math.round(w * cfg.pHi), measured: tdee > 0 };
  }
  // v146: защита от перетрена по данным еды/сна за 7 дней (белок < 1.5 г/кг за 3+ дня с логами еды ИЛИ сон < 7 ч >= 3 дн. подряд)
  function nutritionGuard(meals, habits, profile, now = Date.now()) {
    const w = +(profile && profile.weight) || 0, byDay = {};
    const cutoff = dstr(now - 6 * DAY), today = dstr(now);
    for (const m of meals || []) {
      if (!m || m.planned || !m.date || m.date < cutoff || m.date > today) continue;
      const kcal = +(m.total && m.total.kcal) || 0, prot = +(m.total && m.total.protein) || 0;
      if (kcal <= 0 && prot <= 0) continue;
      byDay[m.date] = (byDay[m.date] || 0) + prot;
    }
    const vals = Object.values(byDay), foodDays = vals.length;
    const avgProtein = foodDays ? Math.round(vals.reduce((a, b) => a + b, 0) / foodDays) : null;
    const proteinPerKg = avgProtein != null && w > 0 ? Math.round((avgProtein / w) * 100) / 100 : null;
    const lowProtein = foodDays >= 3 && proteinPerKg != null && proteinPerKg < 1.5;
    const sleepStreak = badSleepStreak(habits, now);
    const lowSleep = sleepStreak >= 3;
    const on = lowProtein || lowSleep;
    const why = lowProtein && lowSleep ? `Белок ${proteinPerKg} г/кг (${foodDays} дн.) и недосып ${sleepStreak} дн.`
      : lowProtein ? `Белок ${proteinPerKg} г/кг за ${foodDays} дн. (< 1.5)`
        : lowSleep ? `Сон < 7 ч уже ${sleepStreak} дн. подряд` : '';
    const text = on ? 'Недобор белка/сна: объём не растим, держим технику' : '';
    return { on, lowProtein, lowSleep, avgProtein, proteinPerKg, foodDays, sleepStreak, why, text };
  }
  // v146: короткие 1-строчные подсказки (<= 45 симв.) по растянутой фазе / темпу для ключевых упражнений
  const STRETCH_CUE = {
    incpress: 'Пауза 1 с в растяжении · спуск 2–3 с',
    incmach: 'Пауза 1 с в растяжении · спуск 2–3 с',
    incdbbench: 'Пауза 1 с внизу в растяжении · 2–3 с',
    incbench: 'Пауза 1 с у груди · опускание 2–3 с',
    cablefly: 'Растяни грудь на 1 с · спуск 2–3 с',
    pecdeck: 'Пауза 1 с в растяжении · без рывка',
    dbfly: 'Растяни грудь на 1 с · спуск 2–3 с',
    seatcurl: 'Полное растяжение вверху · спуск 2–3 с',
    legcurl: 'Полное растяжение внизу · спуск 2–3 с',
    calf: 'Пауза 2 с внизу в растяжении · без отскока',
    seatcalf: 'Пауза 2 с внизу в растяжении · без отскока',
    cablelat: 'Тяни из-за корпуса · опускание 2 с',
    dbtri: 'Пауза 1 с в растяжении за головой · 2–3 с',
    ropeover: 'Пауза 1 с в растяжении за головой · 2–3 с',
    latpull: 'Растяни широчайшие вверху · спуск 2–3 с',
    latpullrev: 'Растяни широчайшие вверху · спуск 2–3 с',
    latpullclose: 'Растяни широчайшие вверху · спуск 2–3 с',
    inccurl: 'Локти назад · пауза 1 с в растяжении',
  };
  const stretchCue = (id) => STRETCH_CUE[id] || '';

  /* Калькуляторы Hevy — код свой, цифры сняты со скринов hevyapp.com/features/warm-up-set-calculator и /weight-plate-calculator
     (research/design-shots/hevy-calc). Снаряд: b — штанга (есть блины), d — гантели, m — тренажёр или блок; у своего веса нет. */
  const EQ = {};
  Object.entries({ b: 'skull bench ohp hipthrust revcurl', d: 'csrow dbcurl dbtri dbpress lunge twist dbbench hammer goblet incdbbench latraise crunch wristcurl revwrist', m: 'cablekick cableshrug cabletri1 hack legcurl seatcurl latpull seatrow legpress pushdown shpress legext calf facepull cablefly leverrow leverpull revfly' })
    .forEach(([k, ids]) => ids.split(' ').forEach((id) => { EQ[id] = k; }));

  /* app-016: ЗАМЕНА УПРАЖНЕНИЯ. Список замен — поле alternatives автора (research/r17-raw/variations.json, вариант Strength);
     у замены те же диапазоны и отдых, что у слота (в данных автора подходы замены копируют подходы слота). Не предлагаем (Денис 10.10:
     «без тяг с пола и приседа со штангой»): Squat (Barbell), Bent Over Row (Barbell), Deadlift (Barbell/Smith), Good Morning.
     ALT_RAW: [id, имя, шаг кг, свой вес?, снаряд]. ALT: слот -> замены автора (через наши id; у слотов-замен — замены исходного упражнения автора). */
  const ALT_RAW = [
    ['decpress', 'Жим вниз в тренажёре (decline)', 2.5, 0, 'm'], ['latlever', 'Махи стоя в рычажном тренажёре', 1.25, 0, 'm'], // Денис 20.10: тренажёры его зала (фото IMG_0458/0459); шаг махов — самый маленький блин 1,25
    ['chestpress', 'Жим в тренажёре от груди', 2.5, 0, 'm'], ['smithbench', 'Жим лёжа в Смите', 2.5, 0, 'b'],
    ['dbrow', 'Тяга гантели одной рукой с упором в скамью', 2.5, 0, 'd'], ['smithsquat', 'Присед в Смите', 5, 0, 'b'],
    ['cablecurl', 'Сгибания на бицепс на блоке', 2.5, 0, 'm'], ['shpress', 'Жим на плечи в тренажёре', 2.5, 0, 'm'],
    ['latpullrev', 'Тяга верхнего блока обратным хватом', 2.5, 0, 'm'], ['hipthrust', 'Ягодичный мост со штангой', 5, 0, 'b'],
    ['legext', 'Разгибания ног в тренажёре', 2.5, 0, 'm'], ['crunch', 'Скручивания с весом', 2.5, 0, 'd'],
    ['incdbbench', 'Жим гантелей на наклонной', 2.5, 0, 'd'], ['incbench', 'Жим штанги на наклонной', 2.5, 0, 'b'],
    ['tbarrow', 'Тяга Т-грифа', 2.5, 0, 'm'], ['cablerow', 'Тяга нижнего блока сидя', 2.5, 0, 'm'],
    ['splitsq', 'Сплит-присед с гантелями', 2.5, 0, 'd'], ['bblunge', 'Выпады со штангой', 2.5, 0, 'b'],
    ['rdl', 'Румынская тяга', 5, 0, 'b'],
    ['hack', 'Гакк-присед', 5, 0, 'm'], ['lunge', 'Выпады с гантелями', 2.5, 0, 'd'], ['twist', 'Русские скручивания с гантелью', 2.5, 0, 'd'],
    ['dbtri', 'Разгибания на трицепс с гантелью', 2.5, 0, 'd'], ['dbbench', 'Жим гантелей лёжа', 2.5, 0, 'd'], ['seatrow', 'Тяга сидя в тренажёре', 2.5, 0, 'm'],
    ['ohp', 'Жим стоя', 2.5, 0, 'b'], ['goblet', 'Гоблет-присед', 2.5, 0, 'd'], ['legraise', 'Подъёмы ног в висе', 0, 1, ''], ['backext', 'Гиперэкстензия', 2.5, 1, ''],
    ['cablelat', 'Махи в стороны на блоке', 1, 0, 'm'], ['reardb', 'Разведения на заднюю дельту с гантелями', 1, 0, 'd'], ['seatcalf', 'Икры сидя', 5, 0, 'm'],
    ['incmach', 'Наклонный жим в тренажёре', 2.5, 0, 'm'], // не из списка автора: тренажёр зала Дениса (13.10), см. MACH
    ['glutemach', 'Ягодичный мост в тренажёре', 5, 0, 'm'], // снят 13.10 (Денис: «не буду это делать, отменяй»); в каталоге остаётся, чтобы телефон с версией 50 узнал упражнение до переноса (MACH3)
    ['floorcrunch', 'Скручивания на полу', 2.5, 1, ''], // не из списка автора: Денис 13.10 — «просто какой-нибудь пресс на полу»; то же скручивание без диска (MACH4)
    // версия 56: ушли из дней при переходе на раздельные дни — в каталоге остаются с прежними именами, чтобы история и замены их узнавали
    // 20.10: замены запястий (r50-wrist-steps.md; картинки free-exercise-db). Ладони вверх — сгибание, вниз — разгибание
    ['wcbench', 'Сгибания кистей с гантелями на скамье', 1, 0, 'd'], ['wcone', 'Сгибания кисти одной рукой сидя', 1, 0, 'd'], ['wcbar', 'Сгибания кистей со штангой сидя', 2.5, 0, 'b'],
    ['wccable', 'Сгибания кистей на нижнем блоке', 2.5, 0, 'm'], ['wcback', 'Сгибания кистей со штангой за спиной', 2.5, 0, 'b'],
    ['rwbench', 'Разгибания кистей с гантелями на скамье', 1, 0, 'd'], ['rwone', 'Разгибание кисти одной рукой сидя', 1, 0, 'd'], ['rwbar', 'Разгибания кистей со штангой сидя', 2.5, 0, 'b'],
    ['wroller', 'Валик для запястий', 2.5, 0, 'm'],
    ['ropeover', 'Разгибания из-за головы на блоке', 2.5, 0, 'm'],
    ['cabletri1', 'Разгибание одной рукой на блоке', 2.5, 0, 'm'], // v131: ушло из дня 3 — в каталоге остаётся, чтобы история и замены его узнавали // v130: замена разгибанию одной рукой (Денис 13.11), r40-arms.md — Maeo 2023, Nippard
    ['bench', 'Жим лёжа', 2.5, 0, 'b'], ['latraise', 'Махи гантелями в стороны', 1, 0, 'd'], ['csrow', 'Тяга гантелей с упором грудью', 2.5, 0, 'd'],
    ['pullup', 'Подтягивания', 2.5, 1, ''], ['dbpress', 'Жим гантелей сидя', 2.5, 0, 'd'], ['facepull', 'Задняя дельта на блоке', 2.5, 0, 'm'],
    ['dbfly', 'Разводка гантелей лёжа', 2.5, 0, 'd'], ['pecdeck', 'Сведения в тренажёре «бабочка»', 2.5, 0, 'm'], ['latmach', 'Махи в стороны в тренажёре', 2.5, 0, 'm'], // Nippard: machine lateral raise (r39-nippard.md:46) // замены для сведений на блоках (карта 2.11): то же движение, не из списка автора
    // v139: анатомически точные замены по головкам/пучкам мышц (бицепс vs брахиалис, длинная vs латеральная трицепса, тяги, задняя дельта, шраги, кисти без гантелей)
    ['ezcurl', 'Сгибания на бицепс с EZ-грифом', 2.5, 0, 'b'], ['preacher', 'Сгибания на бицепс на скамье Скотта', 2.5, 0, 'm'], ['inccurl', 'Сгибания на бицепс на наклонной скамье', 2, 0, 'd'],
    ['ropecurl', 'Молотки с канатом на нижнем блоке', 2.5, 0, 'm'], ['revcurlez', 'Обратные сгибания на нижнем блоке', 2.5, 0, 'm'],
    ['dipmach', 'Отжимания на трицепс в тренажёре', 2.5, 0, 'm'], ['vpushdown', 'Разгибания на блоке с V-рукоятью', 2.5, 0, 'm'],
    ['rwcable', 'Разгибания кистей на нижнем блоке', 2.5, 0, 'm'],
    ['latpullclose', 'Тяга верхнего блока узким хватом', 2.5, 0, 'm'], ['lowrow', 'Рычажная тяга к поясу (Hammer)', 2.5, 0, 'm'],
    ['rearcable', 'Обратные разведения на блоках', 2.5, 0, 'm'],
    ['smithshrug', 'Шраги в Смите', 2.5, 0, 'b'], ['dbshrug', 'Шраги с гантелями', 2, 0, 'd'],
    // v149: гири — махи, жим, тяга, кубковый присед, румынская
    ['kbswing', 'Махи гирей', 4, 0, 'k'], ['kbpress', 'Жим гири стоя', 2, 0, 'k'],
    ['kbrow', 'Тяга гири в наклоне', 2, 0, 'k'], ['kbgoblet', 'Кубковый присед с гирей', 4, 0, 'k'],
    ['kbrdl', 'Румынская тяга с гирей', 4, 0, 'k'],
    // v154 (Денис 29.11): тренажёры разведения и сведения ног в зале
    ['hipabd', 'Разведение ног в тренажёре (Hip Abduction)', 5, 0, 'm'],
    ['hipadd', 'Сведение ног в тренажёре (Hip Adduction)', 5, 0, 'm'],
    // v155 (Денис 01.12): расширение каталога по всем группам мышц (100% фото free-exercise-db)
    ['bbcurl', 'Сгибания на бицепс со штангой', 2.5, 0, 'b'],
    ['seatdbcurl', 'Сгибания на бицепс с гантелями сидя', 2, 0, 'd'],
    ['conccurl', 'Концентрированные сгибания на бицепс', 2, 0, 'd'],
    ['spidercurl', 'Паучьи сгибания на бицепс (Spider Curl)', 2.5, 0, 'b'],
    ['machcurl', 'Сгибания на бицепс в тренажёре', 2.5, 0, 'm'],
    ['highcablecurl', 'Сгибания на бицепс на верхних блоках', 2.5, 0, 'm'],
    ['preacherdb', 'Сгибания одной рукой на скамье Скотта', 2, 0, 'd'],
    ['crosshammer', 'Перекрёстные молотки к груди', 2, 0, 'd'],
    ['inchammer', 'Молотки на наклонной скамье', 2, 0, 'd'],
    ['preacherhammer', 'Молотки на скамье Скотта', 2, 0, 'd'],
    ['revcurldb', 'Обратные сгибания с гантелями', 2, 0, 'd'],
    ['revpreacher', 'Обратные сгибания на скамье Скотта', 2.5, 0, 'b'],
    ['zottman', 'Сгибания Зоттмана', 2, 0, 'd'],
    ['dbover2', 'Французский жим гантелью двумя руками сидя', 2, 0, 'd'],
    ['ezover', 'Французский жим штангой стоя', 2.5, 0, 'b'],
    ['cableincline', 'Разгибания из-за головы на нижнем блоке', 2.5, 0, 'm'],
    ['cgbp', 'Жим штанги узким хватом', 2.5, 0, 'b'],
    ['dips', 'Отжимания на брусьях (трицепс)', 2.5, 1, ''],
    ['benchdip', 'Обратные отжимания от скамьи', 2.5, 1, ''],
    ['dbkickback', 'Разгибания руки с гантелью в наклоне', 2, 0, 'd'],
    ['revpushdown', 'Разгибания на блоке обратным хватом', 2.5, 0, 'm'],
    ['machtri', 'Разгибания на трицепс в тренажёре', 2.5, 0, 'm'],
    ['decdbbench', 'Жим гантелей вниз головой', 2.5, 0, 'd'],
    ['decbbbench', 'Жим штанги вниз головой', 2.5, 0, 'b'],
    ['chestdip', 'Отжимания на брусьях (грудь)', 2.5, 1, ''],
    ['pushup', 'Отжимания от пола', 2.5, 1, ''],
    ['incfly', 'Разводка гантелей на наклонной скамье', 2, 0, 'd'],
    ['lowcablefly', 'Сведения на нижних блоках (верх груди)', 2.5, 0, 'm'],
    ['pullover', 'Пуловер с гантелью лёжа', 2.5, 0, 'd'],
    ['pullovercable', 'Пуловер на верхнем блоке', 2.5, 0, 'm'],
    ['chinup', 'Подтягивания обратным хватом', 2.5, 1, ''],
    ['vbarpull', 'Тяга верхнего блока V-рукоятью', 2.5, 0, 'm'],
    ['onearmrow', 'Тяга нижнего блока одной рукой', 2.5, 0, 'm'],
    ['arnold', 'Жим Арнольда с гантелями', 2, 0, 'd'],
    ['smithohp', 'Жим на плечи в Смите сидя', 2.5, 0, 'b'],
    ['seatlat', 'Махи гантелями в стороны сидя', 1, 0, 'd'],
    ['frontraise', 'Подъёмы гантелей перед собой', 1, 0, 'd'],
    ['reardbsit', 'Разведения на заднюю дельту сидя', 1, 0, 'd'],
    ['bbshrug', 'Шраги со штангой', 2.5, 0, 'b'],
    ['stepup', 'Зашагивания на тумбу с гантелями', 2.5, 0, 'd'],
    ['dbrdl', 'Румынская тяга с гантелями', 2.5, 0, 'd'],
    ['glutebridge', 'Ягодичный мостик со штангой с пола', 5, 0, 'b'],
    ['pullthrough', 'Протяжка на нижнем блоке (ягодицы)', 2.5, 0, 'm'],
    ['calfpress', 'Икры в тренажёре жима ногами', 5, 0, 'm'],
    ['smithcalf', 'Икры в Смите стоя', 5, 0, 'b'],
    ['cablecrunch', 'Скручивания на верхнем блоке («молитва»)', 2.5, 0, 'm'],
    ['abwheel', 'Ролик для пресса', 0, 1, ''],
    ['airbike', 'Велосипед (пресс)', 0, 1, ''],
  ];
  const CAT = {}; // все упражнения по id: {id, name, incKg, bw, eq}
  ALL.forEach((d) => RAW[d].forEach(([id, name, r, incKg, restSec, bw]) => { CAT[id] = { id, name, incKg, bw: !!bw, eq: EQ[id] || '' }; }));
  ALT_RAW.forEach(([id, name, incKg, bw, eq]) => { CAT[id] = { id, name, incKg, bw: !!bw, eq }; EQ[id] = eq; });
  /* v115 (Денис 24.10 «строгие замены по той же мышце»): замена — та же главная мышца и то же движение. Так подбирает Fitbod (fitbod.me/about-fitbod-exercises:
     та же мышца + частота замен людьми); его же списки чистим сами — у Fitbod в заменах жима ногами стоят присед/гакк/выпады, у махов — жим плеч (research/r47-swap/ЗАМЕНЫ-У-ДРУГИХ.md, раздел 4).
     Убрано: жим плеч из махов, тяга сидя из тяги сверху, мост и румынская из сгибаний ног, гакк/Смит из жима ногами, жим стоя, гоблет. Повтор упражнения из другого дня недели — можно. */
  const ALT = (() => {
    // v155: строго анатомические группы замен — каждая группа даёт 100% совпадение главной мышцы и механики (молотки ≠ обратный хват!)
    const g = (ids) => {
      const a = ids.trim().split(/\s+/);
      const m = {};
      a.forEach((id) => { m[id] = a.filter((x) => x !== id).join(' '); });
      return m;
    };
    return {
      // Грудь: жимы (12) и сведения/изоляция (6) раздельно
      ...g('chestpress decpress bench smithbench dbbench incbench incdbbench incmach decdbbench decbbbench chestdip pushup'),
      ...g('cablefly pecdeck dbfly incfly lowcablefly pullover'),
      // Спина: вертикальные тяги (блоки/рычаги 6 + турник → блоки) и горизонтальные тяги (9) раздельно
      ...g('latpull leverpull latpullrev latpullclose vbarpull pullovercable'),
      pullup: 'chinup latpull latpullrev leverpull latpullclose vbarpull pullovercable',
      chinup: 'pullup latpull latpullrev leverpull latpullclose vbarpull pullovercable',
      ...g('leverrow cablerow seatrow lowrow tbarrow dbrow kbrow onearmrow csrow'),
      // Плечи: жимы (6), средняя/передняя дельта (6), задняя дельта (4, без facepull), трапеции (4)
      ...g('shpress dbpress ohp kbpress arnold smithohp'),
      ...g('cablelat latmach latlever latraise seatlat frontraise'),
      ...g('revfly rearcable reardb reardbsit'),
      facepull: 'revfly rearcable reardb reardbsit',
      ...g('cableshrug smithshrug dbshrug bbshrug'),
      // Бицепс (классическая супинация, 12) — СТРОГО отдельно от молотков и обратного хвата!
      ...g('dbcurl cablecurl ezcurl preacher inccurl bbcurl seatdbcurl conccurl spidercurl machcurl highcablecurl preacherdb'),
      // Молотки / брахиалис (нейтральный хват, 5) — СТРОГО отдельно от обратного хвата!
      ...g('hammer ropecurl crosshammer inchammer preacherhammer'),
      // Обратный хват / брахиорадиалис (предплечья, 5) — СТРОГО отдельно от молотков и бицепса!
      ...g('revcurl revcurlez revcurldb revpreacher zottman'),
      // Трицепс: длинная головка / над головой (6) и латеральная / вниз / жим / брусья (10) раздельно
      ...g('ropeover dbtri skull dbover2 ezover cableincline'),
      ...g('pushdown vpushdown dipmach cabletri1 cgbp dips benchdip dbkickback revpushdown machtri'),
      // Предплечья: сгибатели и разгибатели запястий раздельно (без гантелей в рекомендациях)
      wristcurl: 'wcbar wccable wcback', wcbar: 'wccable wcback', wccable: 'wcbar wcback', wcback: 'wcbar wccable',
      wcbench: 'wcbar wccable wcback', wcone: 'wcbar wccable wcback',
      revwrist: 'rwbar rwcable wroller', rwbar: 'rwcable wroller', rwcable: 'rwbar wroller', wroller: 'rwbar rwcable',
      rwbench: 'rwbar rwcable wroller', rwone: 'rwbar rwcable wroller',
      // Ноги: квадрицепс (11), бицепс бедра (5), ягодицы (7, без backext и без hipadd), икры (4)
      ...g('legpress smithsquat hack goblet kbgoblet splitsq lunge bblunge stepup legext hipadd'),
      ...g('legcurl seatcurl rdl kbrdl dbrdl'),
      ...g('hipabd cablekick glutemach hipthrust kbswing glutebridge pullthrough'),
      backext: 'kbswing rdl kbrdl dbrdl hipthrust glutebridge pullthrough cablekick',
      ...g('calf seatcalf calfpress smithcalf'),
      // Пресс (7)
      ...g('floorcrunch crunch legraise twist cablecrunch abwheel airbike'),
    };
  })();
  /* v115 (Денис 24.10 «ты только говоришь: не стоит, лучше это — там, где прям надо»): замену не запрещаем, советуем только когда меняют базу дня (тип 'c')
     на изоляцию (не MULTI) — уходит главное тяжёлое упражнение дня. Ни одно приложение такого предупреждения не даёт (r47-swap, раздел «не нашёл») — это наше. */
  function swapTip(day, slot, toId) {
    if ((SLOT_KIND[day] || {})[slot] !== 'c' || MULTI.has(toId) || !CAT[toId] || !CAT[slot]) return '';
    const legs = MUSCLE[slot] && ['quads', 'glutes', 'hams'].includes(MUSCLE[slot][0]) && !RAW[day].some((e) => e[0] !== slot && SLOT_KIND[day][e[0]] === 'c' && MUSCLE[e[0]] && ['quads', 'glutes', 'hams'].includes(MUSCLE[e[0]][0]));
    return `Не стоит: «${CAT[slot].name}» — ${legs ? 'единственная база на ноги в этом дне' : 'база дня'}, а «${CAT[toId].name}» — один сустав, вес и нагрузка меньше. Лучше: «${CAT[slot].name}».`;
  }

  // допустимые замены для упражнения e в дне day: исходное упражнение слота + замены автора, без текущего, без уже стоящих в дне и без архивных (arch)
  function alternatives(prog, day, e, arch) {
    const rawSlot = e.slot || e.id, inDay = new Set((prog[day] || []).map((x) => x.id)), ar = new Set(arch || []);
    const orig = (prog[day] || []).find((x) => (x.slot || x.id) === rawSlot || x.id === e.id);
    const validSlot = rawSlot === e.id || (ALT[rawSlot] || '').split(' ').includes(e.id);
    const slot = validSlot ? rawSlot : (e.once && orig ? orig.id : e.id); // v149: если слот переехал принудительно (напр. S3 revwrist→wcbar), берём замены по реальному упражнению
    if (e.once) { inDay.delete(slot); if (orig) inDay.delete(orig.id); } // разовая замена: исходное упражнение дня доступно для возврата
    const base = [slot, ...(e.once && orig && orig.id !== slot ? [orig.id] : []), ...(ALT[slot] || '').split(' ')];
    return [...new Set(base)].filter((id) => id && id !== e.id && !inDay.has(id) && !ar.has(id) && CAT[id]).map((id) => CAT[id]);
  }
  // разовая замена только на текущую тренировку (не меняет prog): возвращает временный объект упражнения или null
  function swapOnce(prog, day, cur, toId, arch) {
    const slot = cur.slot || cur.id;
    const orig = (prog[day] || []).find((e) => (e.slot || e.id) === slot || e.id === cur.id);
    if (!orig && !cur.extra) return null;
    if (!alternatives(prog, day, cur, arch).some((c) => c.id === toId)) return null;
    if (orig && toId === orig.id) return { ...orig, kgs: orig.kgs.slice() }; // возврат к исходному упражнению дня
    const c = CAT[toId];
    const baseLen = orig ? orig.ranges.length : ((cur.ranges && cur.ranges.length) || 4);
    const ranges = rangesFor(day, slot, toId, baseLen);
    const same = Object.values(prog).flat().find((x) => x && x.id === toId && x.kgs && x.kgs.some((k) => k > 0));
    const kgs = same && same.kgs.length >= ranges.length ? same.kgs.slice(0, ranges.length) : ranges.map(() => (c.bw ? 0 : null));
    const restSec = orig ? orig.restSec : (cur.restSec || 90);
    return { id: c.id, name: c.name, ranges, incKg: c.incKg, group: c.id, restSec, bw: c.bw, kgs, slot: cur.extra ? c.id : slot, once: true, ...(cur.extra ? { extra: true } : {}) };
  }
  // заменить упражнение fromId в дне day на toId: диапазоны и отдых — от слота, вес «подбери» (или прежний, если к нему уже возвращались).
  // Возвращает новую программу; null — замена не из списка
  function swap(prog, day, fromId, toId, arch) {
    const i = (prog[day] || []).findIndex((e) => e.id === fromId); if (i < 0) return null;
    const old = prog[day][i];
    if (!alternatives(prog, day, old, arch).some((c) => c.id === toId)) return null;
    const slot = old.slot || old.id, ranges = rangesFor(day, slot, toId, old.ranges.length); // карта 3.12: диапазон — по упражнению (штанга 3–5, тренажёр 8–10)
    const c = CAT[toId], was = { ...(old.was || {}), [old.id]: old.kgs.slice() }, kgs = was[toId] && was[toId].length === ranges.length ? was[toId] : ranges.map(() => (c.bw ? 0 : null));
    const e = { id: c.id, name: c.name, ranges, incKg: c.incKg, group: c.id, restSec: old.restSec, bw: c.bw, kgs: kgs.slice(), was };
    if (slot !== c.id) e.slot = slot; // вернулись к исходному — слот не нужен
    const p = { ...prog, [day]: prog[day].slice() }; p[day][i] = e; return p;
  }
  /* карта 2.9 (Денис 13.10: «пока все упражнения будут тренажёры, кроме рук — там, где нужна техника, добью потом»). Тренажёр берём из
     списка замен автора (ALT). Разницы для роста мышц нет: Haugen 2023 (PMID 37582807), p = 0,751. У наклонного жима гантелей и моста
     со штангой тренажёра в списке автора нет; Денис 13.10: в его зале оба тренажёра есть — MACH2, движение то же (подсказки наклонного жима —
     free-exercise-db, Leverage Incline Chest Press). MACH2 доезжает вторым заходом (S.mach 1 → 2): первые пять замен повторно не трогаем —
     вдруг штангу уже вернули руками. Свою замену (e.slot) не трогаем; назад — обычной заменой в тренировке.
     Мост (версия 51): Денис 13.10 — мост делать не будет ни со штангой, ни в тренажёре; в зале есть присед в тренажёре с блинами → гакк-присед.
     Для ягодиц присед растит так же, как мост, и больше нагружает бедро: Plotkin 2023 (PMID 37877099; в работе присед со штангой).
     MACH3 (S.mach 2 → 3) снимает мост в тренажёре, поставленный версией 50: own = true — меняем и то, что стоит заменой. */
  const MACH2 = { incdbbench: 'incmach' }, MACH3 = { glutemach: 'hack' }; // v115: мост → гакк убран — другая мышца, гакк запрещён
  /* версия 53 (S.mach 3 → 4), ответ Дениса 13.10 по листу с картинками: гакк-приседа в зале нет → гиперэкстензия (из замен автора для моста
     осталась одна она: сгибания ног уже стоят в дне C, румынская тяга — штанга); скручивания с весом → на полу без диска;
     own = true: гакк стоит заменой на месте моста.
     Версия 54 (Денис 13.10, второй ответ): заднюю дельту «убирай, я не буду это делать» — ни на блоке, ни с гантелями. Дельты без неё 16,5 → 13,5
     подхода в неделю — в норме 10–20. Место в дне C не пустует: после ухода гакка ноги спереди упали с 12 до 9 подходов → разгибания ног
     в тренажёре (стоят в дне B, тренажёр в зале есть), станет 12. Вес берём из дня B (twin). MACH5 (S.mach 4 → 5) — для тех, у кого версия 53
     уже поставила гантели. Вернуть заднюю дельту можно обычной заменой. */
  const MACH4 = { hack: 'backext', crunch: 'floorcrunch', facepull: 'legext' }, MACH5 = { reardb: 'legext' };
  const MACH = { bench: 'chestpress', csrow: 'seatrow', pullup: 'latpull', dbpress: 'shpress', latraise: 'cablelat', ...MACH2 };
  function machines(prog, map = MACH, own = false, twin = false) {
    let p = prog; const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    for (const d of ORDER) for (const id of (prog[d] || []).filter((e) => (own || !e.slot) && map[e.id]).map((e) => e.id)) {
      const q = swap(p, d, id, map[id]); if (!q) continue; p = q;
      if (!twin) continue; // twin: упражнение уже стоит в другом дне с теми же повторами — вес оттуда, а не «подбери»
      const i = p[d].findIndex((e) => e.id === map[id]), e = p[d][i], t = e.kgs.every((k) => k == null) && ORDER.flatMap((x) => (x === d ? [] : p[x] || [])).find((x) => x.id === e.id && !x.slot && same(x.ranges, e.ranges) && x.kgs.some((k) => k != null));
      if (t) p[d][i] = { ...e, kgs: t.kgs.slice() };
    }
    return p;
  }
  /* карта 3.12: сохранённая программа -> диапазоны по упражнению (rangesFor). Где диапазон сменился, вес под прежние повторы не годится:
     берём вес этого же упражнения из другого дня, если там диапазон уже такой, иначе «подбери». Веса «на возврат» (was) под прежние
     повторы у не-штанги стираем. Вызывается один раз (флаг в данных); там, где диапазон уже верный, ничего не меняет. */
  function methods(prog) {
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), p = { ...prog };
    for (const d of ORDER) p[d] = (prog[d] || []).map((e) => {
      const slot = e.slot || e.id, r = rangesFor(d, slot, e.id, e.ranges.length);
      const was = e.was && SLOT_KIND[d][slot] === 'c' ? Object.fromEntries(Object.entries(e.was).filter(([id]) => isHeavy(id))) : e.was;
      if (same(e.ranges, r)) return was === e.was ? e : { ...e, was };
      let kgs = null;
      for (const d2 of ORDER) for (const o of prog[d2] || []) if (o !== e && o.id === e.id && same(o.ranges, r) && o.kgs.every((k) => k != null)) kgs = o.kgs.slice();
      return { ...e, ranges: r, kgs: kgs || r.map(() => (e.bw ? 0 : null)), ...(was ? { was } : {}) };
    });
    return p;
  }
  const WARM = [[40, 5], [60, 5], [80, 3]]; // формула по умолчанию: % рабочего веса × повторы
  /* Разминка по упражнению — гайд автора программы (research/r17-raw/guide_2024.txt:82–93): «1-4 sets to warm up to the prescribed weight…
     lighter exercises require fewer warm-up sets, and heavier exercises need more». Его примеры: жим в Смите 45 % × 8, 65 % × 5–8, 85 % × 3;
     жим ногами на 10–15 — 33 % × 5–8, 67 % × 3; сгибания с гантелями — 50 % × 10, «That's it!». */
  const WARM_BY = { h: [[45, 8], [65, 5], [85, 3]], m: [[33, 8], [67, 3]], i: [[50, 10]] };
  const MULTI = new Set('bench ohp hipthrust csrow dbpress lunge dbbench goblet incdbbench hack latpull latpullclose seatrow legpress shpress pullup chestpress decpress smithbench incbench tbarrow cablerow dbrow latpullrev smithsquat splitsq bblunge rdl incmach glutemach leverrow leverpull lowrow dipmach kbswing kbpress kbrow kbgoblet kbrdl cgbp dips decdbbench decbbbench chestdip pushup chinup vbarpull onearmrow arnold smithohp stepup dbrdl glutebridge'.split(' ')); // 13.10+v149+v155: дописаны замены автора, гири и расширенный каталог
  const warmKind = (ex) => (!MULTI.has(ex.id) || EQ[ex.id] === 'm' || (MUSCLE[ex.id] || [])[0] === 'shoulders' ? 'i' : kindOf(ex) === 'c' ? 'h' : 'm'); // v147: тренажёры/блоки и плечи — 1 разминочный подход; тяжёлые свободные веса — 2–3
  const warmFor = (ex) => WARM_BY[warmKind(ex)].map((x) => x.slice());
  /* Подбор стартового веса (карта 3.10), research/r35. Правило автора (guide_2024.txt:64, 100): первый рабочий подход — в своём диапазоне
     и «1-2 reps left in the tank», следующие легче. Вход «вес × повторы × запас» — как Rep Max Calculator у Liftosaur (вес/повторы/RPE → вес
     на другие повторы); код свой, пересчёт — Эпли, что уже стоит в приложении. Выше 10 повторов оценка грубая (Reynolds 2006, PMID 16937972:
     «no more than 10 repetitions should be used») — поэтому округляем вниз и помечаем rough. */
  const START_RIR = 2;
  function startKg(ex, kg, reps, rir, keep = START_RIR) { // keep — сколько повторов оставить в запасе (вводные недели — INTRO_RIR)
    const rm = (reps || 0) + (rir || 0); if (!(kg > 0) || !(reps >= 1) || !ex || !ex.ranges) return null;
    const e1 = rm === 1 ? kg : kg * (1 + rm / 30), x = e1 / (1 + (ex.ranges[0][1] + keep) / 30);
    const kgs = [x >= 20 ? Math.floor(x / 2.5 + 1e-9) * 2.5 : Math.floor(x + 1e-9)];
    for (let i = 1; i < ex.ranges.length; i++) kgs.push(kgs[0]); // 20.10: все подходы одним весом
    return { e1, kgs, rough: rm > 10 };
  }
  const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25, 0.5], BARS = [['Стандарт', 20], ['Короткий', 15], ['EZ', 7.5]];
  // разминочные подходы: процент от рабочего веса, округлённый до шага; не легче min (пустой гриф) и не тяжелее рабочего
  function warmup(target, method, step, min) {
    return method.map(([pct, reps]) => ({ t: 'w', kg: target > 0 ? Math.min(target, Math.max(min || 0, Math.round((target * pct) / 100 / step) * step)) : 0, reps }));
  }
  // блины на одну сторону: ближайший к цели вес из доступных блинов, наименьшим числом блинов (штук каждого — сколько нужно)
  function plates(target, bar, avail) {
    const U = 4, need = Math.max(0, Math.round(((target - bar) / 2) * U)), coins = avail.map((x) => Math.round(x * U)).filter((x) => x > 0).sort((a, b) => b - a);
    const top = need + (coins[0] || 0), cnt = new Array(top + 1).fill(Infinity), from = new Array(top + 1).fill(0); cnt[0] = 0;
    for (let s = 1; s <= top; s++) for (const c of coins) if (c <= s && cnt[s - c] + 1 < cnt[s]) { cnt[s] = cnt[s - c] + 1; from[s] = c; }
    let best = 0;
    for (let s = 0; s <= top; s++) if (cnt[s] < Infinity && Math.abs(s - need) < Math.abs(best - need)) best = s;
    const side = []; for (let s = best; s > 0; s -= from[s]) side.push(from[s] / U);
    side.sort((a, b) => b - a);
    const total = bar + (best * 2) / U;
    return { side, total, exact: total === target };
  }

  /* app-018: мышцы за 7 дней, неделя, блок 8 недель. MUSCLE: id -> группы (первая — главная); по ней считаем подходы (counted) из записей.
     13.10: у гиперэкстензии не была записана задняя поверхность бедра. В обеих базах она вторая: everkinetic `hyperextensions` — secondary hamstrings,
     free-exercise-db `Hyperextensions_Back_Extensions` — secondary glutes, hamstrings (research/r24-raw). Вторых групп может быть несколько — каждой половина подхода. */
  const MUSCLE = {
    bench: ['chest', 'triceps'], incdbbench: ['chest', 'shoulders'], dbbench: ['chest', 'triceps'], chestpress: ['chest', 'triceps'], decpress: ['chest', 'triceps'], smithbench: ['chest', 'triceps'], incbench: ['chest', 'shoulders'], incmach: ['chest', 'shoulders'],
    decdbbench: ['chest', 'triceps'], decbbbench: ['chest', 'triceps'], chestdip: ['chest', 'triceps'], pushup: ['chest', 'triceps'],
    latpull: ['back', 'biceps'], latpullrev: ['back', 'biceps'], latpullclose: ['back', 'biceps'], pullup: ['back', 'biceps'], csrow: ['back', 'reardelt'], seatrow: ['back', 'biceps'], dbrow: ['back', 'biceps'], kbrow: ['back', 'biceps'], tbarrow: ['back'], cablerow: ['back', 'biceps'], leverrow: ['back', 'biceps'], leverpull: ['back', 'biceps'], lowrow: ['back', 'biceps'],
    pullovercable: ['back'], chinup: ['back', 'biceps'], vbarpull: ['back', 'biceps'], onearmrow: ['back', 'biceps'],
    shpress: ['shoulders', 'triceps'], dbpress: ['shoulders', 'triceps'], ohp: ['shoulders', 'triceps'], kbpress: ['shoulders', 'triceps'], arnold: ['shoulders', 'triceps'], smithohp: ['shoulders', 'triceps'],
    latraise: ['shoulders'], cablelat: ['shoulders'], latmach: ['shoulders'], latlever: ['shoulders'], seatlat: ['shoulders'], frontraise: ['shoulders'],
    facepull: ['reardelt', 'back'], reardb: ['reardelt'], revfly: ['reardelt'], rearcable: ['reardelt'], reardbsit: ['reardelt'],
    wristcurl: ['forearms'], revwrist: ['forearms'], wcbench: ['forearms'], wcone: ['forearms'], wcbar: ['forearms'], wccable: ['forearms'], wcback: ['forearms'], rwbench: ['forearms'], rwone: ['forearms'], rwbar: ['forearms'], rwcable: ['forearms'], wroller: ['forearms'],
    revcurl: ['forearms', 'biceps'], revcurlez: ['forearms', 'biceps'], revcurldb: ['forearms', 'biceps'], revpreacher: ['forearms', 'biceps'], zottman: ['forearms', 'biceps'], // предплечья/брахиорадиалис; у обратных сгибаний бицепс вторичный ×0,5
    dbcurl: ['biceps'], hammer: ['biceps'], ropecurl: ['biceps'], cablecurl: ['biceps'], ezcurl: ['biceps'], preacher: ['biceps'], inccurl: ['biceps'],
    bbcurl: ['biceps'], seatdbcurl: ['biceps'], conccurl: ['biceps'], spidercurl: ['biceps'], machcurl: ['biceps'], highcablecurl: ['biceps'], preacherdb: ['biceps'],
    crosshammer: ['biceps'], inchammer: ['biceps'], preacherhammer: ['biceps'],
    pushdown: ['triceps'], vpushdown: ['triceps'], dipmach: ['triceps', 'chest'], dbtri: ['triceps'], skull: ['triceps'], cabletri1: ['triceps'], ropeover: ['triceps'],
    dbover2: ['triceps'], ezover: ['triceps'], cableincline: ['triceps'], cgbp: ['triceps', 'chest'], dips: ['triceps', 'chest'], benchdip: ['triceps'], dbkickback: ['triceps'], revpushdown: ['triceps'], machtri: ['triceps'],
    cablekick: ['glutes', 'hams'], cableshrug: ['traps'], smithshrug: ['traps'], dbshrug: ['traps'], bbshrug: ['traps'], // v117+v139+v155
    legpress: ['quads', 'glutes'], legext: ['quads'], hack: ['quads', 'glutes'], goblet: ['quads', 'glutes'], kbgoblet: ['quads', 'glutes'], lunge: ['quads', 'glutes'], bblunge: ['quads', 'glutes'], splitsq: ['quads', 'glutes'], smithsquat: ['quads', 'glutes'], stepup: ['quads', 'glutes'],
    legcurl: ['hams'], seatcurl: ['hams'], rdl: ['hams', 'glutes'], kbrdl: ['hams', 'glutes'], dbrdl: ['hams', 'glutes'],
    hipthrust: ['glutes', 'hams'], glutemach: ['glutes', 'hams'], kbswing: ['glutes', 'hams'], glutebridge: ['glutes', 'hams'], pullthrough: ['glutes', 'hams'], backext: ['lowback', 'glutes', 'hams'], hipabd: ['glutes'], hipadd: ['quads', 'glutes'],
    calf: ['calves'], seatcalf: ['calves'], calfpress: ['calves'], smithcalf: ['calves'],
    crunch: ['abs'], floorcrunch: ['abs'], legraise: ['abs'], twist: ['abs'], cablecrunch: ['abs'], abwheel: ['abs'], airbike: ['abs'],
    cablefly: ['chest'], dbfly: ['chest'], pecdeck: ['chest'], incfly: ['chest'], lowcablefly: ['chest'], pullover: ['chest'],
  };
  const MUSCLE_RU = { chest: 'Грудь', back: 'Спина', shoulders: 'Плечи', reardelt: 'Задние дельты', biceps: 'Бицепс', triceps: 'Трицепс', forearms: 'Предплечья', quads: 'Квадрицепс', hams: 'Задняя поверхность', glutes: 'Ягодицы', calves: 'Икры', abs: 'Пресс', lowback: 'Поясница', traps: 'Трапеции' };
  const NAME_ID = {}; Object.values(CAT).forEach((c) => { NAME_ID[c.name] = c.id; });
  NAME_ID['Тяга гантели в наклоне'] = 'dbrow'; // версия 56: имя до переименования — для старых записей
  NAME_ID['Жим Арнольда'] = 'arnold'; // v157: старая запись из истории 11.11
  const dayKey = (d) => { d = new Date(d); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
  // v158: начало календарной недели — понедельник 00:00 локального времени
  function weekStart(now = Date.now()) {
    const d = new Date(now);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)).getTime();
  }
  // подходы на группу с понедельника 00:00 (или за последние days суток, если days задан явно): главная группа — подход целиком, вторая — половина (Hevy: primary 1, secondary 0.5)
  /* Разминка «1 раз на мышцу» (app.js warmOnce): жим груди греет и плечи с трицепсом — в обеих базах они вторые: free-exercise-db
     Leverage Incline Chest Press и Leverage Chest Press — secondary shoulders, triceps; Everkinetic dumbbell-incline-bench-press — triceps, shoulders
     (research/r24-raw). Только для разминки: подходы в неделю считаются по MUSCLE, его не трогаем. */
  const PRESS = new Set('bench dbbench chestpress decpress smithbench incbench incdbbench incmach'.split(' '));
  const warmHot = (id) => [...(MUSCLE[id] || []), ...(PRESS.has(id) ? ['shoulders', 'triceps'] : [])];
  function muscleSets(sessions, now = Date.now(), days = null) {
    const out = {}; Object.keys(MUSCLE_RU).forEach((g) => { out[g] = 0; });
    const from = days == null ? weekStart(now) : now - days * 864e5;
    for (const s of sessions) {
      const t = +new Date(s.date);
      if (isNaN(t) || t < from || t > now) continue;
      for (const e of s.exercises) {
        const id = NAME_ID[e.name], m = MUSCLE[id]; if (!m) continue;
        const raw = setsOf(e).filter(counted), mN = raw.filter((s) => s.t === 'm').length;
        const n = raw.filter((s) => s.t !== 'm').length + (mN ? Math.min(3, mN) : 0); // v146: Myo-reps (1 актив. + 3 мини) = 3 рабочих подхода по стимулу
        out[m[0]] += n; m.slice(1).forEach((g) => { out[g] += n / 2; });
      }
    }
    return out;
  }
  /* app-019: подходы на мышцу за 7 дней против нормы 10–20/нед (Schoenfeld 2017 meta; Helms/3DMJ, SBS «More Training, More Gaining» — research/r4-practitioners.md:8,12).
     Группы: грудь, спина, квадрицепс, задняя поверхность, дельты (передняя/средняя + задняя), бицепс, трицепс — руки раздельно, норма на мышцу, не на пару.
     plan — сколько даёт программа за неделю при всех трёх днях (подходы = число диапазонов); fact считает счётные подходы, вторая группа — пополам (как muscleSets). */
  const VOL_LO = 10, VOL_HI = 20;
  const VOL_HI_OF = { forearms: 24 };
  // v144: индивидуальные ориентиры MEV / MAV / MRV (RP Hypertrophy, подходы в неделю)
  const VOL_RANGES = {
    chest: { mev: 10, mav: [12, 18], mrv: 20 },
    back: { mev: 10, mav: [14, 20], mrv: 22 },
    quads: { mev: 8, mav: [12, 18], mrv: 20 },
    hams: { mev: 6, mav: [10, 16], mrv: 20 },
    shoulders: { mev: 8, mav: [12, 18], mrv: 22 },
    biceps: { mev: 8, mav: [14, 22], mrv: 24 },
    triceps: { mev: 6, mav: [12, 20], mrv: 24 },
    forearms: { mev: 8, mav: [12, 20], mrv: 24 },
  };
  const VOL_GROUPS = [['chest', ['chest']], ['back', ['back']], ['quads', ['quads']], ['hams', ['hams']], ['shoulders', ['shoulders', 'reardelt']], ['biceps', ['biceps']], ['triceps', ['triceps']], ['forearms', ['forearms']]];
  /* v115+v157: единая норма для вкладки «Тело» и «Подходы за неделю» — берём MEV из VOL_RANGES, чтобы не было рассинхрона (8/8 в норме в одном месте и «докачать 2 из 10» в другом). */
  const NORM = { reardelt: 4, abs: 4, calves: 6, glutes: 8, lowback: null };
  const normOf = (g) => (g in NORM ? NORM[g] : VOL_RANGES[g] ? VOL_RANGES[g].mev : VOL_LO);
  const VOL_RU = { chest: 'Грудь', back: 'Спина', quads: 'Квадрицепс', hams: 'Бицепс бедра', shoulders: 'Дельты', biceps: 'Бицепс', triceps: 'Трицепс', forearms: 'Предплечья' };
  function planSets(program) {
    const out = {}; Object.keys(MUSCLE_RU).forEach((g) => { out[g] = 0; }); if (!program) return out;
    for (const d of ORDER) for (const x of program[d] || []) { const m = MUSCLE[x.id] || MUSCLE[NAME_ID[x.name]]; if (!m) continue; const n = (x.ranges || []).length || 3; out[m[0]] += n; m.slice(1).forEach((g) => { out[g] += n / 2; }); }
    return out;
  }
  function muscleWeek(sessions, now = Date.now(), program = null, days = null, phase = 'bulk') {
    const f = muscleSets(sessions, now, days), pl = planSets(program), sum = (o, gs) => gs.reduce((n, g) => n + (o[g] || 0), 0);
    const isCut = phase === 'cut';
    return VOL_GROUPS.map(([key, gs]) => { const fact = sum(f, gs), plan = sum(pl, gs);
      const r = VOL_RANGES[key] || { mev: VOL_LO, mav: [VOL_LO, VOL_HI], mrv: VOL_HI_OF[key] || VOL_HI };
      const hi = isCut ? r.mav[0] : r.mrv; // v146: на сушке цель объёма в зоне MEV..нижняя MAV
      return { key, name: VOL_RU[key], fact, plan, lo: r.mev, hi, mev: r.mev, mav: r.mav, mrv: r.mrv, status: fact < r.mev ? 'low' : fact > hi ? 'high' : 'ok', planStatus: plan < r.mev ? 'low' : plan > hi ? 'high' : 'ok' }; });
  }
  /* app-019b (Денис 11.10: «быстро раскачиваюсь, мышечная память, четыре возвращения»): +1 подход по факту, а не по календарю.
     Упражнение «готово» — 2 последние тренировки подряд все счётные подходы у верха диапазона (или выше). Совет даём по группам, где план < MEV; потолок 5 подходов. */
  const VOL_MAX_SETS = 5, VOL_MIN_SETS = 2, READY_SESSIONS = 2;
  function readyForSet(sessions, ex) {
    if ((ex.ranges || []).length >= VOL_MAX_SETS) return false;
    const log = exLog(sessions, ex.name).slice(-READY_SESSIONS); if (log.length < READY_SESSIONS) return false;
    return log.every((l) => l.sets.length >= ex.ranges.length && l.sets.every((s, i) => s.reps >= ex.ranges[Math.min(i, ex.ranges.length - 1)][1]));
  }
  function volumeAdvice(sessions, program, now = Date.now(), phase = 'bulk', guard = null) {
    if (!program || phase === 'cut' || (guard && guard.on)) return [];
    return muscleWeek(sessions, now, program, null, phase).filter((g) => g.plan < g.lo).map((g) => {
      const gs = VOL_GROUPS.find((x) => x[0] === g.key)[1], exs = [];
      for (const d of ORDER) (program[d] || []).forEach((x, i) => { const m = MUSCLE[x.id] || MUSCLE[NAME_ID[x.name]]; if (m && gs.includes(m[0]) && readyForSet(sessions, x)) exs.push({ day: d, i, id: x.id, name: x.name }); });
      return { key: g.key, name: g.name, plan: g.plan, exs };
    }).filter((g) => g.exs.length);
  }
  const addSet = (ex) => ({ ...ex, ranges: [...ex.ranges, ex.ranges[ex.ranges.length - 1].slice()], kgs: [...ex.kgs, ex.kgs[ex.kgs.length - 1]] });
  const subSet = (ex) => (ex && ex.ranges && ex.ranges.length > VOL_MIN_SETS ? { ...ex, ranges: ex.ranges.slice(0, -1), kgs: ex.kgs.slice(0, -1) } : ex);
  function volumeAdjustTarget(program, key, dir) {
    if (!program) return null;
    const grp = VOL_GROUPS.find((x) => x[0] === key); if (!grp) return null;
    const gs = grp[1], cands = [];
    for (const d of ORDER) (program[d] || []).forEach((x, i) => {
      const m = MUSCLE[x.id] || MUSCLE[NAME_ID[x.name]];
      if (!m || !gs.includes(m[0])) return;
      const n = (x.ranges || []).length;
      if (dir > 0 && n < VOL_MAX_SETS) cands.push({ day: d, i, id: x.id, name: x.name, n });
      if (dir < 0 && n > VOL_MIN_SETS) cands.push({ day: d, i, id: x.id, name: x.name, n });
    });
    if (!cands.length) return null;
    cands.sort((a, b) => (dir > 0 ? a.n - b.n : b.n - a.n));
    return cands[0];
  }
  /* Усилие в подходе (Денис 11.10: «должно быть пояснение — жать на максимум или нет»). Автор программы (Nuckols guide_2024.txt:97,100):
     «stop your set 1-2 reps before failure on most sets»; ПЛАН §: изоляция — запас 0–1 (Robinson/Pelland 2024). На максимум — только подход-замер (mx). */
  const kindOf = (ex) => ex.kind || (ex.ranges && ex.ranges[0] && ex.ranges[0][0] <= 5 ? 'c' : 'i');
  // Текст для самого простого чтения (Денис 11.10: «максимально понятно»): без слов «изоляция», «отказ», «запас»
  /* Денис 20.10: «пишешь „как тяжело“, а в упражнении 8–13 повторов — непонятно». Теперь одна строка связывает усилие с целью: цель — где остановиться,
     «еле-еле» / «ещё 1–2» — как понять, что вес правильный. Двойная прогрессия — та же, что считает progress() */
  const EFFORT_RG = (ex, t) => { const r = ex.ranges && ex.ranges[0]; if (!r) return t; const [lo, hi] = r;
    if (lo === hi) return `Цель ${lo} повторов. ${t} Не вышло ${lo} — вес большой, сбавь. Сделал ${lo} и мог ещё — в следующий раз тяжелее.`; // v119: у автора повторы ровно, «10–10» Денису непонятно
    return `Цель ${lo}–${hi}. ${t} Стоп случился раньше ${lo} — вес большой, сбавь. Сделал ${hi} и мог ещё — в следующий раз тяжелее.`; };
  const EFFORT = {
    c: 'Не на максимум. Остановись, когда чувствуешь: ещё 1–2 повтора выжал бы. До последнего не выжимай.', // Денис 13.10 прочитал прежний текст как «жми на максимум» — ответ вынесен в первые слова
    i: 'Делай, пока повторы идут чисто. Чувствуешь, что следующий уже еле-еле — стоп.', // Денис 13.10: «пока мышца не загорится» — слово неправильное (жжение ≠ близость к пределу); мерило — следующий повтор
  };
  const EFFORT_MAX = 'Этот подход — на максимум: делай, пока получается чисто, без рывков. Не поднял — стоп.';
  const EFFORT_HELP = [
    ['Что значит «ещё 1–2 выжал бы»', 'Цель 8 повторов. Сделал 8 и чувствуешь: 9-й и 10-й ещё вышли бы, тяжело, но вышли бы — это правильно. Так и надо.'],
    ['Если легко', 'Сделал 8 и мог бы ещё 5 и больше — вес маленький. В следующем подходе добавь 2,5–5 кг.'],
    ['Если не дотянул', 'Не смог сделать нижнюю цифру цели (например 5 из «5–8») — вес большой. Сбавь прямо сейчас на 5–10 %: было 40 кг — поставь 36–38 кг.'],
    ['Почему не до последнего', 'Выжатый до конца подход съедает следующий и копит усталость. Сила и мышцы растут и так — пока ты каждую тренировку делаешь на повтор больше или на 2,5 кг тяжелее. Это приложение само считает.'],
    ['Когда на максимум', 'Только там, где написано «ЗАМЕР»: раз в несколько недель последний подход — до упора, пока техника чистая. Так мы меряем силу.'],
    ['Большие и маленькие упражнения', 'Жимы, тяги, жим ногами — большие: останавливайся за 1–2 повтора. Махи, сгибания на бицепс, разгибания, икры, пресс — маленькие: можно идти дальше — до момента, когда следующий повтор еле идёт.'],
  ];
  /* карта 3.12: вводные две недели после перерыва. Eure, физиотерапевт SBS (strongerbyscience.com/risks-of-returning): «Use moderate reps
     (5-8) with a moderate approximation to failure (3-5 RIR)», «Do not scratch the itch of chasing PRs»; Zourdos
     (strongerbyscience.com/returning-to-training): «Nothing strenuous at all… first two weeks». Из них взято: запас 3–5 повторов, срок
     2 недели, без подхода «на максимум». Число подходов не режем — цифры в источниках нет. back — дата возврата в зал из профиля. */
  const INTRO_DAYS = 14, INTRO_RIR = 4;
  function intro(back, now = Date.now()) {
    if (!back) return null; const t = new Date(back + 'T00:00:00').getTime(), n = Math.floor((now - t) / 864e5);
    return n >= 0 && n < INTRO_DAYS ? { day: n + 1, left: INTRO_DAYS - n } : null;
  }
  const EFFORT_INTRO = 'Первые две недели после перерыва — вес полегче. Остановись, когда чувствуешь: ещё 3–5 повторов сделал бы.';
  // большое упражнение (жим, тяга, ноги) — запас 1–2 повтора, маленькое — до «еле-еле»; делим по упражнению, а не по повторам:
  // с карты 3.12 у жима в тренажёре и тяги блока повторы 8–10, но они остаются большими
  const effort = (ex, iw) => (iw ? EFFORT_INTRO : EFFORT_RG(ex, EFFORT[MULTI.has(ex.id) ? 'c' : 'i']));
  // календарная неделя Пн–Вс: 7 дней с отметкой тренировки и «сегодня»; серия = тренировок на этой неделе из 3
  function weekStrip(sessions, now = Date.now()) {
    const mon = new Date(weekStart(now));
    const had = new Set(sessions.map((s) => dayKey(s.date))), today = dayKey(now);
    return Array.from({ length: 7 }, (_, i) => { const x = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i), k = dayKey(x); return { key: k, dom: x.getDate(), dow: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'][i], done: had.has(k), today: k === today, future: k > today }; });
  }
  // v158: сводка месяца для календаря Истории (тренировки, подходы, тоннаж, рекорды, что выросло за месяц)
  function monthStats(sessions, ym) {
    const [y, m1] = String(ym).split('-').map(Number), m0 = m1 - 1;
    const start = new Date(y, m0, 1).getTime(), end = new Date(y, m0 + 1, 1).getTime();
    const sorted = [...(sessions || [])].filter((s) => !isNaN(Date.parse(s.date))).sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
    const bestE1Before = {}, bestKgBefore = {}, preKg = {}, firstInMo = {}, maxInMo = {};
    const days = {}, moSessions = [];
    let n = 0, sets = 0, kg = 0, records = 0;
    for (const s of sorted) {
      const t = Date.parse(s.date);
      if (t >= end) break;
      const inMo = t >= start;
      if (inMo) {
        n += 1; kg += sessionVolume(s);
        const dk = dayKey(t); days[dk] = (days[dk] || 0) + 1;
        moSessions.push(s);
      }
      for (const e of (s.exercises || [])) {
        const cs = setsOf(e).filter(counted);
        if (inMo) sets += cs.length;
        const wKg = cs.reduce((mx, x) => Math.max(mx, x.kg || 0), 0);
        const e1 = bestE1(e);
        if (inMo) {
          if (e1 > 0 || wKg > 0) {
            const hadPrev = bestE1Before[e.name] != null || bestKgBefore[e.name] != null;
            if (hadPrev && ((e1 > 0 && e1 > (bestE1Before[e.name] || 0) + 0.4) || (wKg > 0 && wKg > (bestKgBefore[e.name] || 0)))) records += 1;
          }
          if (wKg > 0) {
            if (firstInMo[e.name] == null) firstInMo[e.name] = wKg;
            maxInMo[e.name] = Math.max(maxInMo[e.name] || 0, wKg);
          }
        } else if (wKg > 0) {
          preKg[e.name] = Math.max(preKg[e.name] || 0, wKg);
        }
        if (e1 > 0) bestE1Before[e.name] = Math.max(bestE1Before[e.name] || 0, e1);
        if (wKg > 0) bestKgBefore[e.name] = Math.max(bestKgBefore[e.name] || 0, wKg);
      }
    }
    const grew = Object.keys(maxInMo).map((name) => {
      const from = preKg[name] > 0 ? preKg[name] : firstInMo[name];
      const to = maxInMo[name];
      if (!(from > 0) || !(to > from)) return null;
      const diff = Math.round((to - from) * 10) / 10;
      return { name, id: NAME_ID[name], from, to, diff, pct: Math.round(((to - from) / from) * 100) };
    }).filter(Boolean).sort((a, b) => b.pct - a.pct || b.diff - a.diff);
    return { ym, year: y, month: m0, n, sets, kg, records, days, sessions: moSessions.reverse(), grew };
  }
  /* Цикл (версия 57, Денис 15.10 «встраивай»): 5 недель = 4 рабочих + 5-я разгрузка. Bell и др. 2022 (PMID 36619355): разгрузку программируют
     «every 4 to 6 weeks», 5–7 дней; RP («Every 4–8 weeks… cut volume and intensity in half», rpstrength.com/blogs/video-guides/transform-your-body-like-thor-full-scientific-workout-plan);
     Bell 2023, Delphi (PMID 37730925): частоту можно не менять, сессии короче, упражнения те же. На разгрузке подходов вдвое меньше (вверх, минимум 1),
     вес — как в режиме «deload» чек-ина (−10 % до шага снаряда, easeKgs). «Контроль 1ПМ» на 8-й неделе (app-024) из цикла убран: это была только надпись на карточке,
     замер сил идёт отдельно, по упражнению, раз в TEST_DAYS (testDue); на разгрузочной неделе его не ставим. Предложение сменить упражнения — в 1-й неделе цикла ≥ 2 (swapPlan). */
  const WEEK_GOAL = 3, BLOCK_WEEKS = 5, DELOAD_WEEK = 5, BREAK_DAYS = 14;
  // v138 (Денис 24.11: «месяц прошёл, но я столько не занимался — а он уже даёт разгрузку»):
  // неделя цикла считается по реальным тренировкам (по WEEK_GOAL = 3 на неделю), а перерыв >= 14 дней сам считается отдыхом и обнуляет счётчик до 1-й недели
  function blockWeek(sessions, now = Date.now(), pid = PID, from = 0, deferCycle = 0) {
    const times = sessions.filter((s) => s.p === pid && +new Date(s.date) >= from && +new Date(s.date) <= now).map((s) => +new Date(s.date)).sort((a, b) => a - b);
    if (!times.length) return { week: 0, len: BLOCK_WEEKS, started: false };
    const gap = BREAK_DAYS * 864e5;
    if (now - times[times.length - 1] >= gap) return { week: 1, len: BLOCK_WEEKS, started: true, cycle: 1, deload: false, deloadIn: DELOAD_WEEK - 1, fresh: false };
    let startIdx = 0;
    for (let i = times.length - 1; i > 0; i--) { if (times[i] - times[i - 1] >= gap) { startIdx = i; break; } }
    const done = times.length - startIdx, n0 = Math.floor(done / WEEK_GOAL);
    let cycle = Math.floor(n0 / BLOCK_WEEKS) + 1, week = (n0 % BLOCK_WEEKS) + 1, len = BLOCK_WEEKS, deferred = false;
    if (deferCycle > 0) {
      const extraStart = deferCycle * BLOCK_WEEKS;
      if (n0 === extraStart) { cycle = deferCycle; week = BLOCK_WEEKS + 1; len = BLOCK_WEEKS + 1; deferred = true; }
      else if (n0 > extraStart) { const n1 = n0 - 1; cycle = Math.floor(n1 / BLOCK_WEEKS) + 1; week = (n1 % BLOCK_WEEKS) + 1; }
      else if (cycle === deferCycle) { len = BLOCK_WEEKS + 1; deferred = true; }
    }
    const dlWeek = deferred ? BLOCK_WEEKS + 1 : DELOAD_WEEK;
    return { week, len, started: true, cycle, deload: week === dlWeek, deloadIn: week < dlWeek ? dlWeek - week : null, fresh: week === 1 && cycle >= 2, ...(deferred ? { deferred: true } : {}) };
  }
  // v145: авто-реакция на 2 подряд пост-фидбэка RP (Легко + < MRV -> +1 подход; В хлам -> -1 подход / разгрузка)
  function fbAdvice(sessions, program, day, pid = PID, opts = {}) {
    const recent = (sessions || []).filter((s) => s.p === pid && s.fb && s.fb.load).slice(-2);
    if (recent.length < 2) return null;
    if (recent.every((s) => s.fb.load === 'easy')) {
      if (opts && (opts.phase === 'cut' || (opts.guard && opts.guard.on))) return null; // v146: на сушке и при недоборе белка/сна объём не растим
      const pl = program ? planSets(program) : {}, list = (program && program[day]) || [];
      const muscles = [...new Set(list.map((e) => (MUSCLE[e.id] || [])[0]).filter((g) => g && VOL_RANGES[g] && (pl[g] || 0) < VOL_RANGES[g].mrv))];
      if (!muscles.length) return null;
      return { kind: 'add', muscles, reason: '2 тренировки подряд легко' };
    }
    if (recent.every((s) => s.fb.load === 'wrecked')) {
      const list = (program && program[day]) || [];
      const muscles = [...new Set(list.map((e) => (MUSCLE[e.id] || [])[0]).filter(Boolean))];
      return { kind: 'sub', muscles, reason: '2 тренировки подряд «в хлам»' };
    }
    return null;
  }
  // v145: реактивный делоад — срабатывает раньше 5-й недели при >= 2 сигналах усталости за 14 дней
  function reactiveDeload(sessions, { now = Date.now(), pid = PID, ci = null, joint = null, program = null } = {}) {
    const win = 14 * DAY, rec = (sessions || []).filter((s) => s.p === pid && Date.parse(s.date) >= now - win && Date.parse(s.date) <= now);
    const signals = [];
    const baseNames = new Set();
    if (program) Object.values(program).flat().forEach((e) => { if (e && MULTI.has(e.id)) baseNames.add(e.name); });
    rec.forEach((s) => (s.exercises || []).forEach((e) => { const id = NAME_ID[e.name]; if (MULTI.has(id)) baseNames.add(e.name); }));
    let badBase = 0;
    for (const name of baseNames) {
      const log = exLog(sessions || [], name);
      if (isStalled(log, now)) { badBase++; continue; }
      const rlog = log.filter((x) => Date.parse(x.date) >= now - win && Date.parse(x.date) <= now);
      if (rlog.length >= 2) {
        const a = rlog[rlog.length - 2].e1, b = rlog[rlog.length - 1].e1;
        if (a > 0 && b < a * 0.97) badBase++;
      }
    }
    if (badBase >= 2) signals.push({ id: 'stall', text: `застой или спад в ${badBase} базовых` });
    const cis = rec.map((s) => s.ci).filter(Boolean);
    if (ci && ciFresh(ci, now) && !cis.some((x) => x.t === ci.t)) cis.push(ci);
    const badCi = cis.filter((c) => c.ready <= 2 || (c.sleep != null && c.sleep <= 2 && c.ready <= 3)).length;
    if (badCi >= 2) signals.push({ id: 'checkin', text: `${badCi} тяжёлых чек-ина сна/готовности` });
    const jVals = Object.values(joint || {});
    const hasJoint = jVals.some((x) => x && x.s === 'pain') || jVals.filter((x) => x && x.s === 'pull').length >= 2 || rec.some((s) => s.fb && s.fb.joint === 'pain');
    if (hasJoint) signals.push({ id: 'joint', text: 'суставной дискомфорт' });
    const wrecked = rec.filter((s) => s.fb && s.fb.load === 'wrecked').length;
    if (wrecked >= 1) signals.push({ id: 'wrecked', text: wrecked > 1 ? `фидбэк «в хлам» (${wrecked}×)` : 'фидбэк «в хлам»' });
    return { on: signals.length >= 2, signals };
  }
  // v145: можно отложить плановую разгрузку на 1 неделю (1 раз за цикл), если все метрики зелёные и есть PR за 14 дней
  function canDeferDeload(sessions, bw, opts = {}) {
    if (!bw || !bw.deload || bw.deferred) return false;
    const now = opts.now || Date.now(), pid = opts.pid || PID;
    const rd = reactiveDeload(sessions, { ...opts, now, pid });
    if (rd.signals.length > 0) return false;
    const win = 14 * DAY, rec = (sessions || []).filter((s) => s.p === pid && Date.parse(s.date) >= now - win && Date.parse(s.date) <= now);
    return rec.some((s) => sessionRecords(sessions, s).length > 0);
  }
  // подходов на разгрузке: вдвое меньше, вверх, не меньше одного
  const deloadSets = (n) => Math.max(1, Math.ceil(n / 2));
  // упражнение на разгрузочную неделю: первые deloadSets подходов; вес — как у режима deload (веса считает easeKgs)
  const deloadEx = (ex, kgs) => { const n = deloadSets(ex.ranges.length); return { ...ex, ranges: ex.ranges.slice(0, n), kgs: (kgs || ex.kgs).slice(0, n) }; };

  /* Застой -> +1 подход (версия 57). Раньше при застое только предлагался сброс до 90 %. Теперь при первом застое упражнения, если у его главной мышцы
     в программе меньше 20 подходов в неделю, сначала предлагаем +1 подход (копия последнего): ACSM 2026 (PMID 41843416) и Pelland 2026 (PMID 41343037) — отдача от объёма
     падает около 18–20 подходов в неделю. Не больше +1 на упражнение за цикл (added[день:id] = {c: номер цикла}); повторный застой в том же цикле, мышца ≥ 20 или 5 подходов
     (VOL_MAX_SETS) — прежний сброс до 90 %. Подходы в неделю считает planSets, группа — как в «Подходах на мышцу» (дельты вместе с задними). */
  const STALL_ADD_MAX = 20;
  function weekSetsOf(program, id) {
    const g = (MUSCLE[id] || [])[0]; if (!g) return null;
    const grp = VOL_GROUPS.find((x) => x[1].includes(g)), pl = planSets(program);
    return (grp ? grp[1] : [g]).reduce((n, k) => n + (pl[k] || 0), 0);
  }
  function stallAddOk(program, day, ex, added, cycle, phase = 'bulk', guard = null) {
    if (phase === 'cut' || (guard && guard.on)) return false; // v146: на сушке и при недоборе белка/сна автодобавка объёма заблокирована
    const w = weekSetsOf(program, ex.id); if (w == null || w >= STALL_ADD_MAX || (ex.ranges || []).length >= VOL_MAX_SETS) return false;
    const a = (added || {})[day + ':' + ex.id]; return !(a && a.c === (cycle || 0));
  }

  /* Смена упражнений после разгрузки (версия 57). Nippard Essentials: «same exercises for four weeks before they are swapped out»; RP: «Reset to MEV with fresh exercises»;
     Kassiano 2022 (PMID 35438660): «excessive, random variation may compromise» — поэтому раз в цикл, не больше SWAP_MAX на день, только изолирующие с непустой заменой (ALT),
     по очереди (сначала те, что давно не предлагали) и не те, что меняли в прошлом цикле. hist: [{c, day, slot, ok}], cycle — номер цикла (blockWeek.cycle). */
  const SWAP_MAX = 2;
  const HAND_ONLY = new Set(['wristcurl', 'revwrist']); // 20.10: у запястий появились замены — только руками через ⋮, в смену после разгрузки не идут (как было в версии 57)
  function swapPlan(program, hist, cycle, day, arch) {
    const h = (hist || []).filter((x) => x.day === day), lastC = (slot) => h.filter((x) => x.slot === slot).reduce((m, x) => Math.max(m, x.c), 0);
    // замена — только на то, чего нет в других днях: упражнение, которое и так делаем, — не новое (сидя → лёжа, когда лёжа уже в дне B, = два раза лёжа)
    const other = new Set(ORDER.flatMap((d) => (d === day ? [] : (program[d] || []).map((x) => x.id)))), fresh = (e) => alternatives(program, day, e, arch).filter((x) => !other.has(x.id));
    const c = (program[day] || []).map((e, i) => ({ e, i, slot: e.slot || e.id })).filter(({ e, slot }) => !MULTI.has(e.id) && !HAND_ONLY.has(slot) && SLOT_KIND[day][slot] !== 'c'
      && lastC(slot) !== cycle && !h.some((x) => x.slot === slot && x.c === cycle - 1 && x.ok) && fresh(e).length);
    c.sort((a, b) => lastC(a.slot) - lastC(b.slot) || a.i - b.i);
    return c.slice(0, SWAP_MAX).map(({ e, slot }) => { const to = fresh(e)[0]; return { slot, from: e.id, fromName: e.name, to: to.id, toName: to.name }; });
  }
  // замена с весом: «подбери», либо вес этого упражнения в другом дне (те же повторы), либо вес его последней тренировки из истории
  function swapTo(prog, sessions, day, fromId, toId, arch) {
    const p = swap(prog, day, fromId, toId, arch); if (!p) return null;
    const i = p[day].findIndex((e) => e.id === toId), e = p[day][i]; if (e.kgs.some((k) => k != null)) return p;
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const twin = ORDER.flatMap((x) => (x === day ? [] : p[x] || [])).find((x) => x.id === toId && same(x.ranges, e.ranges) && x.kgs.every((k) => k != null));
    let kgs = twin ? twin.kgs.slice() : null;
    if (!kgs) { const pe = perfEntry(sessions || [], e.name), ws = pe ? pe.sets.filter((x) => x.t !== 'w' && x.t !== 'd' && x.kg > 0) : []; if (ws.length) kgs = e.ranges.map((_, j) => ws[Math.min(j, ws.length - 1)].kg); }
    if (kgs) p[day][i] = { ...e, kgs };
    return p;
  }

  /* ---------- замеры тела (app-020) ----------
     Одна запись на дату, любое поле можно не заполнять — схема BodyMeasurement в API Hevy (api.hevyapp.com/docs, /v1/body_measurements/{date}).
     «Раз в две-три недели» — hevyapp.com/features/track-body-measurements. Две даты рядом — MacroFactor Help 122 (Compare All Metrics);
     разница в сантиметрах и строка веса из S.weights — наше. Порядок полей наш: пары Л/П стоят рядом в форме.
     Фото — в той же записи (Hevy «Add Picture», остальные поля можно не заполнять), три вида, по одному на день (MacroFactor Help 121, 117);
     в записи только метки ph {f, s, b}, сами картинки — в IndexedDB. Фото раз в 4–5 недель — hevyapp.com/features/progress-photos. */
  const PHOTO_VIEWS = [['f', 'Спереди'], ['s', 'Сбоку'], ['b', 'Сзади']], PHOTO_DAYS = 28;
  /* v97 (Денис 22.10: «бёдра есть, задницы нет — что ещё надо?»): набор Hevy ∩ MacroFactor — плечи, грудь, талия, ягодицы (hips), бицепс, предплечье, бедро, икра
     (hevyapp.com/features/track-body-measurements; macrofactor.com/body-metrics; research/r64-measures). Шея есть только у Hevy (для % жира по формуле Navy) — не берём.
     Ключи старых записей не меняются: chest, waist, bicL/R, thighL/R. */
  const MEASURES = [['shoul', 'Плечи'], ['chest', 'Грудь'], ['waist', 'Талия'], ['hips', 'Ягодицы'], ['bicL', 'Бицепс Л'], ['bicR', 'Бицепс П'],
    ['foreL', 'Предплечье Л'], ['foreR', 'Предплечье П'], ['thighL', 'Бедро Л'], ['thighR', 'Бедро П'], ['calfL', 'Икра Л'], ['calfR', 'Икра П']];
  const MEASURE_DAYS = 14, MEASURE_MIN = 10, MEASURE_MAX = 250;
  const noon = (date) => new Date(date + 'T12:00:00').getTime();
  // значение поля: пусто → null; не число или вне 10–250 см → NaN (форма вернёт фокус в поле)
  function measureVal(v) {
    if (v == null || String(v).trim() === '') return null;
    const n = Math.round(parseFloat(String(v).replace(',', '.')) * 10) / 10;
    return n >= MEASURE_MIN && n <= MEASURE_MAX ? n : NaN;
  }
  // запись на дату заменяется целиком; все поля пустые и фото нет → запись этой даты убирается
  function measureSet(list, date, vals, ph) {
    const e = { date }, p = {};
    PHOTO_VIEWS.forEach(([v]) => { if (ph && ph[v]) p[v] = 1; }); if (Object.keys(p).length) e.ph = p;
    MEASURES.forEach(([k]) => { const v = measureVal(vals[k]); if (v != null && !isNaN(v)) e[k] = v; });
    const rest = (list || []).filter((m) => m.date !== date);
    return (Object.keys(e).length > 1 ? rest.concat([e]) : rest).sort((a, b) => (a.date < b.date ? -1 : 1));
  }
  const measureSeries = (list, key) => (list || []).filter((m) => m[key] != null).map((m) => ({ t: noon(m.date), v: m[key], date: m.date }));
  // последнее значение каждого замера и разница с прошлой записью ЭТОГО ЖЕ замера (поля бывают пустыми — прошлая дата не годится)
  function measureLast(list) {
    return MEASURES.map(([key, name]) => {
      const s = measureSeries(list, key), l = s[s.length - 1], p = s[s.length - 2];
      return { key, name, v: l ? l.v : null, date: l ? l.date : null, d: l && p ? Math.round((l.v - p.v) * 10) / 10 : null };
    });
  }
  // две даты рядом; вес — последняя запись S.weights не старше 7 дней до даты
  function measureCompare(list, d1, d2, weights) {
    const at = (d) => (list || []).find((m) => m.date === d) || {};
    const wAt = (d) => { const w = (weights || []).filter((x) => x.date <= d && noon(d) - noon(x.date) <= 7 * DAY).sort((a, b) => (a.date < b.date ? -1 : 1)).pop(); return w ? w.kg : null; };
    const row = (key, name, unit, a, b) => ({ key, name, unit, a: a == null ? null : a, b: b == null ? null : b, d: a != null && b != null ? Math.round((b - a) * 10) / 10 : null });
    const A = at(d1), B = at(d2);
    return [row('kg', 'Вес', 'кг', wAt(d1), wAt(d2))].concat(MEASURES.map(([k, n]) => row(k, n, 'см', A[k], B[k])));
  }
  function measureDue(list, now = Date.now()) {
    return dueOf((list || []).filter((m) => MEASURES.some(([k]) => m[k] != null)), now, MEASURE_DAYS); // запись из одних фото замером не считается
  }
  const photoDue = (list, now = Date.now()) => dueOf((list || []).filter((m) => m.ph), now, PHOTO_DAYS);
  function dueOf(l, now, every) {
    const x = l[l.length - 1]; if (!x) return { last: null, days: null, due: true };
    const days = Math.round((noon(dstr(now)) - noon(x.date)) / DAY);
    return { last: x.date, days, due: days >= every };
  }

  /* r45 (Денис 20.10, макет design/v9): уровни силы по таблицам Strength Level — мужчина, «By Bodyweight» 50–140 кг шаг 5, 1ПМ ступеней
     Beginner/Novice/Intermediate/Advanced/Elite = сильнее 5/20/50/80/95 % лифтеров (strengthlevel.com/about, 2015). Таблицы — research/r45-sl/sl.json,
     страницы и замены — там же (incmach, revfly, свой вес — страницы нет). Между строками веса тела и между порогами — линейно (SL сама интерполирует, about §2007).
     1ПМ — Эпли по подходу 1–10 повт (SL принимает 1–10), разминка не идёт. leverrow — вес на одну руку, у SL Machine Row общий → ×2.
     Общий уровень = среднее «сильнее X %» по упражнениям (лучший 1ПМ каждого), как Symmetric Strength: «The total strength score averages the highest scores
     in each category» (symmetricstrength.com/about). Ниже Beginner «сильнее X %» не пишем; в среднее идёт 5 × 1ПМ / порог Beginner — арифметика наша.
     Мышца — её главное упражнение (главная группа MUSCLE, больше всего записей). */
  const SL = {
    chestpress: [[20,37,59,87,119],[24,41,65,94,126],[27,45,70,100,134],[30,50,75,106,141],[33,53,80,112,147],[36,57,85,117,154],[39,61,89,123,160],[42,64,93,128,165],[45,68,98,132,171],[47,71,102,137,176],[50,74,105,142,181],[53,78,109,146,186],[55,81,113,150,191],[58,84,116,154,195],[60,87,120,158,200],[62,89,123,162,204],[65,92,126,166,208],[67,95,129,169,212],[69,98,132,173,216]],
    latpull: [[29,43,60,79,101],[32,47,64,85,107],[35,50,69,90,113],[39,54,73,95,118],[42,57,77,99,123],[44,61,81,104,128],[47,64,85,108,133],[50,67,88,112,137],[52,70,92,116,142],[55,73,95,120,146],[57,76,98,123,150],[60,79,101,127,154],[62,81,104,130,157],[64,84,107,133,161],[66,86,110,136,164],[68,89,112,139,167],[70,91,115,142,171],[72,93,118,145,174],[74,95,120,148,177]],
    legpress: [[51,89,141,204,275],[61,102,157,223,298],[71,115,173,242,319],[81,127,188,260,339],[90,139,202,277,359],[100,151,216,293,377],[109,162,230,309,395],[118,173,243,324,412],[127,184,255,338,429],[135,194,268,353,444],[144,205,280,366,460],[152,214,291,379,475],[160,224,302,392,489],[168,234,313,405,503],[176,243,324,417,516],[184,252,334,429,529],[191,261,344,440,542],[199,269,354,451,554],[206,278,364,462,567]],
    seatcurl: [[23,38,58,83,111],[26,42,63,89,117],[29,45,67,94,123],[31,49,72,99,128],[34,52,76,103,134],[36,55,79,108,139],[39,58,83,112,144],[41,61,86,116,148],[44,64,90,120,152],[46,67,93,123,157],[48,69,96,127,161],[50,72,99,130,164],[52,74,102,134,168],[54,77,105,137,172],[56,79,107,140,175],[58,81,110,143,179],[60,84,113,146,182],[62,86,115,149,185],[63,88,118,152,188]],
    cablelat: [[1,5,11,20,31],[1,5,12,21,32],[2,6,13,22,34],[2,6,14,23,35],[2,7,14,25,37],[3,8,15,26,38],[3,8,16,27,39],[3,9,17,28,40],[4,9,18,29,41],[4,10,18,29,43],[4,10,19,30,44],[5,11,20,31,45],[5,11,20,32,46],[5,12,21,33,47],[6,12,22,34,47],[6,13,22,34,48],[6,13,23,35,49],[7,14,23,36,50],[7,14,24,36,51]],
    dbcurl: [[4,9,15,23,32],[5,10,16,25,34],[6,11,18,26,36],[6,11,19,28,38],[7,12,20,29,39],[8,13,21,30,41],[8,14,22,32,42],[9,15,23,33,44],[9,16,24,34,45],[10,16,25,35,47],[11,17,26,36,48],[11,18,27,37,49],[12,19,28,38,50],[12,19,28,39,51],[13,20,29,40,52],[13,21,30,41,53],[14,21,31,42,54],[14,22,31,43,55],[15,22,32,44,56]],
    dbtri: [[2,6,12,22,33],[2,7,14,24,35],[3,8,16,26,38],[4,9,17,28,40],[5,10,19,30,42],[5,11,20,31,45],[6,12,22,33,47],[7,13,23,35,49],[7,14,24,37,51],[8,15,26,38,53],[9,16,27,40,54],[10,17,28,41,56],[10,18,29,43,58],[11,19,30,44,59],[12,20,32,45,61],[12,21,33,47,63],[13,22,34,48,64],[14,23,35,49,65],[14,24,36,51,67]],
    wristcurl: [[3,9,18,30,45],[4,10,20,32,47],[5,11,21,34,50],[5,12,23,36,52],[6,13,24,38,54],[7,14,25,40,56],[7,15,27,41,58],[8,16,28,43,60],[9,17,29,44,62],[9,18,30,46,63],[10,19,32,47,65],[11,20,33,49,67],[11,21,34,50,68],[12,22,35,51,70],[12,22,36,52,71],[13,23,37,53,72],[14,24,38,55,74],[14,25,39,56,75],[15,25,40,57,76]],
    revwrist: [[1,5,12,23,36],[1,5,13,24,37],[1,6,14,25,39],[2,6,14,26,40],[2,7,15,27,41],[2,7,16,27,42],[2,7,16,28,43],[2,8,17,29,44],[3,8,17,30,45],[3,9,18,30,45],[3,9,18,31,46],[3,9,19,32,47],[3,10,19,32,48],[4,10,20,33,48],[4,10,20,33,49],[4,10,21,34,50],[4,11,21,34,50],[4,11,21,35,51],[5,11,22,35,52]],
    leverrow: [[23,41,66,97,131],[27,47,73,105,141],[31,52,80,113,151],[35,57,86,121,159],[39,62,92,128,168],[43,67,98,135,176],[47,72,104,142,184],[51,77,110,148,191],[54,81,115,155,198],[58,86,120,161,205],[62,90,125,167,211],[65,94,130,172,218],[68,98,135,178,224],[72,102,140,183,230],[75,106,144,188,236],[78,110,148,193,241],[81,113,153,198,247],[84,117,157,203,252],[87,120,161,207,257]],
    legext: [[29,49,75,106,142],[32,53,80,113,149],[36,57,85,119,156],[39,61,90,125,163],[42,65,95,130,169],[45,69,99,135,175],[48,72,103,140,180],[51,76,108,145,186],[53,79,111,149,191],[56,82,115,154,196],[58,85,119,158,201],[61,88,122,162,205],[63,91,126,166,209],[65,94,129,170,214],[68,97,132,173,218],[70,99,135,177,222],[72,102,138,180,225],[74,104,141,183,229],[76,107,144,187,233]],
    legcurl: [[15,27,43,63,85],[18,31,47,68,91],[21,34,52,73,96],[23,37,55,77,102],[25,40,59,82,107],[28,43,63,86,112],[30,46,66,90,116],[32,49,70,94,121],[35,51,73,98,125],[37,54,76,101,129],[39,57,79,105,133],[41,59,82,108,137],[43,62,85,111,140],[45,64,87,114,144],[47,66,90,117,147],[49,68,93,120,150],[51,71,95,123,154],[52,73,98,126,157],[54,75,100,129,160]],
    cablecurl: [[10,20,35,53,74],[12,23,38,57,79],[13,25,41,61,83],[15,27,44,64,87],[17,29,46,67,91],[18,31,49,70,94],[20,33,51,73,98],[21,35,54,76,101],[23,37,56,79,104],[24,39,58,81,107],[25,41,60,84,110],[27,42,62,86,113],[28,44,64,89,116],[29,46,66,91,118],[31,47,68,93,121],[32,49,70,95,123],[33,50,72,97,126],[34,52,74,100,128],[35,53,75,101,130]],
    pushdown: [[10,21,36,55,78],[12,23,40,60,83],[14,26,43,64,89],[16,29,47,69,93],[18,31,50,73,98],[20,34,53,76,102],[22,36,56,80,107],[23,39,59,83,111],[25,41,62,87,115],[27,43,65,90,118],[29,46,67,93,122],[30,48,70,96,125],[32,50,72,99,129],[34,52,75,102,132],[35,54,77,105,135],[37,56,79,107,138],[38,58,82,110,141],[40,59,84,113,144],[41,61,86,115,147]],
    calf: [[22,50,92,146,210],[26,57,101,158,223],[31,63,110,168,236],[35,70,118,179,249],[40,76,126,189,260],[44,82,134,198,271],[49,88,141,207,282],[53,94,148,216,292],[57,99,155,224,302],[61,104,162,232,311],[65,110,169,240,320],[69,115,175,247,329],[73,120,181,255,337],[77,125,187,262,345],[81,129,193,269,353],[84,134,198,275,360],[88,138,204,282,368],[91,143,209,288,375],[95,147,214,294,382]],
    shpress: [[11,25,44,70,100],[14,29,50,77,108],[17,33,56,84,116],[20,38,61,91,124],[23,42,66,97,131],[26,46,71,103,138],[29,50,76,109,145],[32,53,81,114,152],[35,57,86,120,158],[38,61,90,125,164],[41,64,94,130,170],[44,68,99,135,175],[47,71,103,140,181],[49,75,107,145,186],[52,78,111,149,191],[55,81,115,154,196],[57,84,118,158,201],[60,87,122,162,206],[62,90,126,166,211]],
    cablefly: [[2,9,21,38,60],[3,11,24,42,65],[4,12,26,46,69],[5,14,29,49,73],[6,16,31,52,77],[7,18,34,55,81],[8,19,36,58,84],[9,21,39,61,88],[10,23,41,64,91],[11,24,43,67,95],[13,26,45,69,98],[14,27,47,72,101],[15,29,49,74,104],[16,31,51,77,106],[17,32,53,79,109],[18,33,55,81,112],[19,35,57,84,114],[20,36,58,86,117],[21,38,60,88,119]],
    leverpull: [[29,43,60,79,101],[32,47,64,85,107],[35,50,69,90,113],[39,54,73,95,118],[42,57,77,99,123],[44,61,81,104,128],[47,64,85,108,133],[50,67,88,112,137],[52,70,92,116,142],[55,73,95,120,146],[57,76,98,123,150],[60,79,101,127,154],[62,81,104,130,157],[64,84,107,133,161],[66,86,110,136,164],[68,89,112,139,167],[70,91,115,142,171],[72,93,118,145,174],[74,95,120,148,177]],
    hammer: [[5,9,15,22,30],[6,10,16,24,32],[7,12,18,26,34],[8,13,20,28,37],[9,14,21,29,39],[10,15,23,31,41],[11,16,24,33,42],[12,18,25,34,44],[12,19,27,36,46],[13,20,28,37,48],[14,21,29,39,49],[15,22,30,40,51],[16,23,31,41,52],[17,24,33,43,54],[17,25,34,44,55],[18,26,35,45,57],[19,27,36,46,58],[20,27,37,48,59],[20,28,38,49,61]],
    revcurl: [[6,13,24,37,53],[8,15,27,41,57],[9,18,29,44,61],[11,20,32,48,65],[12,22,35,51,69],[14,24,38,54,73],[15,26,40,57,76],[17,28,42,60,80],[18,30,45,63,83],[20,32,47,66,86],[21,34,49,68,89],[23,35,52,71,92],[24,37,54,73,95],[26,39,56,76,98],[27,40,58,78,100],[28,42,60,80,103],[30,44,62,82,105],[31,45,63,85,108],[32,47,65,87,110]],
    smithbench: [[27,41,59,79,102],[32,47,65,87,111],[36,52,72,94,119],[41,57,78,101,127],[45,62,84,108,134],[49,67,89,114,141],[53,72,95,120,148],[57,76,100,126,154],[61,81,105,132,161],[65,85,110,138,167],[68,89,115,143,173],[72,94,119,148,178],[75,98,124,153,184],[79,101,128,158,189],[82,105,132,163,194],[86,109,137,167,200],[89,113,141,172,204],[92,116,145,176,209],[95,120,148,180,214]],
    dbrow: [[8,16,26,38,52],[10,18,29,42,57],[12,21,32,46,61],[14,23,35,49,65],[16,25,38,53,69],[17,27,40,56,73],[19,30,43,59,76],[21,32,46,62,80],[23,34,48,65,83],[24,36,51,68,86],[26,38,53,70,89],[28,40,55,73,92],[29,42,57,75,95],[31,44,60,78,98],[32,45,62,80,100],[34,47,64,83,103],[35,49,66,85,106],[37,51,68,87,108],[38,52,70,89,111]],
    smithsquat: [[27,47,73,105,141],[32,53,81,115,152],[37,60,89,124,163],[42,66,97,133,174],[47,72,104,142,183],[52,78,111,150,193],[57,84,118,158,202],[62,90,125,166,210],[66,95,131,173,219],[71,101,138,180,227],[75,106,144,187,234],[79,111,149,194,242],[83,116,155,200,249],[87,120,161,207,256],[91,125,166,213,263],[95,130,171,219,270],[99,134,176,225,276],[103,138,181,230,282],[107,143,186,236,288]],
    latpullrev: [[33,48,66,88,112],[36,52,71,94,118],[40,56,76,99,124],[43,60,80,104,129],[46,63,84,109,135],[49,67,88,113,140],[52,70,92,118,145],[54,73,96,122,149],[57,76,99,126,154],[60,79,103,129,158],[62,82,106,133,162],[64,85,109,137,166],[67,88,112,140,169],[69,90,115,143,173],[71,93,118,146,176],[73,95,121,150,180],[76,98,124,153,183],[78,100,126,155,186],[80,102,129,158,189]],
    hipthrust: [[20,46,85,135,193],[26,55,96,149,210],[32,63,107,163,227],[38,72,118,176,242],[44,80,129,189,257],[50,88,139,201,272],[56,96,149,213,285],[62,104,158,225,298],[68,111,168,236,311],[74,119,177,246,324],[80,126,186,257,335],[86,133,194,267,347],[91,140,203,277,358],[97,147,211,286,369],[102,154,219,295,379],[107,160,227,305,390],[113,167,234,313,400],[118,173,242,322,409],[123,179,249,330,419]],
    incdbbench: [[10,16,24,32,42],[12,19,26,36,46],[14,21,29,39,49],[16,23,32,42,53],[18,25,34,45,56],[20,27,37,48,59],[22,29,39,50,62],[23,32,42,53,65],[25,33,44,55,68],[27,35,46,58,71],[28,37,48,60,73],[30,39,50,63,76],[31,41,52,65,78],[33,42,54,67,81],[34,44,56,69,83],[36,46,58,71,85],[37,47,60,73,87],[39,49,61,75,89],[40,51,63,77,91]],
    incbench: [[22,34,49,66,86],[27,40,56,74,94],[32,45,62,82,103],[36,51,69,89,111],[41,56,75,96,119],[45,61,81,103,126],[50,66,87,109,134],[54,71,92,116,141],[58,76,98,122,147],[62,81,103,128,154],[66,86,108,134,160],[70,90,113,139,166],[74,94,118,145,172],[78,99,123,150,178],[82,103,128,155,184],[85,107,132,160,189],[89,111,137,165,195],[93,115,141,170,200],[96,119,145,175,205]],
    tbarrow: [[16,30,48,71,97],[20,35,54,78,105],[24,39,60,85,114],[27,44,66,92,122],[31,49,72,99,129],[35,53,77,105,136],[38,58,82,111,143],[42,62,87,117,150],[45,66,92,123,156],[48,70,97,129,163],[52,74,102,134,169],[55,78,106,139,175],[58,82,111,144,180],[61,85,115,149,186],[64,89,119,154,191],[67,92,123,158,196],[70,96,127,163,201],[73,99,131,167,206],[76,103,135,172,211]],
    cablerow: [[26,40,57,78,101],[30,44,63,84,108],[33,49,68,90,115],[37,53,73,96,122],[40,57,78,102,128],[44,61,83,107,134],[47,65,87,112,140],[50,69,91,117,145],[53,72,96,122,150],[56,76,100,127,155],[59,79,104,131,160],[62,83,107,135,165],[65,86,111,139,170],[68,89,115,143,174],[70,92,118,147,178],[73,95,122,151,182],[76,98,125,155,186],[78,101,128,158,190],[81,104,131,162,194]],
    bblunge: [[14,28,48,74,104],[17,33,55,82,113],[20,37,61,89,122],[24,42,66,96,130],[27,46,72,103,138],[30,51,77,109,145],[34,55,82,116,153],[37,59,88,122,159],[40,63,92,127,166],[43,67,97,133,172],[47,71,102,138,179],[50,75,106,144,184],[53,78,111,149,190],[56,82,115,154,196],[59,86,119,159,201],[61,89,123,163,207],[64,92,127,168,212],[67,96,131,172,217],[70,99,135,177,222]],
    rdl: [[32,51,76,106,140],[37,58,85,117,152],[43,65,93,127,163],[49,72,102,136,174],[54,79,110,145,184],[60,85,117,154,194],[65,92,125,163,203],[70,98,132,171,213],[75,104,139,179,221],[80,110,145,186,230],[85,115,152,194,238],[90,121,158,201,246],[95,126,164,208,254],[99,132,170,214,261],[104,137,176,221,268],[108,142,182,227,275],[112,147,188,233,282],[116,151,193,240,289],[121,156,198,245,295]],
    hack: [[30,58,97,146,203],[36,66,107,159,218],[41,73,117,171,231],[47,81,126,182,245],[52,88,135,193,257],[58,95,144,203,269],[63,102,152,213,280],[69,109,161,223,291],[74,115,168,232,302],[79,121,176,241,312],[84,127,183,249,321],[88,133,190,257,331],[93,139,197,265,340],[98,145,204,273,349],[102,150,210,281,357],[107,156,217,288,365],[111,161,223,295,373],[115,166,229,302,381],[119,171,235,309,389]],
    lunge: [[4,10,20,32,46],[5,12,21,34,49],[6,13,23,37,52],[7,14,25,39,55],[8,16,27,41,57],[9,17,28,43,59],[10,18,30,45,62],[10,19,31,47,64],[11,20,33,48,66],[12,21,34,50,68],[13,23,36,52,70],[14,24,37,53,71],[14,25,38,55,73],[15,26,39,56,75],[16,27,41,58,77],[17,28,42,59,78],[17,28,43,60,80],[18,29,44,62,81],[19,30,45,63,83]],
    dbbench: [[9,16,24,35,47],[11,18,27,39,51],[13,20,30,42,55],[14,22,33,45,58],[16,24,35,48,62],[17,26,37,51,65],[19,28,40,53,68],[21,30,42,56,71],[22,32,44,58,74],[24,34,46,61,76],[25,36,48,63,79],[27,37,50,65,82],[28,39,52,68,84],[29,41,54,70,86],[31,42,56,72,89],[32,44,58,74,91],[33,45,59,76,93],[35,47,61,78,95],[36,48,63,80,97]],
    seatrow: [[23,41,66,97,131],[27,47,73,105,141],[31,52,80,113,151],[35,57,86,121,159],[39,62,92,128,168],[43,67,98,135,176],[47,72,104,142,184],[51,77,110,148,191],[54,81,115,155,198],[58,86,120,161,205],[62,90,125,167,211],[65,94,130,172,218],[68,98,135,178,224],[72,102,140,183,230],[75,106,144,188,236],[78,110,148,193,241],[81,113,153,198,247],[84,117,157,203,252],[87,120,161,207,257]],
    ohp: [[16,25,36,50,64],[19,29,41,55,71],[23,33,46,61,77],[26,37,50,66,82],[29,40,54,71,88],[32,44,59,75,93],[35,47,63,80,98],[38,51,67,84,103],[41,54,70,88,108],[44,57,74,93,112],[46,61,78,97,117],[49,64,81,100,121],[52,67,84,104,125],[54,70,88,108,129],[57,72,91,111,133],[59,75,94,115,137],[62,78,97,118,140],[64,81,100,122,144],[66,83,103,125,148]],
    goblet: [[9,18,30,46,64],[10,19,32,48,67],[11,21,34,51,70],[12,22,36,53,72],[13,24,38,55,75],[14,25,40,57,77],[15,26,41,59,80],[16,28,43,61,82],[17,29,44,63,84],[18,30,46,65,86],[19,31,47,66,88],[20,32,49,68,90],[21,34,50,70,91],[22,35,51,71,93],[23,36,52,73,95],[23,37,54,74,96],[24,38,55,75,98],[25,38,56,77,100],[26,39,57,78,101]],
    reardb: [[1,4,10,20,31],[1,5,12,21,33],[2,6,13,23,35],[2,7,14,24,37],[2,7,15,26,39],[3,8,16,27,41],[3,9,17,29,42],[4,10,18,30,44],[4,10,19,31,45],[5,11,20,32,47],[5,12,21,34,48],[6,12,22,35,49],[6,13,23,36,51],[7,14,24,37,52],[7,14,25,38,53],[7,15,25,39,54],[8,15,26,40,56],[8,16,27,41,57],[9,17,28,42,58]],
    seatcalf: [[14,33,61,98,141],[17,37,67,105,150],[20,41,73,112,158],[23,46,78,119,166],[26,50,83,126,174],[28,53,88,132,181],[31,57,93,138,188],[34,61,98,143,195],[37,64,102,149,201],[39,68,107,154,207],[42,71,111,159,213],[44,75,115,164,219],[47,78,119,169,224],[49,81,123,173,229],[51,84,126,178,235],[54,87,130,182,240],[56,90,134,186,244],[58,93,137,190,249],[61,95,140,194,254]],
    bench: [[27,41,58,78,101],[32,47,65,87,110],[37,53,72,95,119],[42,59,79,102,128],[47,64,85,110,136],[51,70,92,117,144],[56,75,98,124,151],[60,80,104,130,158],[65,85,109,137,165],[69,90,115,143,172],[73,95,120,149,179],[77,99,125,155,185],[81,104,131,160,191],[85,108,135,166,197],[89,113,140,171,203],[93,117,145,176,209],[97,121,150,181,214],[100,125,154,186,220],[104,129,158,191,225]],
    latraise: [[2,6,11,18,26],[3,6,12,19,28],[3,7,13,20,29],[4,8,14,22,31],[4,9,15,23,32],[5,9,16,24,33],[5,10,16,25,34],[6,10,17,26,35],[6,11,18,27,37],[6,12,19,28,38],[7,12,19,28,39],[7,13,20,29,40],[8,13,21,30,40],[8,14,22,31,41],[8,14,22,32,42],[9,15,23,32,43],[9,15,23,33,44],[10,16,24,34,45],[10,16,25,34,46]],
    csrow: [[6,12,22,34,49],[7,14,25,38,53],[9,16,27,41,57],[10,18,30,44,60],[12,20,32,47,64],[13,22,35,50,67],[14,24,37,53,71],[16,26,39,56,74],[17,28,42,58,77],[19,30,44,61,80],[20,31,46,63,82],[21,33,48,66,85],[23,35,50,68,88],[24,36,52,70,90],[25,38,54,72,93],[26,39,55,74,95],[28,41,57,76,97],[29,42,59,78,99],[30,44,61,80,102]],
    dbpress: [[7,12,19,27,36],[8,14,21,30,40],[10,15,23,32,43],[11,17,25,35,46],[12,19,27,37,48],[14,21,29,40,51],[15,22,31,42,54],[16,24,33,44,56],[18,25,35,46,59],[19,27,37,48,61],[20,28,39,50,63],[21,30,40,52,65],[23,31,42,54,67],[24,33,44,56,69],[25,34,45,58,71],[26,35,47,59,73],[27,37,48,61,75],[28,38,50,63,77],[29,39,51,64,79]],
    facepull: [[7,17,31,50,72],[8,19,34,53,76],[10,21,37,57,80],[11,23,39,60,84],[13,25,42,63,88],[14,27,44,66,91],[15,29,47,69,95],[17,30,49,72,98],[18,32,51,75,101],[19,34,53,77,104],[21,35,55,80,107],[22,37,57,82,110],[23,39,59,84,112],[24,40,61,87,115],[25,42,63,89,117],[26,43,65,91,120],[28,44,66,93,122],[29,46,68,95,125],[30,47,70,97,127]],
    dbfly: [[3,8,15,24,34],[4,9,16,26,37],[5,10,18,28,39],[6,11,19,30,41],[7,13,21,31,43],[7,14,22,33,45],[8,15,24,35,47],[9,16,25,36,49],[10,17,26,38,51],[10,18,27,39,53],[11,19,29,41,54],[12,20,30,42,56],[13,20,31,43,57],[13,21,32,45,59],[14,22,33,46,60],[15,23,34,47,62],[15,24,35,48,63],[16,25,36,49,64],[17,25,37,51,65]],
    pecdeck: [[21,36,56,81,108],[25,41,62,88,117],[29,46,68,95,124],[32,50,73,101,132],[36,55,79,107,139],[39,59,84,113,145],[42,63,89,119,152],[46,67,93,124,158],[49,71,98,130,164],[52,74,102,135,170],[55,78,107,140,175],[58,82,111,144,180],[61,85,115,149,185],[64,89,119,153,190],[67,92,123,158,195],[69,95,126,162,200],[72,98,130,166,204],[75,101,133,170,209],[77,104,137,174,213]],
  };
  const SL_PCT = [5, 20, 50, 80, 95], SL_RU = ['Старт', 'Начинающий', 'Новичок', 'Средний', 'Продвинутый', 'Элита'], SL_X2 = { leverrow: 2 };
  function slRow(id, bw) {
    const t = SL[id]; if (!t) return null;
    const x = Math.max(50, Math.min(140, +bw || 80)), i = Math.min(17, Math.floor((x - 50) / 5)), f = (x - 50 - i * 5) / 5;
    return t[i].map((v, k) => v + (t[i + 1][k] - v) * f);
  }
  // e1 — расчётный 1ПМ в наших единицах; need — 1ПМ следующей ступени в наших единицах, need10 — вес на 10 повторов (Эпли назад, шаг 0,5 кг)
  function slRank(id, e1, bw) {
    const T = slRow(id, bw); if (!T || !(e1 > 0)) return null;
    const k = SL_X2[id] || 1, m = e1 * k, i = T.findIndex((x) => m < x), n10 = (v) => Math.ceil(v / k / (1 + 10 / 30) * 2 - 1e-9) / 2;
    if (i < 0) return { lvl: 5, p: 95, score: 95, frac: 1, need: null, need10: null, to: null };
    if (i === 0) return { lvl: 0, p: null, score: 5 * m / T[0], frac: m / T[0], need: T[0] / k, need10: n10(T[0]), to: 1 };
    const fr = (m - T[i - 1]) / (T[i] - T[i - 1]), sc = SL_PCT[i - 1] + fr * (SL_PCT[i] - SL_PCT[i - 1]);
    return { lvl: i, p: Math.floor(sc), score: sc, frac: fr, need: T[i] / k, need10: n10(T[i]), to: i + 1 };
  }
  // общий/мышцы по «сильнее X %»: score → ступень и доля пути до следующей
  const slStep = (sc) => { const lvl = SL_PCT.filter((p) => sc >= p - 1e-9).length;
    return { lvl, p: lvl ? Math.floor(sc + 1e-9) : null, score: sc, frac: lvl >= 5 ? 1 : lvl ? (sc - SL_PCT[lvl - 1]) / (SL_PCT[lvl] - SL_PCT[lvl - 1]) : sc / SL_PCT[0] }; };
  // v141: вкатная тренировка после паузы >= 14 дней (вес -15% к ближайшему шагу, плановые веса не сбиваются)
  const REENTRY_DAYS = 14;
  function reentry(sessions, now = Date.now()) {
    const past = (sessions || []).map((s) => Date.parse(s.date)).filter((t) => !isNaN(t) && t <= now);
    if (!past.length) return { on: false, days: 0 };
    const days = Math.floor((now - Math.max(...past)) / DAY);
    return { on: days >= REENTRY_DAYS, days };
  }
  function reentryKgs(ex, inc) {
    const step = inc || ex.incKg || 2.5;
    return ex.kgs.map((k) => {
      if (k == null || k <= 0 || ex.bw) return k;
      const d = Math.floor((k * 0.85) / step) * step;
      return d > 0 ? d : k;
    });
  }
  function slLevels(sessions, bw, now = Date.now()) {
    const ex = {}, FRESH_MS = 90 * DAY;
    for (const se of sessions) {
      const t = Date.parse(se.date); if (t > now) continue; // запись из будущего (сбитые часы) в счёт не идёт
      for (const e of se.exercises) {
        const id = NAME_ID[e.name]; if (!SL[id]) continue;
        const v = Math.max(0, ...setsOf(e).filter((s) => counted(s) && s.reps >= 1 && s.reps <= 15 && +s.kg > 0).map((s) => epley(+s.kg, s.reps))); if (!(v > 0)) continue; // v143: рабочие подходы 1–15 повт без разминки и дроп-сетов
        const o = ex[id] = ex[id] || { id, name: CAT[id] ? CAT[id].name : e.name, e1: 0, n: 0, lastT: 0 }; o.n++; o.e1 = Math.max(o.e1, v); o.lastT = Math.max(o.lastT, t);
      }
    }
    Object.values(ex).forEach((o) => Object.assign(o, slRank(o.id, o.e1, bw)));
    const muscle = {};
    Object.keys(MUSCLE_RU).forEach((g) => { const a = Object.values(ex).filter((o) => MUSCLE[o.id][0] === g).sort((x, y) => y.n - x.n || y.score - x.score); if (a.length) muscle[g] = a[0]; });
    const all = Object.values(ex), avg = all.length ? all.reduce((s, o) => s + o.score, 0) / all.length : 0;
    const base = all.filter((o) => MULTI.has(o.id)), baseAvg = base.length ? base.reduce((s, o) => s + o.score, 0) / base.length : 0;
    const freshN = all.filter((o) => now - o.lastT <= FRESH_MS).length;
    return { bw: Math.max(50, Math.min(140, +bw || 80)), ex, muscle, overall: { ...slStep(avg), n: all.length, freshN, baseN: base.length, base: base.length ? slStep(baseAvg) : null } };
  }
  const api = { FULL, SPLIT, HOME, ALL, rr, setMode, isSplit, isHome, getMode, ensureHome, tag, syncMode, syncTwins, balance144, REST_MODES, restSecFor, MYO_REST, isMyoMini, canMyo, STRETCH_CUE, stretchCue, PHASES, nutritionGuard, sessionRecords, flat, SL, SL_PCT, SL_RU, slRow, slRank, slStep, slLevels, REENTRY_DAYS, reentry, reentryKgs, sessionKgs, rirHint, badSleepStreak, fbAdvice, reactiveDeload, canDeferDeload, LAYOUT, stallTops, deloadSets, deloadEx, STALL_ADD_MAX, weekSetsOf, stallAddOk, SWAP_MAX, swapPlan, swapTo, split, TUE, machines, methods, arms, seq, SEQ, BASE_N, MACH, MACH2, MACH3, MACH4, MACH5, rangesFor, intro, INTRO_DAYS, INTRO_RIR, EFFORT_INTRO, WARM_BY, warmKind, warmFor, startKg, PHOTO_VIEWS, PHOTO_DAYS, photoDue, MEASURES, MEASURE_DAYS, measureVal, measureSet, measureSeries, measureLast, measureCompare, measureDue, MUSCLE, MUSCLE_RU, NAME_ID, muscleSets, muscleWeek, planSets, NORM, normOf, swapTip, kindOf, effort, EFFORT, EFFORT_MAX, EFFORT_HELP, volumeAdvice, readyForSet, addSet, subSet, volumeAdjustTarget, VOL_MAX_SETS, VOL_MIN_SETS, VOL_RANGES, READY_SESSIONS, VOL_LO, VOL_HI, VOL_RU, weekStart, weekStrip, monthStats, blockWeek, WEEK_GOAL, BLOCK_WEEKS, DELOAD_WEEK, PID, ORDER, RAW, buildProgram, isCurrent, migrate, rangeOf, stepDown, progress, targetReps, lastAt, warmHot, e1rm, bestE1, e1Series, epley, TYPES, counted, setsOf, EQ, WARM, PLATES, BARS, warmup, plates, CAT, ALT, alternatives, swap, swapOnce, record, prevIndex, perfEntry, compareSet, volume, sessionVolume, exLog, records, STALL_SESSIONS, RESET_SHARE, FATIGUE_STALLS, RECENT_DAYS, versus, topSet, stalledFor, isStalled, resetKg, CI_HOURS, ciFresh, recovery, dayLast, easeKg, easeKgs, SS, ssKey, ssApply, ssAdd, ssRemove, ssTurn, ssSave, liveRecord, isMain, TEST_DAYS, TEST_MAX, testDue, pickTests, GOAL_WEEKS, GAIN, LEGS, hasGoal, goalDefault, goalState, nextDay, weightStats, targets, PROT_LO, PROT_HI, GAIN_LO, GAIN_HI, gainKg, round25, dstr };
  return api;
})();
if (typeof module !== 'undefined') module.exports = Fit;
