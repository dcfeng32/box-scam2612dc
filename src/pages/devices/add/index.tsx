import {memo, useCallback, useEffect, useMemo, useReducer, useState} from "react";
import classnames from 'classnames';
import Taro from "@tarojs/taro";
import {Image, Text, View, Button} from "@tarojs/components";

import {useGizwitsSdk} from "@/models/sdk";


import SelectWiFi from "./select-wifi";
import Guide from "./guide";
import SearchDevices from "./search-devices";
import NotFound from "./not-found";

import backIcon from './images/back.png';
import closeIcon from './images/close.png';
import './index.less';

interface IProps {
  show: boolean;
  guides: IGuide[];
  onClose: () => void;
}

interface ICommonStep {
  type: string;
}

interface IGuideStep {
  type: 'guide';
  guide: IGuide;
}


function addDevices(state, devices: IDevice[]) {
  devices.forEach((d) => {
    if (!state.find(sd => sd.did === d.did)) {
      state.push(d);
    }
  });
  return [...state];
}

interface IUpdatePayload {
  did: string;
  data: ICommonObj;
}

function update(state, {did, data}: IUpdatePayload) {
  return state.map((d) => {
    if (d.did !== did) {
      return d;
    }
    return {...d, ...data};
  });
}

function init() {
  return [];
}

const reducerMap = {
  add: addDevices,
  update,
  init
};

function reducer(state: IDevice[], action: IAction<IDevice[] | IUpdatePayload | null>): IDevice[] {
  const actionFn = reducerMap[action.type];
  if (!actionFn) {
    throw new Error(`Action '${action.type}' is not exist`);
  }
  return actionFn(state, action.payload);
}

// const innerAudioContext = wx.createInnerAudioContext();

