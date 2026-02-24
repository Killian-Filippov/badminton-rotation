# 羽毛球轮换小程序实施计划

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 构建一个微信小程序 MVP，支持单打/双打比赛设置、智能对阵生成、比分记录和结果统计。

**Architecture:** 采用微信小程序原生开发架构，页面级组件分离，核心算法独立在 utils 目录，使用全局状态管理应用数据。

**Tech Stack:** 微信小程序（原生开发）、TypeScript/JavaScript、WXML/WXSS

---

## 任务概览

1. 项目初始化 - 创建基础结构和配置文件
2. 核心算法实现 - 对阵生成算法（TDD）
3. 设置页实现 - 比赛参数和参赛者输入
4. 对阵表页实现 - 展示比赛对阵和录入比分
5. 记分页实现 - 比分输入界面
6. 结果页实现 - 统计和排名展示
7. 全局状态管理 - 应用数据流

---

## Task 1: 项目初始化 - 创建基础目录结构

**Files:**
- Create: `app.js`
- Create: `app.json`
- Create: `app.wxss`
- Create: `project.config.json`
- Create: `sitemap.json`
- Create: `utils/`
- Create: `pages/index/`
- Create: `pages/matches/`
- Create: `pages/score/`
- Create: `pages/results/`

### Step 1: 创建主应用入口文件 app.js

```javascript
// app.js
App({
  globalData: {
    // 比赛设置
    matchSettings: {
      roundCount: 10,
      matchType: 'doubles', // 'singles' | 'doubles'
      playerNames: []
    },
    // 参赛者数据
    players: [],
    // 对阵数据
    matches: [],
    // 搭档矩阵（仅双打使用）
    partnershipMatrix: []
  }
})
```

### Step 2: 创建应用配置文件 app.json

```json
{
  "pages": [
    "pages/index/index",
    "pages/matches/matches",
    "pages/score/score",
    "pages/results/results"
  ],
  "window": {
    "backgroundTextStyle": "light",
    "navigationBarBackgroundColor": "#4CAF50",
    "navigationBarTitleText": "羽毛球轮转",
    "navigationBarTextStyle": "white",
    "backgroundColor": "#f5f5f5"
  },
  "style": "v2",
  "sitemapLocation": "sitemap.json"
}
```

### Step 3: 创建全局样式文件 app.wxss

```css
/* app.wxss */
page {
  background-color: #f5f5f5;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
}

.container {
  padding: 20rpx;
}

.card {
  background: white;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
}

.btn-primary {
  background: #4CAF50;
  color: white;
  border: none;
  border-radius: 8rpx;
  padding: 20rpx 40rpx;
  font-size: 32rpx;
}

.btn-secondary {
  background: #fff;
  color: #4CAF50;
  border: 2rpx solid #4CAF50;
  border-radius: 8rpx;
  padding: 20rpx 40rpx;
  font-size: 32rpx;
}

.input {
  border: 1rpx solid #ddd;
  border-radius: 8rpx;
  padding: 20rpx;
  font-size: 28rpx;
  background: white;
}

.textarea {
  border: 1rpx solid #ddd;
  border-radius: 8rpx;
  padding: 20rpx;
  font-size: 28rpx;
  background: white;
  height: 400rpx;
}
```

### Step 4: 创建项目配置文件 project.config.json

```json
{
  "description": "羽毛球轮换小程序",
  "packOptions": {
    "ignore": [],
    "include": []
  },
  "setting": {
    "urlCheck": false,
    "es6": true,
    "enhance": true,
    "postcss": true,
    "preloadBackgroundData": false,
    "minified": true,
    "newFeature": true,
    "coverView": true,
    "nodeModules": false,
    "autoAudits": false,
    "showShadowRootInWxmlPanel": true,
    "scopeDataCheck": false,
    "uglifyFileName": false,
    "checkInvalidKey": true,
    "checkSiteMap": true,
    "uploadWithSourceMap": true,
    "compileHotReLoad": false,
    "useMultiFrameRuntime": true,
    "useApiHook": true,
    "useApiHostProcess": true,
    "babelSetting": {
      "ignore": [],
      "disablePlugins": [],
      "outputPath": ""
    },
    "useIsolateContext": false,
    "userConfirmedBundleSwitch": false,
    "packNpmManually": false,
    "packNpmRelationList": [],
    "minifyWXSS": true,
    "showES6CompileOption": false,
    "minifyWXML": true
  },
  "compileType": "miniprogram",
  "libVersion": "2.19.4",
  "appid": "touristappid",
  "projectname": "badminton-rotation",
  "condition": {}
}
```

### Step 5: 创建站点地图文件 sitemap.json

```json
{
  "desc": "关于本文件的更多信息，请参考文档 https://developers.weixin.qq.com/miniprogram/dev/framework/sitemap.html",
  "rules": [{
    "action": "allow",
    "page": "*"
  }]
}
```

### Step 6: 创建各页面基础文件结构

#### 创建 pages/index/index.wxml

```html
<!-- pages/index/index.wxml -->
<view class="container">
  <view class="card">
    <text class="title">比赛设置</text>

    <view class="form-item">
      <text class="label">比赛局数</text>
      <input class="input" type="number" value="{{roundCount}}" bindinput="onRoundCountChange" placeholder="请输入局数" />
    </view>

    <view class="form-item">
      <text class="label">比赛类型</text>
      <picker class="input" mode="selector" range="{{matchTypes}}" value="{{matchTypeIndex}}" bindchange="onMatchTypeChange">
        <view>{{matchTypes[matchTypeIndex]}}</view>
      </picker>
    </view>

    <view class="form-item">
      <text class="label">参赛者名单</text>
      <textarea class="textarea" value="{{playerNames}}" bindinput="onPlayerNamesChange" placeholder="每行输入一个姓名" auto-height />
    </view>

    <button class="btn-primary" bindtap="generateMatches">生成对阵表</button>
  </view>
</view>
```

#### 创建 pages/index/index.wxss

```css
/* pages/index/index.wxss */
.title {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  margin-bottom: 30rpx;
  color: #333;
}

.form-item {
  margin-bottom: 30rpx;
}

.label {
  display: block;
  font-size: 28rpx;
  color: #666;
  margin-bottom: 12rpx;
}

.btn-primary {
  width: 100%;
  margin-top: 20rpx;
}
```

#### 创建 pages/index/index.js

