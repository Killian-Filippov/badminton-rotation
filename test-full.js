/**
 * 全流程测试脚本
 * 测试完整的功能流程，包括算法调用、数据结构等
 */

const algorithm = require('./utils/algorithm.js');

console.log('\n' + '='.repeat(60));
console.log('羽毛球轮转小程序 - 全流程测试');
console.log('='.repeat(60) + '\n');

let totalPassed = 0;
let totalFailed = 0;

// 简单的断言函数
function assertEqual(actual, expected, message) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`${message}\n期望: ${JSON.stringify(expected)}\n实际: ${JSON.stringify(actual)}`);
  }
}

function assertTrue(condition, message) {
  if (!condition) {
    throw new Error(`${message}\n条件为: ${condition}`);
  }
}

function assertLessThanOrEqual(actual, expected, message) {
  if (actual > expected) {
    throw new Error(`${message}\n期望 <= ${expected}, 实际: ${actual}`);
  }
}

function assertGreaterThanOrEqual(actual, expected, message) {
  if (actual < expected) {
    throw new Error(`${message}\n期望 >= ${expected}, 实际: ${actual}`);
  }
}

function assertNotEqual(actual, expected, message) {
  if (JSON.stringify(actual) === JSON.stringify(expected)) {
    throw new Error(`${message}\n期望不等于: ${JSON.stringify(expected)}\n实际: ${JSON.stringify(actual)}`);
  }
}

// 测试套件
function describe(suiteName, tests) {
  console.log(`\n📋 ${suiteName}`);
  let passed = 0;
  let failed = 0;

  for (const testName in tests) {
    try {
      tests[testName]();
      console.log(`  ✓ ${testName}`);
      passed++;
    } catch (error) {
      console.log(`  ✗ ${testName}`);
      console.log(`    ${error.message}`);
      failed++;
    }
  }

  console.log(`  结果: ${passed} 通过, ${failed} 失败`);
  totalPassed += passed;
  totalFailed += failed;
  return { passed, failed };
}

// ==================== 测试用例 ====================

// 1. 算法接口测试
describe('算法接口测试', {
  'generateMatches 接口参数正确性 - 正确调用返回结果': () => {
    const players = ['张三', '李四', '王五', '赵六'];
    const matches = algorithm.generateMatches(players, 2, 'doubles');
    assertTrue(Array.isArray(matches), '应返回数组');
    assertTrue(matches.length === 2, '应返回2局比赛');
  },

  'generateMatches 正确调用 - 三个参数': () => {
    const matches = algorithm.generateMatches(['张三', '李四', '王五', '赵六'], 3, 'doubles');
    assertEqual(matches.length, 3, '应生成3局比赛');
  },
});

// 2. 双打完整流程测试
describe('双打完整流程测试', {
  '4人10局双打 - 上场次数均衡': () => {
    const players = ['张三', '李四', '王五', '赵六'];
    const matches = algorithm.generateMatches(players, 10, 'doubles');

    assertEqual(matches.length, 10, '应生成10局比赛');

    // 统计每个人上场次数
    const playCounts = {};
    players.forEach(p => playCounts[p] = 0);
    for (const match of matches) {
      match.team1.forEach(p => playCounts[p]++);
      match.team2.forEach(p => playCounts[p]++);
    }

    const counts = Object.values(playCounts);
    const max = Math.max(...counts);
    const min = Math.min(...counts);

    // 对于4人10局双打，每人上场应正好10次
    assertEqual(counts[0], 10, '每个人应上场10次');
    assertEqual(counts[1], 10, '每个人应上场10次');
    assertEqual(counts[2], 10, '每个人应上场10次');
    assertEqual(counts[3], 10, '每个人应上场10次');
  },

  '6人5局双打 - 上场次数均衡': () => {
    const players = ['张三', '李四', '王五', '赵六', '钱七', '孙八'];
    const matches = algorithm.generateMatches(players, 5, 'doubles');

    assertEqual(matches.length, 5, '应生成5局比赛');

    // 统计每个人上场次数
    const playCounts = {};
    players.forEach(p => playCounts[p] = 0);
    for (const match of matches) {
      match.team1.forEach(p => playCounts[p]++);
      match.team2.forEach(p => playCounts[p]++);
    }

    const counts = Object.values(playCounts);
    const max = Math.max(...counts);
    const min = Math.min(...counts);

    // 6人5局双打：每局4人上场，共20人次，平均每人20/6≈3.33次
    // 最大最小差距应不超过1
    assertLessThanOrEqual(max - min, 1, `上场次数差距应不超过1, 实际差距: ${max - min}`);
  },

  '双打搭档多样化 - 4人5局应有多种组合': () => {
    const players = ['张三', '李四', '王五', '赵六'];
    const matches = algorithm.generateMatches(players, 5, 'doubles');

    // 统计所有搭档组合
    const partnerships = new Set();
    for (const match of matches) {
      const team1Sorted = [...match.team1].sort();
      const team2Sorted = [...match.team2].sort();
      partnerships.add(team1Sorted.join('-'));
      partnerships.add(team2Sorted.join('-'));
    }

    // 4人共有6种可能的搭档组合
    assertGreaterThanOrEqual(
      partnerships.size,
      4,
      `应有至少4种不同搭档组合, 实际有${partnerships.size}种`
    );
  },
});

