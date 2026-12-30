import {useCallback, useEffect, useMemo, useState} from "react";
import Taro, {useRouter} from "@tarojs/taro";
import {View, Text, Picker} from "@tarojs/components";
import {useDevices} from "@/models/devices";
import {unbindDevice, updateDeviceInfo} from "@/services/open-api";
import Touchable from "@/components/touchable";
import InputModal from "@/components/input-modal";
import productConfig from "@/config/product_ext.json";
import DeviceDetailItem from "./components/device-detail-item";

import "./setting.less";


const Setting = () => {

  const {params} = useRouter<{ did: string }>();
  const {deviceMap, dispatch} = useDevices();
  const device = useMemo(() => deviceMap[params.did], [deviceMap, params.did]);
  const product = useMemo(() => productConfig.product_list.find(p => (
    device && p.productKey === device.productKey)
  ), [device]);
  // console.log("deviceInfo", device);

  let deviceName = (device && device.dev_alias) || (product && product.name) || '';
  const [edit, setEdit] = useState(false);
  const [poffp, setPoffp] = useState(false);
  const [picker, setPicker] = useState(false);
  const [arr, setArr] = useState(["全部通知", "仅报警", "关闭"]);
  const [pickVal, setPickVal] = useState(1);
  const [pofff, setPofff] = useState(false);
  const [poffm, setPoffm] = useState(false);
  const [poffpalm, setPoffpalm] = useState(false);
  const [poffnfc, setPoffNfc] = useState(false);
  const [travelMode, setTravelMode] = useState(false);

  // 初始化显示状态
  useEffect(() => {
    Taro.request({
      url: 'https://admin.u-home-safe.com/posit/seleByMac',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        mac: wx.getStorageSync("mac"),
      },
      success(res) {
        setPickVal(res.data.re1)
      }
    });
  }, [])

  // poff显示事件
  useEffect(() => {
    // let time1 = new Date().getTime();
    Taro.request({
      url: 'https://admin.u-home-safe.com/poff/isShowPoff',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        mac: wx.getStorageSync("mac"),
        type: "psw",
      },
      success(res) {
        // console.log("psw res:", res);
        setPoffp(!res.data);
      }
    });
  }, [])

  useEffect(() => {
    Taro.request({
      url: 'https://admin.u-home-safe.com/poff/isShowPoff',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        mac: wx.getStorageSync("mac"),
        type: "finger",
      },
      success(res) {
        // console.log("finger res:", res);
        setPofff(!res.data);
      }
    });
  }, [])

  useEffect(() => {
    Taro.request({
      url: 'https://admin.u-home-safe.com/poff/isShowPoff',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        mac: wx.getStorageSync("mac"),
        type: "face",
      },
      success(res) {
        // console.log("face res:", res);
        setPoffm(!res.data);
      }
    });
  }, [])

  useEffect(() => {
    Taro.request({
      url: 'https://admin.u-home-safe.com/poff/isShowPoff',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        mac: wx.getStorageSync("mac"),
        type: "palm",
      },
      success(res) {
        // console.log("face res:", res);
        setPoffpalm(!res.data);
      }
    });
  }, [])

  useEffect(() => {
    Taro.request({
      url: 'https://admin.u-home-safe.com/poff/isShowPoff',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        mac: wx.getStorageSync("mac"),
        type: "nfc",
      },
      success(res) {
        // console.log("face res:", res);
        setPoffNfc(!res.data);
      }
    });
  }, [])

  function handleEdit() {
    // 判断是否是主用户
    Taro.request({
      url: 'https://admin.u-home-safe.com/wx/mainUser',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        unionId: wx.getStorageSync("unionId"),
        mac: wx.getStorageSync('mac')
      },
      success(res) {
        console.log("mainuser res:", res);
        if (res.data == 1) {
          wx.setStorageSync('mainUser', true)
          setEdit(true);
        } else {
          wx.setStorageSync('mainUser', false);
          Taro.showToast({
            title: "分享的设备无权限修改哦",
            icon: 'none',
          });
        }
      }
    });
  }

  // 取消命名
  const handleClose = useCallback(() => setEdit(false), []);

  // 修改名字
  const handleRename = useCallback(async (dev_alias) => {
    if (!dev_alias) {
      Taro.showToast({title: '设备名不能为空', icon: 'none'});
      return;
    }
    if (deviceName === dev_alias) {
      setEdit(false);
      return;
    }
    // 系统同步
    wx.request({
      url: 'https://admin.u-home-safe.com/wx/editDeviceName',
      method: 'POST',
      data: {
        mac: wx.getStorageSync("mac"),
        deviceName: dev_alias
      },
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      success: function (rety) {
        console.log("editDeviceName succ", rety);
        wx.showToast({
          title: "修改成功",
          icon: "none"
        })
      },
      fail: function (rety) {
        console.log("editDeviceName fail", rety)
      }
    })

    const res = await updateDeviceInfo(params.did, dev_alias);
    console.log("giz update deviceName", res)
    if (res.statusCode === 200) {
      const payload = {did: params.did, data: {dev_alias}};
      dispatch({type: 'update', payload});
      setEdit(false);
    } else {
      // Taro.showToast({title: '重命名失败', icon: 'none'});
      setEdit(false);
    }
  }, [deviceName, dispatch, params.did]);

  const unbind = useCallback(async () => {
    const res = await unbindDevice(params.did);
    console.log('unbind giz res', res);
    // 删除后台
    wx.request({
      url: 'https://admin.u-home-safe.com/wx/delDevice',
      method: 'POST',
      data: {
        mac: wx.getStorageSync('mac'),
        unionId: wx.getStorageSync('unionId')
      },
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      success: function (rest) {
        console.log("del secc:", rest);
      },
      fail: function (rest) {
        console.log("del fail:", rest);
      }
    })
    Taro.reLaunch({url: `/pages/devices/index?did=1`})

    if (res.statusCode === 200) {
      // Taro.navigateBack({delta: 2});
      dispatch({type: 'remove', payload: {did: params.did}});
    } else {
      // Taro.showToast({title: '移除失败', icon: 'none'});
    }
  }, [params.did, dispatch])

  const deviceInfo = useCallback(() => {
    // 获取信号强度，显示
    Taro.request({
      url: 'https://admin.u-home-safe.com/wx/allRecode',
      method: 'POST',
      data: {
        mac: wx.getStorageSync('mac'),
      },
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      success(res) {
        let rssiList = [];
        console.log("all recode:", res.data);
        console.log("====================" + res.data.length);
        if (res.data.length == 0) {
          while (rssiList.length < 10) {
            rssiList.push("0");
          }
        } else if (res.data.length > 0 && res.data.length < 10) {
          // 小于10数组补0
          for (let i = res.data.length - 1; i < res.data.length; i--) {
            let rssi = res.data[i].rssi;
            if (rssi == "" || rssi == null) {
              rssiList.push("0")
            } else {
              rssiList.push(rssi.replace("-", ""));
            }
            if (i == 0) {
              break;
            }
          }
          while (rssiList.length < 10) {
            rssiList.unshift("0");
          }
        } else { // 大于等于10
          for (let i = 9; i >= 0; i--) {
            let rssi = res.data[i].rssi;
            if (rssi == "" || rssi == null) {
              rssiList.push("0")
            } else {
              rssiList.push(rssi.replace("-", ""));
            }
          }
        }
        if (res.data.length == 0) {
          wx.setStorageSync("rssi", "/");
        }else{
          wx.setStorageSync("rssi", res.data[0].rssi);
        }
        wx.setStorageSync("rssiList", rssiList);
        Taro.navigateTo({url: `/pages/device-info/device-info`})
      }
    });

  }, []);


  const handleRemove = useCallback(() => {
    Taro.showModal({
      title: '提示',
      content: '确定要删除该设备吗？',
      confirmText: '删除',
      confirmColor: '#ff0000',
      success: (res) => {
        if (res.confirm) {
          unbind();
        }
      }
    })
  }, [unbind]);

  function handleRemoveByUser() {
    Taro.showModal({
      title: '提示',
      content: '确定要删除该账号下绑定的所有设备吗？',
      confirmText: '删除',
      confirmColor: '#ff0000',
      success: (res) => {
        if (res.confirm) {
          // 删除后台
          wx.request({
            url: 'https://admin.u-home-safe.com/wx/delDeviceAllByUserId',
            method: 'POST',
            data: {
              mac: wx.getStorageSync('mac'),
              unionId: wx.getStorageSync('unionId')
            },
            header: {
              'content-type': 'application/json; charset=UTF-8'
            },
            success: function (rest) {
              console.log("del secc:", rest);
              Taro.reLaunch({url: `/pages/devices/index?did=1`})
            },
            fail: function (rest) {
              console.log("del fail:", rest);
              Taro.showToast({title: '删除失败', icon: 'none'});
            }
          })
        }
      }
    })
  }

  // 初始化同步出行模式状态
  function travelModeHanle() {
    Taro.navigateTo({url: "/pages/device-detail/travel-mode/travel-mode?mac=" + wx.getStorageSync('mac')})
  }

  // 该界面循环查询出行模式数据库，弹框最新一条出行的状态

  // 短信/电话绑定手机号
  function handlePhone() {
    Taro.navigateTo({url: `/pages/device-detail/bind-phone/bind-phone`})
  }


  function handlesmPhone() {
    Taro.navigateTo({url: `/pages/device-detail/bind-phone/bind-smphone`})
  }

  // function dpointswitch() {
  //     Taro.navigateTo({url: `/pages/device-detail/dpointswitch/dpointswitch`})
  // }

  function handlePswName() {
    Taro.navigateTo({url: `/pages/device-detail/switchname/psw`})
  }

  function handleFaceName() {
    Taro.navigateTo({url: `/pages/device-detail/switchname/face`})
  }

  function handlePalmName() {
    Taro.navigateTo({url: `/pages/device-detail/switchname/palm`})
  }

  function handleFriName() {
    Taro.navigateTo({url: `/pages/device-detail/switchname/finger`})
  }

  function handleNfcName() {
    Taro.navigateTo({url: `/pages/device-detail/switchname/nfc`})
  }


  // 处理分享好友，创键页面
  const handleShare = useCallback(
    () => {
      Taro.navigateTo({url: `/pages/device-detail/share`})
    }, []);


  const handlePosition = useCallback(
    () => {
      Taro.navigateTo({url: `/pages/device-detail/position/position`})
    }, []);

  function pickSelect(e) {
    console.log("value:", e.detail.value);
    setPickVal(e.detail.value);
    // 将选择的数据保存到系统
    wx.request({
      url: 'https://admin.u-home-safe.com/posit/upByNotiMac',
      method: 'POST',
      data: {
        mac: wx.getStorageSync('mac'),
        value: e.detail.value
      },
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
    })
  }

  return (
    <View className="device-setting">
      <view style="width:60rpx;height:20rpx">
      </view>

      <Touchable className="device-setting-button" onClick={handleEdit}>
        <DeviceDetailItem name="修改名称" arrow>
          <Text>{deviceName}</Text>
        </DeviceDetailItem>
      </Touchable>

      {
        poffp ? (
          <view>
            <Touchable className="device-setting-button" onClick={handlePswName}>
              <DeviceDetailItem name="密码名称" arrow>
              </DeviceDetailItem>
            </Touchable>
          </view>) : (<view></view>)
      }

      {
        pofff ? (<view>
          <Touchable className="device-setting-button" onClick={handleFriName}>
            <DeviceDetailItem name="指纹名称" arrow>
            </DeviceDetailItem>
          </Touchable>
        </view>) : (<view></view>)
      }

      {
        poffm ? (<view>
          <Touchable className="device-setting-button" onClick={handleFaceName}>
            <DeviceDetailItem name="面容名称" arrow>
            </DeviceDetailItem>
          </Touchable>
        </view>) : (<view></view>)
      }

      {
        poffpalm ? (<view>
          <Touchable className="device-setting-button" onClick={handlePalmName}>
            <DeviceDetailItem name="掌静脉名称" arrow>
            </DeviceDetailItem>
          </Touchable>
        </view>) : (<view></view>)
      }

      {
        poffnfc ? (<view>
          <Touchable className="device-setting-button" onClick={handleNfcName}>
            <DeviceDetailItem name="NFC卡名称" arrow>
            </DeviceDetailItem>
          </Touchable>
        </view>) : (<view></view>)
      }


      <Touchable className="device-setting-button" onClick={deviceInfo}>
        <DeviceDetailItem name="设备信息" arrow>
        </DeviceDetailItem>
      </Touchable>


      <view style="width:60rpx;height:20rpx">
      </view>
      <Touchable className="device-setting-button" onClick={handlesmPhone}>
        <DeviceDetailItem name="短信通知" arrow>
        </DeviceDetailItem>
      </Touchable>

      <Touchable className="device-setting-button" onClick={handlePhone}>
        <DeviceDetailItem name="电话通知" arrow>
        </DeviceDetailItem>
      </Touchable>


      <Picker mode="selector" onChange={pickSelect} range={arr} value={pickVal}>
        <Touchable className="device-setting-button">
          <DeviceDetailItem name="高级提示" arrow>
            {arr[pickVal]}
          </DeviceDetailItem>
        </Touchable>
      </Picker>

      <view style="width:60rpx;height:20rpx">
      </view>

      <Touchable className="device-setting-button" onClick={handlePosition}>
        <DeviceDetailItem name="设备定位"></DeviceDetailItem>
      </Touchable>
      {
        wx.getStorageSync('did').substring(0, 2) == "yh" ? (
          <Touchable className="device-setting-button" onClick={travelModeHanle}>
            <DeviceDetailItem name="出行模式" arrow>
            </DeviceDetailItem>
          </Touchable>
        ) : (<view></view>)
      }


      <Touchable className="device-setting-button" onClick={handleShare}>
        <DeviceDetailItem name="设备分享"></DeviceDetailItem>
      </Touchable>


      <Touchable className="device-setting-button" onClick={handleRemove}>
        <DeviceDetailItem name={<Text className="device-setting-remove">删除设备</Text>}/>
      </Touchable>

      {/*<Touchable className="device-setting-button" onClick={handleRemoveByUser}>*/}
      {/*  <DeviceDetailItem name={<Text className="device-setting-remove">批量删除</Text>}/>*/}
      {/*</Touchable>*/}

      <InputModal
        show={edit}
        title="更改设备名称"
        value={deviceName}
        onClose={handleClose}
        onConfirm={handleRename}
      />
    </View>
  );
}

export default Setting;
