import './set-router.less';
import {Image} from "@tarojs/components";

// 指导用户设置路由器界面基本格式  标题+内容+图片 视频
const Setrouter = () => {

  return (
    <view className="router">
      <view className="router-titleA">
        * 双频通用设置方法
      </view>
      <view className="router-con">
        &nbsp; &nbsp; &nbsp; &nbsp;如果您的路由器是双频，但是在手机的Wi-Fi搜索页面中却只能搜到一个Wi-Fi名称，请参考以下操作步骤：
      </view>
      <view className="router-con">
        1）手机连接WiFi，在浏览器中输入路由器背面管理网址，输入密码登录（也可以扫描路由器背面二维码下载app设置路由器）。
      </view>
      <view>
        <Image className="router-img" mode="widthFix" src="https://admin.u-home-safe.com/ip.png"/>
      </view>
      <view>
        <Image className="router-img" mode="widthFix" src="https://admin.u-home-safe.com/login.png"/>
      </view>

      <view className="router-con">
        2） 进入路由器的“无线设置（Wireless）/我的WiFi”页面。
      </view>
      <view>
        <Image className="router-img" mode="widthFix" src="https://admin.u-home-safe.com/wifi.png"/>
      </view>

      <view className="router-con">
        3） 关闭5G优选/多频合一，保存设置即可。
      </view>
      <view>
        <Image className="router-img" mode="widthFix" src="https://admin.u-home-safe.com/close.png"/>
      </view>

      <view className="router-remark">
        注：关闭5G优选不会影响家庭网速，由于Wi-Fi名称已变更，所有连接该无线路由器的设备都需要重新连网，如果未对密码发生变更则依然为原密码。
      </view>

    </view>
  )
}

export default Setrouter;
