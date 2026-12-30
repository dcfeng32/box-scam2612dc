import d15 from "@/pages/device-detail/images/d15.png"
import Taro from "@tarojs/taro";
import ag from "@/pages/device-detail/images/ag.png"
import ag0 from "@/pages/device-detail/images/ag0.png"
import {useState, useEffect} from "react";
import {Image} from "@tarojs/components";
import deel30 from "@/pages/device-detail/images/del30.png";
import './smpack.less';

// 短信购买包页面
const Smpack = () => {

  let [url, setUrl] = useState(wx.getStorageSync("serUrl"));
  let [productId, setProductId] = useState(1);

  // 订单号 价格
  let [packNum, setPackNum] = useState("YHZNSM2023DX1");
  let [price, setPrice] = useState(89);
  let [order, setOrder] = useState(false);
  const [checked, setChecked] = useState(false);

  const toggleAgree = () => {
    setChecked(prev => !prev)
  }

  function previewImage1() {
    wx.previewImage({
      urls: ["https://admin.u-home-safe.com/images/paysucc.png"]
    })
  }

  function hideShowRemote() {
    setOrder(false);
  }

  function hideShowGoIndex() {
    setOrder(false);
    // 跳转tab
    Taro.switchTab({url: "/pages/devices/index"})
  }


  function goserverPro() {
    Taro.navigateTo({url: `/pages/index-me/package/serverpro/serverpro`})
  }

  function setProductIdFun2() {
    setProductId(2);
    setPackNum("YHZNSM2023DX2");
    setPrice(2099);
    // setPrice(1);
  }

  function setProductIdFun1() {
    setProductId(1)
    setPackNum("YHZNSM2023DX1");
    setPrice(89);
  }

  useEffect(() => {
    console.log("productId:", productId)
    if (productId == 1) {
      setPrice(89)
    } else {
      setPrice(2099)
      // setPrice(1)
    }
  }, [productId])


  function twoPayOk() {
    if (!checked) {
      wx.showToast({
        title: '请勾选服务协议',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    Taro.showModal({
      title: '提示',
      content: 'WiFi款式升级短信电话提示功能，按提示的次数付费，未使用的审核通过后原路退回;已成功下发并消耗的额度，因第三方通信资源已结算不予退款请知晓',
      confirmText: '继续支付',
      confirmColor: '#69f802',
      success: (res) => {
        if (res.confirm) {
          isLogin();
        } else {
        }
      }
    })
  }

  // 先判断登录，获取参数后再拉起支付
  function isLogin() {
    // 先判断是否存在userid，mini openID,不存在的话提示用户先登录，存在的情况拉取支付
    var openId = wx.getStorageSync('openId');
    console.log("wxpay cache openId:", openId);
    if (openId == '' || openId == null) {
      wx.login({
        success(rest) {
          console.log("mini getCode:", rest);
          if (rest.code) {
            //发起网络请求
            wx.request({
              url: url + '/wx/miniOnLogin',
              method: 'POST',
              data: {
                code: rest.code,
                manufacturer: 'audi',
                nickName: "",
                avatar: "",
              },
              header: {
                'content-type': 'application/json; charset=UTF-8'
              },
              success(resy) {
                console.log("miniOnLogin succ resy:", resy);
                wx.setStorageSync('unionId', resy.data[1]);
                wx.setStorageSync('openId', resy.data[0]);
                // await拿到结果再执行后续函数
                wxpyGetPayId();
              },
              fail(resy) {
                Taro.showToast({
                  title: 'get openid faily',
                  icon: 'none',
                });
                console.log("onLogin resy:", resy);
                return '';
              }
            })
          } else {
            Taro.showToast({
              title: 'get code faily',
              icon: 'none',
            });
          }
        },
        fail(rest) {
          Taro.showToast({
            title: 'res code fail',
            icon: 'none',
          });
          console.log("wx.login fail:", rest);
          return;
        }
      })
    } else {
      // 已存在登录的情况
      wxpyGetPayId();
    }
  }

  function wxpyGetPayId() {
    console.log("click");
    // 先下单生成订单数据，再支付
    Taro.request({
      url: url + '/wxpay/jsapiWxPayIdc',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        price: price,
        unionId: wx.getStorageSync("unionId"),
        productTitle: packNum
      },
      success(res) {
        let payid = res.data[0];
        console.log("jsapiWxPayId res:", payid);
        // console.log("jsapiWxPayId res:", res.data[1]);
        let datum = res.data[2];
        console.log("jsapiWxPayId outTradeNo res:", datum);
        console.log("jsapiWxPayId price:", price);
        // 后台生成预支付订单后，返回微信与支付订单id，获取签名值 再拉起支付页面，客户端时间可能没同步网络不能使用
        let timestamp = res.data[1];
        var radStr = "";
        for (var i = 0; i < 32; i++) {
          radStr = Math.floor(Math.random() * 10) + radStr;
        }
        Taro.request({
          url: url + '/wxpay/wxSignc',
          method: 'POST',
          header: {
            'content-type': 'application/json; charset=UTF-8'
          },
          data: {
            payid: payid,
            timestamp: timestamp,
            radStr: radStr,
          },
          success(rest) {
            console.log("sign str:", "wxadf3b4e571449afc\n" + timestamp + "\n" + radStr + "\nprepay_id=" + payid + "\n")
            console.log("wxSign res:", rest);
            wx.requestPayment({
              timeStamp: timestamp + '',
              nonceStr: radStr,
              package: "prepay_id=" + payid,
              signType: "RSA",
              paySign: rest.data,
              success(resu) {
                console.log("requestPayment res:", resu);
                setOrder(true);
                // 支付成功再次通知后台处理订单业务  仅仅由支付回调更新
              },
              fail(resu) {
                Taro.showToast({
                  title: '订购失败',
                  icon: 'none',
                });
                console.log("requestPayment fail res:", resu)
              }
            })
          },
          fail(rest) {
            console.log("wxSign res:", rest);
          }
        })
      },
      fail(res) {
        console.log("jsapiWxPayId fail res:", res)
      }
    });

  }


  return (
    <view className="info">
      <view
        style="margin: 10rpx 20rpx;padding: 15rpx 10rpx 0 10rpx;font-size: 32rpx;color: rgb(180, 180, 180)">提示：本产品预付费提醒额度包，按实际成功发送的短信、语音提醒扣减额度哦
      </view>
      {
        productId < 2 ? (
          <view style="margin: 10rpx 20rpx;border-radius:8rpx;padding: 15rpx 10rpx;">
            <view onClick={setProductIdFun1}
                  style="border:1px solid #3595fe;border-radius:30rpx;background-color: rgb(255, 255, 255);display: flex;flex-direction: row;justify-content: space-between;margin-top: 15rpx;">
              <view style="padding: 30rpx 20rpx 30rpx 40rpx;">
                <view style="font-size: 32rpx;">10次短信提醒有效7天</view>
                <view style="text-decoration:  line-through;font-size: 20rpx;margin-top: 45rpx;">￥0.99</view>
                <view style="margin-top: 20rpx;">￥
                  <text style="font-size: 32rpx;font-weight: 600;">0.89</text>
                </view>
              </view>
              <view style="line-height: 240rpx;margin-right: 40rpx;color:red">
                优惠10%
              </view>
            </view>

            <view onClick={setProductIdFun2}
                  style="border:1px solid #ffffff;border-radius:30rpx;background-color: rgb(255, 255, 255);display: flex;flex-direction: row;justify-content: space-between;margin-top: 20rpx;">
              <view style="padding: 30rpx 20rpx 30rpx 40rpx;">
                <view style="font-size: 32rpx;">300次短信提醒有效365天</view>
                <view style="text-decoration:  line-through;font-size: 20rpx;margin-top: 45rpx;">￥29.99</view>
                <view style="margin-top: 20rpx;">￥
                  <text style="font-size: 32rpx;font-weight: 600;">20.99</text>
                </view>
              </view>
              <view style="line-height: 240rpx;margin-right: 40rpx;color:red">
                优惠30%
              </view>
            </view>
            <view style="color: rgb(180, 180, 180);font-size: 26rpx;margin-top: 10rpx;margin-left: 30rpx;">
              * 多次购买时间不叠加会累计通知次数
            </view>
          </view>
        ) : (
          <view style="margin: 10rpx 20rpx;border-radius:8rpx;padding: 15rpx 10rpx;">
            <view onClick={setProductIdFun1}
                  style="border:1px solid #ffffff;border-radius:30rpx;background-color: rgb(255, 255, 255);display: flex;flex-direction: row;justify-content: space-between;margin-top: 15rpx;">
              <view style="padding: 30rpx 20rpx 30rpx 40rpx;">
                <view style="font-size: 32rpx;">10次短信提醒有效7天</view>
                <view style="text-decoration:  line-through;font-size: 20rpx;margin-top: 45rpx;">￥0.99</view>
                <view style="margin-top: 20rpx;">￥
                  <text style="font-size: 32rpx;font-weight: 600;">0.89</text>
                </view>
              </view>
              <view style="line-height: 240rpx;margin-right: 40rpx;color:red">
                优惠10%
              </view>
            </view>
            <view onClick={setProductIdFun2}
                  style="border:1px solid #3595fe;border-radius:30rpx;background-color: rgb(255, 255, 255);display: flex;flex-direction: row;justify-content: space-between;margin-top: 20rpx;">
              <view style="padding: 30rpx 20rpx 30rpx 40rpx;">
                <view style="font-size: 32rpx;">300次短信提醒有效365天</view>
                <view style="text-decoration:  line-through;font-size: 20rpx;margin-top: 45rpx;">￥29.99</view>
                <view style="margin-top: 20rpx;">￥
                  <text style="font-size: 32rpx;font-weight: 600;">20.99</text>
                </view>
              </view>
              <view style="line-height: 240rpx;margin-right: 40rpx;color:red">
                优惠30%
              </view>
            </view>
            <view style="color: rgb(180, 180, 180);font-size: 26rpx;margin-top: 10rpx;margin-left: 30rpx;">
              * 多次购买时间不叠加会累计通知次数
            </view>
          </view>
        )
      }

      <view style="margin: 50rpx 20rpx;">
        <view style="font-size: 34rpx;font-weight: 600;">
          服务介绍
        </view>
        <view
          style="display: flex;flex-direction: row;border-radius: 20rpx;margin-top: 20rpx;background-color: rgb(255, 255, 255);padding: 50rpx 30rpx;">
          <view style="">
            <image style="width: 120rpx;height: 120rpx;padding-top: 60rpx;" src={d15}></image>
          </view>
          <view style="margin-left: 20rpx;font-size: 32rpx;">
            <text style="font-weight: 600;">自动化设备告警通知</text>
            <text
              style="font-size: 32rpx;">您可以在绑定好的设备-设置里添加电话和短信的通知方式，当您的设备状态变化提醒或告警消息通过WiFi网络上报成功后会通过电话和短信通知您，重要消息不遗漏实时守护您的设备和家庭。
            </text>
          </view>
        </view>
      </view>

      <view onClick={twoPayOk}
            style="margin-top: 130rpx;width: 90%;color: #ffffff;font-size: 26px;align-items: center;text-align: center;background-color:#3595fe;border-radius: 50rpx;margin-left: 5%;padding: 25rpx 0;font-size: 36rpx;">
        确认支付
      </view>

      <view
        style="margin-top: 5rpx;width: 90%;color: #2c2c2c;font-size: 26px;align-items: center;text-align: center;margin-left: 5%;padding: 20rpx 0 40rpx 0;font-size: 22rpx;">
        <image onClick={toggleAgree} style="width: 25rpx;height: 25rpx;margin：0 10rpx" src={checked ? ag : ag0}></image>
        购买前请仔细阅读 <text onClick={goserverPro}>《服务协议》，确认付款后即视为同意本协议。</text>
      </view>

      {/*订购成功的提示*/}
      {
        order ? (
          <view>
            <view className="modal-mask"></view>
            <view className="modal-content">
              <view className="hide-remote" onClick={hideShowRemote}>
                <Image className="hide-remote-img" src={deel30}/>
              </view>
              <view className="model-title">
                订购成功
              </view>
              <view className="model-img">
                <Image onClick={previewImage1} className="model-img-img"
                       src="https://admin.u-home-safe.com/images/paysucc.png"/>
              </view>
              <view className="model-desc">
                按图绑定手机号码即可接收通知
              </view>
              <view className="model-desc">
                可以在我的订单中查看使用详情
              </view>
              <view className="model-button" onClick={hideShowGoIndex}>
                开始绑定号码
              </view>
              <view></view>
            </view>
          </view>
        ) : null
      }

    </view>
  )
}

export default Smpack;