```javascript
// pages/index/index.js
const app = getApp()

Page({
  data: {
    roundCount: 10,
    matchTypes: ['单打', '双打'],
    matchTypeIndex: 1, // 默认双打
    playerNames: ''
  },

  onLoad() {
    // 页面加载
  },

  onRoundCountChange(e) {
    this.setData({ roundCount: e.detail.value })
  },

  onMatchTypeChange(e) {
    this.setData({ matchTypeIndex: parseInt(e.detail.value) })
  },

  onPlayerNamesChange(e) {
    this.setData({ playerNames: e.detail.value })
  },

  generateMatches() {
    // 验证输入
    const roundCount = parseInt(this.data.roundCount)
    const matchType = this.data.matchTypes[this.data.matchTypeIndex] === '单打' ? 'singles' : 'doubles'
    const playerNames = this.data.playerNames.split('\n').filter(name => name.trim())

    // 验证人数
    if (matchType === 'doubles' && playerNames.length < 4) {
      wx.showToast({
        title: '双打至少需要4人',
        icon: 'none'
      })
      return
    }

    if (matchType === 'singles' && playerNames.length < 2) {
      wx.showToast({
        title: '单打至少需要2人',
        icon: 'none'
      })
      return
    }

    // 保存到全局数据
    app.globalData.matchSettings = {
      roundCount,
      matchType,
      playerNames
    }

    // 跳转到对阵表页
    wx.navigateTo({
      url: '/pages/matches/matches'
    })
  }
})
```

#### 创建 pages/index/index.json

```json
{
  "navigationBarTitleText": "比赛设置"
}
```

### Step 7: 创建其他页面的基础文件（占位符）

#### pages/matches/matches.wxml

```html
<view class="container">
  <view class="card">
    <text>对阵表页（待实现）</text>
  </view>
</view>
```

#### pages/matches/matches.js

```javascript
Page({
  onLoad() {
    console.log('matches page loaded')
  }
})
```

#### pages/matches/matches.json

```json
{
  "navigationBarTitleText": "对阵表"
}
```

#### pages/score/score.wxml

```html
<view class="container">
  <view class="card">
    <text>记分页（待实现）</text>
  </view>
</view>
```

#### pages/score/score.js

```javascript
Page({
  onLoad() {
    console.log('score page loaded')
  }
})
```

#### pages/score/score.json

```json
{
  "navigationBarTitleText": "录入比分"
}
```

#### pages/results/results.wxml

```html
<view class="container">
  <view class="card">
    <text>结果页（待实现）</text>
  </view>
</view>
```

#### pages/results/results.js

```javascript
Page({
  onLoad() {
    console.log('results page loaded')
  }
})
```

#### pages/results/results.json

```json
{
  "navigationBarTitleText": "比赛结果"
}
```

### Step 8: 创建 utils 目录并添加算法占位文件

#### utils/algorithm.js

```javascript
// utils/algorithm.js
module.exports = {
  generateMatches: function(players, roundCount, matchType) {
    // 待实现
    return []
  }
}
```

### Step 9: 提交初始化代码

```bash
git add app.js app.json app.wxss project.config.json sitemap.json
git add pages/index/index.* pages/matches/matches.* pages/score/score.* pages/results/results.*
git add utils/algorithm.js
git commit -m "feat: initialize project structure and basic pages"
```

---

## Task 2: 核心算法实现 - 对阵生成算法（TDD）

**Files:**
- Create: `utils/__tests__/algorithm.test.js`
- Modify: `utils/algorithm.js`

### Step 1: 创建测试文件

```javascript
// utils/__tests__/algorithm.test.js
const algorithm = require('../algorithm.js')

describe('对阵生成算法测试', () => {
  test('单打 - 2人3局生成正确数量的对阵', () => {
    const players = ['张三', '李四']
    const matches = algorithm.generateMatches(players, 3, 'singles')

    expect(matches.length).toBe(3)
  })

  test('双打 - 4人2局生成正确数量的对阵', () => {
    const players = ['张三', '李四', '王五', '赵六']
    const matches = algorithm.generateMatches(players, 2, 'doubles')

    expect(matches.length).toBe(2)
  })

  test('单打 - 每局选择2人', () => {
    const players = ['张三', '李四', '王五']
    const matches = algorithm.generateMatches(players, 2, 'singles')

    matches.forEach(match => {
      expect(match.team1.length).toBe(1)
      expect(match.team2.length).toBe(1)
    })
  })

  test('双打 - 每局选择4人', () => {
    const players = ['张三', '李四', '王五', '赵六', '孙七']
    const matches = algorithm.generateMatches(players, 2, 'doubles')

    matches.forEach(match => {
      expect(match.team1.length).toBe(2)
      expect(match.team2.length).toBe(2)
    })
  })

  test('双打 - 每队2人且无重复', () => {
    const players = ['张三', '李四', '王五', '赵六', '孙七', '周八']
    const matches = algorithm.generateMatches(players, 3, 'doubles')

    matches.forEach(match => {
      const team1 = match.team1
      const team2 = match.team2

      // 每队2人
      expect(team1.length).toBe(2)
      expect(team2.length).toBe(2)

      // 队内无重复
      expect(team1[0]).not.toBe(team1[1])
      expect(team2[0]).not.toBe(team2[1])

      // 两队无重复
      const allPlayers = [...team1, ...team2]
      const uniquePlayers = new Set(allPlayers)
      expect(uniquePlayers.size).toBe(4)
    })
  })

  test('双打 - 选手上场次数相对均衡', () => {
    const players = ['张三', '李四', '王五', '赵六', '孙七']
    const matches = algorithm.generateMatches(players, 6, 'doubles')

    // 统计每人上场次数
    const playCounts = {}
    players.forEach(p => playCounts[p] = 0)

    matches.forEach(match => {
      [...match.team1, ...match.team2].forEach(p => {
        playCounts[p]++
      })
    })

    // 检查最大值和最小值的差距不超过1
    const counts = Object.values(playCounts)
    const maxCount = Math.max(...counts)
    const minCount = Math.min(...counts)
    expect(maxCount - minCount).toBeLessThanOrEqual(1)
  })

  test('双打 - 搭档组合多样化', () => {
    const players = ['张三', '李四', '王五', '赵六']
    const matches = algorithm.generateMatches(players, 6, 'doubles')

    // 统计搭档组合
    const partnerships = new Set()

    matches.forEach(match => {
      // 记录队1的搭档组合（排序确保一致性）
      const team1 = [...match.team1].sort().join('&')
      partnerships.add(team1)

      const team2 = [...match.team2].sort().join('&')
      partnerships.add(team2)
    })

    // 至少有3种不同的搭档组合
    expect(partnerships.size).toBeGreaterThanOrEqual(3)
  })

  test('单打 - 选手上场次数均衡', () => {
    const players = ['张三', '李四', '王五']
    const matches = algorithm.generateMatches(players, 4, 'singles')

    const playCounts = {}
    players.forEach(p => playCounts[p] = 0)

    matches.forEach(match => {
      playCounts[match.team1[0]]++
      playCounts[match.team2[0]]++
    })

    const counts = Object.values(playCounts)
    const maxCount = Math.max(...counts)
    const minCount = Math.min(...counts)
    expect(maxCount - minCount).toBeLessThanOrEqual(1)
  })
})
```

