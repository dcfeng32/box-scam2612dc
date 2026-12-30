import sm from "@/pages/device-detail/images/sm.png";
import right from "@/pages/device-detail/images/right.png"
import qu1 from "@/pages/device-detail/images/qu1.png"
import qu2 from "@/pages/device-detail/images/qu2.png"
import qu3 from "@/pages/device-detail/images/qu3.png"
import qu4 from "@/pages/device-detail/images/qu4.png"

import Taro from "@tarojs/taro";
import './question.less';

// 设备信息界面
const Question = () => {

  function goadddevice() {
    wx.navigateTo({
      url: './adddevice/adddevice',
    })
  }

  function goguidance() {
    wx.navigateTo({
      url: './guidance/guidance',
    })

  }

  function gosetmessage() {
    wx.navigateTo({
      url: './setmessage/setmessage',
    })

  }

  function gosother() {
    wx.navigateTo({
      url: './sother/sother',
    })
  }

  return (
    <view className="info">
      <view
        style="background-color: #3595fe;height: 230rpx;line-height: 230rpx;font-size: 34rpx;color: white;text-align: center;">
        Hi, 很高兴为您服务 ~
      </view>

      <view style="background-color: rgb(255, 255, 255);border-radius: 20px 20px 0 0;margin-top: -20px;">
        <view
          style="font-size: 34rpx;height: 110rpx;line-height: 110rpx;border-radius: 30px 30px 0 0;margin-top: -20px;padding-left: 40rpx;font-weight: 600;background-color: white;padding-top: 30rpx;">
          常见问题
        </view>

        <view style="background-color: white;padding: 30rpx 0;padding: 20rpx 40rpx;">
          <view onClick={goadddevice}
                style="display: flex;flex-direction: row;justify-content: space-between;background-color: rgb(255, 255, 255);height: 120rpx;margin-top: 20rpx;">
            <view style="background-color: rgb(255, 255, 255);display: flex;flex-direction: row;">
              <view>
                <image style="width: 60rpx;height:60rpx;padding-top: 31rpx;" src={qu1}></image>
              </view>
              <view style="margin-left: 30rpx;height: 120rpx;">
                <view
                  style="background-color: rgb(255, 255, 255);padding-top: 10rpx;font-weight: 550;font-size: 30rpx;padding-top: 20rpx;">
                  添加设备
                </view>
                <view style="background-color: rgb(255, 255, 255);font-size: 24rpx;margin-top: 6px;">
                  添加、定位、蓝牙、连接失败
                </view>
              </view>
            </view>
            <view>
              <image style="width: 28rpx;height: 32rpx;margin-top: 44rpx;" src={right}></image>
            </view>
          </view>
          <view style="height: 2rpx;background-color: rgb(230, 230, 230);"></view>

          <view onClick={goguidance}
                style="display: flex;flex-direction: row;justify-content: space-between;background-color: rgb(255, 255, 255);height: 120rpx;margin-top: 20rpx;">
            <view style="background-color: rgb(255, 255, 255);display: flex;flex-direction: row;">
              <view>
                <image  style="width: 60rpx;height:60rpx;padding-top: 31rpx;"  src={qu2}></image>
              </view>
              <view style="margin-left: 30rpx;height: 120rpx;">
                <view
                  style="background-color: rgb(255, 255, 255);padding-top: 10rpx;font-weight: 550;font-size: 30rpx;padding-top: 20rpx;">
                  使用说明
                </view>
                <view style="background-color: rgb(255, 255, 255);font-size: 24rpx;margin-top: 6px;">
                  离线、远程、分享、设备信息
                </view>
              </view>
            </view>
            <view>
              <image style="width: 28rpx;height: 32rpx;margin-top: 44rpx;" src={right}></image>
            </view>
          </view>
          <view style="height: 2rpx;background-color: rgb(230, 230, 230);"></view>
          <view onClick={gosetmessage}
                style="display: flex;flex-direction: row;justify-content: space-between;background-color: rgb(255, 255, 255);height: 120rpx;margin-top: 20rpx;">
            <view style="background-color: rgb(255, 255, 255);display: flex;flex-direction: row;">
              <view>
                <image  style="width: 60rpx;height:60rpx;padding-top: 31rpx;"  src={qu3}></image>
              </view>
              <view style="margin-left: 30rpx;height: 120rpx;">
                <view
                  style="background-color: rgb(255, 255, 255);padding-top: 10rpx;font-weight: 550;font-size: 30rpx;padding-top: 20rpx;">
                  消息提醒
                </view>
                <view style="background-color: rgb(255, 255, 255);font-size: 24rpx;margin-top: 6px;">
                  消息、提醒、短信、电话通知
                </view>
              </view>
            </view>
            <view>
              <image style="width: 28rpx;height: 32rpx;margin-top: 44rpx;" src={right}></image>
            </view>
          </view>
          <view style="height: 2rpx;background-color: rgb(230, 230, 230);"></view>
          <view onClick={gosother}
                style="display: flex;flex-direction: row;justify-content: space-between;background-color: rgb(255, 255, 255);height: 120rpx;margin-top: 20rpx;">
            <view style="background-color: rgb(255, 255, 255);display: flex;flex-direction: row;">
              <view>
                <image  style="width: 60rpx;height:60rpx;padding-top: 31rpx;"  src={qu4}></image>
              </view>
              <view style="margin-left: 30rpx;height: 120rpx;">
                <view
                  style="background-color: rgb(255, 255, 255);padding-top: 10rpx;font-weight: 550;font-size: 30rpx;padding-top: 20rpx;">
                  其它
                </view>
                <view style="background-color: rgb(255, 255, 255);font-size: 24rpx;margin-top: 6px;">
                  保险柜开关、临时密码、5G WiFi
                </view>
              </view>
            </view>
            <view>
              <image style="width: 28rpx;height: 32rpx;margin-top: 44rpx;" src={right}></image>
            </view>
          </view>
          <view style="height: 2rpx;background-color: rgb(230, 230, 230);"></view>
        </view>
      </view>
    </view>
  )
}

export default Question;
