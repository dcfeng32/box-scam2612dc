import {login} from "@/services/login";
import appConfig from '@/config/template_ext.json';
import md5 from "@/pages/index/img/md5";
import {useCallback, useState, useEffect} from 'react';
import Taro, {useRouter} from '@tarojs/taro';
import {View, Text, ScrollView, Button} from '@tarojs/components'
import product from "@/pages/device-detail/images/product.png";
import NavigationBar from '@/components/navigation-bar';
import NoDevice from '@/components/no-device';
import projectConfig from '$project';
import productConfig from '@/config/product_ext.json';
import {useAuth} from '@/models/auth';
import {useGizwitsSdk} from '@/models/sdk';
import {useDevices} from '@/models/devices';
import guideIcon from '@/assets/guide.png';
import AddDevice from './add';
import Device from './device';
import './index.less';
import mqtt from "mqtt";
import loca from "@/pages/device-detail/images/location.png";


const guides: IGuide[] = [
  {
    title: '配网指引',
    icon: guideIcon,
    desc: '将设备接通电源，短按门轴处设置键，语音提示输入管理员密码123456，#号确认，按6配网WiFi指示灯闪烁。'
  },
];


const Devices = () => {
  const {data: auth} = useAuth();
  const {fetchDeviceList, deviceMap} = useDevices();
  const {control, sdk} = useGizwitsSdk();
  const [show, setShow] = useState(false);
  const [refresherTriggered, setRefresherTriggered] = useState(false);
  const [deviceSt, setData] = useState([]);
  const {dispatch} = useAuth();
  const {params} = useRouter<{
    did: string;
    mac: string;
    dename: string;
    remoteId: string;
    token: string;
    unionId: string;
    openId: string
  }>();

  useEffect(() => {
    console.log("初始化device params：", params.mac, params.did, params.dename, params.unionId, params.openId, params.token, params.remoteId);
    if (params.mac && params.did && params.dename && params.remoteId && params.token && params.openId) {
      wx.setStorageSync('mac', params.mac);
      wx.setStorageSync('did', params.did);
      wx.setStorageSync('unionId', params.unionId);
      wx.setStorageSync('openId', params.openId);
      wx.setStorageSync('deviceName', params.dename);
      Taro.navigateTo({url: `/pages/device-detail/index?did=${params.did}&remoteId=${params.remoteId}`})
    }
  }, [])

  useEffect(() => {
    wx.setStorageSync("serUrl", "https://admin.u-home-safe.com")
    Taro.request({
      url: 'https://admin.u-home-safe.com/wx/userBindDeviceList',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        unionId: wx.getStorageSync("unionId")
      },
      success(res) {
        setData(res.data);
      }
    });
  }, [params])

  function getDeviceList() {
    let stSyncUnionId = wx.getStorageSync("unionId");
    if (!stSyncUnionId) {
      console.log("stSyncUnionId 失效", stSyncUnionId);
      wx.login({
        success(rest) {
          console.log("mini getCode:", rest);
          if (rest.code) {
            wx.request({
              url: 'https://admin.u-home-safe.com/wx/miniOnLogin',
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
              success: async function (resy) {
                console.log("miniOnLogin succ resy:", resy);
                wx.setStorageSync('unionId', resy.data[1]);
                wx.setStorageSync('openId', resy.data[0]);
                stSyncUnionId = resy.data[1];
                getDeciveUnion(stSyncUnionId);
              },
              fail: function (resy) {
                Taro.showToast({
                  title: 'get openid faily',
                  icon: 'none',
                });
                console.log("onLogin resy:", resy);
                return '';
              }
            })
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
      getDeciveUnion(stSyncUnionId);
    }

  }

  function getDeciveUnion(stSyncUnionId) {
    Taro.request({
      url: 'https://admin.u-home-safe.com/wx/userBindDeviceList',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        unionId: stSyncUnionId
      },
      success(res) {
        setData(res.data);
        // 获取giz设备状态
        const deviceStyh = res.data;
        if (deviceStyh.length > 0 && wx.getStorageSync("adver") != "888") {
          wx.showModal({
            title: '高级服务',
            content: 'WiFi信息提示全新升级了，现在升级支持短信和拨打电话实时通知您',
            showCancel: false,
            success(resr) {
              if (resr.confirm) {
                wx.setStorageSync("adver", "888");
                wx.reLaunch({
                  url: '/pages/index-me/index-me?id=999'
                })
              }
            }
          })
        }

        for (let i = 0; i < deviceStyh.length; i++) {
          Taro.request({
            url: 'https://api.gizwits.com/app/devices/' + deviceStyh[i].did,
            method: 'GET',
            header: {
              'X-Gizwits-Application-Id': appConfig.gizwits.appID,
              'X-Gizwits-User-token': wx.getStorageSync("token").substring(10, 42)
            },
            success(rest) {
              // console.log("giz deviceStatus ", i, ":", rest);
              if (rest.statusCode != 200) { // 仅仅打印报错事件
                console.log("error giz deviceStatus ", i, ":", rest);
              }

              let mac = deviceStyh[i].mac;
              if (rest.data.error_code == 9017) {
                console.log("---giz api error 9017 unbind device ---");
                // @ts-ignore
                var ts = Date.parse(new Date()) / 1000;
                wx.request({
                  url: 'https://api.gizwits.com' + '/app/bind_mac',
                  method: 'POST',
                  header: {
                    'content-type': 'application/json;charset=UTF-8',
                    'X-Gizwits-Application-Id': '96e03b7759f84d8b9782c5f5718bceb8',
                    'X-Gizwits-User-token': wx.getStorageSync("token").substring(10, 42),
                    'X-Gizwits-Timestamp': ts,
                    // @ts-ignore
                    'X-Gizwits-Signature': md5('0f979e3954ec46cda83eef90da545f01' + ts).toLowerCase()
                  },
                  data: {
                    'product_key': '085582ef0c1944cd895ddcdd037ddd2f',
                    'mac': mac
                  },
                  success: async function (resbind) {
                    console.log("giz rebind mac res:", resbind);
                  },
                  fail: function (resbind) {
                    console.log("giz rebind mac res:", resbind);
                  }
                })
              }

              // 缓存设备状态
              wx.setStorageSync(mac, rest.data.is_online);
              if (rest.data.error_code == 9014) {
                // GIZ设备不存在的情况 访问友好云查询设备在线状态
                Taro.request({
                  url: 'https://yhadmin.u-home-safe.com/device/deviceInfo',
                  method: 'GET',
                  header: {
                    'content-type': 'application/json; charset=UTF-8'
                  },
                  data: {
                    mac: mac,
                  },
                  success(yhres) {
                    console.log("froi:", i, "yh deviceInfo:", yhres);
                    let online = yhres.data.data.isOnline;

                    let status: boolean;
                    if (online == 0) {
                      status = false;
                      wx.setStorageSync(mac, status);
                    } else {
                      status = true;
                      wx.setStorageSync(mac, status);
                    }
                    Taro.request({
                      url: 'https://admin.u-home-safe.com/wx/updateOnline',
                      method: 'POST',
                      header: {
                        'content-type': 'application/json; charset=UTF-8'
                      },
                      data: {
                        mac: mac,
                        status: status
                      },
                      success(ret) {
                        console.log("deviceCount ", i, "yh update deviceOnline：", ret)
                      }, fail(resty) {
                        console.log("updateOnline fail:", resty)
                      }
                    })
                  }, fail(yhres) {
                    console.log("yh deviceInfo fail:", yhres)
                  }
                })
              }
              // 拿到设备在线状态再去保存系统，同时显示界面 报错情况不跟新后台
              if (rest.data.is_online != undefined) {
                Taro.request({
                  url: 'https://admin.u-home-safe.com/wx/updateOnline',
                  method: 'POST',
                  header: {
                    'content-type': 'application/json; charset=UTF-8'
                  },
                  data: {
                    mac: mac,
                    status: rest.data.is_online
                  },
                  success() {
                    // console.log("deviceCount ", i, "yh update deviceOnline：", resty)
                  }, fail(resty) {
                    console.log("updateOnline fail:", resty)
                  }
                })
              }
            }, fail(rest) {
              console.log("gizwits fail:", rest)
            }
          });
        }
      }
    });
  }

  const handleClick = useCallback((device: IDevice) => {
    wx.setStorageSync('mac', device.mac);
    wx.setStorageSync('did', device.did);
    wx.setStorageSync('deviceName', device.dename);
    Taro.navigateTo({url: `/pages/device-detail/index?did=${device.did}&online=${device.online}`})
    // console.log('subscribe', device)
    const target = Object.values(deviceMap).find(item => item.mac === device.mac)
    if (target) {
      sdk?.subscribe(target)
    }
  }, [sdk, deviceMap]);

  const handleClose = useCallback(() => {
    Taro.request({
      url: 'https://admin.u-home-safe.com/wx/userBindDeviceList',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        unionId: wx.getStorageSync("unionId")
      },
      success(res) {
        setData(res.data);
      },
      fail(res) {
        console.log("userBindDeviceList res", res);
      }
    });
    setShow(false);
  }, []);

  const handleControl = useCallback(() => {
  }, [control])

  const handleRefresh = useCallback(async () => {
    setRefresherTriggered(true);
    // await fetchDeviceList();
    setRefresherTriggered(false);
    // }, [fetchDeviceList])
  }, [])

  useEffect(() => {
    getDeviceList();
    const getBindList = setInterval(function () {
      getDeviceList();
    }, 10 * 1000)
    return () => {
      clearInterval(getBindList);
    }
  }, []);


  const handleLoginSuccess = useCallback((data: IAuth) => {
    dispatch({type: 'signin', payload: data});
    wx.setStorageSync('auth', 'true');
    wx.setStorageSync('token', JSON.stringify(data));
    console.log("login cache token:", wx.getStorageSync("token"));
  }, [dispatch, setShow]);


  const handauthAdd = useCallback(async () => {
    onAdd();
  }, [handleLoginSuccess]);

  const onAdd = async () => {
    console.log("auth:", auth);
    setShow(true);

    wx.getLocation({
      isHighAccuracy: true, // 开启地图精准定位
      type: 'gcj02', // 地图类型
      success(res) {
        console.log("location res:", res);
      }, fail(res) {
        console.log("用户位置授权失败：", res);
      }
    })

    wx.login({
      success(rest) {
        console.log("mini getCode:", rest);
        if (rest.code) {
          wx.request({
            url: 'https://admin.u-home-safe.com/wx/miniOnLogin',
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
            success: async function (resy) {
              console.log("miniOnLogin succ resy:", resy);
              wx.setStorageSync('unionId', resy.data[1]);
              wx.setStorageSync('openId', resy.data[0]);

              // await拿到结果再执行后续函数
              const loginRes = await login(resy.data[0]);
              // 会报错token无效，9004登陆失败 而造成弹框失败
              console.log("gizwits loginRes:", loginRes);
              if (loginRes.statusCode === 400) {
                wx.request({
                  url: 'https://api.gizwits.com/app/users', //url带did
                  data: {
                    "phone_id": wx.getStorageSync("unionId")
                  },
                  header: {
                    'X-Gizwits-Application-Id': '96e03b7759f84d8b9782c5f5718bceb8',
                  },
                  method: "POST",
                  success(res) {
                    console.log("res userto:", res);
                    wx.setStorageSync('token', JSON.stringify(res.data));
                    // @ts-ignore
                    handleLoginSuccess(res.data);
                    wx.hideLoading();
                  },
                  fail(res) {
                    console.log("users fail:" + JSON.stringify(res));
                  }
                })
              } else if (loginRes.statusCode === 201) {
                // @ts-ignore
                handleLoginSuccess(loginRes.data);
                wx.hideLoading();
              } else {
                wx.hideLoading();
                Taro.showToast({
                  // @ts-ignore
                  title: loginRes.data.error_code,
                  icon: 'none',
                });
              }
            },
            fail: function (resy) {
              Taro.showToast({
                title: 'get openid faily',
                icon: 'none',
              });
              console.log("onLogin resy:", resy);
              return '';
            }
          })
        } else {
          return;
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
  };


  // @ts-ignore
  // @ts-ignore
  return (
    <View className="devices page">
      <NavigationBar
        icon={product}
        name={projectConfig.projecticon}
      />
      <View className="devices-header">
        <Text className="devices-header-title">我的设备</Text>
        <Button className="radius" style="padding: 1px 20px;font-size: 15px;" type="primary" size="mini"
                onClick={handauthAdd}
        >+ 添加</Button>
      </View>

      {
        deviceSt.length > 0 ? (
          <View className="devices-content">
            <ScrollView
              scrollY
              // refresherEnabled
              refresherBackground="#f0f0f0"
              refresherTriggered={refresherTriggered}
              onRefresherRefresh={handleRefresh}
            >
              {
                deviceSt.map((d) => {
                  // eslint-disable-next-line no-shadow
                  const product = productConfig.product_list.find(p => p.productKey === "085582ef0c1944cd895ddcdd037ddd2f");

                  return product &&
                    <Device key={d.id} data={d} product={product} status={d.online} onClick={handleClick}
                            onControl={handleControl}
                    />
                })
              }
            </ScrollView>
          </View>
        ) : (
          <View className="devices-empty">
            <NoDevice onClick={onAdd}/>
          </View>
        )
      }
      <AddDevice
        show={show}
        guides={guides}
        onClose={handleClose}
      />

      {/*{*/}
      {/*  show ? null :*/}
      {/*    <view className="edition">*/}
      {/*    MINISAFEBOX v1.0.100*/}
      {/*    </view>*/}
      {/*}*/}
    </View>
  )
}

export default Devices;