### Step 2: 运行测试验证失败

由于微信小程序不直接支持 Jest，我们需要使用小程序测试框架。但为了简化，我们先创建一个可以在 Node.js 环境下运行的简化版本。

创建测试运行脚本:

```javascript
// test-runner.js
const algorithm = require('./utils/algorithm.js')

// 简化的断言函数
function assert(condition, message) {
  if (!condition) {
    throw new Error(message || 'Assertion failed')
  }
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message || 'Assertion failed'}: expected ${expected}, got ${actual}`)
  }
}

function assertLessThanOrEqual(actual, expected, message) {
  if (actual > expected) {
    throw new Error(`${message || 'Assertion failed'}: ${actual} is not <= ${expected}`)
  }
}

function assertGreaterThanOrEqual(actual, expected, message) {
  if (actual < expected) {
    throw new Error(`${message || 'Assertion failed'}: ${actual} is not >= ${expected}`)
  }
}

// 测试套件
function test(description, fn) {
  try {
    fn()
    console.log(`✓ ${description}`)
  } catch (error) {
    console.error(`✗ ${description}`)
    console.error(`  ${error.message}`)
    process.exit(1)
  }
}

// 运行测试
console.log('Running algorithm tests...\n')

test('单打 - 2人3局生成正确数量的对阵', () => {
  const players = ['张三', '李四']
  const matches = algorithm.generateMatches(players, 3, 'singles')
  assertEqual(matches.length, 3, 'matches.length')
})

test('双打 - 4人2局生成正确数量的对阵', () => {
  const players = ['张三', '李四', '王五', '赵六']
  const matches = algorithm.generateMatches(players, 2, 'doubles')
  assertEqual(matches.length, 2, 'matches.length')
})

test('单打 - 每局选择2人', () => {
  const players = ['张三', '李四', '王五']
  const matches = algorithm.generateMatches(players, 2, 'singles')

  matches.forEach((match, index) => {
    assertEqual(match.team1.length, 1, `match ${index} team1.length`)
    assertEqual(match.team2.length, 1, `match ${index} team2.length`)
  })
})

test('双打 - 每局选择4人', () => {
  const players = ['张三', '李四', '王五', '赵六', '孙七']
  const matches = algorithm.generateMatches(players, 2, 'doubles')

  matches.forEach((match, index) => {
    assertEqual(match.team1.length, 2, `match ${index} team1.length`)
    assertEqual(match.team2.length, 2, `match ${index} team2.length`)
  })
})

test('双打 - 每队2人且无重复', () => {
  const players = ['张三', '李四', '王五', '赵六', '孙七', '周八']
  const matches = algorithm.generateMatches(players, 3, 'doubles')

  matches.forEach((match, index) => {
    const team1 = match.team1
    const team2 = match.team2

    assertEqual(team1.length, 2, `match ${index} team1.length`)
    assertEqual(team2.length, 2, `match ${index} team2.length`)

    assert(team1[0] !== team1[1], `match ${index} team1 has duplicate`)
    assert(team2[0] !== team2[1], `match ${index} team2 has duplicate`)

    const allPlayers = [...team1, ...team2]
    const uniquePlayers = new Set(allPlayers)
    assertEqual(uniquePlayers.size, 4, `match ${index} has duplicate players across teams`)
  })
})

test('双打 - 选手上场次数相对均衡', () => {
  const players = ['张三', '李四', '王五', '赵六', '孙七']
  const matches = algorithm.generateMatches(players, 6, 'doubles')

  const playCounts = {}
  players.forEach(p => playCounts[p] = 0)

  matches.forEach(match => {
    [...match.team1, ...match.team2].forEach(p => {
      playCounts[p]++
    })
  })

  const counts = Object.values(playCounts)
  const maxCount = Math.max(...counts)
  const minCount = Math.min(...counts)
  assertLessThanOrEqual(maxCount - minCount, 1, 'play count difference')
})

test('双打 - 搭档组合多样化', () => {
  const players = ['张三', '李四', '王五', '赵六']
  const matches = algorithm.generateMatches(players, 6, 'doubles')

  const partnerships = new Set()

  matches.forEach(match => {
    const team1 = [...match.team1].sort().join('&')
    partnerships.add(team1)

    const team2 = [...match.team2].sort().join('&')
    partnerships.add(team2)
  })

  assertGreaterThanOrEqual(partnerships.size, 3, 'number of unique partnerships')
})

test('单打 - 选手上场次数均衡', () => {
  const players = ['张三', '李四', '王五']
  const matches = algorithm.generateMatches(players, 4, 'singles')

  const playCounts = {}
  players.forEach(p => playCounts[p] = 0)

  matches.forEach(match => {
    playCounts[match.team1[0]]++
    playCounts[match.team2[0]]++
  })

  const counts = Object.values(playCounts)
  const maxCount = Math.max(...counts)
  const minCount = Math.min(...counts)
  assertLessThanOrEqual(maxCount - minCount, 1, 'play count difference')
})