// 3. 单打完整流程测试
describe('单打完整流程测试', {
  '4人5局单打 - 上场次数均衡': () => {
    const players = ['张三', '李四', '王五', '赵六'];
    const matches = algorithm.generateMatches(players, 5, 'singles');

    assertEqual(matches.length, 5, '应生成5局比赛');

    // 统计每个人上场次数
    const playCounts = {};
    players.forEach(p => playCounts[p] = 0);
    for (const match of matches) {
      playCounts[match.team1[0]]++;
      playCounts[match.team2[0]]++;
    }

    const counts = Object.values(playCounts);
    const max = Math.max(...counts);
    const min = Math.min(...counts);

    // 4人5局单打：每局2人上场，共10人次，平均每人10/4=2.5次
    // 最大最小差距应不超过1
    assertLessThanOrEqual(max - min, 1, `上场次数差距应不超过1, 实际差距: ${max - min}`);
  },

  '3人4局单打 - 上场次数均衡': () => {
    const players = ['张三', '李四', '王五'];
    const matches = algorithm.generateMatches(players, 4, 'singles');

    assertEqual(matches.length, 4, '应生成4局比赛');

    // 统计每个人上场次数
    const playCounts = {};
    players.forEach(p => playCounts[p] = 0);
    for (const match of matches) {
      playCounts[match.team1[0]]++;
      playCounts[match.team2[0]]++;
    }

    const counts = Object.values(playCounts);
    // 3人4局单打：每局2人上场，共8人次，平均每人8/3≈2.67次
    // 每个人应至少上场2次，最多3次
    counts.forEach(count => {
      assertTrue(count >= 2 && count <= 3, `每人上场应在2-3次, 实际: ${count}`);
    });
  },
});

// 4. 数据结构验证
describe('数据结构验证', {
  'Match 数据结构完整': () => {
    const matches = algorithm.generateMatches(['张三', '李四', '王五', '赵六'], 2, 'doubles');
    const match = matches[0];

    assertTrue(Array.isArray(match.team1), 'team1应为数组');
    assertTrue(Array.isArray(match.team2), 'team2应为数组');
    assertTrue(match.round !== undefined, '应有round字段');
    assertTrue(match.type === 'doubles', 'type应为doubles');
  },

  '每局比赛无重复选手': () => {
    const players = ['张三', '李四', '王五', '赵六'];
    const matches = algorithm.generateMatches(players, 3, 'doubles');

    for (const match of matches) {
      const allPlayers = [...match.team1, ...match.team2];
      const uniquePlayers = new Set(allPlayers);
      assertEqual(allPlayers.length, uniquePlayers.size, '每局比赛选手不应重复');
    }
  },

  '每局比赛队伍不交叉': () => {
    const players = ['张三', '李四', '王五', '赵六'];
    const matches = algorithm.generateMatches(players, 3, 'doubles');

    for (const match of matches) {
      for (const p1 of match.team1) {
        assertTrue(!match.team2.includes(p1), `选手${p1}不应同时出现在两队`);
      }
    }
  },
});

