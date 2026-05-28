const { encode, serializeSimple, decode } = require("./code.js");

function arraysEqual(a, b) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) return false;
    }
    return true;
}

function runTest(name, numbers) {
    const simpleStr = serializeSimple(numbers);
    const compressedStr = encode(numbers);

    try {
        // const decoded = decode(compressedStr);

        const decoded = decode(compressedStr);
        const sortedOriginal = [...numbers].sort((a, b) => a - b);
        const isCorrect = arraysEqual(sortedOriginal, decoded);

        if (!isCorrect) {
            console.log("ОШИБКА:", name);
            console.log(sortedOriginal, decoded);
        }

        const ratio = simpleStr.length / compressedStr.length;

        return {
            name,
            count: numbers.length,
            simpleLen: simpleStr.length,
            compressedLen: compressedStr.length,
            ratio: ratio.toFixed(2),
            passes2x: ratio >= 2.0 ? "✅" : "⚠️ <2x",
            roundTrip: isCorrect ? "✅ OK" : "❌ FAIL",
            error: isCorrect ? "" : "Decoded mismatch",
        };
    } catch (e) {
        console.log("ОШИБКА:", name);
        console.log(sortedOriginal, decoded);
        return {
            name,
            count: numbers.length,
            simpleLen: simpleStr.length,
            compressedLen: compressedStr.length,
            ratio: "ERR",
            passes2x: "❌",
            roundTrip: "❌ THROW",
            error: e.message,
        };
    }
}

function generateRandom(count, min = 1, max = 300) {
    return Array.from(
        { length: count },
        () => Math.floor(Math.random() * (max - min + 1)) + min,
    );
}
function generateCombinations5() {
    const results = [];

    const pick = (min, max, n, strategy = "edge") => {
        const range = max - min + 1;
        if (n >= range) return Array.from({ length: range }, (_, i) => min + i);

        if (strategy === "edge") {
            if (n === 1) return [min];
            if (n === 2) return [min, max];
            if (n === 3) return [min, Math.floor((min + max) / 2), max];
            if (n === 4) return [min, min + 1, max - 1, max];
            if (n === 5)
                return [
                    min,
                    min + 1,
                    Math.floor((min + max) / 2),
                    max - 1,
                    max,
                ];
        }

        const step = range / n;
        return Array.from({ length: n }, (_, i) =>
            Math.min(min + Math.floor(i * step), max),
        );
    };

    // Паттерны разрядности для 5 чисел: [1,1,1,1,1], [1,1,1,1,2], ..., [3,3,3,3,3]
    // Генерируем все неубывающие последовательности из {1,2,3} длины 5
    const patterns = [];
    const genPatterns = (arr, last, depth) => {
        if (depth === 5) {
            patterns.push([...arr]);
            return;
        }
        for (const d of [1, 2, 3]) {
            if (d >= last) {
                arr.push(d);
                genPatterns(arr, d, depth + 1);
                arr.pop();
            }
        }
    };
    genPatterns([], 1, 0);

    for (const pattern of patterns) {
        const counts = { 1: 0, 2: 0, 3: 0 };
        pattern.forEach((d) => counts[d]++);

        const strategies = ["edge"];

        for (const strategy of strategies) {
            const combo = [];

            combo.push(...pick(1, 9, counts[1], strategy));
            combo.push(...pick(10, 99, counts[2], strategy));
            combo.push(...pick(100, 300, counts[3], strategy));

            combo.sort((a, b) => a - b);

            const patternName = pattern.join("");
            results.push({
                name: `Паттерн [${patternName}] (${strategy})`,
                data: combo,
                meta: { pattern, counts, strategy },
            });
        }
    }
    // Удаляем дубликаты
    const seen = new Set();
    return results.filter((t) => {
        const key = t.data.join(",");
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

const EXTENDED_EXCEPTIONS = [
    { name: "Расширенное исключение [112231]", data: [9, 9, 99, 99, 300, 9] },
    { name: "Расширенное исключение [112232]", data: [9, 9, 99, 99, 300, 99] },
    { name: "Расширенное исключение [112233]", data: [9, 9, 99, 99, 300, 300] },
    { name: "Расширенное исключение [122331]", data: [9, 99, 99, 300, 300, 9] },
    {
        name: "Расширенное исключение [122332]",
        data: [9, 99, 99, 300, 300, 99],
    },
    {
        name: "Расширенное исключение [122333]",
        data: [9, 99, 99, 300, 300, 300],
    },
];

const testCases = [
    ...generateCombinations5().map((tc) => ({
        name: `5-комб: ${tc.name}`,
        data: tc.data,
    })),
    ...EXTENDED_EXCEPTIONS,
    { name: "Случайные 50", data: generateRandom(50) },
    { name: "Случайные 100", data: generateRandom(100) },
    { name: "Случайные 500", data: generateRandom(500) },
    { name: "Случайные 1000", data: generateRandom(1000) },
    {
        name: "Граничные: все 0 (1000шт)",
        data: Array(1000).fill(0),
    },
    {
        name: "Граничные: все 1-значные (100 шт)",
        data: Array(100)
            .fill(0)
            .map(() => Math.floor(Math.random() * 9) + 1),
    },
    {
        name: "Граничные: все 2-значные (100 шт)",
        data: Array(100)
            .fill(0)
            .map(() => Math.floor(Math.random() * 90) + 10),
    },
    {
        name: "Граничные: все 3-значные (100 шт)",
        data: Array(100)
            .fill(0)
            .map(() => Math.floor(Math.random() * 201) + 100),
    },
    {
        name: "3× каждого числа (900 шт)",
        data: Array.from({ length: 300 }, (_, i) => i + 1).flatMap((n) => [
            n,
            n,
            n,
        ]),
    },
];

console.log("\nТЕСТЫ ТЕСТЫ ТЕСТЫ\n");

const results = testCases.map((tc) => runTest(tc.name, tc.data));

// Вывод таблицы
if (console.table) {
    console.table(
        results.map((r) => ({
            Тест: r.name,
            N: r.count,
            "Simple (симв.)": r.simpleLen,
            "Compressed (симв.)": r.compressedLen,
            Ratio: r.ratio,
            "≥2x?": r.passes2x,
            "Round-Trip": r.roundTrip,
        })),
    );
}

// Итог
const failed = results.filter((r) => r.roundTrip !== "✅ OK");
const less2x = results.filter(
    (r) => r.ratio !== "ERR" && parseFloat(r.ratio) < 2.0,
);

console.log(
    `✅ Пройдено тестов: ${results.length - failed.length}/${results.length}`,
);
console.log(
    `⚠️  Коэффициент <2x в: ${less2x.length}/${results.length} кейсах (теоретический предел для малых N)`,
);
if (failed.length > 0) {
    console.log("\n❌ ОШИБКИ DECODER:");
    failed.forEach((r) => console.log(`  • ${r.name}: ${r.error}`));
} else {
    console.log("🎉 Все round-trip тесты прошли успешно!");
}
