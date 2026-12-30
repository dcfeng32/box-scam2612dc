import React, {memo, useCallback, useEffect, useState} from "react";
import Taro, {getSystemInfoSync} from "@tarojs/taro";
import {View, Text, Image, Input, ScrollView} from "@tarojs/components";

import IconButton from "@/components/icon-button";
import Layout from "./layout";
import TipItem from "./components/tipItem";

import passwordIcon from './images/password.png';
import wifiIcon from './images/wifi.png';
import eyeOpenIcon from './images/eye-open.png';
import eyeCloseIcon from './images/eye-close.png';
import bluetoothIcon from './images/wifi_password_icon_bluetooth.png';
import locationIcon from './images/wifi_password_icon_location.png';
import wifiSelIcon from './images/wifi_password_icon_wifi.png';
import './index.less';

import deel30 from "@/pages/device-detail/images/del30.png";

interface IProps {
  active: boolean;
  ssid: string;
  password: string;
  onSSID: (value: string) => void;
  onPassword: (value: string) => void;
  onConfirm: () => void;
}

function getSystemVersion(system) {
  // 格式如：iOS 14.4.1，返回 144.1，可以直接用小数大小判断版本，不用担心三个.情况
  const arr = system.split(' ');
  if (arr && arr.length > 1) {
    const versionString = arr[1];
    const versionArr = versionString.split('.');
    if (versionArr && versionArr.length > 0) {
      let ver = versionArr[0] * 10;
      if (versionArr.length > 1) {
        ver += versionArr[1] * 1;
        if (versionArr.length > 2) {
          ver += versionArr[2] * 0.1;
        }
      }
      return ver;
    }
    return null;
  }
  return null;
}

const tips = [
  {icon: bluetoothIcon, text: '需要开启“蓝牙”，才能连接设备'}
];

const locationToConnectDeviceTip = '开启“定位”，以便自动填入Wi-Fi名称'
const locationToGetWifiTip = '请打开“定位”，可自动填入WiFi名称'


