import {useCallback, useEffect, useState} from 'react';
import Taro from '@tarojs/taro';
import {Image, View, Text, Button} from '@tarojs/components'
import project from '$project';
import {useAuth} from '@/models/auth';
import {login} from '@/services/login';
import productImg from "@/pages/device-detail/images/product.png";
import './index.less';
import {sleep} from "@/utils";

function handleScanQrCode() {
  Taro.showToast({
    title: "小程序内无法直接扫描，请截图到微信长按识别二维码",
    icon: 'none',
  });
}

const Login = () => {
  const [loading, setLoading] = useState(false);
  const [QRcode, setQRcode] = useState(false);
  const [code, setCode] = useState('');
  const {dispatch} = useAuth();

  const handleLoginSuccess = useCallback((data: IAuth) => {
    dispatch({type: 'signin', payload: data});
    wx.setStorageSync('auth', 'true');
    wx.setStorageSync('token', JSON.stringify(data));
    console.log("login cache token:", wx.getStorageSync("token"));
    sleep(100).then(() => {
      Taro.navigateBack();
    });
  }, [dispatch]);

  const getUserOpenId = async () => {
    // 获取用户openID 使用openId作为用户唯一身份注册机智云用户
    var openId = wx.getStorageSync('openId');
    console.log("wx cache openId:", openId);
    if (openId == '' || openId == null) {
      // 弹出授权框，提醒用户登录
      wx.getUserProfile({
        desc: '用于注册云平台', // 声明获取用户个人信息后的用途，后续会展示在弹窗中，请谨慎填写
        success: (res) => {
          console.log("user revice auth:", res);
          wx.login({
            success(rest) {
              console.log("mini getCode:", rest);
              if (rest.code) {
                //发起网络请求
                wx.request({
                  url: 'https://admin.u-home-safe.com/wx/miniOnLogin',
                  method: 'POST',
                  data: {
                    code: rest.code,
                    manufacturer: 'audi',
                    nickName: res.userInfo.nickName,
                    avatar: res.userInfo.avatarUrl,
                  },
                  header: {
                    'content-type': 'application/json; charset=UTF-8'
                  },
                  success: async function (resy) {
                    console.log("miniOnLogin succ resy:", resy);
                    setLoading(false);
                    if (resy.data == "") {
                      Taro.navigateTo({url: `/pages/login/subscribes`});
                      return;
                    }
                    wx.setStorageSync('unionId', resy.data[1]);
                    wx.setStorageSync('openId', resy.data[0]);

                    // await拿到结果再执行后续函数
                    const loginRes = await login(resy.data[0]);
                    console.log("gizwits loginRes:", loginRes)
                    if (loginRes.statusCode === 201) {
                      handleLoginSuccess(loginRes.data);
                    } else if (loginRes.data.message) {
                      Taro.showToast({
                        title: loginRes.data.message,
                        icon: 'none',
                      });
                    }
                  },
                  fail: function (resy) {
                    setLoading(false);
                    Taro.showToast({
                      title: 'get openid faily',
                      icon: 'none',
                    });
                    console.log("onLogin resy:", resy);
                    return '';
                  }
                })
              } else {
                setLoading(false);
                return;
              }
            },
            fail(rest) {
              setLoading(false);
              Taro.showToast({
                title: 'res code fail',
                icon: 'none',
              });
              console.log("wx.login fail:", rest);
              return;
            }
          })
        },
        fail(res) {
          setLoading(false);
          Taro.showToast({
            title: '授权失败',
            icon: 'none',
          });
          return '';
        }
      })
    } else {
      const loginRes = await login(wx.getStorageSync('openId'));
      setLoading(false);
      console.log("wx authed gizwits loginRes:", loginRes)
      if (loginRes.statusCode === 201) {
        handleLoginSuccess(loginRes.data);
      } else if (loginRes.data.message) {
        Taro.showToast({
          title: loginRes.data.message,
          icon: 'none',
        });
      }
    }
  }

  const handleGetPhoneNumber = useCallback(async (e) => {
    setLoading(true);
    // 获取code，拿到返回值后函数要再次点击才能跳转待优化  TODO
    getUserOpenId();
  }, [code, handleLoginSuccess]);

  return (
    <View className="login page">
      <Image src={productImg} className="login-logo"/>
      <Text className="login-name">{project.projectname}</Text>
      <Text className="login-desc">
        点击登录即刻启用你的家庭设备
      </Text>
      <Button
        type="primary"
        className="login-btn"
        loading={loading}
        onClick={handleGetPhoneNumber}
      >
        <Text>微信快捷登录</Text>
      </Button>


      {
        QRcode ? (
          // <view onClick={handleScanQrCode}>
          <view >

            {/*<view className="yhQrCodeA">*/}
            {/*  <Image src={yh} className="login-logoA"/>*/}
            {/*</view>*/}
            {/*<view className="yhQrCode">*/}
            {/*  <Text className="login-desc">*/}
            {/*    扫描关注 保险箱智控*/}
            {/*  </Text>*/}
            {/*</view>*/}
          </view>
        ) : ("")
      }

    </View>
  )
}
export default Login;
