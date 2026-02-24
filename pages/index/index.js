const app = getApp()
const algorithm = require('../../utils/algorithm')

Page({
  data: {
    roundCount: 10,
    matchType: 'doubles',
    playerNames: ''
  },

  onLoad() {
    // 从全局数据加载设置
    const settings = app.globalData.matchSettings
    this.setData({
      roundCount: settings.roundCount,
      matchType: settings.matchType,
      playerNames: settings.playerNames.join('\n')
    })
  },

  onRoundCountChange(e) {
    let value = e.detail.value

    // 只允许输入数字
    value = value.replace(/[^0-9]/g, '')

    // 转换为数字，限制在1-50之间
    let roundCount = parseInt(value) || 10
    if (roundCount < 1) roundCount = 1
    if (roundCount > 50) roundCount = 50

    this.setData({ roundCount })
  },

  onMatchTypeChange(e) {
    this.setData({
      matchType: e.detail.value
    })
  },

  onPlayerNamesChange(e) {
    this.setData({
      playerNames: e.detail.value
    })
  },

  generateMatches() {
    const { roundCount, matchType, playerNames } = this.data
    const names = playerNames.split('\n').filter(name => name.trim())

    // 验证局数
    if (!roundCount || isNaN(roundCount) || roundCount <= 0) {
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

    // 验证参赛者名单
    if (!playerNames || playerNames.trim() === '') {
      wx.showToast({
        title: '请输入参赛者名单',
        icon: 'none'
      })
      return
    }

    if (names.length < 2) {
      wx.showToast({
        title: '至少需要2名参赛者',
        icon: 'none'
      })
      return
    }

    // 检查重复姓名
    const uniqueNames = new Set(names)
    if (uniqueNames.size !== names.length) {
      wx.showToast({
        title: '参赛者姓名不能重复',
        icon: 'none'
      })
      return
    }

    // 验证人数
    if (matchType === 'doubles' && names.length < 4) {
      wx.showToast({
        title: '双打至少需要4名参赛者',
        icon: 'none'
      })
      return
    }

    if (matchType === 'singles' && names.length < 2) {
      wx.showToast({
        title: '单打至少需要2名参赛者',
        icon: 'none'
      })
      return
    }

    // 保存到全局数据
    app.globalData.matchSettings = {
      roundCount,
      matchType,
      playerNames: names
    }
    app.globalData.players = names

    // 生成对阵表
    const matches = algorithm.generateMatches(names, roundCount, matchType)
    app.globalData.matches = matches

    // 跳转到对阵表页
    wx.navigateTo({
      url: '/pages/matches/matches'
    })
  }
})
