import './share-receive.less';
import Taro, {useRouter} from "@tarojs/taro";
import {useCallback, useEffect, useState} from "react";
import {getToken, useAuth} from "@/models/auth";
import {Image} from "@tarojs/components";
import noValue from "@/pages/device-detail/images/noValue.png";
import appConfig from "@/config/template_ext.json";
import * as MD5 from 'js-md5';

const Sharereceive = () => {

  const routerInfo = useRouter<{}>();
  console.log("params：", routerInfo.params.mac);
  console.log("params：", routerInfo.params.time);
  console.log("params：", routerInfo.params.unionId);
  console.log("params：", routerInfo.params.deviceName);
  console.log("params：", routerInfo.params.msgId);

  const {data: auth} = useAuth();
  const [msgStatus, setMsgStatus] = useState("false");

  function shareStatus() {
    Taro.request({
      url: 'https://admin.u-home-safe.com/wx/queryMsgStatus',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        msgId: routerInfo.params.msgId
      },
      success(res) {
        console.log("share msgId status：", res.data);
        if (res.data.deleted == 1) {  // 已处理
          setMsgStatus("true")
        } else {   // 待处理
          setMsgStatus("false")
        }
      }
    });
  }

  // 先判断链接是否有效
  useEffect(() => {
    shareStatus();
  }, []);

  // 接收授权  判断是否有效，暂时简单处理接收绑定 判断用户是否授权
  const receiveDevice = useCallback(() => {
    console.log("share auth:", wx.getStorageSync('auth'))
    if (wx.getStorageSync('auth') == null || wx.getStorageSync('auth') == 'false' || wx.getStorageSync('auth') == '') {
      Taro.navigateTo({
        url: '/pages/login/index'
      })
    } else {
      // 自己不能点击
      if (routerInfo.params.unionId == wx.getStorageSync('unionId')) {
        Taro.showToast({
          title: "分享自己无效",
          icon: 'none',
          duration: 2000
        });
        return;
      }

      Taro.request({
        url: 'https://admin.u-home-safe.com/wx/userList',
        method: 'POST',
        header: {
          'content-type': 'application/json; charset=UTF-8'
        },
        data: {
          mac: routerInfo.params.mac
        },
        success(res) {
          console.log("userList:", res)
          if (res.data.length < 5) {
            // 请求后台绑定
            Taro.request({
                url: 'https://admin.u-home-safe.com/wx/shareBind',
                method: 'POST',
                header: {
                  'content-type': 'application/json; charset=UTF-8'
                },
                data: {
                  mac: routerInfo.params.mac,
                  unionId: wx.getStorageSync('unionId')
                },
                success(res) {
                  console.log("shareBind:", res)
                  if (res.data == "" && res.statusCode == 200) {
                    Taro.showToast({
                      title: "绑定成功",
                      icon: 'none',
                      duration: 2000
                    });
                    Taro.switchTab({url: "/pages/devices/index"})
                  }

                  // 跟新gitwit绑定状态
                  let timestamp = Date.parse(`${new Date()}`);
                  timestamp = timestamp / 1000;
                  const ps = '0f979e3954ec46cda83eef90da545f01';
                  Taro.request({
                    url: 'https://api.gizwits.com/app/bind_mac',
                    method: 'POST',
                    header: {
                      'X-Gizwits-Application-Id': '96e03b7759f84d8b9782c5f5718bceb8',
                      'X-Gizwits-User-token': getToken(),
                      'X-Gizwits-Timestamp': timestamp,
                      'X-Gizwits-Signature': MD5(`${ps}${timestamp}`).toLowerCase(),
                    },
                    data: {
                      "product_key": '085582ef0c1944cd895ddcdd037ddd2f',
                      "mac": routerInfo.params.mac,
                    },
                    success(gizRst) {
                      console.log("gizRst succ:", gizRst)
                    },
                    fail(gizRst) {
                      console.log("gizRst fail:", gizRst)
                    }
                  })

                  // 跟新绑定状态
                  Taro.request({
                    url: 'https://admin.u-home-safe.com/wx/updateMsgId',
                    method: 'POST',
                    header: {
                      'content-type': 'application/json; charset=UTF-8'
                    },
                    data: {
                      msgId: routerInfo.params.msgId,
                      status: 1
                    },
                    success(res) {
                      console.log("update share msgId！")
                    }
                  })
                }
              }
            );
          } else {
            Taro.showToast({
              title: "绑定失败，分享人数上限",
              icon: 'none',
            });
          }
        }
      });
    }
  }, []);

  const refuseDevice = useCallback(() => {
    // 自己不能点击
    if (routerInfo.params.unionId == wx.getStorageSync('unionId')) {
      Taro.showToast({
        title: "分享自己无效",
        icon: 'none',
        duration: 2000
      });
      return;
    }

    Taro.showModal({
      title: '提示',
      content: '确定要拒绝接受设备吗？',
      confirmText: '拒绝',
      confirmColor: '#ff0000',
      success: (rest) => {
        if (rest.confirm) {
          // 跟新绑定状态
          Taro.request({
            url: 'https://admin.u-home-safe.com/wx/updateMsgId',
            method: 'POST',
            header: {
              'content-type': 'application/json; charset=UTF-8'
            },
            data: {
              msgId: routerInfo.params.msgId,
              status: 1
            },
            success(res) {
              console.log("跟新成功！");
              Taro.showToast({
                title: "已拒绝",
                icon: 'none',
                duration: 2000
              });
              Taro.switchTab({url: "/pages/devices/index"})
            }
          })
        }
      }
    })
  }, []);

  const shareMsgStatus = msgStatus;

  return (
    <view className="re">
      {
        shareMsgStatus == 'false' ? (
          <view display={msgStatus}>
            <view className="re-topnull"></view>
            <view className="re-name">
              <view>好友给您分享了设备，24小时有效。</view>
            </view>
            <view className="re-name">
              <view>名字：</view>
              <view>{routerInfo.params.deviceName} </view>
            </view>
            <view className="re-linebuttom"></view>
            <view className="re-name">
              <view> 编号：</view>
              <view>  {routerInfo.params.mac} </view>
            </view>
            <view className="re-linebuttom"></view>
            <button className="re-receive" onClick={receiveDevice}>接收</button>
            <button className="re-fuse" onClick={refuseDevice}>拒绝</button>
          </view>
        ) : (
          <view className="shareNoHandle">
            <Image src={noValue}/>
            <view className="shareNoHandle-desc">
              分享链接已失效
            </view>
          </view>
        )
      }
    </view>
  )
}

export default Sharereceive;
