import qu4 from "@/pages/device-detail/images/qu4.png"
import './sother.less';

// 设备信息界面
const Sother = () => {

  return (
    <view className="info">
      <view style="height:2rpx"></view>
      <view style="margin: 30rpx;background-color: #ffffff;padding: 30rpx;border-radius: 10rpx;line-height: 60rpx;">
        <view style="font-weight: 550;margin-top: 10rpx;">
          1. 保险箱操作
        </view>
        <view>
          保险箱初次使用，钥匙开关门，指纹密码等问题请联系客服指导。
        </view>

        <view style="font-weight: 550;margin-top: 30rpx;">
          2. 临时密码
        </view>
        <view>
          1）请咨询客服，当前款式的保险箱是否支持临时密码，使用哪个工具获取临时码以及怎么解锁；
        </view>
        <view>
          2）临时密码突然无法打开保险箱的情况下，请确认管理员密码正确或修改管理员密码后重试。
        </view>

        <view style="font-weight: 550;margin-top: 30rpx;">
          3. 5G时代为什么不支持5G WiFi
        </view>
        <view>
          1）2.4GWiFi和5GWiFi的区别
        </view>
        <view>2.4G是一种无线技术，由于其频段处于2.400GHz~2.4835GHz之间，所以简称2.4G无线技术; 5GWiFi则是指基于IEEE8021ac标准开发的无线技术，因为IEEE802.11ac技术本身工作在5GHz频段，因而又叫5GWiFi。
        </view>
        <view> 2）5GWiFi和5G通信网络的区别</view>
        <view>5GWiFi中的5G是指无线信号的频段;移动网络中的所说的4G、5G的G是指”代”的英文单词Generation”，4G是指第四代移动电话行动通信标准，5G是第五代移动电话行动通信标准。</view>
        <view>所以，路由器5GWiFi和运营商5G网络是完全不一样的。5GWiFi带宽大，功耗高、传输虽快但是距离很近不能穿墙且不稳定等诸多特性，并不合适咱产品因此不能使用5GWiFi配置设备网络。</view>
        <view style="font-weight: 550;margin-top: 30rpx;">
          4. 其它问题
        </view>
        <view>
          请保存好截图、视频向客服反馈。
        </view>
      </view>
    </view>
  )
}

export default Sother;
