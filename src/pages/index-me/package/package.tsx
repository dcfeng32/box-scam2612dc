
import sm from "@/pages/device-detail/images/sm.png"
import p from "@/pages/device-detail/images/p.png"
import right from "@/pages/device-detail/images/right.png"
import Taro from "@tarojs/taro";
import './package.less';

// 设备信息界面
const Package = () => {

  function goPhonePack(){
    Taro.navigateTo({url: `/pages/index-me/package/phonepack/phonepack`})
  }
  function  goSmPack(){
    Taro.navigateTo({url: `/pages/index-me/package/smpack/smpack`})
  }

  return (
    <view className="info">
      <view className="pa0"></view>
      <view className="pa1" onClick={goSmPack}>
        <view className="pa2">
          <image className="pa3" src={sm}></image>
          <view className="pa4">
            短信通知
          </view>
        </view>
        <view className="pa5">
          <view className="pa6">
            New
          </view>
          <image className="pa7" src={right}></image>
        </view>
      </view>

      <view className="pa1" onClick={goPhonePack}>
        <view className="pa2">
          <image className="pa3" src={p}></image>
          <view className="pa4">
            电话通知
          </view>
        </view>
        <view className="pa5">
          <view className="pa6">
            New
          </view>
          <image className="pa7" src={right}></image>
        </view>
      </view>

    </view>
  )
}

export default Package;
