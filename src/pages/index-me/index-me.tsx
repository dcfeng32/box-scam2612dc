import m10 from "@/pages/device-detail/images/m10.png";
import m11 from "@/pages/device-detail/images/m11.png";
import m12 from "@/pages/device-detail/images/m12.png";
import m13 from "@/pages/device-detail/images/m13.png";
import me3 from "@/pages/device-detail/images/me3.png";
import m14 from "@/pages/device-detail/images/m14.png";
import right from "@/pages/device-detail/images/right.png";
import Taro, {useRouter} from "@tarojs/taro";
import './index-me.less';
import {useEffect} from "react";

// 设备信息界面
const IndexMe = () => {

  const {params} = useRouter<{ id: string}>();

  useEffect(() => {
    if (params.id == '999'){
      Taro.navigateTo({url: `/pages/index-me/package/package`})
    }
  }, []);

  function goPackage() {
    Taro.navigateTo({url: `/pages/index-me/package/package`})
  }

  function goPackrecord() {
    Taro.navigateTo({url: `/pages/index-me/packrecord/packrecord`})
  }


  function goCallus() {
    Taro.navigateTo({url: `/pages/index-me/callmus/callmus`})
  }

  function question() {
    Taro.navigateTo({url: `/pages/index-me/question/question`})
  }

  function messset() {
    Taro.navigateTo({url: `/pages/index-me/messset/messset`})
  }

  return (
    <view className="info">
      <view style="background-color: #3595fe;height: 220rpx;display: flex;flex-direction: row;">
        <view>
          <image src={me3} style="width: 100rpx;height:100rpx; margin-top: 60rpx;margin-left: 50rpx;"></image>
        </view>
        <view
          style="height: 220rpx;line-height: 220rpx;align-items: center;font-size: 34rpx;margin-left: 30rpx;color: white;">
          微信用户
        </view>
      </view>

      <view className="info1">
        <view className="info2" onClick={goPackage}>
          <view className="info3">
            <view>
              <image className="info4" src={m14}></image>
            </view>
            <view className="info5">
              精选服务
            </view>
          </view>
          <view>
            <image className="info6" src={right}></image>
          </view>
        </view>
        <view className="line"></view>

        <view className="info2" onClick={goPackrecord}>
          <view className="info3">
            <view>
              <image className="info4" src={m13}></image>
            </view>
            <view className="info5">
              我的订单
            </view>
          </view>
          <view>
            <image className="info6" src={right}></image>
          </view>
        </view>
        <view className="line"></view>

        {/*<view className="info2" onClick={messset}>*/}
        {/*  <view className="info3">*/}
        {/*    <view>*/}
        {/*      <image className="info4" src={m12}></image>*/}
        {/*    </view>*/}
        {/*    <view className="info5">*/}
        {/*      消息设置*/}
        {/*    </view>*/}
        {/*  </view>*/}
        {/*  <view>*/}
        {/*    <image className="info6" src={right}></image>*/}
        {/*  </view>*/}
        {/*</view>*/}
        {/*<view className="line"></view>*/}

        <view className="info2" onClick={question}>
          <view className="info3">
            <view>
              <image className="info4" src={m11}></image>
            </view>
            <view className="info5">
              常见问题
            </view>
          </view>
          <view>
            <image className="info6" src={right}></image>
          </view>
        </view>
        <view className="line"></view>

        <view className="info2" onClick={messset}>
          <view className="info3">
            <view>
              <image className="info4" src={m12}></image>
            </view>
            <view className="info5">
              操作说明
            </view>
          </view>
          <view>
            <image className="info6" src={right}></image>
          </view>
        </view>
        <view className="line"></view>
        <view className="info2" onClick={goCallus}>
          <view className="info3">
            <view>
              <image className="info4" src={m10}></image>
            </view>
            <view className="info5">
              联系我们
            </view>
          </view>
          <view>
            <image className="info6" src={right}></image>
          </view>
        </view>
        <view className="line"></view>
        <view style="height: 20px;background-color: rgb(255, 255, 255);"></view>
      </view>

      <view className="edition">
        HUPAISAFEBOX v1.0.1193
      </view>

    </view>
  )
}

export default IndexMe;