console.log('\n✓ All tests passed!')
```

运行: `node test-runner.js`
Expected: 错误 "generateMatches is not a function" 或算法未实现

### Step 3: 实现核心算法

```javascript
// utils/algorithm.js
module.exports = {
  generateMatches: function(players, roundCount, matchType) {
    const matches = []
    const n = players.length

    // 初始化选手统计
    const playCounts = {}
    players.forEach(p => playCounts[p] = 0)

    // 初始化搭档矩阵（仅双打）
    let partnershipMatrix = null
    if (matchType === 'doubles') {
      partnershipMatrix = {}
      players.forEach(p1 => {
        partnershipMatrix[p1] = {}
        players.forEach(p2 => {
          partnershipMatrix[p1][p2] = 0
        })
      })
    }

    // 逐局生成对阵
    for (let round = 1; round <= roundCount; round++) {
      let match

      if (matchType === 'singles') {
        // 单打：选择2人
        match = this.generateSinglesMatch(players, playCounts)
      } else {
        // 双打：选择4人，分两队
        match = this.generateDoublesMatch(players, playCounts, partnershipMatrix)
      }

      matches.push({
        round: round,
        type: matchType,
        team1: match.team1,
        team2: match.team2,
        score: null,
        winner: null
      })

      // 更新统计
      [...match.team1, ...match.team2].forEach(p => {
        playCounts[p]++
      })

      // 更新搭档矩阵（双打）
      if (matchType === 'doubles') {
        // 更新队1的搭档关系
        partnershipMatrix[match.team1[0]][match.team1[1]]++
        partnershipMatrix[match.team1[1]][match.team1[0]]++

        // 更新队2的搭档关系
        partnershipMatrix[match.team2[0]][match.team2[1]]++
        partnershipMatrix[match.team2[1]][match.team2[0]]++
      }
    }

    return matches
  },

  generateSinglesMatch: function(players, playCounts) {
    // 选择2人，优先选择上场次数少的
    const sortedPlayers = [...players].sort((a, b) => playCounts[a] - playCounts[b])

    // 从上场次数最少的选手中随机选择2人
    const topK = Math.min(4, players.length) // 从前4名中随机选择，增加多样性
    const candidates = sortedPlayers.slice(0, topK)

    // 随机选择2人
    const selected = []
    while (selected.length < 2) {
      const index = Math.floor(Math.random() * candidates.length)
      const player = candidates[index]
      if (!selected.includes(player)) {
        selected.push(player)
      }
    }

    return {
      team1: [selected[0]],
      team2: [selected[1]]
    }
  },

  generateDoublesMatch: function(players, playCounts, partnershipMatrix) {
    const n = players.length

    // 使用贪心算法寻找最优组合
    let bestMatch = null
    let bestScore = Infinity

    // 随机尝试多种组合
    for (let attempt = 0; attempt < 100; attempt++) {
      // 随机选择4人
      const shuffled = [...players].sort(() => Math.random() - 0.5)
      const selected = shuffled.slice(0, 4)

      // 尝试不同的分组方式
      const team1Options = this.getTeamCombinations(selected)
      for (const team1 of team1Options) {
        const team2 = selected.filter(p => !team1.includes(p))

        // 计算得分
        const score = this.calculateMatchScore(team1, team2, playCounts, partnershipMatrix)

        if (score < bestScore) {
          bestScore = score
          bestMatch = { team1, team2 }
        }
      }
    }

    return bestMatch
  },

  getTeamCombinations: function(players) {
    // 从4人中选出2人的所有组合
    const combinations = []
    for (let i = 0; i < players.length; i++) {
      for (let j = i + 1; j < players.length; j++) {
        combinations.push([players[i], players[j]])
      }
    }
    return combinations
  },

  calculateMatchScore: function(team1, team2, playCounts, partnershipMatrix) {
    const team1Score = this.calculateTeamScore(team1, playCounts, partnershipMatrix)
    const team2Score = this.calculateTeamScore(team2, playCounts, partnershipMatrix)

    return team1Score + team2Score
  },

  calculateTeamScore: function(team, playCounts, partnershipMatrix) {
    // 上场均衡分：队员的平均上场次数
    const avgPlayCount = team.reduce((sum, p) => sum + playCounts[p], 0) / team.length

    // 搭档多样化分：队员之间的搭档次数
    let partnershipScore = 0
    if (team.length > 1) {
      partnershipScore = partnershipMatrix[team[0]][team[1]]
    }

    // 综合得分（可以根据权重调整）
    return avgPlayCount * 2 + partnershipScore * 3
  }
}
```

### Step 4: 运行测试验证通过

运行: `node test-runner.js`
Expected: ✓ All tests passed!

### Step 5: 提交核心算法

```bash
git add utils/algorithm.js test-runner.js
git commit -m "feat: implement match generation algorithm with tests"
```

---

## Task 3: 对阵表页实现 - 展示比赛对阵和录入比分

**Files:**
- Modify: `pages/matches/matches.wxml`
- Modify: `pages/matches/matches.js`
- Modify: `pages/matches/matches.wxss`
- Create: `pages/matches/matches.json`

### Step 1: 创建对阵表页 WXML

```html
<!-- pages/matches/matches.wxml -->
<view class="container">
  <!-- 顶部按钮栏 -->
  <view class="action-bar">
    <button class="btn-secondary btn-small" bindtap="goToResults">统计</button>
    <button class="btn-primary btn-small" bindtap="finishMatches">完成</button>
  </view>

  <!-- 对阵列表 -->
  <view class="match-list">
    <view class="match-card" wx:for="{{matches}}" wx:key="round">
      <view class="match-header">
        <text class="match-round">第 {{item.round}} 局</text>
        <text class="match-status" wx:if="{{item.score}}">已结束</text>
        <text class="match-status pending" wx:else>待比赛</text>
      </view>

      <view class="match-content">
        <view class="team">
          <text class="team-name">{{item.team1.join(' & ')}}</text>
          <text class="team-score" wx:if="{{item.score}}">{{item.score.team1}}</text>
        </view>
        <text class="vs">VS</text>
        <view class="team">
          <text class="team-name">{{item.team2.join(' & ')}}</text>
          <text class="team-score" wx:if="{{item.score}}">{{item.score.team2}}</text>
        </view>
      </view>

      <view class="match-winner" wx:if="{{item.winner}}">
        <text>胜方: {{item.winner === 1 ? item.team1.join(' & ') : item.team2.join(' & ')}}</text>
      </view>

      <view class="match-actions" wx:if="{{!item.score}}">
        <button class="btn-secondary btn-small" bindtap="recordScore" data-index="{{index}}">录入比分</button>
      </view>

      <view class="match-actions" wx:else>
        <button class="btn-secondary btn-small" bindtap="editScore" data-index="{{index}}">修改比分</button>
      </view>
    </view>
  </view>
</view>
```

### Step 2: 创建对阵表页样式

```css
/* pages/matches/matches.wxss */
.action-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.btn-small {
  flex: 1;
  margin: 0 10rpx;
  padding: 15rpx 30rpx;
  font-size: 28rpx;
}

.match-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.match-card {
  background: white;
  border-radius: 12rpx;
  padding: 24rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
}

.match-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
  padding-bottom: 16rpx;
  border-bottom: 1rpx solid #eee;
}

.match-round {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.match-status {
  font-size: 24rpx;
  padding: 6rpx 16rpx;
  border-radius: 20rpx;
  background: #E8F5E9;
  color: #4CAF50;
}

.match-status.pending {
  background: #FFF3E0;
  color: #FF9800;
}

.match-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
}

.team {
  flex: 1;
  text-align: center;
}

.team-name {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 8rpx;
}

.team-score {
  display: block;
  font-size: 48rpx;
  font-weight: bold;
  color: #4CAF50;
}

.vs {
  font-size: 32rpx;
  font-weight: bold;
  color: #999;
  margin: 0 30rpx;
}

.match-winner {
  text-align: center;
  padding: 12rpx;
  background: #E3F2FD;
  border-radius: 8rpx;
  margin: 16rpx 0;
}

.match-winner text {
  font-size: 26rpx;
  color: #1976D2;
}

.match-actions {
  text-align: center;
  margin-top: 16rpx;
}

.match-actions button {
  min-width: 200rpx;
}
```

### Step 3: 实现对阵表页逻辑

```javascript
// pages/matches/matches.js
const app = getApp()
const algorithm = require('../../utils/algorithm.js')

