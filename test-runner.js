/**
 * 测试运行器 - 简化的断言框架
 * 用于测试对阵生成算法
 */

// 简化的断言函数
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
  return { passed, failed };
}

// 导入被测试的模块
const algorithm = require('./utils/algorithm.js');

// ==================== 测试用例 ====================

// 单打测试
describe('单打测试', {
  '单打 - 2人3局生成正确数量的对阵': () => {
    const players = ['张三', '李四'];
    const matches = algorithm.generateMatches(players, 3, 'singles');
    assertEqual(matches.length, 3, '应生成3局比赛');
  },

  '单打 - 4人3局生成正确数量的对阵': () => {
    const players = ['张三', '李四', '王五', '赵六'];
    const matches = algorithm.generateMatches(players, 3, 'singles');
    assertEqual(matches.length, 3, '应生成3局比赛');
  },

  '单打 - 每局选择2人': () => {
    const players = ['张三', '李四', '王五', '赵六'];
    const matches = algorithm.generateMatches(players, 3, 'singles');
    for (const match of matches) {
      assertTrue(match.team1.length === 1, `team1应有1人, 实际有${match.team1.length}人`);
      assertTrue(match.team2.length === 1, `team2应有1人, 实际有${match.team2.length}人`);
    }
  },

  '单打 - 选手上场次数均衡（差距不超过1）': () => {
    const players = ['张三', '李四', '王五', '赵六'];
    const matches = algorithm.generateMatches(players, 4, 'singles');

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

    assertLessThanOrEqual(max - min, 1, `上场次数差距不应超过1, 实际差距: ${max - min}`);
  },

  '单打 - 每个人至少上场一次（4人3局）': () => {
    const players = ['张三', '李四', '王五', '赵六'];
    const matches = algorithm.generateMatches(players, 3, 'singles');

    const played = new Set();
    for (const match of matches) {
      played.add(match.team1[0]);
      played.add(match.team2[0]);
    }

    assertEqual(played.size, 4, '每个人应至少上场一次');
  },
});

// 双打测试
describe('双打测试', {
  '双打 - 4人2局生成正确数量的对阵': () => {
    const players = ['张三', '李四', '王五', '赵六'];
    const matches = algorithm.generateMatches(players, 2, 'doubles');
    assertEqual(matches.length, 2, '应生成2局比赛');
  },

  '双打 - 6人3局生成正确数量的对阵': () => {
    const players = ['张三', '李四', '王五', '赵六', '钱七', '孙八'];
    const matches = algorithm.generateMatches(players, 3, 'doubles');
    assertEqual(matches.length, 3, '应生成3局比赛');
  },

  '双打 - 每局选择4人': () => {
    const players = ['张三', '李四', '王五', '赵六'];
    const matches = algorithm.generateMatches(players, 2, 'doubles');
    for (const match of matches) {
      assertTrue(match.team1.length === 2, `team1应有2人, 实际有${match.team1.length}人`);
      assertTrue(match.team2.length === 2, `team2应有2人, 实际有${match.team2.length}人`);
    }
  },

  '双打 - 每队2人且无重复': () => {
    const players = ['张三', '李四', '王五', '赵六'];
    const matches = algorithm.generateMatches(players, 2, 'doubles');
    for (const match of matches) {
      const team1 = match.team1;
      const team2 = match.team2;

      // 每队内无重复
      assertTrue(team1[0] !== team1[1], `team1内选手重复: ${team1[0]}`);
      assertTrue(team2[0] !== team2[1], `team2内选手重复: ${team2[0]}`);

      // 两队之间无重复
      assertTrue(!team1.includes(team2[0]), '两队选手重复');
      assertTrue(!team1.includes(team2[1]), '两队选手重复');
    }
  },

  '双打 - 选手上场次数相对均衡（差距不超过1）': () => {
    const players = ['张三', '李四', '王五', '赵六', '钱七', '孙八'];
    const matches = algorithm.generateMatches(players, 5, 'doubles');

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

    assertLessThanOrEqual(max - min, 1, `上场次数差距不应超过1, 实际差距: ${max - min}`);
  },

  '双打 - 搭档组合多样化（至少3种不同组合）': () => {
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

    assertGreaterThanOrEqual(
      partnerships.size,
      3,
      `至少应有3种不同搭档组合, 实际有${partnerships.size}种`
    );
  },

  '双打 - 尽量避免重复搭档': () => {
    const players = ['张三', '李四', '王五', '赵六', '钱七', '孙八'];
    const matches = algorithm.generateMatches(players, 6, 'doubles');

    // 统计每个搭档组合的出现次数
    const partnershipCounts = {};

    for (const match of matches) {
      for (const team of [match.team1, match.team2]) {
        const teamSorted = [...team].sort();
        const key = teamSorted.join('-');
        partnershipCounts[key] = (partnershipCounts[key] || 0) + 1;
      }
    }

    // 检查是否有组合出现超过2次（对于6局比赛，12个组合，尽量不重复）
    const maxCount = Math.max(...Object.values(partnershipCounts));
    assertLessThanOrEqual(maxCount, 2, `同一搭档组合出现不应超过2次, 实际最多${maxCount}次`);
  },
});

// 边界条件测试
describe('边界条件测试', {
  '单打最少2人': () => {
    const players = ['张三', '李四'];
    const matches = algorithm.generateMatches(players, 1, 'singles');
    assertEqual(matches.length, 1, '应生成1局比赛');
  },

  '双打最少4人': () => {
    const players = ['张三', '李四', '王五', '赵六'];
    const matches = algorithm.generateMatches(players, 1, 'doubles');
    assertEqual(matches.length, 1, '应生成1局比赛');
  },

  '更多人的双打 - 8人4局': () => {
    const players = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十'];
    const matches = algorithm.generateMatches(players, 4, 'doubles');
    assertEqual(matches.length, 4, '应生成4局比赛');

    // 验证每局4人上场
    for (const match of matches) {
      const allPlayers = [...match.team1, ...match.team2];
      assertEqual(allPlayers.length, 4, '每局应有4人上场');
      assertEqual(new Set(allPlayers).size, 4, '上场人员应无重复');
    }
  },
});

// 结果格式测试
describe('结果格式测试', {
  '单打结果格式正确': () => {
    const players = ['张三', '李四'];
    const matches = algorithm.generateMatches(players, 1, 'singles');

    const match = matches[0];
    assertTrue(Array.isArray(match.team1), 'team1应为数组');
    assertTrue(Array.isArray(match.team2), 'team2应为数组');
    assertTrue(match.type === 'singles', 'type应为singles');
  },

  '双打结果格式正确': () => {
    const players = ['张三', '李四', '王五', '赵六'];
    const matches = algorithm.generateMatches(players, 1, 'doubles');

    const match = matches[0];
    assertTrue(Array.isArray(match.team1), 'team1应为数组');
    assertTrue(Array.isArray(match.team2), 'team2应为数组');
    assertTrue(match.type === 'doubles', 'type应为doubles');
  },
});

console.log('\n' + '='.repeat(50));
console.log('测试完成！');
