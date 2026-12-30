import './bind-smphone.less';
import Taro, {useRouter} from "@tarojs/taro";
import {useEffect, useState} from "react";
import {useAuth} from "@/models/auth";
import {View} from "@tarojs/components";
import delbl from "@/pages/device-detail/images/delbl.png";

const BindSmphone = () => {

  const routerInfo = useRouter<{}>();

  const {data: auth} = useAuth();
  const [showModal, setshowModal] = useState(false);
  const [url, setUrl] = useState(wx.getStorageSync("serUrl"));
  const [phoneNum, setPhoneNum] = useState("");
  const [phoneVerCode, setPhoneVerCode] = useState("");
  const [getCode, setGetCode] = useState("获取验证码");
  const [smBindPhoneList, setSmBindPhoneList] = useState([]);

  function bindPhone() {
    if (!wx.getStorageSync("mainUser")) {
      wx.showToast({
        title: "分享的用户无权操作",
        icon: "none"
      })
      return;
    }
    // 绑定号码时校验 用户是否购买了了套餐
    Taro.request({
      url: url + '/userOrder/userOrderQuery',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        userId: wx.getStorageSync("unionId"),
        orderValue: 0
      },
      success(resq) {
        console.log("userOrderQuery res:", resq);
        let length = resq.data.length;
        for (let i = 0; i < length; i++) {
          // 返回有效订单和失效订单；sm和电话一起的订单
          let packType = resq.data[i].packType;
          let value = resq.data[i].isValue;
          console.log("packType:", packType);
          if (packType === 'sm') {
            setshowModal(true);
            setGetCode("获取验证码");
            setPhoneNum("");
            setPhoneVerCode("");
            return;
          }
        }
        Taro.showToast({
          title: "未升级服务，5秒后跳转订阅页面",
          icon: "none",
          duration: 4500
        })
        setTimeout(function (){
          wx.reLaunch({
            url: '/pages/index-me/index-me?id=999'
          })
        },5000)
      },
      fail(resq) {
        console.log("userOrderQuery fail res:", resq);
      }
    })
  }

  function cancelPhone() {
    setshowModal(false)
  }

  // 初始化刷新绑定的手机号列表
  function bindsmPhoneList() {
    Taro.request({
      url: url + '/phone/bindsmPhoneList',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        mac: wx.getStorageSync("mac")
      },
      success(res) {
        console.log("bindsmPhoneList res:", res);
        setSmBindPhoneList(res.data)
      }, fail(res) {
        console.log("bindsmPhoneList fail:", res)
      }
    });
  }

  useEffect(() => {
    bindsmPhoneList();
    return () => {
      console.log("onUnLode page clear bindsmPhoneList");
    }
  }, []);

  // 获取验证码
  function boxNumInput(e) {
    setPhoneNum(e.detail.value);
  }

  function verCodeInput(e) {
    setPhoneVerCode(e.detail.value);
  }

  function getVerCode() {
    console.log("获取验证码 参数：", phoneNum);
    Taro.request({
      url: url + '/phone/getPhoneVer',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        userid: "audi"+ wx.getStorageSync("unionId"),
        phoneNumber: phoneNum
      },
      success(res) {
        console.log("getVerCode res:", res)
        if (res.data !== 200) {
          Taro.showToast({
            title: res.data,
            icon: "none"
          })
          return;
        }
        if (res.data == 200) {
          Taro.showToast({
            title: "验证码已发送",
            icon: "none"
          })
          setGetCode("十分钟有效");
        }
      }, fail(res) {
        console.log("getVerCode fail:", res)
      }
    });
  }

  // 提交手机号和验证码绑定设备
  function smBindPhone() {
    Taro.request({
      url: url + '/phone/smBindPhone',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        userid: wx.getStorageSync("unionId"),
        mac: wx.getStorageSync("mac"),
        verCode: phoneVerCode,
        phoneNumber: phoneNum
      },
      success(res) {
        console.log("smBindPhone res:", res);
        if (res.data === 201) {
          Taro.showToast({
            title: "验证码错误",
            icon: "none"
          })
          return;
        }
        if (res.data === 202) {
          Taro.showToast({
            title: "验证码已失效",
            icon: "none"
          })
          return;
        }
        if (res.data === 203) {
          Taro.showToast({
            title: "请勿重复添加",
            icon: "none"
          })
          return;
        }
        if (res.data == 200) {
          Taro.showToast({
            title: "添加成功",
            icon: "none"
          })
          setshowModal(false);
          bindsmPhoneList();
        }

      }, fail(res) {
        console.log("smBindPhone fail:", res);
        Taro.showToast({
          title: "添加失败",
          icon: "none"
        })
      }
    });
  }

  // 删除绑定的手机号
  function delBindPhone(e) {
    if (!wx.getStorageSync("mainUser")) {
      wx.showToast({
        title: "分享的用户无权操作",
        icon: "none"
      })
      return;
    }
    console.log("del id：" + e.currentTarget.dataset.id);
    Taro.showModal({
      title: '提示',
      content: '确定要删除该手机号吗？',
      confirmText: '删除',
      confirmColor: '#ff0000',
      success: (res) => {
        if (res.confirm) {
          Taro.request({
            url: url + '/phone/delBindPhone',
            method: 'POST',
            header: {
              'content-type': 'application/json; charset=UTF-8'
            },
            data: {
              type: "sm",
              id: e.currentTarget.dataset.id
            },
            success(resr) {
              console.log("delBindPhone res:", resr);
              bindsmPhoneList();
              Taro.showToast({
                title: "删除成功",
                icon: "none"
              })
            }, fail(resr) {
              console.log("delBindPhone fail:", resr)
            }
          });
        }
      }
    })
  }

  function formatDate(date, format = 'YYYY-MM-DD HH:mm:ss') {
    const pad = n => n.toString().padStart(2, '0');
    return format
      .replace(/YYYY/g, date.getFullYear())
      .replace(/MM/g, pad(date.getMonth() + 1))
      .replace(/DD/g, pad(date.getDate()))
      .replace(/HH/g, pad(date.getHours()))
      .replace(/mm/g, pad(date.getMinutes()))
      .replace(/ss/g, pad(date.getSeconds()))
      .replace(/SSS/g, pad(date.getMilliseconds(), 3));
  }

  return (
    <view className="re">
      {
        showModal ? (
          <view>
            <view className="model" catchtouchmove='preventTouchMove'></view>
            <view className="modalDlg" catchtouchmove='preventTouchMove'>
              <view
                style="background-color: rgb(255, 255, 255);font-size: 32rpx;border-radius: 30rpx;font-size: 32rpx;">
                <view
                  style="height: 100rpx;line-height: 100rpx;text-align: center;margin-top: 10rpx;font-size: 34rpx;">添加短信号码
                </view>
                <view style="padding: 20rpx 50rpx;margin-top: 10rpx;">
                  <input type="text" placeholder="请输入手机号" value={phoneNum} onInput={boxNumInput}/>
                </view>
                <view style="background-color: rgb(180, 180, 180);height: 2rpx;margin: -10rpx 50rpx;"></view>
                <view
                  style="display: flex;flex-direction: row;justify-content: space-between;padding: 20rpx 50rpx;margin-top: 20rpx;">
                  <input type="number" maxLength={11} value={phoneVerCode} style="width: 50%;"
                         placeholder="请输入验证码"
                         onInput={verCodeInput}/>
                  <view style="color: rgb(180, 180, 180);">|</view>
                  {
                    getCode === "获取验证码" ? (
                      <view onClick={getVerCode}>{getCode}</view>
                    ) : (
                      <view>{getCode}</view>
                    )
                  }
                </view>
                <view style="background-color: rgb(180, 180, 180);height: 2rpx;margin: -10rpx 50rpx;"></view>
                <view
                  style="display: flex;flex-direction: row;justify-content: space-between;margin-top: 80rpx;font-size: 34rpx;">
                  <view onClick={cancelPhone}
                        style="color: rgb(180, 180, 180);border-top: 1rpx solid rgb(180, 180, 180);border-right: 1rpx solid rgb(180, 180, 180);width: 50%;height: 80rpx;line-height: 80rpx;text-align: center;"
                  >取消
                  </view>
                  <view onClick={smBindPhone}
                        style="color: rgb(11, 163, 31);width: 50%;height: 80rpx;border-top: 1rpx solid rgb(180, 180, 180);line-height: 80rpx;text-align: center;">确认
                  </view>
                </view>
              </view>
            </view>
          </view>
        ) : (
          <view></view>
        )
      }

      <view>
        <view style="height:20rpx"></view>
        {/*<view*/}
        {/*  style="font-size: 36rpx;color: rgb(0, 0, 0);padding: 30rpx;background-color: rgb(255, 255, 255);margin: 20rpx 10rpx;font-weight: 600;border-radius: 10rpx;">*/}
        {/*  短信设置*/}
        {/*</view>*/}

        <view className="" style="margin-top: 20rpx;">
          {
            smBindPhoneList.length > 0 ? (
              <View className="">
                {
                  smBindPhoneList.map((post) => {
                    return (
                      <View key={post.id}>
                        <view
                          style="background-color: #ffffff;display: flex;flex-direction: row;justify-content: space-between;margin: 10rpx 10rpx;padding: 20rpx 60rpx;border-radius: 10rpx;">
                          <view>
                            <view style="margin-top: 15rpx;">{post.phone}</view>
                            <view style="margin-top: 10rpx;color: #888888">{formatDate(new Date(post.ctime))}</view>
                          </view>
                          <view data-id={post.id} onClick={delBindPhone}>
                            <image style="width: 50rpx;height: 50rpx;margin-top: 35rpx;" src={delbl}/>
                          </view>
                        </view>
                      </View>
                    )
                  })
                }
                <view
                  style="font-size: 26rpx;margin-top: 20rpx;color: rgb(129, 129, 129);padding: 20 60rpx;margin: 10rpx 30rpx;">
                  绑定成功后会发送信息到指定的手机上, 绑定多个手机会消耗对应数量的次数。
                </view>
              </View>
            ) : (
              <view
                style="padding-left: 80rpx;margin: 21rpx 10rpx;font-size: 32rpx;padding: 30rpx;height: 60rpx;line-height: 60rpx;border-radius: 10rpx;">
                <view>未绑定号码</view>
              </view>
            )
          }
        </view>


        <view onClick={bindPhone}
              style="position: absolute;bottom: 180rpx;background-color: rgb(53, 149, 254);height: 85rpx;line-height: 85rpx;text-align: center;width: 40%;margin-left: 30%;margin-top: 100rpx;border-radius: 50rpx;border:2px solid rgb(0, 162, 255);color: white;">
          绑定新号码
        </view>
      </view>
    </view>
  )
}

export default BindSmphone;
