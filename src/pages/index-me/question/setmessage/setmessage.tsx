import qu4 from "@/pages/device-detail/images/qu4.png"
import './setmessage.less';

// 设备信息界面
const Setmessage = () => {


  function previewImage1() {
    wx.previewImage({
      urls: ["https://wxpay.u-home-safe.com/open5.png"]
    })
  }

  function previewImage2() {
    wx.previewImage({
      urls: ["https://wxpay.u-home-safe.com/open6.png"]
    })
  }

  function previewImage3() {
    wx.previewImage({
      urls: ["https://wxpay.u-home-safe.com/open7.png"]
    })
  }

  function previewImage4() {
    wx.previewImage({
      urls: ["https://wxpay.u-home-safe.com/open9.png"]
    })
  }

  function previewImage5() {
    wx.previewImage({
      urls: ["https://wxpay.u-home-safe.com/open8.png"]
    })
  }

  return (
    <view className="info">
      <view style="height:2rpx"></view>
      <view style="margin: 30rpx;background-color: #ffffff;padding: 30rpx;border-radius: 10rpx;line-height: 60rpx;">
        <view style="font-weight: 550;margin-top: 10rpx;">
          1. 查看设备记录
        </view>
        <view>
          1）保险箱会先连接WiFi网络然后推送信息，信息会延迟几秒是正常情况最多不超过20秒。
        </view>
        <view>
          2）指纹或密码错误多次箱子警报响起后会推送报警信息；如果没能收到信息或者收不到报警/远程信息，请把保险箱放在路由器确保信号稳定再次尝试。
        </view>
        <view>
          3）修改WiFi名称或者密码后，需要重新配置设备才能接收信息。
        </view>
        {/*<view style="text-align: center;">*/}
        {/*  <image onClick={previewImage1} style="width: 600rpx;height: 339rpx;"*/}
        {/*         src="https://wxpay.u-home-safe.com/open5.png"></image>*/}
        {/*</view>*/}
        <view style="font-weight: 550;margin-top: 30rpx;">
          2. 信息提醒
        </view>
        <view>
          1）小程序内仅能查看设备记录，关注公众号 虎牌公众服务平台 后,关闭免打扰可收到信息提醒，通知和微信消息类似请确保微信消息通知已打开。
        </view>
        {/*<view>2）点击二维码，然后长按识别可以关注公众号。</view>*/}
        {/*<view style="text-align: center;">*/}
        {/*  <image onClick={previewImage2} style="width: 300rpx;height: 300rpx;"*/}
        {/*         src="https://wxpay.u-home-safe.com/open6.png"></image>*/}
        {/*</view>*/}
        {/*<view style="text-align: center;">*/}
        {/*  <image onClick={previewImage3} style="width: 600rpx;height: 340rpx;"*/}
        {/*         src="https://wxpay.u-home-safe.com/open7.png"></image>*/}
        {/*</view>*/}


        <view style="font-weight: 550;margin-top: 30rpx;">
          3. 短信、电话提醒
        </view>
        <view>
          1）购买短信/电话服务包
        </view>
        <view>
          2）点击设备，设置，短信/号码通知，绑定手机号即可自动通知，可以绑定多个；分享的用户无法添加号码，请在绑定的主用户小程序里操作
        </view>
        {/*<view style="text-align: center;">*/}
        {/*  <image onClick={previewImage4} style="width: 600rpx;height: 415rpx;"*/}
        {/*         src="https://wxpay.u-home-safe.com/open9.png"></image>*/}
        {/*</view>*/}
        {/*<view style="text-align: center;">*/}
        {/*  <image onClick={previewImage5} style="width: 600rpx;height: 348rpx;"*/}
        {/*         src="https://wxpay.u-home-safe.com/open8.png"></image>*/}
        {/*</view>*/}
      </view>
    </view>
  )
}

export default Setmessage;
