const app = getApp()

Page({
  data: {
    rankings: [],
    hasData: true
  },

  /**
   * 页面加载
   */
  onLoad() {
    this.calculateRankings()
  },

  /**
   * 页面显示
   * 从其他页返回时重新计算排名
   */
  onShow() {
    this.calculateRankings()
  },

  /**
   * 计算排名
   * 从app.globalData获取players，计算每个玩家的胜率并排序
   */
  calculateRankings() {
    const players = app.globalData.players || []

    // 检查是否有比赛数据
    if (!players || players.length === 0) {
      this.setData({ rankings: [], hasData: false })
      return
    }

    // 检查是否有已完成比赛
    const hasCompletedMatches = players.some(p => (p.wins || 0) > 0 || (p.losses || 0) > 0)
    if (!hasCompletedMatches) {
      this.setData({ rankings: [], hasData: false })
      return
    }

    this.setData({ hasData: true })

    // 计算每个玩家的统计数据
    const rankings = players.map(player => {
      const wins = player.wins || 0
      const losses = player.losses || 0
      const matches = wins + losses
      const winRate = matches > 0 ? Math.round((wins / matches) * 100) : 0

      return {
        id: player.id,
        name: player.name,
        matches: matches,
        wins: wins,
        losses: losses,
        winRate: winRate
      }
    })

    // 排序：胜率 > 胜场 > 上场次数（降序）
    rankings.sort((a, b) => {
      // 先按胜率降序
      if (b.winRate !== a.winRate) {
        return b.winRate - a.winRate
      }
      // 胜率相同，按胜场降序
      if (b.wins !== a.wins) {
        return b.wins - a.wins
      }
      // 胜场也相同，按上场次数降序
      return b.matches - a.matches
    })

    // 添加排名
    rankings.forEach((item, index) => {
      item.rank = index + 1
    })

    this.setData({ rankings })
  },

  /**
   * 返回对阵表页
   */
  backToMatches() {
    wx.navigateBack()
  },

  /**
   * 新的比赛
   * 清空全局数据，返回首页
   */
  newMatch() {
    wx.showModal({
      title: '确认',
      content: '开始新的比赛将清空当前所有数据，确定继续吗？',
      success: (res) => {
        if (res.confirm) {
          // 清空全局数据
          app.globalData.players = []
          app.globalData.matches = []
          app.globalData.partnershipMatrix = []
          app.globalData.matchSettings = {
            roundCount: 10,
            matchType: 'doubles',
            playerNames: []
          }

          // 返回首页
          wx.reLaunch({
            url: '/pages/index/index'
          })
        }
      }
    })
  }
})
