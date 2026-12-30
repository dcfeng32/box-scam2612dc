var countTimer; //设备发起请求的时间
var user_token; //设备绑定的用户token
var device_did; //设备did
var msgId; // 远程请求事件
var mac;

const MD5 = require('./img/md5.js');

Page({
  data: {
    msgHandle: '0',
    dialogShow: false,
    showImg: false,
    buttons: [{
      text: '确定'
    }],
    enterAmsg: "欢迎使用智能保险柜",
    numTextColor: "#ffffff",
    msgTitle: "请求远程开箱",
    msgText: '请核实信息后操作\n同意后保险柜可以被打开',
    vtbAB: true,
    vtbAC: false,
    timer: '', //定时器名字
    countDownNum: '30', //倒计时初始值
    enterA: false,
    enterB: true
  },
  onLoad: function (options) {
    countTimer = options.requet_time;
    user_token = options.user_token;
    device_did = options.device_did;
    msgId = options.msgId;
    mac = options.mac;

    // 调试数据
    // countTimer = Date.parse(new Date()) / 1000 - 15; //options.requet_time;
    // user_token = "5f1195a7edfb47218d46cd0511f1f4a2";
    // device_did = "MEsZRfvtxGVOZ7TYKstj2O"; //options.device_did;
    // msgId = "1649827842684-1117"; //options.msgId;
    // mac = "6055f9727720";
  },

  onShow: function () {
    var that = this;
    // 获取事件id状态
    wx.request({
      url: 'https://admin.u-home-safe.com/wx/queryMsgStatus',
      method: 'POST',
      data: {msgId: msgId},
      header: {'content-type': 'application/json; charset=UTF-8'},
      success: async function (res) {
        console.log("queryMsgStatus res:", res);
        if (res.data.deleted == 1) {
          that.setData({
            msgHandle: 1
          })
          return;
        }
        if (res.data.deleted == 2) {
          that.setData({
            msgHandle: 2
          })
          return;
        }
        if (res.data.deleted == 3) {
          that.setData({
            msgHandle: 3
          })
          return;
        }

        // 获取服务器时间，根据时差处理
        wx.request({
          url: 'https://admin.u-home-safe.com/wx/getSeverTime',
          method: 'POST',
          header: {'content-type': 'application/json; charset=UTF-8'},
          success: async function (resTime) {
            console.log("getSeverTime res:", resTime.data);

            var timerCHA = 30 - (resTime.data - countTimer);
            console.log("时间差：" + timerCHA);

            // 已超时,显示请求已失效
            if (timerCHA <= 0) {
              that.setData({
                msgHandle: 3
              })
              // 同时跟新服务器时间id
              wx.request({
                url: 'https://admin.u-home-safe.com/wx/updateMsgId',
                method: 'POST',
                data: {
                  msgId: msgId,
                  status: '3'
                },
                header: {
                  'content-type': 'application/json; charset=UTF-8'
                },
                success: async function (res2) {
                  console.log("updateMsgId res:", res2);
                },
                fail: function (res2) {
                  console.log("updateMsgId res:", res2);
                }
              })
              return;
            }

            // 时间差在30以内
            that.setData({
              msgHandle: 0
            })

            // 根据时间差，显示倒计时颜色
            if (timerCHA <= 10) { //字体显示红色
              that.setData({
                countDownNum: timerCHA
              })
              this.countDown();
            }
            if ((timerCHA > 10) && (timerCHA <= 30)) {
              that.setData({
                countDownNum: timerCHA
              })
              that.countDown(); //调用倒计时
            }
          }
        })
      },
      fail: function (res) {
        console.log("queryMsgStatus res:", res);
      }
    })
  },

  countDown: function () {
    let that = this;
    let countDownNum = that.data.countDownNum;
    console.info("countDownNum:" + countDownNum);
    //如果将定时器设置在外面，那么用户就看不到countDownNum的数值动态变化，所以要把定时器存进data里面
    that.setData({
      timer: setInterval(function () {
        countDownNum--;
        that.setData({
          countDownNum: countDownNum
        })

        if (countDownNum <= 10) {
          that.setData({
            colorTimerCount: "#fb0202"
          })
        }
        if (countDownNum <= 0) {
          countDownNum = 0;
          clearInterval(that.data.timer);
          that.setData({
            msgHandle: 3
          })
          wx.request({
            url: 'https://admin.u-home-safe.com/wx/updateMsgId',
            method: 'POST',
            data: {
              msgId: msgId,
              status: '3'
            },
            header: {
              'content-type': 'application/json; charset=UTF-8'
            },
            success: async function (res2) {
              console.log("updateMsgId res:", res2);
            },
            fail: function (res2) {
              console.log("updateMsgId res:", res2);
            }
          })

        }
      }, 1000)
    })
  }
  ,

  tapDialogButton(e) {
    console.log('dialog', e.detail)
    this.setData({
      dialogShow: false,
      showOneButtonDialog: false
    })
  }
  ,

  // 拒绝开箱
  clickCancel: function () {
    clearInterval(this.data.timer);
    this.setData({
      // dialogShow: true,
      dialogTitle: "已拒绝",
      colorMsgTitle: "#fb0202",
      colorTimerCount: "#fb0202",
      msgText: "已拒绝",
      colorMsgText: "#fb0202",
      vtbAC: true,
      vtbAB: false,
    });

    wx.showToast({
      title: "已拒绝开箱",
      image: './img/re.png',
      duration: 2000
    })

    var requesrUrl = "https://api.gizwits.com/app/control/" + device_did;
    //控制远程开箱
    wx.request({
      url: requesrUrl, //url带did
      data: {
        "attrs": {
          "user_code": 0xBB //0xAA   拒绝远程开箱
        }
      },
      header: {
        'content-type': 'application/json', // 默认值
        'X-Gizwits-Application-Id': '96e03b7759f84d8b9782c5f5718bceb8', //机智云后台应用可查找
        'X-Gizwits-User-token': user_token //token 7天有效
      },
      method: "POST",
      success(res) {
        console.log("success1:" + JSON.stringify(res));

        if (res.data.error_code) {
          wx.showToast({
            title: res.data.error_message,
            icon: 'none'
          })
          return;
        }


        if (res.statusCode == 200) { // 新加功能
          console.log("拒绝成功，访问后台推送拒绝信息！");

          wx.request({
            url: 'https://admin.u-home-safe.com/wx/refuseOpenRemote',
            method: 'POST',
            data: {
              did: device_did
            },
            header: {
              'content-type': 'application/json; charset=UTF-8'
            },
            success: async function (res) {
              console.log("refuseOpenRemote res:", res);

            },
            fail: function (res) {
              console.log("refuseOpenRemote res:", res);
            }
          })

          // 跟新事件状态
          wx.request({
            url: 'https://admin.u-home-safe.com/wx/updateMsgId',
            method: 'POST',
            data: {
              msgId: msgId,
              status: '2'
            },
            header: {
              'content-type': 'application/json; charset=UTF-8'
            },
            success: async function (res) {
              console.log("updateMsgId res:", res);
            },
            fail: function (res) {
              console.log("updateMsgId res:", res);
            }
          })

        } else {
          wx.showToast({
            title: res.data.error_message + "",
            icon: 'none'
          })
        }
      },
      fail(res) {
        console.log("fail:" + JSON.stringify(res));
        wx.showToast({
          title: res.statusCode + "",
          icon: 'none'
        })
      }
    })
  },

// 同意开箱
  clickOK: function () {
    clearInterval(this.data.timer);
    this.setData({
      // dialogShow: true,
      dialogTitle: "已同意",
      colorMsgTitle: "#4A4A4A",
      colorTimerCount: "#007fff",
      msgText: "请求已同意",
      colorMsgText: "#4A4A4A",
      vtbAC: true,
      vtbAB: false,
    });

    wx.showToast({
      title: "已开箱",
      image: "./img/op.png",
      duration: 2000
    })


    var requesrUrl = "https://api.gizwits.com/app/control/" + device_did;
    //控制远程开箱
    wx.request({
      url: requesrUrl, //url带did
      data: {
        "attrs": {
          "user_code": 170 //0xAA   允许远程开箱
        }
      },
      header: {
        'content-type': 'application/json', // 默认值
        'X-Gizwits-Application-Id': '96e03b7759f84d8b9782c5f5718bceb8', //机智云后台应用可查找
        'X-Gizwits-User-token': user_token //token 7天有效
      },
      method: "POST",
      success(res) {
        console.log("success:" + JSON.stringify(res));
        // 提示错误事件
        if (res.data.error_code) {
          wx.showToast({
            title: res.data.error_message,
            icon: 'none'
          })

          // 报错的情况下提示错码，同时再次绑定设备请求远程开门
          if (res.data.error_code == 9017) {
            var ts = Date.parse(new Date()) / 1000;
            wx.request({
              url: 'https://api.gizwits.com' + '/app/bind_mac',
              method: 'POST',
              header: {
                'content-type': 'application/json;charset=UTF-8',
                'X-Gizwits-Application-Id': '96e03b7759f84d8b9782c5f5718bceb8',
                'X-Gizwits-User-token': user_token,
                'X-Gizwits-Timestamp': ts,
                'X-Gizwits-Signature': MD5('0f979e3954ec46cda83eef90da545f01' + ts).toLowerCase()
              },
              data: {
                'product_key': '085582ef0c1944cd895ddcdd037ddd2f',
                'mac': mac
              },
              success: async function (res) {
                console.log("giz rebind mac res:", res);
                wx.request({
                  url: requesrUrl, //url带did
                  data: {
                    "attrs": {
                      "user_code": 170 //0xAA   允许远程开箱
                    }
                  },
                  header: {
                    'content-type': 'application/json', // 默认值
                    'X-Gizwits-Application-Id': '96e03b7759f84d8b9782c5f5718bceb8', //机智云后台应用可查找
                    'X-Gizwits-User-token': user_token //token 7天有效
                  },
                  method: "POST",
                  success(res) {
                    console.log("rebind Mac res:" + JSON.stringify(res));
                    // 二次绑定成功同步开门id
                    wx.request({
                      url: 'https://admin.u-home-safe.com/wx/updateMsgId',
                      method: 'POST',
                      data: {
                        msgId: msgId,
                        status: '1'
                      },
                      header: {
                        'content-type': 'application/json; charset=UTF-8'
                      },
                      success: async function (res) {
                        console.log("refuseOpenRemote res:", res);

                      },
                      fail: function (res) {
                        console.log("refuseOpenRemote res:", res);
                      }
                    })
                  },
                  fail(res) {
                    console.log("fail:" + JSON.stringify(res));
                  }
                })
              },
              fail: function (res) {
                console.log("giz rebind mac res:", res);
              }
            })
          }
        } else {
          wx.request({
            url: 'https://admin.u-home-safe.com/wx/updateMsgId',
            method: 'POST',
            data: {
              msgId: msgId,
              status: '1'
            },
            header: {
              'content-type': 'application/json; charset=UTF-8'
            },
            success: async function (res) {
              console.log("refuseOpenRemote res:", res);

            },
            fail: function (res) {
              console.log("refuseOpenRemote res:", res);
            }
          })
        }
      },
      fail(res) {
        console.log("fail:" + JSON.stringify(res));
        wx.showToast({
          title: res.statusCode + "",
          icon: 'none'
        })
      }
    })
  }
  ,

  /**
   *  退出小程序
   */
  clickClose: function () {
    console.info("退出小程序")
  }

})
