import {useCallback} from "react";
import './pack.less';
// eslint-disable-next-line import/first
import right from "@/pages/device-detail/images/right.png";

interface IProps {
  data: IDpack;
  onClick: (data: IDpack) => void;
  onRefund?: (data: IDpack) => void;   // 新增退款回调
}

const Pack = ({data, onClick, onRefund}: IProps) => {
  const handleClick = useCallback(() => {
    onClick(data);
  }, [data, onClick]);

  // 退款按钮：阻止冒泡，避免触发外层跳转详情
  const handleRefund = useCallback((e: any) => {
    e.stopPropagation();
    onRefund?.(data);
  }, [data, onRefund]);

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
        <view style="color: rgb(110, 110, 110);">剩余提醒:</view>
        <view>{data.valueCount}次</view>
      </view>
      <view
        style="background-color: rgb(255, 255, 255);display: flex;flex-direction: row;justify-content: space-between;padding: 10rpx 30rpx;">
        <view style="color: rgb(110, 110, 110);">有效时间:</view>
        <view>{data.valueDay + 1}天</view>
      </view>
      <view
        style="background-color: rgb(255, 255, 255);display: flex;flex-direction: row;justify-content: space-between;padding: 10rpx 30rpx;">
        <view style="color: rgb(110, 110, 110);">订单状态:</view>
        <view>生效中</view>
      </view>

      {/*<view style="background-color: rgb(255, 255, 255);height: 100rpx;padding: 0 30rpx;">*/}
      {/*  <view*/}
      {/*    style="font-size: 32rpx;font-weight: 600;text-align: right;line-height: 100rpx;">付款:(CNY)￥{data.packContent}*/}
      {/*  </view>*/}
      {/*</view>*/}

      {/*<view*/}
      {/*  style="background-color: rgb(255, 255, 255);padding: 0 30rpx 20rpx;display: flex;flex-direction: row;justify-content: flex-end;">*/}
      {/*  <view onClick={handleRefund} style="padding: 12rpx 32rpx;border: 1rpx solid rgb(230, 100, 60);color: rgb(230, 100, 60);border-radius: 8rpx;font-size: 26rpx;line-height: 1;">*/}
      {/*    申请退款*/}
      {/*  </view>*/}
      {/*</view>*/}

      <view
        style="background-color: rgb(255, 255, 255);height: 100rpx;padding: 0 30rpx;display: flex;flex-direction: row;justify-content: space-between;align-items: center;"
      >
        <view style="font-size: 32rpx;font-weight: 600;">
          付款:(CNY)￥{data.packContent}
        </view>
        <view
          onClick={handleRefund}
          style="padding: 12rpx 32rpx;border: 1rpx solid rgb(230, 100, 60);color: rgb(230, 100, 60);border-radius: 8rpx;font-size: 26rpx;line-height: 1;"
        >
          申请退款
        </view>
      </view>

      <view style="background-color: rgb(212, 212, 212);height: 2rpx;">
      </view>
    </view>
  )
}

export default Pack;
