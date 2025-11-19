const readline = require('readline');
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const lines = [];

rl.on('line', function (line) {
    lines.push(line);
    if (lines.length == 1) {
        const originStr = lines[0];
        // 去除字符串中非字母的字符
        let lettersOnlyStr = originStr.replace(/[^a-zA-Z]/g, '');
        // 将全部是字母的字符串转换为小写
        let lowercaseStr = lettersOnlyStr.toLowerCase();
        
        // 规则1: 统计连续字符个数，如aabb -> a2b2
        let consecutiveCountResult = countConsecutiveChars(lowercaseStr);
        // 规则2: 处理数字为1的情况，用后续同字母的总和替换
        let processedResult = processOnesWithSum(consecutiveCountResult);
        // 按照规则排序：数字降序，字母升序
        let sortedResult = sortByNumberDescLetterAsc(processedResult);
        
        console.log(sortedResult);

        lines.length = 0;
    }
});
rl.on('close', function () {
    process.exit(0);
});
/**
 * 规则1: 统计连续字符的个数
 * 例如: abbcccbaa -> a1b2c3b1a2
 * @param {string} str - 输入字符串
 * @returns {string} - 连续字符统计结果
 */
function countConsecutiveChars(str) {
    if (str.length === 0) return ""; // 处理空字符串

    let result = "";
    let currentChar = str[0]; // 当前连续字符
    let consecutiveCount = 1; // 当前连续字符的计数

    // 从第二个字符开始遍历，统计连续字符
    for (let i = 1; i < str.length; i++) {
        if (str[i] === currentChar) {
            // 字符相同，连续计数+1
            consecutiveCount++;
        } else {
            // 字符不同，拼接结果并重新开始计数
            result += currentChar + consecutiveCount;
            currentChar = str[i];
            consecutiveCount = 1;
        }
    }

    // 拼接最后一组连续字符的结果
    result += currentChar + consecutiveCount;

    return result;
}
/**
 * 规则2: 处理数字为1的情况，用后续同字母的总和替换
 * 例如: a1b3a2c1 -> a(3+2)b3a2c0 (如果a后面还有a的话)
 * @param {string} str - 规则1处理后的字符串
 * @returns {string} - 处理后的字符串
 */
function processOnesWithSum(str) {
    // 正则匹配"字母+数字"组合（支持多位数数字）
    const unitRegex = /([a-zA-Z])(\d+)/g;
    const letterNumberPairs = [];
    let match;

    // 第一步：分割字符串为"字母+数字"单元数组
    while ((match = unitRegex.exec(str)) !== null) {
        letterNumberPairs.push({
            letter: match[1], // 提取字母
            count: parseInt(match[2], 10) // 提取数字并转为整数（支持多位数）
        });
    }

    // 第二步：按规则处理每个单元
    const processedPairs = letterNumberPairs.map((pair, currentIndex) => {
        const { letter, count } = pair;
        
        // 数字不是1，直接保留原格式
        if (count !== 1) {
            return `${letter}${count}`;
        }

        // 数字是1，计算后续同字母的数字总和
        let subsequentSum = 0;
        for (let i = currentIndex + 1; i < letterNumberPairs.length; i++) {
            if (letterNumberPairs[i].letter === letter) {
                subsequentSum += letterNumberPairs[i].count;
            }
        }

        // 用总和替换原有的1（如果没有后续相同字母则为0）
        return `${letter}${subsequentSum}`;
    });

    // 第三步：拼接处理后的单元，返回结果
    return processedPairs.join('');
}
/**
 * 规则3: 按照数字降序、字母升序的规则排序
 * 例如: a2b3c1 -> b3a2c1 (数字大的在前，数字相同则按字母顺序)
 * @param {string} str - 规则2处理后的字符串
 * @returns {string} - 排序后的字符串
 */
function sortByNumberDescLetterAsc(str) {
    // 正则匹配「小写字母+数字」（贴合示例全小写场景，若需兼容大写可改为[a-zA-Z]）
    const unitRegex = /([a-z])(\d+)/g;
    const letterNumberPairs = [];
    let match;

    // 1. 拆分字符串为「字母-数字」单元数组
    while ((match = unitRegex.exec(str)) !== null) {
        letterNumberPairs.push({
            letter: match[1],
            count: parseInt(match[2], 10) // 转为整数，避免字符串比较错误（如"10"<"2"）
        });
    }

    // 2. 按规则排序：数字降序 → 字母a-z升序
    letterNumberPairs.sort((a, b) => {
        // 数字不同：大数字在前（降序）
        if (a.count !== b.count) {
            return b.count - a.count;
        }
        // 数字相同：字母a-z升序（小写字母Unicode连续，直接比较即可）
        return a.letter > b.letter ? 1 : -1;
    });

    // 3. 拼接排序后的单元
    return letterNumberPairs.map(pair => `${pair.letter}${pair.count}`).join('');
}