Page({
  data: {
    matches: [],
    players: []
  },

  onLoad() {
    this.generateMatches()
  },

  generateMatches() {
    const { roundCount, matchType, playerNames } = app.globalData.matchSettings

    // 生成对阵表
    const matches = algorithm.generateMatches(playerNames, roundCount, matchType)

    // 初始化选手数据
    const players = playerNames.map(name => ({
      id: name,
      name: name,
      matches: 0,
      wins: 0,
      losses: 0
    }))

    // 保存到全局数据
    app.globalData.matches = matches
    app.globalData.players = players

    // 更新页面
    this.setData({
      matches: matches,
      players: players
    })
  },

  recordScore(e) {
    const index = e.currentTarget.dataset.index
    wx.navigateTo({
      url: `/pages/score/score?index=${index}`
    })
  },

  editScore(e) {
    const index = e.currentTarget.dataset.index
    wx.navigateTo({
      url: `/pages/score/score?index=${index}`
    })
  },

  goToResults() {
    wx.navigateTo({
      url: '/pages/results/results'
    })
  },

  finishMatches() {
    wx.showModal({
      title: '完成比赛',
      content: '确定要结束比赛并查看最终统计吗？',
      success: (res) => {
        if (res.confirm) {
          wx.navigateTo({
            url: '/pages/results/results'
          })
        }
      }
    })
  },

  onShow() {
    // 页面显示时重新加载数据（可能从记分页返回）
    if (app.globalData.matches) {
      this.setData({
        matches: app.globalData.matches
      })
    }
  }
})
```

### Step 4: 创建页面配置

```json
// pages/matches/matches.json
{
  "navigationBarTitleText": "对阵表"
}
```

### Step 5: 测试对阵表页功能

打开微信开发者工具，编译项目，进入设置页，输入以下数据并点击"生成对阵表"：
- 比赛局数: 3
- 比赛类型: 双打
- 参赛者名单:
  ```
  张三
  李四
  王五
  赵六
  ```

Expected: 成功跳转到对阵表页，显示3局对阵信息

### Step 6: 提交对阵表页

```bash
git add pages/matches/matches.*
git commit -m "feat: implement matches page with match display"
```

---

## Task 4: 记分页实现 - 比分输入界面

**Files:**
- Modify: `pages/score/score.wxml`
- Modify: `pages/score/score.js`
- Modify: `pages/score/score.wxss`
- Create: `pages/score/score.json`

### Step 1: 创建记分页 WXML

```html
<!-- pages/score/score.wxml -->
<view class="container">
  <view class="card">
    <view class="match-header">
      <text class="match-round">第 {{match.round}} 局</text>
    </view>

    <view class="match-content">
      <view class="team">
        <text class="team-label">队 1</text>
        <text class="team-name">{{match.team1.join(' & ')}}</text>
        <input
          class="score-input"
          type="number"
          value="{{team1Score}}"
          bindinput="onTeam1ScoreChange"
          placeholder="0"
        />
      </view>
      <text class="vs">VS</text>
      <view class="team">
        <text class="team-label">队 2</text>
        <text class="team-name">{{match.team2.join(' & ')}}</text>
        <input
          class="score-input"
          type="number"
          value="{{team2Score}}"
          bindinput="onTeam2ScoreChange"
          placeholder="0"
        />
      </view>
    </view>

    <view class="winner-indicator" wx:if="{{winner}}">
      <text>胜方: {{winner === 1 ? '队 1' : '队 2'}}</text>
    </view>

    <view class="actions">
      <button class="btn-secondary" bindtap="cancel">取消</button>
      <button class="btn-primary" bindtap="save">保存</button>
    </view>
  </view>
</view>
```

### Step 2: 创建记分页样式

```css
/* pages/score/score.wxss */
.match-header {
  text-align: center;
  margin-bottom: 30rpx;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid #eee;
}

.match-round {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

.match-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx 0;
}

.team {
  flex: 1;
  text-align: center;
}

.team-label {
  display: block;
  font-size: 24rpx;
  color: #999;
  margin-bottom: 12rpx;
}

.team-name {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 20rpx;
}

.score-input {
  width: 150rpx;
  height: 80rpx;
  text-align: center;
  font-size: 48rpx;
  font-weight: bold;
  border: 2rpx solid #ddd;
  border-radius: 8rpx;
  background: white;
}

.score-input:focus {
  border-color: #4CAF50;
}

.vs {
  font-size: 36rpx;
  font-weight: bold;
  color: #999;
  margin: 0 30rpx;
}

.winner-indicator {
  text-align: center;
  padding: 16rpx;
  background: #E3F2FD;
  border-radius: 8rpx;
  margin: 20rpx 0 30rpx;
}

.winner-indicator text {
  font-size: 28rpx;
  color: #1976D2;
  font-weight: bold;
}

.actions {
  display: flex;
  justify-content: space-between;
  margin-top: 30rpx;
}

.actions button {
  flex: 1;
  margin: 0 10rpx;
}
```

### Step 3: 实现记分页逻辑

```javascript
// pages/score/satch.js
const app = getApp()

