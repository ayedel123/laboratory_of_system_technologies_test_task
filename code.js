const NUMBERS_META = {
    1: { length: 4, end: "11", mask: 1, max: 9 },
    2: { length: 7, end: "111", mask: 2, max: 99 },
    3: { length: 9, end: "11", mask: 4, max: 300 },
};

const alphabet =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

// b > a
function getMergedMaxLen(aLen, bLen) {
    return parseInt(
        NUMBERS_META[bLen].max.toString() + NUMBERS_META[aLen].max.toString(),
    ).toString(2).length;
}

function merge(a, b) {
    const mergedStr = b + a;
    const maxLength = getMergedMaxLen(a.length, b.length);

    const binaryStr = parseInt(mergedStr).toString(2).padStart(maxLength, "0");
    return binaryStr;
}

function unMerge(binaryStr, bLen) {
    const decString = parseInt(binaryStr, 2).toString();
    return [
        parseInt(decString.slice(bLen)),
        parseInt(decString.slice(0, bLen)),
    ];
}

function encodeAscii(binStr) {
    const rem = binStr.length % 6;
    if (rem > 0) binStr += "1".repeat(6 - rem);

    let result = "";
    for (let i = 0; i < binStr.length; i += 6) {
        result += alphabet[parseInt(binStr.slice(i, i + 6), 2)];
    }

    return result;
}

function decodeAscii(base64Str) {
    let result = "";

    for (let i = 0; i < base64Str.length; i++) {
        const char = base64Str[i];
        const index = alphabet.indexOf(char);
        result += index.toString(2).padStart(6, "0");
    }

    return result;
}

export function encode(array) {
    const binary = encodeBinary(array);
    const base64 = encodeAscii(binary);
    return base64;
}

function encodeBinary(array) {
    const sortedArray = [...array];
    sortedArray.sort((a, b) => a - b);

    let resultStr = "";

    let prevLen = sortedArray[0].toString().length;
    let metaMask = NUMBERS_META[prevLen].mask;
    let hasMerge = false;
    sortedArray.forEach((el, i) => {
        const str = el.toString();
        let binary = el.toString(2);
        let binaryStr = binary.padStart(NUMBERS_META[str.length].length, "0");
        // Переход к следующей размерности
        if (str.length > prevLen) {
            if (!hasMerge) {
                // проводим склеивание чисел
                resultStr = resultStr.slice(
                    0,
                    resultStr.length - NUMBERS_META[prevLen].length,
                );
                binaryStr = merge(sortedArray[i - 1] + "", el + "");
                hasMerge = true;
            }
            resultStr = resultStr + NUMBERS_META[prevLen].end;
            prevLen = str.length;
            metaMask += NUMBERS_META[prevLen].mask;
        }

        resultStr = resultStr + binaryStr;
    });

    const metaStr = metaMask.toString(2).padStart(3, "0");

    resultStr = metaStr + resultStr;

    return resultStr;
}

export function decode(strAscii) {
    const decodedBinary = decodeAscii(strAscii);
    const decoded = decodeBinary(decodedBinary);
    return decoded;
}

// Определяем размерность следующего числа по маске
function findNextMask(mask, currentMaskPow) {
    let maskPow = currentMaskPow + 1;
    while (!Boolean(mask & Math.pow(2, maskPow))) {
        maskPow++;
        if (maskPow > 3) return currentMaskPow;
    }
    return maskPow;
}

function decodeBinary(str) {
    let maskStr = str.slice(0, 3);
    let coded = str.slice(3);
    let start = 0;
    let size = 4;

    const decodedMask = parseInt(maskStr, 2);

    let maskPow = findNextMask(decodedMask, -1);
    size = NUMBERS_META[maskPow + 1].length;
    let end = NUMBERS_META[maskPow + 1].end;

    let result = [];
    let hasMerge = false;
    while (start + size <= coded.length) {
        const slice = coded.slice(start, start + size);
        if (!slice.startsWith(end)) {
            // обычные числа просто декодируем
            result.push(parseInt(slice, 2));
            start += size;
        } else {
            start += end.length;
            const reminder = coded.slice(start, coded.length);
            const prevLen = maskPow + 1;
            maskPow = findNextMask(decodedMask, maskPow);
            const newLen = maskPow + 1;
            if (prevLen == newLen || reminder === "1".repeat(reminder.length))
                return result;

            size = NUMBERS_META[newLen].length;
            end = NUMBERS_META[newLen].end;
            if (!hasMerge) {
                hasMerge = true;
                const mergedLen = getMergedMaxLen(prevLen, newLen);
                const mergedStr = coded.slice(start, start + mergedLen);
                start += mergedLen;
                const unMerged = unMerge(mergedStr, newLen);
                result = [...result, ...unMerged];
            }
        }
    }
    return result;
}

export function serializeSimple(numbers) {
    return numbers.join(",");
}