const AddDevice = ({show, guides, onClose}: IProps) => {
  const screenWidth = useMemo(() => {
    const info = Taro.getSystemInfoSync();
    return info.screenWidth
  }, []);
  const animation = useMemo(() => {
    return Taro.createAnimation({duration: 200, timingFunction: 'ease-out'})
  }, []);
  const [animationData, setAnimationData] = useState<{ actions: ICommonObj[] }>(animation.export());

  const [devices, dispatch] = useReducer(reducer, []);

  const steps: (ICommonStep | IGuideStep)[] = useMemo(() => {
    return [
      {type: 'select-wifi'},
      ...guides.map((guide) => ({
        type: 'guide',
        guide
      })),
      {type: 'search-devices'},
      {type: 'not-found'}
    ];
  }, [guides]);

  const [current, setCurrent] = useState(0);
  const [ssid, setSsid] = useState('');
  const [password, setPassword] = useState('');
  const [errorBle, setErrorBle] = useState("");
  const {sdk, disConnectAllBle} = useGizwitsSdk();

  const switchStep = useCallback((cur) => {
    animation.left(-screenWidth * cur).step();
    setAnimationData(animation.export());
    setCurrent(cur);
  }, [screenWidth, animation]);

  useEffect(() => {
    if (show) {
      switchStep(0);
      dispatch({type: 'init', payload: null});
    }
  }, [show, switchStep]);

  const handleWiFi = useCallback(() => {

    if (!ssid) {
      Taro.showToast({title: '请输入 Wi-Fi 名', icon: 'none'});
      return;
    }
    if (!password) {
      Taro.showToast({title: '请输入 Wi-Fi 密码', icon: 'none'});
      return;
    }
    wx.setStorageSync("ssid", ssid);
    wx.setStorageSync("psw", password);

    sdk?.stopDeviceOnboardingDeploy();
    switchStep(1);
  }, [ssid, password, switchStep]);
  const step = steps[current];

  const hasFoundDevices = step.type === 'search-devices' && devices.length > 0;

  const getShowBackStatus = useCallback(() => {
    if (current === 0 || hasFoundDevices || step.type === 'not-found') {
      return false;
    }
    return true;
  }, [current, step, hasFoundDevices]);

  const showBack = getShowBackStatus();
  const handleBack = useCallback(() => {
    showBack && switchStep(current - 1)
  }, [showBack, current, switchStep]);

  const handleNext = useCallback(() => {
    wx.openBluetoothAdapter({
      success: function (res) {
        console.log("res.errMsg succ:", res);
        disConnectAllBle();
        switchStep(current + 1);
      },
      fail: function (res) {
        console.log("res.errMsg error:", res.errMsg);
        var content = "";
        if (res.errMsg === 'openBluetoothAdapter:fail open fail' || res.errMsg === 'openBluetoothAdapter:fail:not available') {
          content = "手机蓝牙未打开"
        } else if (res.errMsg === 'openBluetoothAdapter:fail auth deny' || res.errMsg === 'openBluetoothAdapter:fail:auth deny') {
          content = "未同意蓝牙授权，请删除小程序后重新打开并同意授权"
        } else if (res.errMsg === 'openBluetoothAdapter:fail system permission denied' || res.errMsg === 'openBluetoothAdapter:fail:system permission denied') {
          wx.getSystemInfo({
            success: function (resW) {
              console.log("systemInfo res:", resW.platform);
              if (resW.platform == "android") {
                content = "系统未授权，安卓手机请在设置-应用和服务-应用管理-微信-其他权限-打开附近设备";
              } else if (resW.platform == "ios") {
                content = "系统未授权，苹果手机在设置-APP-微信，打开蓝牙权限";
              } else {
                content = "未知系统未授权";
              }
            }
          })
        } else {
          content = res.errMsg
        }
        wx.showModal({
          title: '蓝牙获取失败',
          content: content,
          showCancel: false,
          success() {
          }
        })
        return;
      }
    })
    // 初始化蓝牙然后关闭呢，避免连接时三连弹框 //调用微信小程序api 打开蓝牙适配器接口
    // wx.openBluetoothAdapter({
    //   success: function (res) {
    //     console.log(res);
    //     wx.setStorageSync("errorBle", "");
    //   },
    //   fail: function (res) {
    //     wx.showModal({
    //       title: '蓝牙未授权',
    //       content: "1. 苹果手机在设置，微信APP打开蓝牙权限\n2. 安卓手机在设置-应用和服务-应用管理-微信-其他权限-打开附近设备\n" + res.errMsg,
    //       showCancel: false,
    //       success(rest) {
    //       }
    //     })
    //     wx.setStorageSync("errorBle", res.errMsg);
    //     return;
    //   }
    // })
    // const res = Taro.getSystemInfoSync();
    // if (res.bluetoothEnabled) {
    //   // 断开所有设备的蓝牙
    //   disConnectAllBle();
    //   switchStep(current + 1);
    // }
  }, [current, switchStep]);

  const handleRetry = useCallback(() => {
    sdk?.stopDeviceOnboardingDeploy();
    switchStep(0);
  }, [switchStep]);

  const handleFinish = useCallback(() => {
    sdk?.stopDeviceOnboardingDeploy();
    onClose();
    switchStep(0);
  }, [onClose, switchStep]);

  // 未发现设备
  const handlenotDevice = useCallback(() => {
    switchStep(3);
  }, []);

  const handleFail = useCallback(() => {
    switchStep(steps.length - 1);
  }, [steps.length, switchStep]);

  const handleDevices = useCallback((newDevices: IDevice[]) => {
    dispatch({type: 'add', payload: newDevices});
    console.log("yh start bind device...    发现设备数：", newDevices.length);
    console.log("device：", newDevices);
    for (let i = 0; i < newDevices.length; i++) {
      // 成功发现设备组件，请求绑定后台。有绑定且不是同一用户则清除记录信息重新绑定，同一用户绑定不处理
      wx.request({
        url: 'https://admin.u-home-safe.com/wx/handBind',
        method: 'POST',
        data: {
          mac: newDevices[i].mac,
          userId: wx.getStorageSync('unionId'),
          did: newDevices[i].did,
          deviceName: '奥笛'
        },
        header: {
          'content-type': 'application/json; charset=UTF-8'
        },
        success: function (rest) {
          console.log("yh bind secc:", rest);
        },
        fail: function (rest) {
          console.log("bind fail:", rest);
        }
      })

      // 绑定设备的同时获取位置信息，保存在服务器上；如果授权失败则清楚之前的位置信息 或者删除的时候清除位置信息
      wx.getLocation({
        isHighAccuracy: true, // 开启地图精准定位
        type: 'gcj02', // 地图类型
        success(res) {
          let latitude = res.latitude;
          let longitude = res.longitude;
          console.log("location res:", res);
          // 系统保存位置信息
          wx.request({
            url: 'https://admin.u-home-safe.com/posit/add',
            method: 'POST',
            data: {
              mac: newDevices[i].mac,
              latitude: latitude,
              longitude: longitude,
            },
            header: {
              'content-type': 'application/json; charset=UTF-8'
            },
            success() {
            },
            fail() {
            }
          })
        }, fail(res) {
          console.log("用户位置授权失败：", res);
          wx.request({
            url: 'https://admin.u-home-safe.com/posit/add',
            method: 'POST',
            data: {
              mac: newDevices[i].mac,
              latitude: 0,
              longitude: 0,
            },
            header: {
              'content-type': 'application/json; charset=UTF-8'
            }
          })
        }
      })

    }
  }, [])

  const getTitle = useCallback(() => {
    if (hasFoundDevices) {
      // 每次发现设置重置后台绑定关系
      return `配网成功`
    }
    if (step.type === 'not-found') {
      return '未发现设备'
    }
    if (step.type === 'guide') {
      return '操作保险箱'
    }
    return '添加设备'
  }, [hasFoundDevices, step, devices.length]);

  const handleClose = useCallback(() => {
    onClose();
    switchStep(0);
    if (step.type === 'search-devices') {
      sdk && sdk.stopDeviceOnboardingDeploy();
    }
  }, [sdk, step, onClose, switchStep]);

  const handleUpdateDevice = useCallback((payload: IUpdatePayload) => {
    dispatch({type: 'update', payload});
  }, []);

  return (
    <View className={classnames('modal', {show})}>
      <View className="add-device">
        <View className="add-device-header">
          <Button
            plain
            className={classnames('add-device-header-icon', {'show': showBack})}
            onClick={handleBack}
          >
            <Image className="add-device-header-icon-back" src={backIcon}/>
          </Button>
          <Text>{getTitle()}</Text>

          <Button
            plain
            className={classnames('add-device-header-icon', {show: !hasFoundDevices})}
            onClick={handleClose}
          >
            <Image className="add-device-header-icon-close" src={closeIcon}/>
          </Button>
        </View>
        <View className="add-device-content" style={{width: screenWidth * steps.length}}
              animation={animationData}>
          <SelectWiFi
            active={step.type === 'select-wifi'}
            ssid={ssid}
            password={password}
            onSSID={setSsid}
            onPassword={setPassword}
            onConfirm={handleWiFi}
          />
          <Guide
            active={step.type === 'guide'}
            onNext={handleNext}
            data={(step as IGuideStep).guide}
          />
          <SearchDevices
            active={step.type === 'search-devices'}
            ssid={ssid}
            password={password}
            devices={devices}
            onDevices={handleDevices}
            onUpdate={handleUpdateDevice}
            onFail={handleFail}
            onFinish={handleFinish}
            notBleDevice={handlenotDevice} // 未发现设备是不能卡在100
          />
          <NotFound
            active={step.type === 'not-found'}
            onRetry={handleRetry}
            ssid={ssid}
            psws={password}
          />
        </View>
      </View>
    </View>
  );
};

export default memo<IProps>(AddDevice);
