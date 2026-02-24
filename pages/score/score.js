const app = getApp()

Page({
  data: {
    matchIndex: 0,
    match: null,
    team1Names: '',
    team2Names: '',
    score1: '',
    score2: '',
    winner: 0,
    errorMessage: ''
  },

  /**
   * 页面加载
   * 从URL参数获取matchIndex，加载现有比分（如果有）
   */
  onLoad(options) {
    if (!options || options.index === undefined || options.index === null) {
      wx.showToast({
        title: '参数错误',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
      return
    }

    const matchIndex = parseInt(options.index)
    if (isNaN(matchIndex)) {
      wx.showToast({
        title: '参数错误',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
      return
    }

    const matches = app.globalData.matches || []
    const match = matches[matchIndex]

    if (!match) {
      wx.showToast({
        title: '比赛数据不存在',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
      return
    }

    // 格式化队伍名称显示
    const team1Names = match.team1.join(' & ')
    const team2Names = match.team2.join(' & ')

    // 加载现有比分（修改模式）
    let score1 = ''
    let score2 = ''
    let winner = 0

    if (match.score) {
      score1 = match.score.team1.toString()
      score2 = match.score.team2.toString()
      winner = match.winner || 0
    }

    this.setData({
      matchIndex,
      match,
      team1Names,
      team2Names,
      score1,
      score2,
      winner
    })
  },

  /**
   * 更新队1比分并计算胜方
   */
  onTeam1ScoreChange(e) {
    let score1 = e.detail.value

    // 只允许输入数字
    score1 = score1.replace(/[^0-9]/g, '')

    // 限制最大值为30
    const num = parseInt(score1)
    if (!isNaN(num) && num > 30) {
      score1 = '30'
    }

    this.setData({ score1 })
    this.calculateAndSetWinner()
  },

  /**
   * 更新队2比分并计算胜方
   */
  onTeam2ScoreChange(e) {
    let score2 = e.detail.value

    // 只允许输入数字
    score2 = score2.replace(/[^0-9]/g, '')

    // 限制最大值为30
    const num = parseInt(score2)
    if (!isNaN(num) && num > 30) {
      score2 = '30'
    }

    this.setData({ score2 })
    this.calculateAndSetWinner()
  },

  /**
   * 计算并设置胜方
   */
  calculateAndSetWinner() {
    const num1 = parseInt(this.data.score1)
    const num2 = parseInt(this.data.score2)

    // 只有当两个输入都是有效数字时才计算胜方
    if (!isNaN(num1) && !isNaN(num2)) {
      if (num1 > num2) {
        this.setData({ winner: 1, errorMessage: '' })
      } else if (num2 > num1) {
        this.setData({ winner: 2, errorMessage: '' })
      } else {
        this.setData({ winner: 0, errorMessage: '' })
      }
    } else {
      this.setData({ winner: 0, errorMessage: '' })
    }
  },

  /**
   * 计算胜方（单独方法，供外部调用）
   */
  calculateWinner(score1, score2) {
    if (score1 > score2) return 1
    if (score2 > score1) return 2
    return 0
  },

  /**
   * 保存比分
   */
  save() {
    const { score1, score2, matchIndex, match } = this.data

    // 验证输入
    const num1 = parseInt(score1)
    const num2 = parseInt(score2)

    // 检查是否为有效数字
    if (score1 === '' || score2 === '') {
      this.setData({ errorMessage: '请输入双方的比分' })
      wx.vibrateShort()
      return
    }

    if (isNaN(num1) || isNaN(num2)) {
      this.setData({ errorMessage: '请输入有效的数字' })
      wx.vibrateShort()
      return
    }

    // 检查是否为非负数
    if (num1 < 0 || num2 < 0) {
      this.setData({ errorMessage: '比分不能为负数' })
      wx.vibrateShort()
      return
    }

    // 检查比分是否相同
    if (num1 === num2) {
      this.setData({ errorMessage: '比分不能相同，必须分出胜负' })
      wx.vibrateShort()
      return
    }

    // 检查比分是否过大（正常羽毛球比分不超过30）
    if (num1 > 30 || num2 > 30) {
      this.setData({ errorMessage: '比分不能超过30分' })
      wx.vibrateShort()
      return
    }

    // 检查全局数据是否存在
    if (!app.globalData.matches || !app.globalData.matches[matchIndex]) {
      wx.showToast({
        title: '比赛数据不存在',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
      return
    }

    // 清除错误信息
    this.setData({ errorMessage: '' })

    // 如果之前已经保存过比分，需要先扣除之前的统计
    if (match.score && match.winner) {
      this.revertPlayerStats(match)
    }

    // 更新全局数据中的match
    const winner = this.calculateWinner(num1, num2)
    app.globalData.matches[matchIndex] = {
      ...match,
      score: {
        team1: num1,
        team2: num2
      },
      winner
    }

    // 更新选手统计
    this.updatePlayerStats(app.globalData.matches[matchIndex])

    // 显示成功提示
    wx.showToast({
      title: '保存成功',
      icon: 'success'
    })

    // 延迟返回对阵表页
    setTimeout(() => {
      wx.navigateBack()
    }, 1000)
  },

  /**
   * 回退选手统计
   * 当修改比分时，先扣除之前的统计
   */
  revertPlayerStats(match) {
    const players = app.globalData.players
    if (!players || players.length === 0) return

    const findPlayer = (name) => {
      return players.find(p => p.name === name)
    }

    // 回退队1选手的统计
    match.team1.forEach(name => {
      const player = findPlayer(name)
      if (player) {
        player.matches--
        if (match.winner === 1) {
          player.wins--
        } else {
          player.losses--
        }
      }
    })

    // 回退队2选手的统计
    match.team2.forEach(name => {
      const player = findPlayer(name)
      if (player) {
        player.matches--
        if (match.winner === 2) {
          player.wins--
        } else {
          player.losses--
        }
      }
    })
  },

  /**
   * 更新选手统计
   * 更新选手的上场次数、胜负场次
   */
  updatePlayerStats(match) {
    const players = app.globalData.players
    if (!players || players.length === 0) return

    // 查找或创建选手
    const findOrCreatePlayer = (name) => {
      let player = players.find(p => p.name === name)
      if (!player) {
        player = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          name: name,
          matches: 0,
          wins: 0,
          losses: 0
        }
        players.push(player)
      }
      return player
    }

    // 更新队1选手
    match.team1.forEach(name => {
      const player = findOrCreatePlayer(name)
      player.matches++
      if (match.winner === 1) {
        player.wins++
      } else {
        player.losses++
      }
    })

    // 更新队2选手
    match.team2.forEach(name => {
      const player = findOrCreatePlayer(name)
      player.matches++
      if (match.winner === 2) {
        player.wins++
      } else {
        player.losses++
      }
    })
  },

  /**
   * 取消并返回
   */
  cancel() {
    wx.navigateBack()
  }
})