Page({
  data: {
    matchIndex: 0,
    match: null,
    team1Score: '',
    team2Score: '',
    winner: null
  },

  onLoad(options) {
    const matchIndex = parseInt(options.index)
    const matches = app.globalData.matches
    const match = matches[matchIndex]

    // 如果已有比分，加载现有数据
    let team1Score = ''
    let team2Score = ''
    let winner = null

    if (match.score) {
      team1Score = match.score.team1.toString()
      team2Score = match.score.team2.toString()
      winner = match.winner
    }

    this.setData({
      matchIndex: matchIndex,
      match: match,
      team1Score: team1Score,
      team2Score: team2Score,
      winner: winner
    })
  },

  onTeam1ScoreChange(e) {
    this.setData({
      team1Score: e.detail.value,
      winner: this.calculateWinner(e.detail.value, this.data.team2Score)
    })
  },

  onTeam2ScoreChange(e) {
    this.setData({
      team2Score: e.detail.value,
      winner: this.calculateWinner(this.data.team1Score, e.detail.value)
    })
  },

  calculateWinner(score1, score2) {
    const s1 = parseInt(score1)
    const s2 = parseInt(score2)

    if (!isNaN(s1) && !isNaN(s2)) {
      if (s1 > s2) return 1
      if (s2 > s1) return 2
    }
    return null
  },

  save() {
    const team1Score = parseInt(this.data.team1Score)
    const team2Score = parseInt(this.data.team2Score)

    // 验证输入
    if (isNaN(team1Score) || isNaN(team2Score)) {
      wx.showToast({
        title: '请输入有效的比分',
        icon: 'none'
      })
      return
    }

    if (team1Score < 0 || team2Score < 0) {
      wx.showToast({
        title: '比分不能为负数',
        icon: 'none'
      })
      return
    }

    if (team1Score === team2Score) {
      wx.showToast({
        title: '比分不能相同',
        icon: 'none'
      })
      return
    }

    const winner = this.data.winner
    if (!winner) {
      wx.showToast({
        title: '无法确定胜方',
        icon: 'none'
      })
      return
    }

    // 更新全局数据
    const matches = app.globalData.matches
    matches[this.data.matchIndex].score = {
      team1: team1Score,
      team2: team2Score
    }
    matches[this.data.matchIndex].winner = winner

    // 更新选手统计
    this.updatePlayerStats(matches[this.data.matchIndex])

    wx.showToast({
      title: '保存成功',
      icon: 'success'
    })

    // 返回对阵表页
    setTimeout(() => {
      wx.navigateBack()
    }, 1500)
  },

  updatePlayerStats(match) {
    const players = app.globalData.players

    // 更新上场次数
    const allPlayers = [...match.team1, ...match.team2]
    allPlayers.forEach(p => {
      const player = players.find(pl => pl.name === p)
      if (player) {
        player.matches++
      }
    })

    // 更新胜负
    const winningTeam = match.winner === 1 ? match.team1 : match.team2
    const losingTeam = match.winner === 1 ? match.team2 : match.team1

    winningTeam.forEach(p => {
      const player = players.find(pl => pl.name === p)
      if (player) {
        player.wins++
      }
    })

    losingTeam.forEach(p => {
      const player = players.find(pl => pl.name === p)
      if (player) {
        player.losses++
      }
    })
  },

  cancel() {
    wx.navigateBack()
  }
})
```

### Step 4: 创建页面配置

```json
// pages/score/score.json
{
  "navigationBarTitleText": "录入比分"
}
```

### Step 5: 测试记分页功能

1. 在对阵表页点击"录入比分"
2. 输入比分: 队1 - 21, 队2 - 18
3. 点击"保存"

Expected:
- 显示"胜方: 队 1"
- 保存成功提示
- 自动返回对阵表页
- 对阵表显示比分和胜方

### Step 6: 提交记分页

```bash
git add pages/score/score.*
git commit -m "feat: implement score page with score recording"
```

---

## Task 5: 结果页实现 - 统计和排名展示

**Files:**
- Modify: `pages/results/results.wxml`
- Modify: `pages/results/results.js`
- Modify: `pages/results/results.wxss`
- Create: `pages/results/results.json`

### Step 1: 创建结果页 WXML

```html
<!-- pages/results/results.wxml -->
<view class="container">
  <view class="card">
    <text class="title">比赛结果</text>

    <!-- 排名表格 -->
    <view class="result-table">
      <view class="table-header">
        <text class="cell cell-rank">排名</text>
        <text class="cell cell-name">姓名</text>
        <text class="cell cell-matches">上场</text>
        <text class="cell cell-wins">胜</text>
        <text class="cell cell-losses">负</text>
        <text class="cell cell-rate">胜率</text>
      </view>

      <view class="table-row" wx:for="{{rankedPlayers}}" wx:key="id">
        <text class="cell cell-rank">{{item.rank}}</text>
        <text class="cell cell-name">{{item.name}}</text>
        <text class="cell cell-matches">{{item.matches}}</text>
        <text class="cell cell-wins">{{item.wins}}</text>
        <text class="cell cell-losses">{{item.losses}}</text>
        <text class="cell cell-rate">{{item.winRate}}%</text>
      </view>
    </view>

    <!-- 操作按钮 -->
    <view class="actions">
      <button class="btn-secondary" bindtap="backToMatches">返回对阵表</button>
      <button class="btn-primary" bindtap="newMatch">新的比赛</button>
    </view>
  </view>
</view>
```

### Step 2: 创建结果页样式

```css
/* pages/results/results.wxss */
.title {
  display: block;
  font-size: 40rpx;
  font-weight: bold;
  text-align: center;
  color: #333;
  margin-bottom: 30rpx;
}

.result-table {
  background: white;
  border-radius: 8rpx;
  overflow: hidden;
  margin-bottom: 30rpx;
}

.table-header {
  display: flex;
  background: #4CAF50;
  color: white;
  font-weight: bold;
}

.table-row {
  display: flex;
  border-bottom: 1rpx solid #eee;
}

.table-row:last-child {
  border-bottom: none;
}

.cell {
  padding: 20rpx 10rpx;
  text-align: center;
  font-size: 26rpx;
  color: #333;
}

.cell-rank {
  flex: 0 0 80rpx;
  color: #666;
  font-weight: bold;
}

.cell-name {
  flex: 1;
  text-align: left;
  padding-left: 20rpx;
  font-weight: bold;
}

.cell-matches {
  flex: 0 0 80rpx;
}

.cell-wins {
  flex: 0 0 60rpx;
  color: #4CAF50;
  font-weight: bold;
}

.cell-losses {
  flex: 0 0 60rpx;
  color: #F44336;
}

.cell-rate {
  flex: 0 0 80rpx;
  color: #2196F3;
  font-weight: bold;
}

.actions {
  display: flex;
  gap: 20rpx;
}

.actions button {
  flex: 1;
}
```

### Step 3: 实现结果页逻辑

```javascript
// pages/results/results.js
const app = getApp()

