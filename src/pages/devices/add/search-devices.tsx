/* eslint-disable react-hooks/exhaustive-deps */
import {memo, useCallback, useEffect, useRef, useState} from 'react';
import classnames from 'classnames';
import {createUUID32} from '@/utils/monitor';
import {View, Text, Image, ScrollView, Progress} from "@tarojs/components";

import {useGizwitsSdk} from '@/models/sdk';
import {useDeviceStatus} from '@/models/device-status';
import {useDevices} from '@/models/devices';
import {updateDeviceInfo} from '@/services/open-api';

import productConfig from '@/config/product_ext.json';
import {getDeviceName} from '@/config/index';
import InputModal from '@/components/input-modal';
import onlineIcon from '@/assets/online.png';
import boxBlue from "@/pages/device-detail/images/product.png";

import Layout from "./layout";
import {reportStartConfigWifiEvent, reportStopConfigWifiEvent} from '@/services/monitor';
// eslint-disable-next-line import/first
import mqtt from 'mqtt';
import {sleep} from "@/utils";

interface IProps {
  active: boolean;
  ssid: string;
  password: string;
  devices: IDevice[];
  onDevices: (devices: IDevice[]) => void;
  onUpdate: (data: { did: string; data: ICommonObj }) => void;
  onFail: () => void;
  onFinish: () => void;
  notBleDevice: () => void;
}

let componentActive = false;
let bleMac = "";
let searchInter: NodeJS.Timeout;
let connInter: NodeJS.Timeout

function ab2hex(buffer) {
  var hexArr = Array.prototype.map.call(
    new Uint8Array(buffer),
    function (bit) {
      return ('00' + bit.toString(16)).slice(-2)
    }
  )
  return hexArr.join('');
}

function updateDeviceConnStatus() {
  // updaConnByMac  bleMac
  wx.request({
    url: 'https://yhadmin.u-home-safe.com/device/updaConnByMac',
    method: 'POST',
    data: {
      bleid: bleMac,
    },
    header: {
      'content-type': 'application/json; charset=UTF-8'
    },
    success: function (re) {
      console.log("==updaConnByMac res:", re);
    },
    fail: function (re) {
      console.log("==updaConnByMac fail:", re);
    }
  })

}