// 5. 边界情况测试
describe('边界情况测试', {
  '单打最少2人': () => {
    const matches = algorithm.generateMatches(['张三', '李四'], 1, 'singles');
    assertEqual(matches.length, 1, '应生成1局比赛');
  },

  '双打最少4人': () => {
    const matches = algorithm.generateMatches(['张三', '李四', '王五', '赵六'], 1, 'doubles');
    assertEqual(matches.length, 1, '应生成1局比赛');
  },

  '多局数测试 - 8人20局双打': () => {
    const players = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十'];
    const matches = algorithm.generateMatches(players, 20, 'doubles');

    assertEqual(matches.length, 20, '应生成20局比赛');

    // 统计每个人上场次数
    const playCounts = {};
    players.forEach(p => playCounts[p] = 0);
    for (const match of matches) {
      match.team1.forEach(p => playCounts[p]++);
      match.team2.forEach(p => playCounts[p]++);
    }

    const counts = Object.values(playCounts);
    const max = Math.max(...counts);
    const min = Math.min(...counts);

    // 8人20局双打：每局4人上场，共80人次，平均每人10次
    // 最大最小差距应不超过1
    assertLessThanOrEqual(max - min, 1, `上场次数差距应不超过1, 实际差距: ${max - min}`);
  },
});

// 6. 排名计算逻辑测试
describe('排名计算逻辑测试', {
  '胜率排序 - 高胜率优先': () => {
    const players = [
      { id: '1', name: '张三', wins: 3, losses: 0 },  // 100%
      { id: '2', name: '李四', wins: 2, losses: 1 },  // 67%
      { id: '3', name: '王五', wins: 1, losses: 2 },  // 33%
    ];

    const rankings = players.map(p => {
      const wins = p.wins || 0;
      const losses = p.losses || 0;
      const matches = wins + losses;
      const winRate = matches > 0 ? Math.round((wins / matches) * 100) : 0;

      return {
        id: p.id,
        name: p.name,
        matches,
        wins,
        losses,
        winRate
      };
    });

    rankings.sort((a, b) => {
      if (b.winRate !== a.winRate) return b.winRate - a.winRate;
      if (b.wins !== a.wins) return b.wins - a.wins;
      return b.matches - a.matches;
    });

    assertEqual(rankings[0].name, '张三', '张三应排第一');
    assertEqual(rankings[1].name, '李四', '李四应排第二');
    assertEqual(rankings[2].name, '王五', '王五应排第三');
  },

  '胜率相同 - 胜场多优先': () => {
    const players = [
      { id: '1', name: '张三', wins: 4, losses: 2 },  // 67%
      { id: '2', name: '李四', wins: 2, losses: 1 },  // 67%
    ];

    const rankings = players.map(p => {
      const wins = p.wins || 0;
      const losses = p.losses || 0;
      const matches = wins + losses;
      const winRate = matches > 0 ? Math.round((wins / matches) * 100) : 0;

      return {
        id: p.id,
        name: p.name,
        matches,
        wins,
        losses,
        winRate
      };
    });

    rankings.sort((a, b) => {
      if (b.winRate !== a.winRate) return b.winRate - a.winRate;
      if (b.wins !== a.wins) return b.wins - a.wins;
      return b.matches - a.matches;
    });

    assertEqual(rankings[0].name, '张三', '张三应排第一（胜场更多）');
  },

  '零除处理 - 无比赛时胜率为0': () => {
    const wins = 0;
    const losses = 0;
    const matches = wins + losses;
    const winRate = matches > 0 ? Math.round((wins / matches) * 100) : 0;

    assertEqual(winRate, 0, '无比赛时胜率应为0');
  },
});

// ==================== 测试总结 ====================
console.log('\n' + '='.repeat(60));
console.log('测试总结');
console.log('='.repeat(60));
console.log(`总计: ${totalPassed} 通过, ${totalFailed} 失败`);

if (totalFailed === 0) {
  console.log('\n✅ 所有测试通过！');
} else {
  console.log('\n❌ 有测试失败，请检查！');
}

console.log('='.repeat(60) + '\n');
