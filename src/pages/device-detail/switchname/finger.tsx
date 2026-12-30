import {View} from "@tarojs/components";
import {useCallback, useEffect, useState} from "react";
import Taro from "@tarojs/taro";
import Pofffinger from "@/pages/device-detail/switchname/poff/pofffinger";
import openfri from "@/pages/device-detail/images/open-fri.png";
;

import './finger.less';

const Finger = () => {

  const [poff, setPoffList] = useState([])
  const [showModal, setshowModal] = useState(false);
  const [id, setId] = useState("");
  const [name, setName] = useState("");


  // 初始化拉取设备列表
  function getList() {
    Taro.request({
      url: wx.getStorageSync("serUrl") + '/poff/queryList',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        mac: wx.getStorageSync('mac')
      },
      success(res) {
        console.log("poff res:", res);
        setPoffList(res.data);
      }
    });
  }

  // 输入编号
  function boxNumInput(e) {
    setName(e.detail.value);
  }

  function cancelName() {
    setshowModal(false);
  }

  function upName() {
    // 弹框获取输入值 再更新
    Taro.request({
      url: wx.getStorageSync("serUrl") + '/poff/updateName',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        id: id,
        name: name,
      },
      success(res) {
        console.log("updateName res:", res);
        setshowModal(false);
        getList();
      }
    });
  }

  useEffect(() => {
    getList();
  }, []);

  // 修改名称
  const handleUpName = useCallback((pack: IDpack) => {
    console.log("click poff id:", pack);
    setId(pack.id);
    setshowModal(true);
  }, []);

  return (
    <view className="re">
      <view style="height:1px"></view>
      {
        poff.length > 0 ? (
          <View className="re">
            {
              poff.map((post) => {
                if (post.type == "finger"){
                  return <Pofffinger data={post} imgs={openfri} onClick={handleUpName}/>
                }
              })
            }
            <view
              style="font-size: 26rpx;margin-top: 20rpx;color: rgb(129, 129, 129);padding: 20 60rpx;margin: 10rpx 30rpx;">
              通过WiFi上报的指纹信息可以修改名称；若列表没有指纹信息，请录入指纹解锁后再修改名称；推送信息：名称+指纹开箱；
            </view>
          </View>
        ) : (
          <view
            style="font-size: 26rpx;margin-top: 20rpx;color: rgb(129, 129, 129);padding: 20 60rpx;margin: 10rpx 30rpx;">
            未录入密码、指纹或面容ID，请在设备上录入指纹密码面容后再修改名称
          </view>)
      }

      {/*弹框上报提示输入名称*/}
      {
        showModal ? (
          <view>
            <view className="model" catchtouchmove='preventTouchMove'></view>
            <view className="modalDlg" catchtouchmove='preventTouchMove'>
              <view
                style="background-color: rgb(255, 255, 255);font-size: 32rpx;border-radius: 30rpx;font-size: 32rpx;">
                <view
                  style="height: 100rpx;line-height: 100rpx;text-align: center;margin-top: 10rpx;font-size: 34rpx;">指纹名称
                </view>
                <view style="padding: 20rpx 50rpx;margin-top: 20rpx;">
                  <input type="text" placeholder="请输入指纹名称" value={name} onInput={boxNumInput}/>
                </view>
                <view style="background-color: rgb(180, 180, 180);height: 2rpx;margin: -10rpx 50rpx;"></view>
                <view
                  style="display: flex;flex-direction: row;justify-content: space-between;margin-top: 80rpx;font-size: 34rpx;">
                  <view onClick={cancelName}
                        style="color: rgb(180, 180, 180);border-top: 1rpx solid rgb(180, 180, 180);border-right: 1rpx solid rgb(180, 180, 180);width: 50%;height: 80rpx;line-height: 80rpx;text-align: center;"
                  >取消
                  </view>
                  <view onClick={upName}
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
    </view>
  )
}

export default Finger;
