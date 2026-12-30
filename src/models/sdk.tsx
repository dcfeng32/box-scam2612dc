import { createContext, FC, useCallback, useContext, useEffect, useRef, useState } from "react";
import GizwitsSdk from "mini_program_gizwits_sdk";

import appConfig from '@/config/template_ext.json';
import productConfig from '@/config/product_ext.json';

import { useAuth } from "./auth";
import { useDeviceStatus } from "./device-status";

// const productKeys = productConfig.product_list.map(p => p.productKey);
// const productSecrets = productConfig.product_list.map(p => p.productSecret);

const productInfo =  productConfig.product_list;

const gizwitsSdkContext = createContext<{ 
  sdk: GizwitsSdk | null; 
  control: (did: string, attrs: ICommonObj) => void;
  disConnectAllBle: () => void;
}>({
  sdk: null,
  control: () => { },
  disConnectAllBle: () => {}
});

export const GizwitsSdkProvider: FC = ({ children }) => {
  const { data: auth } = useAuth();
  const { dispatch } = useDeviceStatus();
  const [sdk, setSdk] = useState<GizwitsSdk | null>(null);
  const deviceChangedTimer = useRef<any>();
  const deviceChangedCached = useRef<({ did: string, attrs: ICommonObj })[]>()
  const controlTimer = useRef<any>();
  const controlCached = useRef<({ did: string, attrs: ICommonObj })[]>()

  const handleDevicesChanged = useCallback(({device, data}) => {

    // 延迟更新设备状态
    if (!deviceChangedCached.current) {
      deviceChangedCached.current = [];
    }
    if (deviceChangedTimer.current) {
      clearTimeout(deviceChangedTimer.current);
    }
    // 转化为旧数据结构
    const res = {did:device.did,attrs:data};
    Array.prototype.push.call(deviceChangedCached.current, res);
    deviceChangedTimer.current = setTimeout(() => {
      dispatch({ type: 'batchUpdate', payload: deviceChangedCached.current });
      deviceChangedCached.current = [];
    }, 200);
  }, [dispatch]);
 

  useEffect(() => {
    if (auth?.token) {
      const SDK = new GizwitsSdk({
        appID: appConfig.gizwits.appID,
        appSecret: appConfig.gizwits.appSecret,
        productInfo,
        token: auth.token,
        uid: auth.uid,
        offlineThreshold: 5000, // 蓝牙信号存活时间
        // onDeviceStatusChanged: handleDevicesChanged,
      });
      setSdk(SDK);
      SDK.initBle().then((res) => {
        console.log('SDK 蓝牙初始化结果', res);
        wx.setStorageSync("XPG", "0")
        SDK?.startAutoScan([]);
      }).catch((error) => {
        console.log('SDK 蓝牙初始化错误', error);
      });

     
      SDK.addEventListener(
        "GizDeviceAttrsNotifications",
        handleDevicesChanged
      );
    }
  }, [auth?.token, auth?.uid, handleDevicesChanged]);

  const control = useCallback((did: string, attrs: ICommonObj) => {
    // 缓存发送控制
    if (!sdk) {
      return;
    }
    if (!controlCached.current) {
      controlCached.current = [];
    }
    if (controlTimer.current) {
      clearTimeout(controlTimer.current);
    }
    const index = controlCached.current.findIndex(d => d.did === did);
    if (index > -1) {
      controlCached.current[index] = {
        ...controlCached.current[index],
        ...attrs,
      }
    } else {
      controlCached.current.push({ did, attrs });
    }
    controlTimer.current = setTimeout(() => {
      controlCached.current?.forEach((args) => {
        const device = sdk.devieList.find(i=>i.did == args.did);
        sdk.write(device, args.attrs)
      });
      dispatch({ type: 'batchUpdate', payload: controlCached.current });
      controlCached.current = [];
    }, 200);
  }, [sdk, dispatch]);

  const disConnectAllBle = useCallback(() => {
    sdk?.allDevices.map(item => {
      if (item.connectType === "BLE") {
        sdk.unSubscribe(item)
      }
    });
  }, [sdk])


  return (
    <gizwitsSdkContext.Provider value={{ sdk, control, disConnectAllBle }}>
      {children}
    </gizwitsSdkContext.Provider>
  );
};

export const useGizwitsSdk = () => {
  return useContext(gizwitsSdkContext);
};
