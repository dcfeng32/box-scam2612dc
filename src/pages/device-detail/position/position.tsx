import './position.less';
import {CoverView, Map} from "@tarojs/components"
import device from "@/pages/device-detail/images/product.png";
import sx from "@/pages/device-detail/images/sx.png";
import loca from "@/pages/device-detail/images/location.png";
import {useEffect, useState} from "react";
import Taro from "@tarojs/taro";
import request from "mini_program_gizwits_sdk/dist/src/request";

const Position = () => {

  const [latitude, setLatitude] = useState(0);
  const [longitude, setLongitude] = useState(0);
  const [scale,] = useState(16);
  const [markers, setMarkers] = useState([]);

  function getLocation() {
    wx.request({
      url: 'https://admin.u-home-safe.com/posit/seleByMac',
      method: 'POST',
      data: {
        mac: wx.getStorageSync('mac')
      },
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      success(res) {
        console.log("device posit:", res);
        let latitude1 = res.data.latitude;
        let longitude1 = res.data.longitude;
        setLatitude(latitude1)
        setLongitude(longitude1)
        var json =
          {
            id: 1,
            latitude: latitude1,
            longitude: longitude1,
            iconPath: loca,
            callout: {
              content: wx.getStorageSync("deviceName"),
              color: '#000000',
              fontSize: 14,
              borderWidth: 1,
              borderRadius: 6,
              borderColor: '#5688ff',
              bgColor: '#ffffff',
              padding: 5,
              display: 'ALWAYS',
              textAlign: 'center'
            }
          }
        var latArr = [];
        latArr.push(json);
        setMarkers(latArr)

        Taro.showToast({
          title: "已刷新",
          icon: 'none'
        })
      },
      fail() {
      }
    })


    // wx.getLocation({
    //   isHighAccuracy: true, // 开启地图精准定位
    //   type: 'gcj02', // 地图类型
    //   success(res) {
    //     setLatitude(res.latitude);
    //     setLongitude(res.longitude);
    //     console.log("location res:", res);
    //   }
    // })
  }


  useEffect(() => {
    getLocation()
  }, [])

  return (
    <view className="re">
      <view>
        <Map id="myMap" style="width: 100%; height: 540px;" latitude={latitude} longitude={longitude}
             scale={scale} markers={markers} show-location
        >
          <CoverView slot="callout">
            <CoverView className="customCallout" marker-id={1}>
            </CoverView>
          </CoverView>
        </Map>
      </view>

      <view
        style="background-color: rgb(255, 255, 255);height: 360px;border-radius: 20px;position: absolute;top: 400px;width: 100%;">
        <view style="padding: 20px;">
          <view style="font-size: 18px;display: flex;flex-direction: row;justify-content: space-between;">
            <view style="height: 25px;line-height: 25px;font-size: 20px;"> 我的设备
            </view>
            <view onClick={getLocation}>
              <image style="width: 25px;height: 25px;" src={sx}></image>
            </view>
          </view>
          <view style="background-color: rgb(218, 218, 218);height: 1px;width: 100%;margin-top: 3px;"></view>

          <view style="display: flex;flex-direction: row;margin-top: 14px;justify-content: space-between;">
            <view style="display: flex;flex-direction: row;">
              <view>
                <image style="width: 50px;height: 50px;" src={device}></image>
              </view>
              <view style="margin-left: 10px;">
                <view style="height: 30px;line-height: 30px;font-size: 18px;">
                  {wx.getStorageSync("deviceName")}
                </view>
                <view style="height: 20px;line-height: 20px;font-size: 12px;color: rgb(83, 83, 83);">
                  NO.{wx.getStorageSync("mac").toUpperCase()}
                </view>
              </view>
            </view>
          </view>
          <view style="font-size: 12px;color: rgb(83, 83, 83);margin-top: 8px;">
            请知晓设备基于WiFi信号定位，信号中断后显示的定位和设备当前的位置可能不一致
          </view>
        </view>
      </view>
    </view>

  )
}

export default Position;