const SearchDevices = ({
                         active,
                         ssid,
                         password,
                         devices,
                         onDevices,
                         onUpdate,
                         onFail,
                         onFinish,
                         notBleDevice
                       }: IProps) => {

  const timeout = 60;
  let timer: any;
  let timeOutTimer: any;
  const hasDevices = devices.length > 0;
  // console.log("devices:", devices);
  const {sdk, control} = useGizwitsSdk();
  const {fetchDeviceList, dispatch} = useDevices();
  const {deviceStatus} = useDeviceStatus();
  const [editDevice, setEditDevice] = useState<IDevice | null>(null);
  const [progress, setProgress] = useState(0);
  const [infoTips, setInfoTips] = useState("正在发现附近设备");
  const configStepRef = useRef(0)
  const [configStep, setConfigStep] = useState(0);
  const [resdata, setResData] = useState();


  const searchDevices = useCallback(async () => {
    console.log("searchDevices------:", active, sdk)
    if (active && sdk) {
      startProgress();
      try {
        const softAPSSIDPrefix = 'XPG-GAgent-'
        const deployParams = {
          ssid,
          password,
          mode: 3,
          timeout,
          softAPSSIDPrefix,
          isBind: true,
          gagentTypes: [4]
        };
        // 上报配网开始
        const eventID = createUUID32()
        reportStartConfigWifiEvent(deployParams, eventID)

        const res = await sdk.setDeviceOnboardingDeploy({
          ssid,
          password,
          timeout,
          mode: 3,
          softAPSSIDPrefix: softAPSSIDPrefix,
          eventCallBack: (e) => {
            switch (e.event) {
              case 'GIZ_CONFIG_START':
                configStepRef.current = 0
                setInfoTips("正在搜索附近闪烁的设备I");
                wx.setStorageSync("conn", "搜索设备I");
                wx.setStorageSync("sble", "sle-device");
                searchInter = setInterval(function () {
                  wx.getBluetoothDevices({
                    success: function (resq) {
                      console.log("search bleinfo:", resq);
                      if (resq.devices.length > 0) {
                        wx.setStorageSync("sble", "1");
                      } else {
                        wx.setStorageSync("sble", "0");
                      }
                      for (let i = 0; i < resq.devices.length; i++) {
                        if (resq.devices[i].name && resq.devices[i].name.length > 12) {
                          let s = resq.devices[i].name.substring(0, 11);
                          console.log("fori", i, " ", s)
                          if (s === "XPG-GAgent-") {
                            setInfoTips("正在搜索附近闪烁的设备II");
                            wx.setStorageSync("conn", "搜索设备II");
                          }
                        }
                      }
                    }, fail(tt) {
                      console.log("getBluetoothDevices fail:", tt);
                    }
                  })
                }, 5 * 1000)

                setTimeout(function () {
                  clearInterval(searchInter)
                }, 55 * 1000)

                break
              case 'GIZ_DISCOVER_SUCCESS':
                if (configStepRef.current < 1) {
                  clearInterval(searchInter);
                  configStepRef.current = 1;
                  setInfoTips("搜索设备成功正在连接设备I");
                  wx.setStorageSync("conn", "搜索成功，连接设备I");
                }
                break
              case "GIZ_CONNECT_SUCCESS":
                if (configStepRef.current < 2) {
                  configStepRef.current = 2;
                  clearInterval(searchInter)
                  setInfoTips("搜索设备成功正在连接设备II");
                  wx.setStorageSync("conn", "搜索成功，连接设备II");
                  wx.getBluetoothDevices({
                    success: function (resq) {
                      console.log("e.deviceID:", e.deviceID, "  bleinfo:", resq);
                      for (let i = 0; i < resq.devices.length; i++) {
                        console.log("fori", i, " ", resq.devices[i].deviceId);
                        if (resq.devices[i].deviceId === e.deviceID) {
                          // ios根据did 获取蓝牙mac; 一旦id一致不再扫描蓝牙
                          let ab2hex1 = ab2hex(resq.devices[i].advertisData);
                          bleMac = ab2hex1.substring(2, 14);
                          console.log("ble mac：", bleMac);
                          return;
                        }
                      }
                    }
                  })
                }
                break
              case "GIZ_CONFIG_SEND_SUCCESS":
                if (configStepRef.current < 3) {
                  clearInterval(searchInter)
                  configStepRef.current = 3
                  setInfoTips("搜索设备成功正在连接设备III")
                  wx.setStorageSync("conn", "搜索成功，连接设备III");

                  // ArrayBuffer转16进度字符串示例
                  connInter = setInterval(function () {
                    wx.request({
                      url: 'https://yhadmin.u-home-safe.com/device/miniBind',
                      method: 'POST',
                      data: {
                        bleid: bleMac,
                      },
                      header: {
                        'content-type': 'application/json; charset=UTF-8'
                      },
                      success: function (rest) {
                        console.log("regis yhserver:", rest);
                        // 设备正在连接状态 再次执行绑定设备
                        if (rest.data.data.status == "conning") {
                          // 绑定设备，并跟新设备连接状态 绑定成功,清除计时器 页面跳转
                          clearInterval(connInter);
                          setInfoTips("配置成功");
                          let datas = [{
                            online: "string",
                            dename: "string",
                            wxopenid: "string",
                            product_key: "085582ef0c1944cd895ddcdd037ddd2f",
                            did: "yh" + rest.data.data.re1,
                            mac: rest.data.data.mac,
                            is_online: "boolean",
                            dev_alias: "string",
                            remark: "string",
                            is_disabled: "boolean"
                          }]

                          // 处理绑定
                          updateDeviceConnStatus();
                          onDevices(datas);
                          clearInterval(timer);
                          clearTimeout(timeOutTimer);
                          // clearInterval(timeOutTimer)
                        }
                      },
                      fail: function (rest) {
                        console.log("bind fail:", rest);
                        updateDeviceConnStatus();
                      }
                    })
                  }, 1000)
                }
                break
              case "GIZ_CONFIG_RECV_SUCCESS":
                if (configStepRef.current < 4) {
                  configStepRef.current = 4
                  setInfoTips("连接设备成功正在连接路由");
                  wx.setStorageSync("conn", "连接设备成功，连接路由");
                }
                break
              case "GIZ_CONFIG_SUCCESS":
                if (configStepRef.current < 5) {
                  configStepRef.current = 5
                  clearInterval(connInter);
                  clearInterval(searchInter);
                  wx.setStorageSync("conn", "配置成功");
                }
                break
            }
          }
        });
        const {data} = res;
        const isConfigSuccess = res.success && !!data
        // 上报配网结束
        reportStopConfigWifiEvent({
          devices: data || [],
          paasRes: {success: isConfigSuccess},
          saasRes: {success: isConfigSuccess},
          sdkRes: {success: isConfigSuccess},
          eventID
        });

        setResData(data);
        console.log("componentActive =>active =>search-devices:", componentActive);
        console.log("endProgress =>componentActive =>active =>search-devices data:", data);
        if (componentActive && data) {
          endProgress();
          setTimeout(() => {
            onDevices(data);
          }, 250);
        }
        fetchDeviceList();
      } catch (e) {
        console.log("try carth err:", e)
        endProgress();
        if (componentActive) {
          onFail();
        }
      }
    }
  }, [active, ssid, password, sdk, configStep, onDevices, onFail, fetchDeviceList]);


  const startProgress = useCallback(() => {
    if (timer) {
      clearInterval(timer);
      clearTimeout(timeOutTimer);
    }
    setProgress(progress + 1);
    timer = setInterval(() => {
      setProgress(preProgress => {
        switch (configStepRef.current) {
          case 1: {
            if (preProgress < 20) {
            }
            break
          }
          case 2: {
            if (preProgress < 40) {
            }
            break
          }
          case 3: {
            if (preProgress < 60) {
            }
            break
          }
          case 4: {
            if (preProgress < 70) {

            }
            break
          }
        }
        if (preProgress + 1 > 100) {
          console.log("preProgress + 1 > 100:", endProgress);
          endProgress()
        }
        return preProgress + 1
      });
    }, (timeout / 100) * 1000);
    timeOutTimer = setTimeout(endProgress, timeout * 1000);
  }, []);

  const endProgress = useCallback(() => {
    setProgress(100);
    clearInterval(connInter); // 失败的情况清除友好计时器
    clearInterval(searchInter); // 清除蓝牙计时器
    clearInterval(timer);
    clearTimeout(timeOutTimer);
  }, []);

  useEffect(() => {
    searchDevices();
  }, [searchDevices]);

  useEffect(() => {
    componentActive = active;
    if (!active) {
      timer && clearInterval(timer);
      timeOutTimer && clearTimeout(timeOutTimer);
      setTimeout(() => {
        sdk?.stopDeviceOnboardingDeploy();
      }, 100);
      return () => {
        endProgress();
      }
    } else {
      setProgress(0)
    }
  }, [active]);

  useEffect(() => {
    console.log("search progress:", progress, " resdata:", resdata);
    if (progress >= 100 && !resdata) {
      notBleDevice();
    }
  }, [resdata, progress])

  const handleClose = useCallback(() => setEditDevice(null), []);

  const handleRename = useCallback(async (dev_alias) => {
    if (!editDevice) {
      return;
    }
    if (!dev_alias) {
      Taro.showToast({title: '设备名不能为空', icon: 'none'});
      return;
    }
    if (editDevice.dev_alias === dev_alias) {
      setEditDevice(null);
      return;
    }
    const res = await updateDeviceInfo(editDevice.did, dev_alias);
    if (res.statusCode === 200) {
      const payload = {did: editDevice.did, data: {dev_alias}};
      dispatch({type: 'update', payload});
      onUpdate(payload);
      setEditDevice(null);
    } else {
      Taro.showToast({title: '重命名失败', icon: 'none'});
    }
  }, [editDevice, dispatch, onUpdate]);

  const editProduct = editDevice && productConfig.product_list.find(p => (
    p.productKey === editDevice.product_key
  ));


  return (
    <Layout btnText="完成" onBtnClick={hasDevices ? onFinish : undefined}>
      <View className={classnames('searching', {show: !hasDevices})}>
        <view className="add-desc">
          请您再次确认，保险箱配网指示灯在持续闪烁1分钟
        </view>
        {/*<view className="add-desc">*/}
        {/*  （面板指示灯会持续闪烁1分钟 ）*/}
        {/*</view>*/}

        <view className="add-desc">
          {wx.getStorageSync("errorBle")}
        </view>


        <View className="searching-animation">
          {
            active && (
              <>
                <View className="searching-round searching-round-1"/>
                <View className="searching-round searching-round-2"/>
                <View className="searching-round searching-round-3"/>
              </>
            )
          }
          <View className="searching-center">
            <View className="searching-bluetooth"/>
          </View>
        </View>
        <View className="searching-text">
          <Text>{infoTips}（{progress}%）</Text>
          <Progress
            className="searching-progress"
            percent={progress}
            strokeWidth={10}
            borderRadius={5}
            activeColor="#489efb"
            activeMode="forwards"
          />
          {/* <Text className="loading_dot"></Text> */}
        </View>
      </View>
      <ScrollView className={classnames('search-devices', {active: hasDevices})} scrollY>
        {
          devices.map((d => {
            const product = productConfig.product_list.find(p => p.productKey === d.productKey);
            const dStatus = deviceStatus[d.did] || {};
            dStatus.is_online = true; // 配上网默认显示在线
            return product && (
              <Device
                key={d.did}
                data={d}
                product={product}
                status={dStatus}
                onEdit={setEditDevice}
                onControl={control}
              />
            );
          }))
        }
      </ScrollView>
      <InputModal
        show={!!editDevice}
        title="更改设备名称"
        value={editDevice?.dev_alias || (editProduct && editProduct.name) || ''}
        onClose={handleClose}
        onConfirm={handleRename}
      />
    </Layout>
  )
}

interface IDeviceProps {
  data: IDevice;
  product: IProduct;
  status: ICommonObj;
  onEdit: (device) => void;
  onControl: (did: string, data: ICommonObj) => void;
}


const Device = ({data, product, status, onEdit, onControl}: IDeviceProps) => {
  console.log("-----------", data)
  const powerAttr = !product.powerAttr || product.powerAttr === 'none' ? 'power' : product.powerAttr;
  const power = status[powerAttr]
  const handleClick = useCallback(() => {
    onControl(data.did, {[powerAttr]: !power});
  }, [data.did, powerAttr, power, onControl]);

  const handleEdit = useCallback(() => onEdit(data), [data, onEdit]);
  return (
    <View className="new-device">
      <Image className="new-device-icon" src={boxBlue}/>
      <View className="new-device-content">
        <View className="new-device-content-top">
          <View className="new-device-name">
            <Text>{getDeviceName(data)}</Text>
          </View>
        </View>
        <View className="new-device-content-bottom">
          <Image className="new-device-online" src={onlineIcon}/>
          <Text className="new-device-online-text">在线</Text>
        </View>
      </View>
    </View>
  )
}

export default memo<IProps>(SearchDevices);
