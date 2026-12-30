import './adddevice.less';

// 设备信息界面
const Adddevice = () => {

  function previewImage1() {
    wx.previewImage({
      urls: ["https://wxpay.u-home-safe.com/ab2.png"]
    })
  }
  function previewImage2() {
    wx.previewImage({
      urls: ["https://wxpay.u-home-safe.com/ab1.png"]
    })
  }  function previewImage3() {
    wx.previewImage({
      urls: ["https://wxpay.u-home-safe.com//bl1.png"]
    })
  }  function previewImage4() {
    wx.previewImage({
      urls: ["https://wxpay.u-home-safe.com/wi1.png"]
    })
  }

  return (
    <view className="info">  <view style="height:2rpx"></view>
      <view style="margin: 30rpx;background-color: #ffffff;padding: 30rpx;border-radius: 10rpx;line-height: 60rpx;">
        <view style="font-weight: 550;margin-top: 10rpx;">
          1. 如何添加设备
        </view>
        <view>
          1）手机扫码后，点击添加；
        </view>
        <view>
          2）同时把保险箱按到连接的状态，手机搜索20秒左右即可添加成功。具体连接步骤可以在操作视频中查看。
        </view>

        <view style="font-weight: 550;margin-top: 30rpx;">
          2. WiFi名称无法输入，提示定位问题
        </view>
        <view>
          请确认手机已连接上WiFi网络；
        </view>
        {/*<view>*/}
        {/*  安卓定位权限*/}
        {/*</view>*/}
        {/*<view style="text-align: center;">*/}
        {/*  <image onClick={previewImage1} style="width: 600rpx;height: 464rpx;" src="https://wxpay.u-home-safe.com/ab2.png"></image>*/}
        {/*</view>*/}
        {/*<view>*/}
        {/*  IOS定位权限*/}
        {/*</view>*/}
        {/*<view style="text-align: center;">*/}
        {/*  <image onClick={previewImage2} style="width: 600rpx;height: 417rpx;" src="https://wxpay.u-home-safe.com/ab1.png"></image>*/}
        {/*</view>*/}

        <view style="font-weight: 550;margin-top: 30rpx;">
          3. WiFi名称无法修改
        </view>
        <view>
          小程序会自动读取手机连接的WiFi名称，在手机-设置-无线局域网（WiFi）中切换WiFi名称，然后再打开小程序会自动同步新的WiFi名称。
        </view>

        <view style="font-weight: 550;margin-top: 30rpx;">
          4. 蓝牙未打开
        </view>
        <view>
          确认手机蓝牙已经打开； IOS特别提醒，注意微信蓝牙权限已经打开。
        </view>
        {/*<view style="text-align: center;">*/}
        {/*  <image onClick={previewImage3} style="width: 600rpx;height: 411rpx;" src="https://wxpay.u-home-safe.com/bl1.png"></image>*/}
        {/*</view>*/}

        {/*<view style="font-weight: 550;margin-top: 30rpx;">*/}
        {/*  5. 连接失败*/}
        {/*</view>*/}
        {/*<view>*/}
        {/*  可以查下设备配网启动的信号是否正常；*/}
        {/*</view>*/}
        {/*<view>*/}
        {/*  操作保险箱启动配网连接状态，指示灯闪烁期间查看手机WiFi列表，有 XPG-GAgent-xxxx 的WiFi名字即启动正常；未能发现该信号请联系客服说明情况。*/}
        {/*</view>*/}
        {/*<view style="text-align: center;">*/}
        {/*  <image onClick={previewImage4} style="width: 600rpx;height: 490rpx;" src="https://wxpay.u-home-safe.com/wi1.png"></image>*/}
        {/*</view>*/}
      </view>
    </view>
  )
}

export default Adddevice;
