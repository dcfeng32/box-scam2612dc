import {useCallback, useEffect, useState} from "react";
import Taro, {useRouter} from "@tarojs/taro";
import {ScrollView, View, Image} from "@tarojs/components"
import IconButton from "@/components/icon-button";

import setBlack from "./images/setting22.png";
import "./index.less";
import recodenull from "./images/recodenull.png";
import device from "./images/device.png";
import logoyh from "./images/logo-yh.png";
import lev100 from "./images/lev100.png";
import lev80 from "./images/lev80.png";
import lev60 from "./images/lev60.png";
import lev40 from "./images/lev40.png";
import lev20 from "./images/lev20.png";
import open from "./images/open.png";
import openRemote from "./images/open_remote.png";
import lev0 from "./images/lev0.png";
import refuse from "./images/ala-refuse.png";
import addFace from "./images/add-face.png";
import addFri from "./images/add-fri.png";
import addPsw from "./images/add-psw.png";
import alaPsw from "./images/ala-psw.png";
import alaFri from "./images/ala-fri.png";
import alaXpfri from "./images/ala-xp-fri.png";
import alaXppsw from "./images/ala-xp-psw.png";
import alaZd from "./images/ala-zd.png";
import notiClear from "./images/noti-clear.png";
import openClose from "./images/open-close.png";
import openFace from "./images/open-face.png";
import openFri from "./images/open-fri.png";
import alaKq from "./images/ala-kq.png";
import openPsw from "./images/open-psw.png";
import openSafe from "./images/open-safe.png";
import openYaoshi2 from "./images/open-yaoshi2.png";
import alaFace from "./images/ala-face.png";
import alaAllopen from "./images/ala-allopen.png";
import deel30 from "./images/del30.png";
import time from "./images/time.png";
import delnc from "./images/delnc.png";
import apalm from "./images/apalm.png";
import opalm from "./images/opalm.png";
import cardGj from "./images/cardGj.png";
import zjmGj from "./images/zjmGj.png";
import al15 from "./images/al15.png";

import MD5 from "@/pages/index/img/md5";
import op from "@/pages/index/img/op.png";
import re from "@/pages/index/img/re.png";
import {sleep} from "@/utils";

const innerAudioContext = wx.createInnerAudioContext();


// 更多记录
function moreRecode() {
  Taro.navigateTo({url: `/pages/recode/recode`});
}

let interRecode;

