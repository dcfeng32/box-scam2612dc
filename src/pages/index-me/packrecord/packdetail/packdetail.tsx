import Taro, {useRouter} from "@tarojs/taro";
import {useEffect, useState} from "react";
import './packdetail.less';

const Packdetail = () => {

  const {params} = useRouter<{ id: string; name: string; order: string }>();
  const [orderDetail, setOrderDetail] = useState([]);
  const [name, setName] = useState("");
  const [order, setOrder] = useState("");

  // 套餐使用详情
  useEffect(() => {
    let optionalParams = params.id;
    setName(params.name);
    setOrder(params.order);
    console.log("order id:", optionalParams);
    Taro.request({
      url: 'https://admin.u-home-safe.com/userOrder/detail',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        "id": optionalParams
      },
      success(res) {
        console.log("detail res", res.data);
        setOrderDetail(res.data);
        console.log("orderDetail:", orderDetail.length)
      },
      fail(res) {
        console.log("detail res", res);
      }
    });
  }, []);

  function getTime(time) {
    if (!time) return; //如果time不存在就返回空
    let date = new Date(time);
    let year = date.getFullYear();
    let month = date.getMonth() + 1;
    let day = date.getDate();
    let hour = date.getHours();
    let minute = date.getMinutes();
    let second = date.getSeconds();
    month = month > 9 ? month : "0" + month;
    day = day > 9 ? day : "0" + day;
    hour = hour > 9 ? hour : "0" + hour;
    minute = minute > 9 ? minute : "0" + minute;
    second = second > 9 ? second : "0" + second;
    return year + "-" + month + "-" + day + " " + hour + ":" + minute + ":" + second;
  }

  return (
    <view className="info">
      <view>
        <view style="font-size: 34rpx;font-weight: 600;padding: 30rpx;">
          <view style="margin-top: 10px;"> {name}</view>
          <view
            style="font-size: 26rpx;font-weight: 500;margin-top: 10rpx;"> No.{order.substring(13, 31).replace("-", "").toUpperCase().replace("-", "")}</view>
        </view>
        {
          orderDetail.length > 0 ? (
            orderDetail.map((post, index) => {
              return (
                <view>
                  <view
                    style="background-color: #ffffff;margin-top: 10px;font-size: 26rpx;padding: 10rpx 30px;border-radius:8rpx;">
                    <view style="display: flex;flex-direction: row;">
                      <view style="width: 50%;">id: {index + 1}</view>
                      <view style="width: 50%;">剩余次数: {post.residueCount}</view>
                    </view>
                    <view style="display: flex;flex-direction: row;">
                      <view style="width: 50%;">名称: {post.deviceName}</view>
                      <view style="width: 50%;">mac: {post.deviceMac}</view>
                    </view>
                    <view style="display: flex;flex-direction: row;">
                      <view style="width: 50%;">类型: {post.type === "sm" ? ("短信提醒") : ("语音呼叫")}</view>
                      <view style="width: 50%;">号码: {post.phone}</view>
                    </view>
                    <view style="display: flex;flex-direction: row;">
                      <view>推送内容: {post.deviceMessage}</view>
                    </view>
                    <view style="display: flex;flex-direction: row;">
                      <view>推送结果: {
                        post.result == "succ" ? ("成功") : ("失败" + post.result)
                      }
                      </view>
                    </view>
                    <view style="display: flex;flex-direction: row;">

                      <view>时间: {getTime(post.cTime)}</view>
                    </view>
                    {/*<view style="height: 1px;width: 110%;background-color: #f8f8f8;margin-top: 8px;margin-left: -5%;"></view>*/}
                  </view>
                </view>
              )
            })
          ) : (
            <view style="padding: 10rpx 30px;">无信息</view>
          )
        }
      </view>
      <view style="height: 20rpx;width: 100%;">
      </view>
    </view>
  )
}

export default Packdetail;
