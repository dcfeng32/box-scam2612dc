import {Swiper, ScrollView, SwiperItem} from "@tarojs/components";
import Taro from "@tarojs/taro";
import {useCallback, useEffect, useState} from "react";
import './packrecord.less';
import Packf from "./packf/packf";
import Pack from "./pack/pack";


const Packrecord = () => {
  let [url, setUrl] = useState(wx.getStorageSync("serUrl"));
  let [userOrderT, setUserOrderT] = useState([]);
  let [userOrderF, setUserOrderF] = useState([]);
  const [currentIndex, setcurrentIndex] = useState(0);


  // 订单使用详情
  const handleClick = useCallback((pack: IDpack) => {
    console.log("click order id:", pack);
    wx.navigateTo({
      url: './packdetail/packdetail?id=' + pack.id + "&name=" + pack.packName + "&order=" + pack.packOrder
    })
  }, []);


  // 切换swiper-item触发bindchange事件
  function pagechange(e) {
    if ("touch" === e.detail.source) {
      let currentPageIndex = currentIndex;
      currentPageIndex = (currentPageIndex + 1) % 2;
      // 拿到当前索引并动态改变
      setcurrentIndex(currentPageIndex);
    }
  }

  function titleClick(e) {
    setcurrentIndex(e.currentTarget.dataset.idx)
  }

  // 初始化订单列表
  useEffect(() => {
    Taro.request({
      url: url + '/userOrder/userOrderQuery',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        userId: wx.getStorageSync("unionId"),
        orderValue: 0
      },
      success(resq) {
        console.log("userOrderQuery res:", resq);
        setUserOrderT(resq.data);
      },
      fail(resq) {
        console.log("userOrderQuery fail res:", resq);
      }
    })
  }, []);

  useEffect(() => {
    Taro.request({
      url: url + '/userOrder/userOrderQuery',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        userId: wx.getStorageSync("unionId"),
        orderValue: 1
      },
      success(resq) {
        console.log("userOrderQuery res:", resq);
        setUserOrderF(resq.data);
      },
      fail(resq) {
        console.log("userOrderQuery fail res:", resq);
      }
    })
  }, []);


  // 新增：退款处理
  const handleRefund = useCallback((pack: IDpack) => {
    // 方式二：弹确认框后再调接口 {data.packOrder.substring(13, 31).replace("-", "").toUpperCase().replace("-", "")}
    Taro.showModal({
      title: '申请退款',
      content: `确认取消订单「${pack.packOrder.substring(13, 31).replace("-", "").toUpperCase().replace("-", "")}」发起退款申请吗？申通后订单失效，审核通过后将原路退回;已成功下发并消耗的额度，因第三方通信资源已结算不予退款。退款审核时效为1至3个工作日。`,
      success: (res) => {
        if (res.confirm) {
          wx.showToast({
            title: '已收到您的申请，请耐心等待审核；如需催审可联系购买平台的客服哦',
            icon: 'none',
            duration: 3000
          })
        }
      }
    })
  }, []);


  return (
    <view className="info">
      <view>
        <view class='navBox'>
          <view class='titleBox' onClick={titleClick} data-idx={0} style="width: 200rpx;">
            <text class={0 == currentIndex ? 'fontColorBox' : ''}>有效订单</text>
          </view>
          <view class='titleBox' onClick={titleClick} data-idx={1} style="width: 200rpx;">
            <text class={1 == currentIndex ? 'fontColorBox1' : ''}>失效订单</text>
          </view>
        </view>

        <Swiper class='swiperTtemBox' onChange={pagechange} current={currentIndex}>
          <SwiperItem class='swiperTtemBox' scroll-y="true"
                      style="overflow: scroll;height: 100%;-webkit-overflow-scrolling: touch;">
            <ScrollView scroll-y style='height:100%;'>
              {
                userOrderT.length > 0 ? (
                  userOrderT.map((pack) => {
                      return <Pack
                        key={pack.id}
                        data={pack}
                        onClick={handleClick}
                        onRefund={handleRefund}   // ✅ 新增
                      />
                    }
                  )
                ) : (
                  <view style="font-size: 32rpx;text-align: center;margin-top: 300rpx;">
                    无订单
                  </view>
                )
              }
              <view style="height: 250rpx;background-color: #ffffff;"></view>
            </ScrollView>
          </SwiperItem>


          <SwiperItem class='swiperTtemBox'>
            <ScrollView scroll-y style='height:100%;'>
              {
                userOrderF.length > 0 ? (
                  userOrderF.map((post) => {
                      return <Packf data={post} onClick={handleClick}/>
                    }
                  )
                ) : (
                  <view style="font-size: 32rpx;text-align: center;margin-top: 300rpx;">
                    无订单
                  </view>
                )
              }
              <view style="height: 250rpx;background-color: #ffffff;"></view>
            </ScrollView>
          </SwiperItem>
        </Swiper>
      </view>
    </view>
  )
}

export default Packrecord;