Page({
  data: {
    rankedPlayers: []
  },

  onLoad() {
    this.calculateRankings()
  },

  onShow() {
    // 页面显示时重新计算排名
    this.calculateRankings()
  },

  calculateRankings() {
    const players = app.globalData.players || []

    // 计算胜率
    const playersWithRate = players.map(p => {
      const totalMatches = p.wins + p.losses
      const winRate = totalMatches > 0
        ? Math.round((p.wins / totalMatches) * 100)
        : 0

      return {
        ...p,
        winRate: winRate
      }
    })

    // 排序规则：胜率 > 胜场 > 上场次数
    const sortedPlayers = [...playersWithRate].sort((a, b) => {
      if (a.winRate !== b.winRate) {
        return b.winRate - a.winRate
      }
      if (a.wins !== b.wins) {
        return b.wins - a.wins
      }
      return b.matches - a.matches
    })

    // 添加排名
    const rankedPlayers = sortedPlayers.map((player, index) => ({
      ...player,
      rank: index + 1
    }))

    this.setData({
      rankedPlayers: rankedPlayers
    })
  },

  backToMatches() {
    wx.navigateBack()
  },

  newMatch() {
    // 清空全局数据
    app.globalData.matchSettings = {
      roundCount: 10,
      matchType: 'doubles',
      playerNames: []
    }
    app.globalData.players = []
    app.globalData.matches = []

    // 返回首页
    wx.reLaunch({
      url: '/pages/index/index'
    })
  }
})
```

### Step 4: 创建页面配置

```json
// pages/results/results.json
{
  "navigationBarTitleText": "比赛结果"
}
```

### Step 5: 测试结果页功能

1. 完成几场比赛并录入比分
2. 在对阵表页点击"统计"或"完成"
3. 查看结果页

Expected:
- 显示所有参赛者的排名
- 排名按胜率、胜场、上场次数排序
- 显示每人上场次数、胜场、负场、胜率

### Step 6: 提交结果页

```bash
git add pages/results/results.*
git commit -m "feat: implement results page with rankings"
```

---

## Task 6: 优化和完善 - 边界情况和用户体验

**Files:**
- Modify: `pages/index/index.js`
- Modify: `pages/score/score.js`

### Step 1: 添加设置页输入验证

在 pages/index/index.js 的 generateMatches 方法中添加更详细的验证：

```javascript
generateMatches() {
  const roundCount = parseInt(this.data.roundCount)
  const matchType = this.data.matchTypes[this.data.matchTypeIndex] === '单打' ? 'singles' : 'doubles'
  const playerNames = this.data.playerNames.split('\n').filter(name => name.trim())

  // 验证局数
  if (!roundCount || roundCount <= 0) {
    wx.showToast({
      title: '请输入有效的局数',
      icon: 'none'
    })
    return
  }

  if (roundCount > 50) {
    wx.showToast({
      title: '局数不能超过50',
      icon: 'none'
    })
    return
  }

  // 验证人数
  if (playerNames.length === 0) {
    wx.showToast({
      title: '请输入参赛者名单',
      icon: 'none'
    })
    return
  }

  // 检查重复姓名
  const uniqueNames = new Set(playerNames)
  if (uniqueNames.size !== playerNames.length) {
    wx.showToast({
      title: '参赛者姓名不能重复',
      icon: 'none'
    })
    return
  }

  if (matchType === 'doubles' && playerNames.length < 4) {
    wx.showToast({
      title: '双打至少需要4人',
      icon: 'none'
    })
    return
  }

  if (matchType === 'singles' && playerNames.length < 2) {
    wx.showToast({
      title: '单打至少需要2人',
      icon: 'none'
    })
    return
  }

  // 保存到全局数据
  app.globalData.matchSettings = {
    roundCount,
    matchType,
    playerNames
  }

  // 跳转到对阵表页
  wx.navigateTo({
    url: '/pages/matches/matches'
  })
}
```

### Step 2: 添加记分页边界情况处理

在 pages/score/score.js 中添加更多验证：

```javascript
save() {
  const team1Score = parseInt(this.data.team1Score)
  const team2Score = parseInt(this.data.team2Score)

  // 验证输入
  if (isNaN(team1Score) || isNaN(team2Score)) {
    wx.showToast({
      title: '请输入有效的比分',
      icon: 'none'
    })
    return
  }

  if (team1Score < 0 || team2Score < 0) {
    wx.showToast({
      title: '比分不能为负数',
      icon: 'none'
    })
    return
  }

  if (team1Score === team2Score) {
    wx.showToast({
      title: '比分不能相同',
      icon: 'none'
    })
    return
  }

  if (team1Score > 99 || team2Score > 99) {
    wx.showToast({
      title: '比分过大',
      icon: 'none'
    })
    return
  }

  // 羽毛球正常比分是21分制，但允许更高比分（如30分）
  // 不做硬性限制，只警告

  const winner = this.data.winner
  if (!winner) {
    wx.showToast({
      title: '无法确定胜方',
      icon: 'none'
    })
    return
  }

  // 更新全局数据
  const matches = app.globalData.matches
  matches[this.data.matchIndex].score = {
    team1: team1Score,
    team2: team2Score
  }
  matches[this.data.matchIndex].winner = winner

  // 更新选手统计
  this.updatePlayerStats(matches[this.data.matchIndex])

  wx.showToast({
    title: '保存成功',
    icon: 'success'
  })

  // 返回对阵表页
  setTimeout(() => {
    wx.navigateBack()
  }, 1500)
}
```

### Step 3: 添加对阵表页空状态处理

在 pages/matches/matches.wxml 中添加空状态：

```html
<!-- 在 match-list 后添加 -->
<view class="empty-state" wx:if="{{matches.length === 0}}">
  <text class="empty-text">暂无对阵表</text>
  <button class="btn-secondary" bindtap="goBack">返回设置</button>
</view>
```

添加样式：

```css
/* pages/matches/matches.wxss */
.empty-state {
  text-align: center;
  padding: 100rpx 0;
}

.empty-text {
  display: block;
  font-size: 28rpx;
  color: #999;
  margin-bottom: 30rpx;
}
```

添加方法：

```javascript
// pages/matches/matches.js
goBack() {
  wx.navigateBack()
}
```

### Step 4: 添加结果页空状态处理

在 pages/results/results.wxml 中添加空状态：

```html
<!-- 在 result-table 前添加条件 -->
<view class="empty-state" wx:if="{{rankedPlayers.length === 0}}">
  <text class="empty-text">暂无比赛数据</text>
  <button class="btn-secondary" bindtap="newMatch">开始新的比赛</button>
</view>

<view class="result-table" wx:else>
  <!-- 原有表格内容 -->
</view>
```

### Step 5: 测试边界情况

1. 测试空名单
2. 测试人数不足
3. 测试重复姓名
4. 测试无效比分（负数、过大）
5. 测试相同比分

Expected: 所有边界情况都有正确的错误提示

### Step 6: 提交优化

```bash
git add pages/index/index.js pages/score/score.js pages/matches/matches.* pages/results/results.wxml pages/results/results.wxss
git commit -m "fix: add input validation and edge case handling"
```

---

## Task 7: 样式优化和UI改进

**Files:**
- Modify: `app.wxss`
- Modify: `pages/matches/matches.wxss`

### Step 1: 优化全局样式

```css
/* app.wxss */
page {
  background-color: #f5f5f5;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
}

.container {
  padding: 20rpx;
}

.card {
  background: white;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
}

.btn-primary {
  background: linear-gradient(135deg, #4CAF50, #45a049);
  color: white;
  border: none;
  border-radius: 12rpx;
  padding: 24rpx 48rpx;
  font-size: 32rpx;
  font-weight: bold;
  box-shadow: 0 4rpx 8rpx rgba(76, 175, 80, 0.3);
}

.btn-primary:active {
  opacity: 0.9;
}

.btn-secondary {
  background: white;
  color: #4CAF50;
  border: 2rpx solid #4CAF50;
  border-radius: 12rpx;
  padding: 24rpx 48rpx;
  font-size: 32rpx;
  font-weight: bold;
}

.btn-secondary:active {
  background: #E8F5E9;
}

.input {
  width: 100%;
  box-sizing: border-box;
  border: 2rpx solid #e0e0e0;
  border-radius: 12rpx;
  padding: 24rpx;
  font-size: 30rpx;
  background: white;
  transition: border-color 0.3s;
}

.input:focus {
  border-color: #4CAF50;
}

.textarea {
  width: 100%;
  box-sizing: border-box;
  border: 2rpx solid #e0e0e0;
  border-radius: 12rpx;
  padding: 24rpx;
  font-size: 30rpx;
  background: white;
  height: 400rpx;
  line-height: 1.6;
}

.textarea:focus {
  border-color: #4CAF50;
}
```

### Step 2: 优化对阵表页样式

```css
/* pages/matches/matches.wxss */
.action-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 24rpx;
  gap: 16rpx;
}

