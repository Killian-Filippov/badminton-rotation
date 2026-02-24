const app = getApp()

Page({
  data: {
    matches: [],
    completedCount: 0,
    totalCount: 0,
    progressPercent: 0
  },

  onLoad() {
    this.generateMatches()
  },

  onShow() {
    // 页面显示时重新加载数据（从记分页返回）
    this.loadData()
  },

  // 生成对阵表
  generateMatches() {
    const algorithm = require('../../utils/algorithm')
    const settings = app.globalData.matchSettings

    // 检查设置是否存在
    if (!settings || !settings.playerNames || settings.playerNames.length === 0) {
      this.setData({ matches: [] })
      return
    }

    // 调用算法生成对阵表
    const matches = algorithm.generateMatches(settings.playerNames, settings.roundCount, settings.matchType)
    app.globalData.matches = matches

    // 初始化选手数据
    this.initializePlayers(settings.playerNames)

    this.updateProgress(matches)
    this.setData({
      matches: matches
    })
  },

  // 初始化选手数据
  initializePlayers(playerNames) {
    const players = playerNames.map((name, index) => ({
      id: index.toString(),
      name: name,
      matches: 0,
      wins: 0,
      losses: 0
    }))
    app.globalData.players = players
  },

  // 加载数据
  loadData() {
    const matches = app.globalData.matches || []
    this.updateProgress(matches)
    this.setData({
      matches: matches
    })
  },

  // 更新进度
  updateProgress(matches) {
    const totalCount = matches.length
    const completedCount = matches.filter(m => m.winner).length
    const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

    this.setData({
      totalCount,
      completedCount,
      progressPercent
    })
  },

  // 录入比分
  recordScore(e) {
    const index = e.currentTarget.dataset.index
    wx.navigateTo({
      url: `/pages/score/score?index=${index}`
    })
  },

  // 跳转到结果页
  goToResults() {
    wx.navigateTo({
      url: '/pages/results/results'
    })
  },

  // 完成比赛
  finishMatches() {
    wx.showModal({
      title: '确认完成',
      content: '确认所有比赛已完成并查看结果？',
      success: (res) => {
        if (res.confirm) {
          this.goToResults()
        }
      }
    })
  },

  // 返回设置
  goBack() {
    wx.navigateBack()
  }
})
