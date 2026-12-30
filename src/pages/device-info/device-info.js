// pages/device-set/device-info.js
var wxCharts = require('../device-info/wxcharts');
var columnChart = null;

Page({

  /**
   * 页面的初始数据
   */
  data: {
    id: "",
    mac: "",
    rssi: "",
    did: ""
  },

  /**
 * 生命周期函数--监听页面显示
 */
  onShow() {
    var that = this;
    that.setData({
      id: wx.getStorageSync('unionId'),
      mac: wx.getStorageSync('mac'),
      rssi: wx.getStorageSync('rssi'),
      did: wx.getStorageSync('did'),
    })
    that.char();

  },

  char() {
    columnChart = new wxCharts({
      canvasId: 'columnCanvas',
      type: 'line',
      animation: true,
      legend: false,
      categories: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
      series: [{
        name: '1551',
        data: wx.getStorageSync('rssiList'),
        color: '#3595fe',
        format: function (val, name) {
          return '-' + val;
        }
      }],
      yAxis: {
        format: function (val) {
          return '-' + val;
        },
      },
      xAxis: {
        disableGrid: false,
        type: 'calibration'
      },
      extra: {
        // lineStyle: 'curve'
      },
      width: 300,
      height: 220,
    });
  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },


  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})