const DeviceDetails = () => {
  const {params} = useRouter<{ did: string; remoteId: string; tokenStr: string; macStr: string }>();
  // 设置页面
  const handleSetting = useCallback(() => {
    // console.log("goset page clear lastThreeRecodeInerval");
    clearInterval(interRecode);
    Taro.navigateTo({url: `/pages/device-detail/setting?did=` + wx.getStorageSync('did')})
  }, [params.did])
  const [recodeList, setRecodeList] = useState([]);
  const [deviceIsOnlineCache, setDeviceIsOnlineCache] = useState(true);
  const [, setdeviceIsOpen] = useState(true);
  const [levelText, setLevelText] = useState("100%");
  const [levImg, setLevImg] = useState(lev100);

  // 远程开门是否显示
  const [showRemote, setShowRemote] = useState(false);
  const [remoteId, setRemoteId] = useState(0);
  let [timeInter, setTimeInter] = useState("");
  let [countTime, setCountTime] = useState(60);
  let [title, setTitle] = useState("远程请求");
  let [content, setContent] = useState("远程开箱请求, 请核实信息后操作，点击同意后保险柜会被打开");
  let [isFinishRemote, setIsFinishRemote] = useState(false);
  let [usesub, setUsesub] = useState(false);
  let [remoteMessageId, setRemoteMessageId] = useState("");

  // 图片加载状态管理
  const [imgErrors, setImgErrors] = useState({});
  const [retryCounts, setRetryCounts] = useState({}); // 单独管理重试次数
  const [refreshKey, setRefreshKey] = useState(0); // 用于强制刷新

  // 弹框关注事件
  useEffect(() => {
    // let time1 = new Date().getTime();
    Taro.request({
      url: 'https://admin.u-home-safe.com/wx/usersub',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        unionid: wx.getStorageSync("unionId")
      },
      success(res) {
        console.log("usersub res:", res);
        if (res.data.wechatOpenid == null || res.data.wechatOpenid == "") {
          setUsesub(true);
        }
      }
    });
  }, [])

  // 判断是否是主用户
  useEffect(() => {
    // let time1 = new Date().getTime();
    Taro.request({
      url: 'https://admin.u-home-safe.com/wx/mainUser',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        unionId: wx.getStorageSync("unionId"),
        mac: wx.getStorageSync('mac')
      },
      success(res) {
        console.log("mainuser res:", res)
        // console.log("---mainuser time:", (new Date().getTime() - time1))
        if (res.data == 1) {
          wx.setStorageSync('mainUser', true)
        } else {
          wx.setStorageSync('mainUser', false)
        }
      }
    });
  }, [])

  // 计时器处理
  useEffect(() => {
    console.log("device-detail useEffect user token：", wx.getStorageSync("token").substring(10, 42));
    let intervalCount;
    if (countTime != 60) {
      intervalCount = setInterval(function () {
        countTime = countTime - 1;
        let str = countTime + " s";
        setTimeInter(str);
        if (countTime < 1) {
          setTitle("已超时");
          setContent("远程控制有效时间60秒已超时, 如需开箱请重新申请");
          setIsFinishRemote(true);
          setShowRemote(true);
          setCountTime(60);
          clearInterval(intervalCount)
        }
      }, 1000)
    } else {
    }
    return () => {
      console.log("onUnLode page clear intervalCount");
      clearInterval(intervalCount);
    }
  }, [countTime]);

  // 远程申请id
  useEffect(() => {
    // @ts-ignore
    if (recodeList.length == 0 || recodeList[0].content != "远程开箱申请") {
      return;
    }
    Taro.request({
      url: 'https://admin.u-home-safe.com/wx/queryRemoteByMac',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        mac: wx.getStorageSync('mac')
      },
      success(res) {
        setRemoteMessageId(res.data.factoryId);
        if (res.data.deleted == 0) {
          Taro.request({
            url: 'https://admin.u-home-safe.com/wx/getSeverTime',
            method: 'POST',
            header: {
              'content-type': 'application/json; charset=UTF-8'
            },
            success(rest) {
              // console.log("---serverTime time:", (new Date().getTime() - time1))
              var timerCHA = 59 - (rest.data - res.data.factoryId.substring(0, 10));

              if (timerCHA > 0) {
                const innerAudioContext = wx.createInnerAudioContext();
                innerAudioContext.src = 'https://admin.u-home-safe.com/remoteVideo.mp3';
                innerAudioContext.play();
                sleep(500);
                // 正常显示页面与倒计时  主用户显示提示按钮 分享用户显示无权限
                if (wx.getStorageSync('mainUser')) {
                  setCountTime(timerCHA);
                  setShowRemote(true);
                  setTitle("远程请求");
                  setContent("远程开箱请求, 请核实信息后操作，点击同意后保险柜会被打开");
                  setIsFinishRemote(false);
                } else {
                  setCountTime(timerCHA);
                  setShowRemote(true);
                  setTitle("远程请求");
                  setContent("分享的用户无权限开箱，请联系主用户处理哦");
                  setIsFinishRemote(true);
                }
                // 已超时,显示请求已失效
              } else {
                setTitle("已超时");
                setContent("远程控制有效时间60秒已超时, 如需开箱请重新申请");
                setIsFinishRemote(true);
                setShowRemote(true);
                // 同时跟新服务器时间id
                wx.request({
                  url: 'https://admin.u-home-safe.com/wx/updateMsgId',
                  method: 'POST',
                  data: {
                    msgId: res.data.factoryId,
                    status: '3'
                  },
                  header: {
                    'content-type': 'application/json; charset=UTF-8'
                  },
                  success: async function () {
                  }
                })
                return;
              }
            }
          })
        }
        if (res.data.deleted == 3) {// 已超时
          setTitle("已超时");
          setContent("远程控制有效时间60秒已超时, 如需开箱请重新申请");
          setIsFinishRemote(true);
          setShowRemote(true)
        }
      }
    });
  }, [remoteId]);

  // 初始化记录
  useEffect(() => {
    lastThreeRecode();
    interRecode = setInterval(function () {
      lastThreeRecode();
    }, 6 * 1000)
    return () => {
      console.log("onUnLode page clear lastThreeRecodeInerval");
      clearInterval(interRecode);
    }
  }, []);

  // 初始化开关门状态、电量
  useEffect(() => {
    let time1 = new Date().getTime();
    Taro.request({
      url: 'https://admin.u-home-safe.com/wx/allRecode',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        mac: wx.getStorageSync('mac')
      },
      success(res) {
        console.log("---allRecode time:", (new Date().getTime() - time1))
        for (let i = 0; i < res.data.length; i++) {
          const content = res.data[i].content;
          if (content == "密码开箱" || content == "箱门常开提醒" || content == "远程开箱成功"
            || content == "指纹开箱" || content == "人脸识别开箱" || content == "应急钥匙开箱"
            || content == "备用钥匙开箱" || content == "安全模式开箱" || content == "胁迫指纹开箱"
            || content == "胁迫密码开箱") {
            setdeviceIsOpen(true);
            console.log("true break i：", i);
            break;
          }
          if (content == "箱门已关") {
            setdeviceIsOpen(false);
            console.log("false break i：", i);
            break;
          }
        }
      }
    });
  }, []);

  // 获取设备详情，显示电量和连接状态
  useEffect(() => {
    if (recodeList.length > 0) {
      // @ts-ignore
      if (recodeList[0].level) {
        // @ts-ignore
        setLevelText(recodeList[0].level);
      }
      // @ts-ignore
      let levNumber = recodeList[0].level.substring(0, recodeList[0].level.length - 1);
      if (levNumber == 100) {
        setLevImg(lev100);
      }
      if (levNumber >= 80 && levNumber < 100) {
        setLevImg(lev80);
      }
      if (levNumber >= 50 && levNumber < 80) {
        setLevImg(lev60);
      }
      if (levNumber > 10 && levNumber < 50) {
        setLevImg(lev40);
      }
      if (levNumber <= 10) {
        setLevImg(lev20);
      }
    }
  }, [recodeList]);

  // 初始化远程状态
  useEffect(() => {
    console.log("params.did remoteId:", params.did, "--", params.remoteId);
    if (params.did && params.remoteId) {
      console.log("------公众号页面跳转逻辑, 初始化device-detail------");
      // 获取事件id状态
      // let time1 = new Date().getTime();
      wx.request({
        url: 'https://admin.u-home-safe.com/wx/queryMsgStatus',
        method: 'POST',
        data: {msgId: params.remoteId},
        header: {'content-type': 'application/json; charset=UTF-8'},
        success: async function (res) {
          if (res.data.deleted == 1) { // 已同意
            setTitle("已处理");
            setContent("远程开箱：已同意");
            setIsFinishRemote(true);
            setShowRemote(true);
            return;
          }
          if (res.data.deleted == 2) { // 已拒绝
            setTitle("已处理");
            setContent("远程开箱：已拒绝");
            setIsFinishRemote(true);
            setShowRemote(true);
            return;
          }
          if (res.data.deleted == 3) { // 已超时
            setTitle("已超时");
            setContent("远程控制有效时间60秒已超时, 如需开箱请重新申请");
            setIsFinishRemote(true);
            setShowRemote(true);
            return;
          }

          if (res.data.deleted == 0) {
            Taro.request({
              url: 'https://admin.u-home-safe.com/wx/getSeverTime',
              method: 'POST',
              header: {
                'content-type': 'application/json; charset=UTF-8'
              },
              success(rest) {
                var timerCHA = 59 - (rest.data - res.data.factoryId.substring(0, 10));
                if (timerCHA > 0) {
                  const innerAudioContext = wx.createInnerAudioContext();
                  innerAudioContext.src = 'https://admin.u-home-safe.com/remoteVideo.mp3';
                  innerAudioContext.play();
                  sleep(500);

                  // 正常显示页面与倒计时
                  if (wx.getStorageSync('mainUser')) {
                    setCountTime(timerCHA);
                    setShowRemote(true);
                    setTitle("远程请求");
                    setContent("远程开箱请求, 请核实信息后操作，点击同意后保险柜会被打开");
                    setIsFinishRemote(false);
                  } else {
                    setCountTime(timerCHA);
                    setShowRemote(true);
                    setTitle("远程请求");
                    setContent("分享的用户无权限开箱，请联系主用户处理哦");
                    setIsFinishRemote(true);
                  }
                  // 已超时,显示请求已失效
                } else {
                  setTitle("已超时");
                  setContent("远程控制有效时间60秒已超时, 如需开箱请重新申请");
                  setIsFinishRemote(true);
                  setShowRemote(true);
                  // 同时跟新服务器时间id
                  wx.request({
                    url: 'https://admin.u-home-safe.com/wx/updateMsgId',
                    method: 'POST',
                    data: {
                      msgId: res.data.factoryId,
                      status: '3'
                    },
                    header: {
                      'content-type': 'application/json; charset=UTF-8'
                    },
                    success: async function () {
                    }
                  })
                  return;
                }
              }
            })
          }
        },
        fail: function (res) {
          console.log("queryMsgStatus res:", res);
        }
      })
    }
  }, [])

  // 最近三条记录
  function lastThreeRecode() {
    Taro.request({
      url: 'https://admin.u-home-safe.com/wx/userIsBind',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        mac: wx.getStorageSync('mac'),
        unionId: wx.getStorageSync("unionId"),
      },
      success(res) {
        if (!res.data) {
          Taro.navigateBack();
        }
      }
    });
    Taro.request({
      url: 'https://admin.u-home-safe.com/wx/lastThreeRecode',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        mac: wx.getStorageSync('mac')
      },
      success(res) {
        console.log("recode list:", res.data);

        // 清洗数据，解决图片刷新的问题
        const cleanedData = (res.data || []).map(item => ({
          ...item,
          idp: item.idp && item.idp !== "00" ? item.idp : null,
          idv: item.idv && item.idv !== "00" ? item.idv : null,
          // 添加时间戳强制刷新
          imageKey: `${item.idp || ''}-${item.idv || ''}-${Date.now()}`,
          content: item.content || '未知记录',
          time: item.time || new Date().toLocaleString()
        }));
        setRecodeList(cleanedData);
        // 重置图片错误状态
        setImgErrors({});
        setRetryCounts({});

        // setRecodeList(res.data);
        const deviceIsOnlineCache = wx.getStorageSync(wx.getStorageSync('mac'));
        setDeviceIsOnlineCache(deviceIsOnlineCache);
        // 根据最新一条信息跟新设备状态
        if (res.data.length == 0) {
          return;
        }
        // console.log("-----------------", res.data[0])
        if (res.data[0].rssi) {
          wx.setStorageSync("rssi", res.data[0].rssi)
        }

        // 告警信息
        const backendDate = new Date(res.data[0].time.replace(' ', 'T'));
        const diffMs = (new Date().getTime() - backendDate.getTime()) / 1000;
        console.log("30s：", diffMs)

        if (res.data[0].deleted == 1 && diffMs < 30 && diffMs >= 0 ) {
          var recodeId = res.data[0].id
          wx.request({
            url: 'https://admin.u-home-safe.com/wx/queryMsgStatus',
            method: 'POST',
            data: {msgId: recodeId},
            header: {'content-type': 'application/json; charset=UTF-8'},
            success: function (ry) {
              console.log("id-code:", recodeId, ry)
              if (ry.data == "") {
                // 触发一次 并保存记录已触发  0已触发， 1未触发
                wx.showToast({
                  title: "告警提醒",
                  image: al15,
                  duration: 5000
                })
                innerAudioContext.src = 'https://admin.u-home-safe.com/al3.wav';
                innerAudioContext.play();

                Taro.request({
                  url: 'https://admin.u-home-safe.com/wx/shareStatus',
                  method: 'POST',
                  header: {
                    'content-type': 'application/json; charset=UTF-8'
                  },
                  data: {
                    mac: recodeId + "alarm",
                    msgId: recodeId
                  },
                  success() {
                    console.log("recodeId add  msgId  succ");
                  }
                })
              } else if (ry.data.deleted == 1) {
                wx.showToast({
                  title: "告警提醒",
                  image: al15,
                  duration: 5000
                })

                innerAudioContext.src = 'https://admin.u-home-safe.com/al3.wav';
                innerAudioContext.play();
                // 触发后跟新为0
                wx.request({
                  url: 'https://admin.u-home-safe.com/wx/updateMsgId',
                  method: 'POST',
                  data: {
                    msgId: recodeId,
                    status: '0'
                  },
                  header: {
                    'content-type': 'application/json; charset=UTF-8'
                  }
                })
              }
            },
            fail: function (res) {
              console.log("queryMsgStatus res:", res);
            }
          })
        }


        // 判断最近一条信息是否是远程开门, 及逻辑处理; 先查看远程状态，确认显示已处理还是已超时的状态
        if (res.data[0].content == "远程开箱申请") {
          setRemoteId(res.data[0].id)
        }
        let deviceStatus = res.data[0].content;
        if (deviceStatus == "密码开箱" || deviceStatus == "箱门常开提醒" || deviceStatus == "指纹或密码开箱"
          || deviceStatus == "指纹开箱" || deviceStatus == "人脸识别开箱" || deviceStatus == "应急钥匙开箱"
          || deviceStatus == "备用钥匙开箱" || deviceStatus == "安全模式开箱" || deviceStatus == "胁迫指纹开箱"
          || deviceStatus == "胁迫密码开箱" || deviceStatus == "远程开箱成功") {
          setdeviceIsOpen(true);
          setShowRemote(false);
        } else if (deviceStatus == "箱门已关") {
          setdeviceIsOpen(false);
          setShowRemote(false);
        }
      }
    });
  }

  // 拒绝开箱
  function handleRefuse() {
    let didStr = wx.getStorageSync("did");
    if (!didStr) {
      if (!params.did) {
        wx.showToast({
          title: 'did invalue',
          icon: 'none'
        })
        return;
      }
      didStr = params.did;
    }
    let cacheMac = wx.getStorageSync("mac");
    if (!cacheMac) {
      cacheMac = params.macStr;
      console.log("params.macStr:", cacheMac);
    }
    let tokenStrRefuse = wx.getStorageSync("token").substring(10, 42);
    if (!tokenStrRefuse) {
      tokenStrRefuse = params.tokenStr.substring(10, 42);
    }
    // mqttPublishRemote
    if (wx.getStorageSync("did").substring(0, 2) == "yh") {
      wx.request({
        url: "https://yhadmin.u-home-safe.com/device/mqttPublishRemote",
        data: {
          "mac": cacheMac,
          "type": "!open"
        },
        header: {
          'content-type': 'application/json' // 默认值
        },
        method: "POST",
        success(res) {
          console.log("mqttPublishRemote:" + JSON.stringify(res));

          wx.showToast({
            title: "已拒绝开箱",
            image: re,
            duration: 1800
          })
          setTimeout(function () {
            setShowRemote(false);
            setCountTime(60);
          }, 2200)

          wx.request({
            url: 'https://admin.u-home-safe.com/wx/updateMsgId',
            method: 'POST',
            data: {
              msgId: remoteMessageId,
              status: '2'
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
      })
    }

    var requesrUrl = "https://api.gizwits.com/app/control/" + didStr;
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
        'X-Gizwits-Application-Id': '96e03b7759f84d8b9782c5f5718bceb8',
        'X-Gizwits-User-token': tokenStrRefuse
      },
      method: "POST",
      success(res) {
        console.log("success1:" + JSON.stringify(res));
        // 报错情况
        if (res.data.error_code) {
          // 报错的情况下提示错码，同时再次绑定设备请求远程开门
          var ts = Date.parse(new Date()) / 1000;
          wx.request({
            url: 'https://api.gizwits.com' + '/app/bind_mac',
            method: 'POST',
            header: {
              'content-type': 'application/json;charset=UTF-8',
              'X-Gizwits-Application-Id': '96e03b7759f84d8b9782c5f5718bceb8',
              'X-Gizwits-User-token': tokenStrRefuse,
              'X-Gizwits-Timestamp': ts,
              'X-Gizwits-Signature': MD5('0f979e3954ec46cda83eef90da545f01' + ts).toLowerCase()
            },
            data: {
              'product_key': '085582ef0c1944cd895ddcdd037ddd2f',
              'mac': cacheMac
            },
            success: async function (res) {
              console.log("giz rebind mac res:", res);
              wx.request({
                url: requesrUrl, //url带did
                data: {
                  "attrs": {
                    "user_code": 0xBB
                  }
                },
                header: {
                  'content-type': 'application/json', // 默认值
                  'X-Gizwits-Application-Id': '96e03b7759f84d8b9782c5f5718bceb8', //机智云后台应用可查找
                  'X-Gizwits-User-token': tokenStrRefuse
                },
                method: "POST",
                success(res) {
                  console.log("rebind Mac res:" + JSON.stringify(res));
                  if (res.data.error_code) {
                    // 从新绑定控制如果再次报错 说明非机智云设备。不推送信息 不更新temp_id
                    // wx.showToast({
                    //   title: "fail " + res.data.error_code,
                    //   icon: "none",
                    //   duration: 1000
                    // })
                    return;
                  }
                  wx.request({
                    url: 'https://admin.u-home-safe.com/wx/updateMsgId',
                    method: 'POST',
                    data: {
                      msgId: remoteMessageId,
                      status: '2'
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
                  wx.request({
                    url: 'https://admin.u-home-safe.com/wx/refuseOpenRemote',
                    method: 'POST',
                    data: {
                      did: didStr
                    },
                    header: {
                      'content-type': 'application/json; charset=UTF-8'
                    },
                    success: async function (res) {
                      console.log("refuseOpenRemote res:", res);
                      wx.showToast({
                        title: "已拒绝开箱",
                        image: re,
                        duration: 1800
                      })
                      setTimeout(function () {
                        setShowRemote(false);
                        setCountTime(60);
                      }, 2200)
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
          return;
        }

        // 正常请求访问
        if (res.statusCode == 200) { // 新加功能
          wx.showToast({
            title: "已拒绝开箱",
            image: re,
            duration: 1800
          })
          setTimeout(function () {
            setShowRemote(false);
            setCountTime(60);
          }, 2200)
          // console.log("拒绝成功，访问后台推送拒绝信息！");
          wx.request({
            url: 'https://admin.u-home-safe.com/wx/refuseOpenRemote',
            method: 'POST',
            data: {
              did: didStr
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
              msgId: remoteMessageId,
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
        }
      }
    })
  }

  // 同意开箱
  function handleOk() {
    // 直接进入页面，获取缓存数据时鸿蒙手机会报错，提示未登录
    let cacheToken = wx.getStorageSync("token").substring(10, 42);
    console.log("init cacheToken:", cacheToken);

    // 友好设备did标志
    if (wx.getStorageSync("did").substring(0, 2) == "yh") {
      wx.request({
        url: "https://yhadmin.u-home-safe.com/device/mqttPublishRemote",
        data: {
          "mac": wx.getStorageSync("mac"),
          "type": "open"
        },
        header: {
          'content-type': 'application/json' // 默认值
        },
        method: "POST",
        success(res) {
          console.log("mqttPublishRemote:" + JSON.stringify(res));
          wx.request({
            url: 'https://admin.u-home-safe.com/wx/updateMsgId',
            method: 'POST',
            data: {
              msgId: remoteMessageId,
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
          return;
        }
      })

    }

    // 缓存 token 获取失败的情况走参数传递获取 2.0 实际情况中 参数中token也会失效，token失效后重新拉机智云
    wx.request({
      url: 'https://api.gizwits.com/app/users', //url带did
      data: {
        "phone_id": wx.getStorageSync("unionId")
      },
      header: {
        'X-Gizwits-Application-Id': '96e03b7759f84d8b9782c5f5718bceb8',
      },
      method: "POST",
      success(res) {
        // console.log("users success:" + JSON.stringify(res.data));
        wx.setStorageSync('token', JSON.stringify(res.data));
        cacheToken = wx.getStorageSync("token").substring(10, 42);

        console.log("refresh cacheToken:", JSON.stringify(res.data));
        let cacheMac = wx.getStorageSync("mac");
        if (!cacheMac) {
          cacheMac = params.macStr;
          console.log("params.macStr:", cacheMac);
        }

        wx.showToast({
          title: "已开箱",
          image: op,
          duration: 1800
        })
        setTimeout(function () {
          setShowRemote(false);
          setCountTime(60);
        }, 2200);

        var requesrUrl = "https://api.gizwits.com/app/control/" + wx.getStorageSync("did");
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
            'X-Gizwits-User-token': cacheToken
          },
          method: "POST",
          success(res) {
            console.log("success:" + JSON.stringify(res));
            // 提示错误事件
            if (res.data.error_code) {
              // 报错的情况下提示错码，同时再次绑定设备请求远程开门
              if (res.data.error_code == 9017) {
                var ts = Date.parse(new Date()) / 1000;
                wx.request({
                  url: 'https://api.gizwits.com' + '/app/bind_mac',
                  method: 'POST',
                  header: {
                    'content-type': 'application/json;charset=UTF-8',
                    'X-Gizwits-Application-Id': '96e03b7759f84d8b9782c5f5718bceb8',
                    'X-Gizwits-User-token': cacheToken,
                    'X-Gizwits-Timestamp': ts,
                    'X-Gizwits-Signature': MD5('0f979e3954ec46cda83eef90da545f01' + ts).toLowerCase()
                  },
                  data: {
                    'product_key': '085582ef0c1944cd895ddcdd037ddd2f',
                    'mac': cacheMac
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
                        'X-Gizwits-User-token': cacheToken
                      },
                      method: "POST",
                      success(res) {
                        console.log("rebind Mac res:" + JSON.stringify(res));
                        // 二次绑定成功同步开门id
                        wx.request({
                          url: 'https://admin.u-home-safe.com/wx/updateMsgId',
                          method: 'POST',
                          data: {
                            msgId: remoteMessageId,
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
                  msgId: remoteMessageId,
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

      },
      fail(res) {
        console.log("users fail:" + JSON.stringify(res));
      }
    })
    // }

  }

  // 关闭远程
  function hideShowRemote() {
    setShowRemote(false);
  }

  function previewImage1() {
    wx.previewImage({
      urls: ["https://admin.u-home-safe.com/images/audi.jpg"]
    })
  }

  function previewIdv(e) {
    let idv = e.currentTarget.dataset.id;
    console.log("++++++++++++视频预览+++++++++++++++", idv);
    wx.previewMedia({
      sources: [{url: idv, type: 'video'}],
    });
  }

  function previewIdp(e) {
    let idp = e.currentTarget.dataset.id;
    console.log("+++++++++++++++++++++++++++", idp);
    wx.previewImage({
      urls: [idp]
    })
  }


  const handleImageError = (postId, type, url) => {
    // console.log(`图片加载失败: ${postId}-${type}, url: ${url}`);
    const retryKey = `${postId}-${type}`;
    const currentRetry = retryCounts[retryKey] || 0;

    if (currentRetry < 3) {
      // 记录重试次数
      setRetryCounts(prev => ({
        ...prev,
        [retryKey]: currentRetry + 1
      }));

      // 延迟后清除错误状态，触发重试
      setTimeout(() => {
        setImgErrors(prev => {
          const newState = {...prev};
          delete newState[retryKey];
          return newState;
        });
        // 强制刷新 key
        setRefreshKey(prev => prev + 1);
      }, 1000 * (currentRetry + 1));
    } else {
      // 重试3次后标记为永久失败
      setImgErrors(prev => ({
        ...prev,
        [retryKey]: 'permanent'
      }));
    }
  };

  const handleVideoError = (postId, type, url) => {
    console.log(`视频加载失败: ${postId}-${type}, url: ${url}`);
    // 视频可以重试次数少一些，或者直接标记失败
    setImgErrors(prev => ({
      ...prev,
      [`${postId}-${type}`]: 'permanent'
    }));
  };

  function hideSub() {
    setUsesub(false);
  }

  return (
    <ScrollView className="de">

      {
        usesub ? (
          <view>
            <view className="modal-mask777"></view>
            <view className="modal-content777">
              <view className="hide-remote777" onClick={hideSub}>
                <Image className="hide-remote-img777" src={deel30}/>
              </view>
              <view className="model-title777">
                信息提醒
              </view>
              <view className="model-img777">
                <Image onClick={previewImage1} className="model-img-img777"
                       src="https://admin.u-home-safe.com/images/audi.jpg"/>
              </view>
              <view className="model-desc777">
                点击打开二维码
              </view>
              <view className="model-desc777">
                长按关注公众号可收到信息提醒
              </view>
              <view></view>
            </view>
          </view>
        ) : null
      }

      {
        showRemote ? (
          <view>
            <view className="modal-mask"></view>
            <view className="modal-content">
              <view className="hide-remote" onClick={hideShowRemote}>
                <Image className="hide-remote-img" src={deel30}/>
              </view>

              {
                isFinishRemote ? (null) : (
                  <view className="time">
                    <Image className="time-img" src={time}/>
                    <text className="timeInterval">{timeInter}</text>
                  </view>
                )
              }
              <view className="model-title">
                {title}
              </view>
              <view className="model-img">
                <Image className="model-img-img" src={device}/>
              </view>
              <view className="model-desc">
                {content}
              </view>
              <view className="model-button">
                {
                  isFinishRemote ? (
                    <button className="butt-exit" onClick={hideShowRemote}>
                      关闭
                    </button>
                  ) : (
                    <view className="model-button">
                      <button className="butt-refuse" onClick={handleRefuse}>拒绝</button>
                      <button className="butt-ok" onClick={handleOk}>同意</button>
                    </view>
                  )
                }
              </view>
            </view>
          </view>
        ) : null
      }

      <view>
        <View className="de-product-img"> <Image src={device}/> </View>
        <View className="de-logo-img"> <Image src={logoyh}/> </View>
      </view>
      <view onClick={handleSetting}>
        <IconButton className="de-set" icon={setBlack} width={55}/>
        <View className="de-text">设置</View>
      </view>


      {/*rssi*/}
      {/*<IconButton className="de-sets" icon={wifi} width={50} onClick={handleSetting}/>*/}
      {/*<View className="de-texts">{rssi}</View>*/}


      <view className="de-shows">
        <view className="conn">
          已连接
          {/*{*/}
          {/*  deviceIsOnlineCache ? ("已连接") : ("待机中")*/}
          {/*}*/}
        </view>

        {/*艾谱独家开关门状态*/}
        {/*<view className="connCenter">*/}
        {/*  <view className="connCenterA">*/}
        {/*    {*/}
        {/*      deviceIsOpen ? ("已打开") : ("已关闭")*/}
        {/*    }*/}
        {/*  </view>*/}
        {/*  <view className="connCenterB">*/}
        {/*    箱门状态*/}
        {/*  </view>*/}
        {/*</view>*/}

        <view className="level">
          <Image src={levImg}/>{levelText}
        </view>
      </view>

      {/*最近记录-》更多全部记录-》开门信息报警信息*/}
      <view className="de-recode">
        <view className="de-re-head">
          <view className="de-left-image">
            <view className="de-lastDesc">
              <view>记录</view>
              <view className="de-last-desc">显示最近三条</view>
            </view>
          </view>
          <view onClick={moreRecode}>更多 ></view>
        </view>

        {
          recodeList.length > 0 ? (
            <View className="devices-content">
              {
                recodeList.map((post) => {
                  let allImg = "";

                  // 构建完整的图片地址
                  const idpUrl = post.idp ? `https://img.u-home-safe.com/${post.idp}.png` : null;
                  const idvUrl = post.idv ? `https://img.u-home-safe.com/${post.idv}.mp4` : null;

                  // 判断图片是否永久失败
                  const isPermanentError = imgErrors[`${post.id}-p`] === 'permanent';
                  const isVideoPermanentError = imgErrors[`${post.id}-v`] === 'permanent';

                  if (post.content == "密码开箱") {
                    allImg = openPsw;
                  } else if (post.content == "远程开箱申请") {
                    allImg = openRemote;
                  } else if (post.content == "远程开箱成功") {
                    allImg = open;
                  } else if (post.content == "指纹或密码开箱") {
                    allImg = open;
                  } else if (post.content == "指纹开箱") {
                    allImg = openFri;
                  } else if (post.content == "人脸识别开箱") {
                    allImg = openFace;
                  } else if (post.content == "应急钥匙开箱") {
                    allImg = openYaoshi2;
                  } else if (post.content == "备用钥匙开箱") {
                    allImg = openYaoshi2;
                  } else if (post.content == "安全模式开箱") {
                    allImg = openSafe;
                  } else if (post.content == "箱门已关") {
                    allImg = openClose;
                  } else if (post.content.substring(0, 4) == "添加人脸") {
                    allImg = addFace;
                  } else if (post.content.substring(0, 4) == "添加密码") {
                    allImg = addPsw;
                  } else if (post.content.substring(0, 4) == "添加指纹") {
                    allImg = addFri;
                  } else if (post.content == "删除人脸或设备恢复出厂设置") {
                    allImg = notiClear;
                  } else if (post.content == "删除密码或设备恢复出厂设置") {
                    allImg = notiClear;
                  } else if (post.content == "删除指纹或设备恢复出厂设置") {
                    allImg = notiClear;
                  } else if (post.content == "删除NFC卡或设备恢复出厂设置") {
                    allImg = notiClear;
                  } else if (post.content == "拒绝远程开箱") {
                    allImg = refuse;
                  } else if (post.content.substring(0, 5) == "添加掌静脉") {
                    allImg = apalm;
                  } else if (post.content.endsWith("掌静脉开箱")) {
                    allImg = opalm;
                  } else if (post.content == "设备低电量告警") {
                    allImg = lev0;
                  } else if (post.content == "电量严重不足告警") {
                    allImg = lev0;
                  } else if (post.content == "设备震动告警") {
                    allImg = alaZd;
                  } else if (post.content == "保险柜异常") {
                    allImg = alaZd;
                  } else if (post.content == "多次卡片错误告警") {
                    allImg = cardGj;
                  } else if (post.content == "多次错误掌静脉告警") {
                    allImg = zjmGj;
                  } else if (post.content == "多次密码错误告警") {
                    allImg = alaPsw;
                  } else if (post.content == "多次指纹错误告警") {
                    allImg = alaFri;
                  } else if (post.content == "箱门常开提醒") {
                    allImg = alaAllopen;
                  } else if (post.content == "胁迫指纹开箱") {
                    allImg = alaXpfri;
                  } else if (post.content == "胁迫密码开箱") {
                    allImg = alaXppsw;
                  } else if (post.content == "人脸多次识别错误告警" || post.content == "人脸或掌静脉多次错误告警") {
                    allImg = alaFace;
                  } else if (post.content.substring(0, 4) == "删除指纹") {
                    allImg = delnc
                  } else if (post.content.substring(0, 4) == "删除密码") {
                    allImg = delnc
                  } else if (post.content.substring(0, 4) == "删除人脸") {
                    allImg = delnc
                  } else if (post.content.substring(0, 6) == "恢复出厂设置") {
                    allImg = delnc
                  } else if (post.content == "空气质量差告警") {
                    allImg = alaKq
                  } else {
                    allImg = open
                  }

                  return (
                    <View key={`${post.id}-${post.imageKey}-${refreshKey}`}>
                      <view className="de-re-contentYH">
                        <view className="de-re-content">
                          <view className="de-content-left"><Image src={allImg}/></view>
                          <view>
                            <view className="de-content">{post.content}</view>
                            <view className="de-time">{post.time}</view>
                          </view>
                        </view>
                        <view className="de-content-leftss">
                          {/*视频和图片*/}
                          {idvUrl && !isVideoPermanentError && (
                            <view className="de-content-lefts">
                              <Image
                                key={`v-${post.id}-${post.imageKey}`}
                                src={idvUrl}
                                data-id={idvUrl}
                                onClick={previewIdv}
                                mode="aspectFill"
                                onError={(e) => {
                                  console.log('视频加载失败:', idvUrl);
                                  handleVideoError(post.id, 'v', idvUrl); // 使用专门的视频错误处理
                                }}
                              />
                            </view>
                          )}

                          {/*图片 - 使用 idp 是否存在来判断 */}
                          {idpUrl && !isPermanentError && (
                            <view className="de-content-lefts">
                              <Image
                                key={`p-${post.id}-${post.imageKey}`}
                                src={idpUrl}
                                data-id={idpUrl}
                                onClick={previewIdp}
                                mode="aspectFill"
                                onError={(e) => {
                                  console.log('图片加载失败:', idpUrl);
                                  handleImageError(post.id, 'p', idpUrl); // 传入 url 参数
                                }}
                                lazyLoad={false}
                              />
                            </view>
                          )}
                        </view>
                      </view>
                      <view className="de-line"></view>
                    </View>
                  )
                })
              }
            </View>
          ) : (
            <view className="recode-null">
              <Image src={recodenull}/>
              <view>无记录</view>
            </view>
          )
        }
        <view className="recode-bottom">
        </view>
      </view>
    </ScrollView>
  )
}


export default DeviceDetails;
