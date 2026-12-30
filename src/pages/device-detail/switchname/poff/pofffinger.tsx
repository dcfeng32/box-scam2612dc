import {useCallback} from "react";
import {Image, View} from "@tarojs/components";
import upda from "@/pages/device-detail/images/upda.png";

interface IProps {
  data: IDpack;
  imgs: string;
  onClick: (data: IDpack) => void;
}

const Pofffinger = ({data, imgs, onClick}: IProps) => {
  console.log("-----------", imgs)
  const handleClick = useCallback(() => {
    onClick(data);
  }, [data, onClick]);
  let type = "";
  if (data.type == "psw") {
    type = "ID:"
  }
  if (data.type == "finger") {
    type = "ID:"
  }
  if (data.type == "face") {
    type = "ID:"
  }
  if (data.type == "palm") {
    type = "ID:"
  }
  return (
    <View key={data.id}
          style="background-color: #ffffff;display: flex;flex-direction: row;justify-content: space-between;
          margin: 5px 20rpx;padding: 25rpx 30rpx;border-radius: 10rpx;">
      <view style="display: flex;flex-direction: row;">
        <view><Image style="width: 50rpx;height: 50rpx;margin-top: 5rpx;" src={imgs}/></view>
        <view style="height: 60rpx;line-height: 60rpx;margin-left: 20rpx;">{type}{data.num}</view>
        <view style="height: 60rpx;line-height: 60rpx;margin-left: 20rpx;">{data.name}</view>
      </view>
      <view data-id={data.id} onClick={handleClick}>
        <image style="width: 50rpx;height: 50rpx;margin-top: 5rpx;" src={upda}/>
      </view>
    </View>
  )
}

export default Pofffinger;
