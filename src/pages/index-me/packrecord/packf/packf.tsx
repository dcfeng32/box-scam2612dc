import {useCallback} from "react";
import './packf.less';
import right from "@/pages/device-detail/images/right.png";

interface IProps {
  data: IDpack;
  onClick: (data: IDpack) => void;
}

const Packf = ({data, onClick}: IProps) => {
  const handleClick = useCallback(() => {
    onClick(data);
  }, [data, onClick]);
  return (
    <view style="border-radius:8rpx;padding: 15rpx 30rpx;" onClick={handleClick}>
      <view
        style="background-color: rgb(255, 255, 255);display: flex;flex-direction: row;justify-content: space-between;padding: 0rpx 30rpx 0rpx 25rpx;font-size: 32rpx;height: 90rpx; border:2px solid rgb(255, 255, 255);">
        <view style="height: 90rpx;line-height: 90rpx;">{data.packName}</view>
        <view
          style="color: rgb(0, 0, 0);height: 90rpx;line-height: 90rpx;display: flex;flex-direction: row;">
          <view>详情</view>
          <image style="width: 20rpx;height: 26rpx;padding-top: 33rpx;padding-left: 20rpx;"
                 src={right}></image>
        </view>
      </view>
      <view
        style="background-color: rgb(255, 255, 255);display: flex;flex-direction: row;justify-content: space-between;padding: 10rpx 30rpx;">
        <view style="color: rgb(110, 110, 110);">订单编号:</view>
        <view>{data.packOrder.substring(13, 31).replace("-", "").toUpperCase().replace("-", "")}</view>
      </view>
      <view
        style="background-color: rgb(255, 255, 255);display: flex;flex-direction: row;justify-content: space-between;padding: 10rpx 30rpx;">
        <view style="color: rgb(110, 110, 110);">订单生成时间:</view>
        <view>{data.cTime}</view>
      </view>
      <view
        style="background-color: rgb(255, 255, 255);display: flex;flex-direction: row;justify-content: space-between;padding: 10rpx 30rpx;">
        <view style="color: rgb(110, 110, 110);">服务到期时间:</view>
        <view>{data.mTime}</view>
      </view>
      <view
        style="background-color: rgb(255, 255, 255);display: flex;flex-direction: row;justify-content: space-between;padding: 10rpx 30rpx;">
        <view style="color: rgb(110, 110, 110);">订单状态:</view>
        <view>已失效</view>
      </view>
      <view style="background-color: rgb(255, 255, 255);height: 100rpx;padding: 0 30rpx;">
        <view
          style="font-size: 32rpx;font-weight: 600;text-align: right;line-height: 100rpx;">付款:(CNY)￥{data.packContent}
        </view>
      </view>
      <view style="background-color: rgb(212, 212, 212);height: 2rpx;">
      </view>
    </view>
  )
}

export default Packf;
