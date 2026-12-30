import {memo} from "react";
import {View, Image} from "@tarojs/components";
import Layout from "./layout";
// eslint-disable-next-line import/first
import zd1 from "@/pages/device-detail/images/zd1.png";
import passwordIcon from './images/no_device_icon_password.png';
import wifiIcon from './images/no_device_icon_wifi.png';
import router from './images/router.png';
import oka from './images/oka.png';

import './index.less';


interface IProps {
  active: boolean;
  onRetry: () => void;
  ssid: string;
  psws: string;
}

const tips = [
  {
    text: '配置失败ssid: psw: ' + wx.getStorageSync("psw") + '    请确保WiFi密码正确；请把保险箱放在路由器旁边配置，确保信号稳定',
    icon: passwordIcon
  },
  {text: '此设备不支持WiFi名称含图标，路由器的5GHz信号，请确定WiFi频段', icon: wifiIcon},
  {text: '确认路由器没有隐藏WiFi名称；不会拦截/限制新设备的连接', icon: router},
  // {text: '点击右上角 ... 请选择‘重新进入小程序’，尝试再次添加', icon: nodeviceIcon},
]

const NotFound = ({onRetry, ssid, psws}: IProps) => (
  <Layout btnText="重新发现" onBtnClick={onRetry}>
    <View className="tip">
      <Image src={passwordIcon} className="tip-icon"/>
      <view className="tip-text">
        {wx.getStorageSync("conn") == "搜索设备I" ? wx.getStorageSync("conn") + "失败，未发现启动的设备" + wx.getStorageSync('sble') : wx.getStorageSync("conn") + "失败"}
        {
          wx.getStorageSync("conn") == "搜索设备II" ? (
            <view style="margin-top: 10px;">[S: {ssid}]</view>
          ) : (
            <view>
            </view>
          )
        }
        {
          wx.getStorageSync("conn") == "连接设备成功，连接路由" ? (
            <view style="margin-top: 5px;">[S: {ssid}, P: {psws}]</view>
          ) : (
            <view>
            </view>
          )
        }
      </view>
    </View>

    <View className="tip">
      <Image src={oka} className="tip-icon"/>
      <view className="tip-text">
        {
          wx.getStorageSync("conn") == "搜索设备I" ? (
            <view>
              <text style="font-weight: 600;">尝试解决：</text>
              取出柜子电池后触摸指纹或密码，然后装好电池；手机【重新小程序】再次连接
            </view>
          ) : (
            <view>
            </view>
          )
        }

        {
          wx.getStorageSync("conn") == "搜索设备II" ? (
            <view>
              {/*<view>请检查WiFi名称，WiFi名称不支持图标,含有图标请修改名称后重试</view>*/}
              {/*<view style="margin-top: 10px;">请点击手机右上角【···】，选择【重新进入小程序】后再次添加设备</view>*/}
              <view>
                <text style="font-weight: 600;">解决方法：</text>
                请点击右上角【···】，选择【重新进入小程序】后再添加设备
              </view>
              {/*<Image src={zd1} style="width: 300px;height: 151px;margin-top: 10px;margin-left: -20px;"/>*/}
            </view>
          ) : (
            <view>
            </view>
          )
        }
        {
          wx.getStorageSync("conn") == "搜索成功，连接设备I" ? (
            <view>
              <text style="font-weight: 600;">解决方法：</text>
              请取出柜子的电池，重新装好后再次连接
            </view>
          ) : (
            <view>
            </view>
          )
        }
        {
          wx.getStorageSync("conn") == "搜索成功，连接设备II" ? (
            <view>
              <text style="font-weight: 600;">解决方法：</text>
              请取出柜子的电池，重新装好后再次连接
            </view>
          ) : (
            <view>
            </view>
          )
        }
        {
          wx.getStorageSync("conn") == "搜索成功，连接设备III" ? (
            <view>
              <text style="font-weight: 600;">解决方法：</text>
              请取出柜子的电池，重新装好后再次连接
            </view>
          ) : (
            <view>
            </view>
          )
        }
        {
          wx.getStorageSync("conn") == "连接设备成功，连接路由" ? (
            <view>
              <view>
                <text style="font-weight: 600;">解决方法：</text>
              </view>
              <view style="margin-top: 5px;">请勿使用 XX_5G WiFi名称</view>
              <view style="margin-top: 5px;">请检查WiFi密码后重试</view>
            </view>
          ) : (
            <view>
            </view>
          )
        }
      </view>
    </View>
  </Layout>
)

export default memo<IProps>(NotFound);

