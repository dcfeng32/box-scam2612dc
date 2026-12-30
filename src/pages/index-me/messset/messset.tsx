import {Video} from "@tarojs/components";
// import miniqr from "@/pages/device-detail/images/miniqr.jpg";
import './messset.less';

// 设备信息界面
const Messset = () => {

  return (
    <view className="info">
      <view style="height: 2rpx"></view>
      <view style="margin: 30rpx 0rpx;background-color: rgb(255, 255, 255);border-radius: 10rpx;padding: 20rpx 30rpx;">
        <view style="font-size: 34rpx;font-weight: 550;margin: 20rpx 0;">
          蓝牙WiFi款说明书
        </view>
        <view style="font-size: 30rpx;margin-top: 30rpx;line-height: 50rpx;">
          <view> 1.打开微信扫描二维码，添加设备，授权登录</view>
          <view style="text-align: center;margin: 20rpx auto;">
            {/*<image style="height: 200rpx;width: 200rpx;" src={miniqr}></image>*/}
          </view>
          <view style="margin-top: 30rpx;">2.操作保险箱进入配网模式</view>
          <view>
            <text decode="true"> &ensp;&ensp;&ensp;&ensp;短按（1秒）门轴处的设置键，输入管理员密码123456，#确认，按6进入配网模式。
            </text>
          </view>
          <view style="margin-top: 30rpx;">
            3.绑定成功
          </view>
          <view>
            <text decode="true"> &ensp;&ensp;&ensp;&ensp;指纹密码解锁设备、触发报警，微信公众号‘保险箱智控’能收到信息。
            </text>
          </view>
          <view>
            <text decode="true"> &ensp;&ensp;&ensp;&ensp; 远程控制设备按00#，手机接收远程申请信息后，点击同意即可开箱。
            </text>
          </view>
          <view style="margin-top: 30rpx;">4.注意事项</view>
          <view>
            <text decode="true"> &ensp;&ensp;&ensp;&ensp;连接时需要打开手机定位、蓝牙。</text>
          </view>
          <view>
            <text decode="true"> &ensp;&ensp;&ensp;&ensp; 请使用2.4GHzWiFi，_5G WiFi名字配置不上。</text>
          </view>
          <view>
            <text decode="true"> &ensp;&ensp;&ensp;&ensp; 保险箱放在路由器旁边连接，远距离可能会导致信号不佳。</text>
          </view>
        </view>
      </view>
      <view style="margin: 60rpx 0;height: 2rpx">
      </view>
    </view>
  )
}

export default Messset;
