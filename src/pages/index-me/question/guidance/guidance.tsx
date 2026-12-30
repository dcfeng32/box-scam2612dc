import './guidance.less';

// 设备信息界面
const Guidance = () => {

  function previewImage1() {
    wx.previewImage({
      urls: ["https://wxpay.u-home-safe.com/open1.png"]
    })
  } function previewImage2() {
    wx.previewImage({
      urls: ["https://wxpay.u-home-safe.com/open3.png"]
    })
  } function previewImage3() {
    wx.previewImage({
      urls: ["https://wxpay.u-home-safe.com/open2.png"]
    })
  } function previewImage4() {
    wx.previewImage({
      urls: ["https://wxpay.u-home-safe.com/open4.png"]
    })
  }

  return (
    <view className="info">  <view style="height:2rpx"></view>
      <view style="margin: 30rpx;background-color: #ffffff;padding: 30rpx;border-radius: 10rpx;line-height: 60rpx;">
        <view style="font-weight: 550;margin-top: 10rpx;">
          1. 离线/在线
        </view>
        <view>
          设备离线/在线都的正常的，离线状态更加节省电池；指纹密码开箱或者箱子触发报警后，设备会自动激活重新上线。
        </view>

        <view style="font-weight: 550;margin-top: 30rpx;">
          2. 远程开启
        </view>
        <view>
          手机上不能直接控制设备，保险箱附近有人时，按00#申请开箱后，手机才能控制开箱；
        </view>
        <view>
          1）保险箱按 00# ，按完后箱子开始闪烁持续1分钟
        </view>
        <view>
          2）闪烁期间手机上会收到信息通知，点击信息即可同意/拒绝开箱
        </view>
        {/*<view style="text-align: center;">*/}
        {/*  <image onClick={previewImage1} style="width: 600rpx;height: 853rpx;" src="https://wxpay.u-home-safe.com/open1.png"></image>*/}
        {/*</view>*/}


        <view style="font-weight: 550;margin-top: 30rpx;">
          3. 设备分享绑定
        </view>
        <view>
          保险箱绑定成功后，只有自己能查看接收信息通知；分享好友家人一起绑定，多人都可以收到信息提醒，最多支持分享5个朋友。
        </view>
        {/*<view style="text-align: center;">*/}
        {/*  <image onClick={previewImage2} style="width: 600rpx;height: 394rpx;" src="https://wxpay.u-home-safe.com/open3.png"></image>*/}
        {/*</view>*/}
        {/*<view style="text-align: center;">*/}
        {/*  <image onClick={previewImage3} style="width: 600rpx;height: 419rpx;" src="https://wxpay.u-home-safe.com/open2.png"></image>*/}
        {/*</view>*/}


        <view style="font-weight: 550;margin-top: 30rpx;">
          4. 查看设备信息
        </view>
        <view>
          1）未连接的状态下无法查看设备mac地址，如果路由器限有限制mac连接可以使用热点网络配置成功后查看；
        </view>
        <view>
          2）热点配网，一个手机关闭WiFi打开个人热点（移动网络数据共享），另一个手机打开WiFi连接热点信号后再和保险箱配网。
        </view>

        {/*<view style="text-align: center;">*/}
        {/*  <image onClick={previewImage4} style="width: 600rpx;height: 349rpx;" src="https://wxpay.u-home-safe.com/open4.png"></image>*/}
        {/*</view>*/}

      </view>
    </view>
  )
}

export default Guidance;
