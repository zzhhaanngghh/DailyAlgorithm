/**
 * 机器启动模拟程序
 * 
 * 问题描述：
 * - 有N个机器，编号为0~N-1，呈环形排列（第0个与第N-1个相邻）
 * - 有T个时间段，每个时刻可以手动启动指定机器
 * - 手动启动后，下一时刻会自动启动该机器的相邻机器（左邻和右邻）
 * - 启动过程持续进行，直到所有机器都被启动
 * 
 * 输入格式：
 * 第一行：N（机器总数） M（手动启动命令次数）
 * 接下来的M行：每行一个手动启动命令，格式为"时刻 机器编号"
 * 
 * 输出格式：
 * 第一行：最后一次启动的机器数量
 * 第二行：最后一次启动的机器编号列表（按升序排列）
 * 
 * 示例：
 * 输入：
 * 9 2
 * 0 1
 * 0 4
 * 输出：
 * 1
 * 7
 * 
 * 解释：
 * - 第0刻：手动启动机器1和4
 * - 第1刻：自动启动机器0、2、3、5
 * - 第2刻：自动启动机器8、6
 * - 第3刻：自动启动机器7（最后一次启动）
 */

const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

let inputLines = [];

rl.on('line', (line) => {
    inputLines.push(line.trim());
    if (inputLines.length > 1) {
        // 解析输入参数
        const [totalMachines, manualCommands] = inputLines[0].split(' ').map(Number);
        if (inputLines.length == manualCommands + 1) {
            // const [[time, machineId]] = inputLines.slice(1).map(line => line.split(' ').map(Number));
            // 存储每个时刻的手动启动命令（使用Map和Set去重）
            const manualStartCommands = new Map();
            // 解析手动启动命令
            for (let i = 1; i <= manualCommands; i++) {
                // 解析手动启动命令
                const [time, machineId] = inputLines[i].split(' ').map(Number);
                // 记录该时刻手动启动的机器
                if (!manualStartCommands.has(time)) {
                    manualStartCommands.set(time, new Set());
                }
                // 记录该时刻手动启动的机器
                manualStartCommands.get(time).add(machineId);
            }

            // 初始化机器状态
            const machineStatus = new Array(totalMachines).fill(false); // true表示已启动
            let startedMachineCount = 0; // 已启动的机器数量
            let lastStartedBatch = []; // 最后一次启动的机器批次
            let currentTimeSlot = 0; // 当前处理的时间槽

            // 模拟机器启动过程
            while (startedMachineCount < totalMachines) {
                // 步骤1：处理当前时刻的手动启动命令
                let currentStartedBatch = [];
                // 处理当前时刻的手动启动命令
                if (manualStartCommands.has(currentTimeSlot)) {
                    const machinesToStart = manualStartCommands.get(currentTimeSlot);
                    // 处理当前时刻手动启动的机器
                    for (const machineId of machinesToStart) {
                        if (!machineStatus[machineId]) {
                            currentStartedBatch.push(machineId);
                            machineStatus[machineId] = true;
                            startedMachineCount++;
                        }
                    }
                }

                // 更新最后一次启动批次（如果当前批次有机器启动）
                if (currentStartedBatch.length > 0) {
                    lastStartedBatch = currentStartedBatch;
                    if (startedMachineCount === totalMachines) break; // 全部启动，退出循环
                }

                // 步骤2：进入下一个时间槽
                currentTimeSlot++;

                // 步骤3：处理自动启动逻辑（相邻机器启动）
                if (manualStartCommands.has(currentTimeSlot)) {
                    // 下一时刻有手动启动命令，跳过自动启动处理，进入下一轮循环
                    continue;
                } else {
                    // 处理自动启动：启动所有已启动机器的相邻未启动机器
                    const autoStartCandidates = new Set();

                    // 遍历所有已启动的机器，收集其未启动的邻居
                    for (let machineId = 0; machineId < totalMachines; machineId++) {
                        if (machineStatus[machineId]) {
                            const leftNeighbor = (machineId - 1 + totalMachines) % totalMachines; // 左邻居（环形）
                            const rightNeighbor = (machineId + 1) % totalMachines; // 右邻居
                            // 处理左邻居
                            if (!machineStatus[leftNeighbor]) autoStartCandidates.add(leftNeighbor);
                            // 处理右邻居
                            if (!machineStatus[rightNeighbor]) autoStartCandidates.add(rightNeighbor);
                        }
                    }

                    // 启动候选机器并更新状态
                    const autoStartedMachines = Array.from(autoStartCandidates);
                    autoStartedMachines.forEach(machineId => {
                        machineStatus[machineId] = true;
                        startedMachineCount++;
                    });

                    // 更新最后一次启动批次
                    lastStartedBatch = autoStartedMachines;
                    if (startedMachineCount === totalMachines) break; // 全部启动，退出循环
                }
            }

            // 按编号升序排序最后一批启动的机器
            lastStartedBatch.sort((a, b) => a - b);

            // 输出结果
            console.log(lastStartedBatch.length);
            console.log(lastStartedBatch.join(' '));
            // 清空输入行
            inputLines.length = 0
        }
    }
})
rl.on('close', () => {
    process.exit(0)
});