import deel30 from "@/pages/device-detail/images/del30.png";
import time from "@/pages/device-detail/images/time.png";
import device from "@/pages/device-detail/images/device.png";
import {Image, Switch} from "@tarojs/components";
import {useCallback, useEffect, useState} from "react";
import './travel-mode.less';
import {useRouter} from "@tarojs/taro";


const TravelMode = () => {

  const {params} = useRouter<{ mac: string; }>();
  const [tarvelMode, setTarvelMode] = useState("未开启");
  const [showTravel, setShowTravel] = useState(false);
  const [isFinishRemote, setIsFinishRemote] = useState(true);
  const [timeInter, setTimeInter] = useState(60);
  const [title, setTitle] = useState("申请设置出行模式");
  const [desc, setDesc] = useState("请您确认：打开出行模式后指纹、密码、远程都无法开箱");


  useEffect(() => {
    setDesc("请您确认：打开出行模式后指纹、密码、远程都无法开箱");
    wx.setStorageSync("mac", params.mac);
    console.log("-------------------mac", params.mac);
  }, []);

  function getTarverMode() {
    wx.request({
      url: 'https://yhadmin.u-home-safe.com/travelmode/tarvelInfo',
      method: 'POST',
      data: {
        mac: params.mac
      },
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      success: function (rety) {
        // console.log("tarvelInfo succ", rety);
        // @ts-ignore
        if (rety.data.data.re2 == "1") {
          setTarvelMode("已开启");
        } else {
          setTarvelMode("未开启");
        }
      },
      fail: function (rety) {
        console.log("tarvelInfo fail", rety)
      }
    })
  }

  useEffect(() => {
    // 同步当前设备的出行模式开关状态，注册表保存状态，travel表获取弹框状态
    getTarverMode();
    const interTarvel = setInterval(function () {
      getTarverMode();
    }, 1000)
    return () => {
      clearInterval(interTarvel);
    }
  }, [])

  // 出行模式申请事件
  function travelmode() {
    wx.request({
      url: 'https://yhadmin.u-home-safe.com/travelmode/tarvelMsg',
      method: 'POST',
      data: {
        mac: wx.getStorageSync("mac")
      },
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      success: function (rety) {
        // console.log("tarvelMsg succ", rety);
        if (rety.data.data == null || rety.data.data.remark1 == "1") {
          return;
        }
        // @ts-ignore
        let msgId = rety.data.data.msgid;
        if (msgId == wx.getStorageSync("msgId")) {
          return;
        }
        wx.setStorageSync("msgId", msgId);
        // 显示最近一条远程申请 三分钟以内的申请;通过服务器对比时间
        // @ts-ignore
        if (rety.data.data.ctime != null || rety.data.data.ctime != undefined) {
          wx.request({
            url: 'https://admin.u-home-safe.com/wx/getSeverTime',
            method: 'POST',
            header: {
              'content-type': 'application/json; charset=UTF-8'
            },
            success(rest) {
              // @ts-ignore
              let msgTime = new Date(rety.data.data.ctime).getTime();
              let nowTime = rest.data;
              // 1分钟以内的显示计时器状态
              // @ts-ignore
              let timeDiff = nowTime - msgTime / 1000;
              // console.log("shicha:", timeDiff)
              if (timeDiff < 60) {
                setShowTravel(true);
                setIsFinishRemote(false);
                setTimeInter(60 - timeDiff - 1);
              }
            }
          })
        }
      },
      fail: function (rety) {
        console.log("tarvelMsg fail", rety)
      }
    })
  }

  useEffect(() => {
    wx.request({
      url: 'https://yhadmin.u-home-safe.com/travelmode/tarvelMsg',
      method: 'POST',
      data: {
        mac: wx.getStorageSync("mac")
      },
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      success: function (rety) {
        // console.log("tarvelMsg succ", rety);
        // 处理完成的事件不再弹出
        if (rety.data.data == null || rety.data.data.remark1 == "1") {
          return;
        }
        // 显示最近一条远程申请 三分钟以内的申请;通过服务器对比时间
        // @ts-ignore
        if (rety.data.data.ctime != null || rety.data.data.ctime != undefined) {
          wx.request({
            url: 'https://admin.u-home-safe.com/wx/getSeverTime',
            method: 'POST',
            header: {
              'content-type': 'application/json; charset=UTF-8'
            },
            success(rest) {
              // @ts-ignore
              let msgTime = new Date(rety.data.data.ctime).getTime();
              let nowTime = rest.data;
              // 1分钟以内的显示计时器状态
              // @ts-ignore
              let timeDiff = nowTime - msgTime / 1000;
              // console.log("shicha:", timeDiff)
              if (timeDiff < 60) {
                setShowTravel(true);
                setIsFinishRemote(false);
                setTimeInter(60 - timeDiff - 1);
              }
            }
          })
        }
      },
      fail: function (rety) {
        console.log("tarvelMsg fail", rety)
      }
    })
  }, []);
  // 设备申请开启出行模式
  useEffect(() => {
    travelmode();
    const interRecode = setInterval(function () {
      travelmode();
    }, 2000)
    return () => {
      console.log("onUnLode page clear travelmode");
      clearInterval(interRecode);
    }
  }, []);
  // 计时器
  useEffect(() => {
    let intervalCountT: NodeJS.Timeout;
    if (timeInter != 60) {
      intervalCountT = setInterval(function () {
        let timeStr = timeInter - 1;
        setTimeInter(timeStr);
        if (timeInter < 1) {
          setIsFinishRemote(true);
          clearInterval(intervalCountT);
          setDesc("设置超时，请操作柜子重新申请")
        }
      }, 1000)
    }
    return () => {
      // console.log("onUnLode clear intervalCountT");
      clearInterval(intervalCountT);
    }
  }, [timeInter]);

  function hideShowRemoteT() {
    setShowTravel(false);
  }

  // function hideShowRemoteTS() {
  //   setIsShowControll(false);
  // }

  function handleRefuseT() {
    // 取消出行模式，
    setTimeout(function () {
      setShowTravel(false);
    }, 500)
    wx.request({
      url: 'https://yhadmin.u-home-safe.com/travelmode/travelHand',
      method: 'POST',
      data: {
        mac: wx.getStorageSync("mac"),
        type: "close"
      },
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      success(rest) {
        // setTarvelMode("未开启");
        setTimeout(function () {
          wx.showToast({
            title: "已发送",
            icon: "none"
          })
        }, 600)
      }
    })
  }

  function handleOkT() {
    // 开启出行模式,发送开启指令
    setTimeout(function () {
      setShowTravel(false);
    }, 500)
    wx.request({
      url: 'https://yhadmin.u-home-safe.com/travelmode/travelHand',
      method: 'POST',
      data: {
        mac: wx.getStorageSync("mac"),
        type: "open"
      },
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      success(rest) {
        setTimeout(function () {
          wx.showToast({
            title: "已发送",
            icon: "none"
          })
        }, 600)
      }
    })
  }

  // @ts-ignore
  return (
    <view className="re">

      {
        showTravel ? (
          <view>
            <view className="modal-maskT"></view>
            <view className="modal-contentT">
              <view className="hide-remoteT">
                <Image className="hide-remote-imgT" onClick={hideShowRemoteT} src={deel30}/>
              </view>

              {
                isFinishRemote ? null : (
                  <view className="timeT">
                    <Image className="time-imgT" src={time}/>
                    <text className="timeIntervalT">{timeInter}s</text>
                  </view>
                )
              }
              <view className="model-titleT">
                {title}
              </view>
              <view className="model-imgT">
                <Image className="model-img-imgT" src={device}/>
              </view>
              <view className="model-descT">
                {desc}
              </view>
              <view className="model-buttonT">
                {
                  isFinishRemote ? (
                    // eslint-disable-next-line react/forbid-elements
                    <button className="butt-exitT" onClick={hideShowRemoteT}>
                      关闭
                    </button>
                  ) : (
                    <view className="model-buttonT">
                      {/* eslint-disable-next-line react/forbid-elements */}
                      <button className="butt-refuseT" onClick={handleRefuseT}>关闭</button>
                      {/* eslint-disable-next-line react/forbid-elements */}
                      <button className="butt-okT" onClick={handleOkT}>开启</button>
                    </view>
                  )
                }
              </view>
            </view>
          </view>
        ) : null
      }

      <view className="travelH">
      </view>
      <view className="travel">
        <view>出行模式</view>
        {
          tarvelMode == "已开启" ? (<view style="color:red; font-weight: bold;">{tarvelMode}</view>) : (
            <view>{tarvelMode}</view>)
        }
      </view>
      <view className="travelDesc">请在保险箱上按 01# 会弹出控制界面设置出行模式</view>
      <view className="travelDesc">公众号跳转打开的，点击左上角🏠可以打开设备主页</view>

    </view>
  )
}

export default TravelMode;
