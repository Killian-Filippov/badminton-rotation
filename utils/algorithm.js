/**
 * 对阵生成算法
 * 使用贪心算法确保上场次数均衡和搭档多样化
 */

// 辅助函数：创建选手到索引的映射
function getPlayerIndexMap(players) {
  const map = {};
  players.forEach((p, i) => map[p] = i);
  return map;
}

// 辅助函数：初始化搭档矩阵
function initPartnershipMatrix(players) {
  const n = players.length;
  const matrix = Array(n).fill(null).map(() => Array(n).fill(0));
  return matrix;
}

// 辅助函数：获取搭档次数
function getPartnershipCount(player1, player2, partnershipMatrix, playerIndexMap) {
  const i = playerIndexMap[player1];
  const j = playerIndexMap[player2];
  return partnershipMatrix[i][j];
}

// 辅助函数：增加搭档次数
function incrementPartnershipCount(player1, player2, partnershipMatrix, playerIndexMap) {
  const i = playerIndexMap[player1];
  const j = playerIndexMap[player2];
  partnershipMatrix[i][j]++;
  partnershipMatrix[j][i]++;
}

// 辅助函数：获取所有k个元素的组合
function getCombinations(arr, k) {
  const result = [];

  function combine(start, combo) {
    if (combo.length === k) {
      result.push([...combo]);
      return;
    }
    for (let i = start; i < arr.length; i++) {
      combo.push(arr[i]);
      combine(i + 1, combo);
      combo.pop();
    }
  }

  combine(0, []);
  return result;
}

/**
 * 生成单打对阵
 * 选择两名上场次数最少的选手进行比赛
 */
function generateSinglesMatch(players, playCounts) {
  // 获取所有可能的2人组合
  const combinations = getCombinations(players, 2);

  let bestCombo = null;
  let minScore = Infinity;

  // 遍历所有组合，找到最优组合
  for (const combo of combinations) {
    const count1 = playCounts[combo[0]] || 0;
    const count2 = playCounts[combo[1]] || 0;

    // 计算得分：两人上场次数的平方和（越小越好）
    // 这倾向于选择上场次数少的两人组合
    const score = count1 * count1 + count2 * count2;

    if (score < minScore) {
      minScore = score;
      bestCombo = combo;
    }
  }

  return {
    team1: [bestCombo[0]],
    team2: [bestCombo[1]]
  };
}

/**
 * 生成双打对阵
 * 使用贪心算法选择上场次数最均衡、搭档次数最少的组合
 */
function generateDoublesMatch(players, playCounts, partnershipMatrix, playerIndexMap) {
  // 获取所有可能的4人组合
  const fourPlayerCombos = getCombinations(players, 4);

  // 先按组合的总上场次数排序（少的优先）
  fourPlayerCombos.sort((a, b) => {
    const countA = a.reduce((sum, p) => sum + (playCounts[p] || 0), 0);
    const countB = b.reduce((sum, p) => sum + (playCounts[p] || 0), 0);
    return countA - countB;
  });

  // 只考虑总上场次数最少的组合（取前10个）
  const topCombos = fourPlayerCombos.slice(0, 10);

  let bestMatch = null;
  let bestScore = Infinity;

  // 遍历筛选后的组合
  for (const fourPlayers of topCombos) {
    // 获取所有可能的2人分队组合
    const twoPlayerCombos = getCombinations(fourPlayers, 2);

    // 找到第一个队伍后，第二个队伍就是剩下的两人
    for (const team1 of twoPlayerCombos) {
      const team2 = fourPlayers.filter(p => !team1.includes(p));

      // 计算这个对阵的得分
      const score = calculateMatchScore(team1, team2, playCounts, partnershipMatrix, playerIndexMap);

      if (score < bestScore) {
        bestScore = score;
        bestMatch = { team1, team2 };
      }
    }
  }

  return bestMatch;
}

/**
 * 计算对阵得分（越低越好）
 * 考虑上场次数均衡和搭档多样化
 */
function calculateMatchScore(team1, team2, playCounts, partnershipMatrix, playerIndexMap) {
  // 1. 上场次数均衡分：最大上场次数和最小上场次数的差
  const allPlayers = [...team1, ...team2];
  const counts = allPlayers.map(p => playCounts[p] || 0);
  const maxCount = Math.max(...counts);
  const minCount = Math.min(...counts);
  const balanceScore = maxCount - minCount;

  // 2. 搭档多样化分：统计每队内的搭档次数
  const team1Score = calculateTeamScore(team1, playCounts, partnershipMatrix, playerIndexMap);
  const team2Score = calculateTeamScore(team2, playCounts, partnershipMatrix, playerIndexMap);
  const partnershipScore = team1Score + team2Score;

  // 总分：均衡分有更高权重，搭档分次之
  return balanceScore * 100 + partnershipScore;
}

/**
 * 计算队伍得分（越低越好）
 * 考虑上场次数和搭档次数
 */
function calculateTeamScore(team, playCounts, partnershipMatrix, playerIndexMap) {
  // 上场次数分
  const counts = team.map(p => playCounts[p] || 0);
  const playScore = counts.reduce((sum, c) => sum + c * c, 0);

  // 搭档次数分（只有双打有搭档关系）
  let partnershipScore = 0;
  if (team.length === 2) {
    partnershipScore = getPartnershipCount(
      team[0], team[1], partnershipMatrix, playerIndexMap
    ) * 10;
  }

  return playScore + partnershipScore;
}

/**
 * 主函数：生成比赛对阵表
 * @param {string[]} players - 选手列表
 * @param {number} roundCount - 局数
 * @param {string} matchType - 比赛类型: 'singles' | 'doubles'
 * @returns {Array} 对阵列表
 */
function generateMatches(players, roundCount, matchType) {
  // 参数验证
  if (!players || players.length === 0) {
    throw new Error('选手列表不能为空');
  }

  if (roundCount <= 0) {
    throw new Error('局数必须大于0');
  }

  const minPlayers = matchType === 'singles' ? 2 : 4;
  if (players.length < minPlayers) {
    throw new Error(`${matchType === 'singles' ? '单打' : '双打'}至少需要${minPlayers}人`);
  }

  // 初始化数据结构
  const playCounts = {};
  players.forEach(p => playCounts[p] = 0);

  const playerIndexMap = getPlayerIndexMap(players);
  const partnershipMatrix = initPartnershipMatrix(players);

  const matches = [];

  // 逐局生成对阵
  for (let round = 0; round < roundCount; round++) {
    let match;

    if (matchType === 'singles') {
      match = generateSinglesMatch(players, playCounts);
    } else {
      match = generateDoublesMatch(players, playCounts, partnershipMatrix, playerIndexMap);
    }

    // 更新上场次数
    for (const player of [...match.team1, ...match.team2]) {
      playCounts[player]++;
    }

    // 更新搭档矩阵（双打）
    if (matchType === 'doubles') {
      incrementPartnershipCount(match.team1[0], match.team1[1], partnershipMatrix, playerIndexMap);
      incrementPartnershipCount(match.team2[0], match.team2[1], partnershipMatrix, playerIndexMap);
    }

    // 保存对阵
    matches.push({
      round: round + 1,
      type: matchType,
      team1: match.team1,
      team2: match.team2
    });
  }

  return matches;
}

module.exports = {
  generateMatches,
  generateSinglesMatch,
  generateDoublesMatch,
  getTeamCombinations: getCombinations,
  calculateMatchScore,
  calculateTeamScore
};
