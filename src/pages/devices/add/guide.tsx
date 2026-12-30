import {View, Text, Image} from "@tarojs/components"
import {memo} from "react";
import Layout from "./layout"
import guide2 from "../../../../src/assets/guide2.png"

interface IProps {
  active: boolean;
  data: IGuide,
  onNext: () => void;
}

const Guide = ({data, onNext}: IProps) => {
  return (
    <Layout btnText="下一步" onBtnClick={onNext}>
      <View className="guide">
        <View style="height:40px">
            款式的具体操作以客服说明为准
        </View>
        <View className="guide-descP">
          <View style=" width: 200px;height: 200px;">
            <Image className="guide-img" src={data && data.icon}/>
          </View>
          <View className="guide-desc">
            <view>常规系列：短按门轴处设置键，语音提示输入管理员密码123456，#号确认，按6设备进入配网模式</view>
          </View>
        </View>

        <View className="guide-descPd">
          <View style=" width: 200px;height: 200px;">
            <Image className="guide-img" src={guide2}/>
          </View>
          <View className="guide-desc">
            <view>炫彩系列：按22+(短按)门轴处设置键，键盘灯持续闪烁后，设备开始配网</view>
          </View>
        </View>

        {/*<View className="guide-desc">*/}
        {/*  <view></view>*/}
        {/*</View>*/}

      </View>
    </Layout>
  )
}

export default memo<IProps>(Guide);