const SelectWiFi = ({active, ssid, password, onSSID, onPassword, onConfirm}: IProps) => {

  const [focus, setFocus] = useState(false);
  const [isUserInput, setUseInput] = useState(false);
  const [showPassword, setShowPassword] = useState(true);
  const [locationTip, setLocationTip] = useState();
  const [showWifiList, setShowWifiList] = useState(false);
  const [wifiList, setWifiList] = useState([]);
  const [wifiFail, setWifiFail] = useState("");

  useEffect(() => {
    Taro.onAppShow((res) => {
      console.log('onAppShow', res);
      const systemInfo = getSystemInfoSync();
      if (systemInfo.platform === 'android') {
        const systemVersion = getSystemVersion(systemInfo.system);
        if (systemVersion) {
          if (systemVersion > 80.0 && systemInfo.locationAuthorized) {
            getSSID()
          }
        }
      } else {
        getSSID()
      }
    })
    Taro.startWifi({
      complete: (res) => {
        console.log('startWifi', res);
      }
    });
    return () => {
      Taro.stopWifi();
    }
  }, []);

  useEffect(() => {
    const systemInfo = getSystemInfoSync();
    if (systemInfo.platform === 'ios') {
      setLocationTip({icon: locationIcon, text: locationToGetWifiTip});
    } else if (systemInfo.platform === 'android') {
      const systemVersion = getSystemVersion(systemInfo.system);
      console.log("systemVersion:", systemVersion)
      if (systemVersion) {
        if (systemVersion < 80.0) {
          // 8.0以下，不需要定位权限，也不需要系统开启位置信息就能使用蓝牙搜索到设备，以及获取wifi名称
        } else if (systemVersion <= 81.0) {
          // 8.0以上 8.1.0以下，需要定位权限，需要系统开启位置信息才能获取wifi名称
          setLocationTip({icon: locationIcon, text: locationToGetWifiTip});
        } else {
          // 8.1.0 以上 需要定位权限，蓝牙才能搜索到设备
          setLocationTip({icon: locationIcon, text: locationToConnectDeviceTip});
        }
      }
    }
  }, []);

  useEffect(() => {
    // 获取当前连接 Wi-Fi
    getSSID();
  }, [active]);

  useEffect(() => {
    // 监听 Wi-Fi 变化
    if (isUserInput) {
      Taro.offWifiConnected(() => {
      });
    } else {
      Taro.onWifiConnected((res) => {
        active && onSSID(res.wifi.SSID);
      });
    }
  }, [isUserInput, active, onSSID]);

  const getSSID = useCallback(() => {
    if (active && !isUserInput) {
      Taro.getConnectedWifi({
        success: (res) => {
          if (res.wifi) {
            onSSID(res.wifi.SSID);
            console.log('getSSID：', res.wifi);
          } else {
            console.log('获取连接wifi名称失败', res);
          }
        }, fail(res) {
          console.log("fail res:", res)
        },
        complete: (res) => {
          console.log('获取连接wifi complete', res);
        }
      })
    }

  }, [active, isUserInput, onSSID]);

  const handleSSIDInput = useCallback((e) => {
    !isUserInput && setUseInput(true);
    onSSID(e.detail.value);
  }, [isUserInput, onSSID]);

  const handlePWDInput = useCallback((e) => {
    onPassword(e.detail.value);
    wx.setStorageSync("psw", e.detail.value);
  }, [onPassword]);

  const handleNext = useCallback(() => {
    if (!ssid) {
      Taro.showToast({title: '请输入 WiFi 名', icon: 'none'});
      return;
    }
    setFocus(true);
  }, [ssid]);

  const handleBlur = useCallback(() => {

    Taro.hideKeyboard();
  }, []);

  const handleEye = useCallback(() => {
    setShowPassword(!showPassword);
  }, [showPassword])

  // 指导用户设置路由器界面，新加页面
  function setUserRouter() {
    // console.log("luyoushezhi yemain ")
    Taro.navigateTo({url: `/pages/set-router/set-router`})
  }

  // 弹框WiFi列表
  const selectWifi = useCallback(() => {
    setShowWifiList(true);
    setWifiList([]);
    wx.startWifi({
      success: function () {
        wx.getWifiList({
          success: function (res) {
            console.log('getWifiList:', res);
            wx.onGetWifiList(function (rest) {
              console.log('监onGetWifiList:', rest.wifiList);
              setWifiList(rest.wifiList);
            });
          },
          fail: function (err) {
            setWifiFail(err.errno + "  " + err.errCode + "  " + err.errMsg);
            console.error('获取 Wi-Fi 列表失败:', err);
          }
        });
      }, fail: function (res) {
        console.log("start wifi fail:", res);
        setWifiFail(res.errno + "  " + res.errCode + "  " + res.errMsg);
      }
    })
  }, [])

  function hideWifiList() {
    setShowWifiList(false);
  }

  const selFinshWifi = useCallback((itemId) => {
    setShowWifiList(false);
    onSSID(itemId);
    console.log('Data for item with ID:', itemId);
  }, []);

  return (
    <Layout
      btnText="确定"
      onBtnClick={onConfirm}
    >

      {
        showWifiList ? (
          <view>
            <view className="modal-mask"></view>
            <view className="modal-content">
              <view className="hide-remoteT">
                {/*<Image onClick={hideWifiList} className="hideImg" src={deel30}/>*/}
                <view></view>
                <Image onClick={hideWifiList} className="hideImg" src={deel30}/>
              </view>
              <view className="modelTitle">
                切换WiFi
              </view>
              {
                wifiList.length > 0 ? (
                  <View className="wifi-content">
                    {/* eslint-disable-next-line react/jsx-no-undef */}
                    <ScrollView scrollY className="scrolHeight">
                      {
                        wifiList.map((post) => {
                          return (
                            <View key={post.SSID}>
                              {
                                post.SSID == "" ? (
                                  <view>
                                  </view>
                                ) : (
                                  <view>
                                    <view className="wifione">
                                      <view className="wifiName">{post.SSID}</view>
                                      <view className="selWifi" onClick={() => selFinshWifi(post.SSID)}>选择</view>
                                    </view>
                                    <view className="wifiline"></view>
                                  </view>
                                )
                              }
                            </View>
                          )
                        })
                      }
                    </ScrollView>
                  </View>
                ) : (
                  <View className="nuWifi">
                    <view> IOS: 请返回、打开手机WiFi列表，同步后获取WIFI中...</view>
                    <view style="margin-top: 20px"> 安卓: 请打开手机定位，同步刷新WIFI中...</view>
                    <view style="margin-top: 20px"> {wifiFail}</view>
                  </View>
                )
              }
            </view>
          </view>
        ) : null
      }

      <View className="select-wifi">
        <View className="select-wifi-title">
          <Text>输入 WiFi 信息</Text>
        </View>

        <View className="select-wifi-desc">
          {/*<View className="tipItem">*/}
          {/*  {wifiSelIcon && <Image className="tipItem-icon" src={wifiSelIcon}/>}*/}
          {/*  <Text className="tipItem-text">请选择2.4G WiFi，不支持 xx_5G WiFi</Text>*/}
          {/*</View>*/}

          <View className="tipItem">
            {bluetoothIcon && <Image className="tipItem-icon" src={bluetoothIcon}/>}
            <Text className="tipItem-text">需要开启“蓝牙”，才能连接设备</Text>
          </View>
          {locationTip && <TipItem {...locationTip} key="location"/>}
        </View>

        <View className="select-wifi-item">
          <Image src={wifiIcon} className="select-wifi-item-wifi"/>
          <Input
            className="select-wifi-item-left"
            placeholder="开定位获取WiFi名称"
            value={ssid}
            confirmType="next"
            onInput={handleSSIDInput}
            onConfirm={handleNext}
            // disabled
          />
          <view className="selButt" onClick={selectWifi} style="">
            切换WiFi
          </view>

        </View>
        <View className="select-wifi-item">
          <Image src={passwordIcon} className="select-wifi-item-password"/>
          <View className="select-wifi-item-left">
            <Input
              password={!showPassword}
              focus={focus}
              placeholder="输入Wi-Fi密码"
              value={password}
              onInput={handlePWDInput}
              onConfirm={onConfirm}
              onBlur={handleBlur}
            />
            {/*<IconButton*/}
            {/*  className="select-wifi-item-eye"*/}
            {/*  icon={showPassword ? eyeOpenIcon : eyeCloseIcon}*/}
            {/*  width={42}*/}
            {/*  imgMode="widthFix"*/}
            {/*  onClick={handleEye}*/}
            {/*/>*/}
          </View>
        </View>
      </View>
    </Layout>
  )
}

export default memo<IProps>(SelectWiFi);