.btn-small {
  flex: 1;
  margin: 0;
  padding: 18rpx 30rpx;
  font-size: 28rpx;
}

.match-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.match-card {
  background: white;
  border-radius: 16rpx;
  padding: 30rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
}

.match-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
  padding-bottom: 20rpx;
  border-bottom: 2rpx solid #f0f0f0;
}

.match-round {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.match-status {
  font-size: 24rpx;
  padding: 8rpx 20rpx;
  border-radius: 24rpx;
  background: linear-gradient(135deg, #E8F5E9, #C8E6C9);
  color: #2E7D32;
  font-weight: bold;
}

.match-status.pending {
  background: linear-gradient(135deg, #FFF3E0, #FFE0B2);
  color: #E65100;
}

.match-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 0;
}

.team {
  flex: 1;
  text-align: center;
}

.team-name {
  display: block;
  font-size: 30rpx;
  color: #333;
  margin-bottom: 12rpx;
  font-weight: 500;
}

.team-score {
  display: block;
  font-size: 52rpx;
  font-weight: bold;
  color: #4CAF50;
}

.vs {
  font-size: 32rpx;
  font-weight: bold;
  color: #bdbdbd;
  margin: 0 30rpx;
}

.match-winner {
  text-align: center;
  padding: 16rpx;
  background: linear-gradient(135deg, #E3F2FD, #BBDEFB);
  border-radius: 12rpx;
  margin: 20rpx 0;
}

.match-winner text {
  font-size: 28rpx;
  color: #1565C0;
  font-weight: bold;
}

.match-actions {
  text-align: center;
  margin-top: 20rpx;
}

.match-actions button {
  min-width: 220rpx;
}

.empty-state {
  text-align: center;
  padding: 120rpx 0;
}

.empty-text {
  display: block;
  font-size: 30rpx;
  color: #999;
  margin-bottom: 30rpx;
}
```

### Step 3: 优化结果页样式

```css
/* pages/results/results.wxss */
.title {
  display: block;
  font-size: 44rpx;
  font-weight: bold;
  text-align: center;
  color: #333;
  margin-bottom: 36rpx;
}

.result-table {
  background: white;
  border-radius: 12rpx;
  overflow: hidden;
  margin-bottom: 36rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
}

.table-header {
  display: flex;
  background: linear-gradient(135deg, #4CAF50, #45a049);
  color: white;
  font-weight: bold;
}

.table-row {
  display: flex;
  border-bottom: 1rpx solid #f0f0f0;
}

.table-row:last-child {
  border-bottom: none;
}

.table-row:nth-child(odd) {
  background: #fafafa;
}

.cell {
  padding: 24rpx 12rpx;
  text-align: center;
  font-size: 28rpx;
  color: #333;
}

.cell-rank {
  flex: 0 0 80rpx;
  color: #666;
  font-weight: bold;
}

.cell-name {
  flex: 1;
  text-align: left;
  padding-left: 24rpx;
  font-weight: 500;
}

.cell-matches {
  flex: 0 0 80rpx;
}

.cell-wins {
  flex: 0 0 60rpx;
  color: #4CAF50;
  font-weight: bold;
}

.cell-losses {
  flex: 0 0 60rpx;
  color: #F44336;
}

.cell-rate {
  flex: 0 0 80rpx;
  color: #2196F3;
  font-weight: bold;
}

.actions {
  display: flex;
  gap: 20rpx;
}

.actions button {
  flex: 1;
}

.empty-state {
  text-align: center;
  padding: 120rpx 0;
}

.empty-text {
  display: block;
  font-size: 30rpx;
  color: #999;
  margin-bottom: 30rpx;
}
```

### Step 4: 测试样式优化

Expected: 界面更加美观，有渐变色、圆角、阴影等现代化UI元素

### Step 5: 提交样式优化

```bash
git add app.wxss pages/matches/matches.wxss pages/results/results.wxss
git commit -m "style: improve UI with modern design elements"
```

---

## Task 8: 最终测试和验收

### Step 1: 完整功能测试流程

测试单打场景：
1. 打开设置页
2. 比赛局数: 5
3. 比赛类型: 单打
4. 参赛者名单:
   ```
   张三
   李四
   王五
   ```
5. 点击"生成对阵表"
6. 验证对阵表显示正确（5局，每局2人）
7. 录入比分（至少3局）
8. 验证比分保存正确
9. 查看结果统计
10. 验证排名正确

测试双打场景：
1. 点击"新的比赛"
2. 比赛局数: 6
3. 比赛类型: 双打
4. 参赛者名单:
   ```
   张三
   李四
   王五
   赵六
   孙七
   ```
5. 点击"生成对阵表"
6. 验证对阵表显示正确（6局，每局4人）
7. 录入比分（至少4局）
8. 验证比分保存正确
9. 查看结果统计
10. 验证排名正确

### Step 2: 测试边界情况

测试无效输入：
- 空参赛者名单
- 局数为0或负数
- 人数不足（单打1人，双打3人）
- 重复姓名

测试无效比分：
- 负数比分
- 相同比分
- 过大比分

### Step 3: 验收标准检查

根据需求文档的验收标准：

- [x] 能正确生成单打/双打对阵表
- [x] 双打场景下，上场次数尽量均衡
- [x] 双打场景下，搭档组合多样化
- [x] 能正确记录比分并判定胜负
- [x] 结果页正确显示排名和统计数据
- [x] 界面简洁易用

### Step 4: 最终代码提交

```bash
git add .
git commit -m "chore: complete badminton rotation MVP implementation"
```

---

## 完成

所有任务已完成。羽毛球轮换小程序 MVP 已实现，包括：

1. ✅ 项目初始化和基础结构
2. ✅ 核心对阵生成算法（TDD开发）
3. ✅ 设置页 - 比赛参数和参赛者输入
4. ✅ 对阵表页 - 展示比赛对阵
5. ✅ 记分页 - 比分录入
6. ✅ 结果页 - 统计和排名
7. ✅ 输入验证和边界情况处理
8. ✅ UI优化和样式改进

项目已满足需求文档中的所有验收标准。
