import Taro from "@tarojs/taro";
import {useEffect, useState} from "react";
import {Image, View} from "@tarojs/components";
import recodenull from "@/pages/device-detail/images/recodenull.png";
import open from "@/pages/device-detail/images/open.png";
import openRemote from "@/pages/device-detail/images/open_remote.png";
import lev0 from "@/pages/device-detail/images/lev0.png";

import addFace from "@/pages/device-detail/images/add-face.png";
import addFri from "@/pages/device-detail/images/add-fri.png";
import addPsw from "@/pages/device-detail/images/add-psw.png";
import alaPsw from "@/pages/device-detail/images/ala-psw.png";
import alaFri from "@/pages/device-detail/images/ala-fri.png";
import delnc from "@/pages/device-detail/images/delnc.png";
import apalm from "@/pages/device-detail/images/apalm.png";
import opalm from "@/pages/device-detail/images/opalm.png";
import cardGj from "@/pages/device-detail/images/cardGj.png";
import zjmGj from "@/pages/device-detail/images/zjmGj.png";

import alaXpfri from "@/pages/device-detail/images/ala-xp-fri.png";
import alaXppsw from "@/pages/device-detail/images/ala-xp-psw.png";
import alaZd from "@/pages/device-detail/images/ala-zd.png";
import notiClear from "@/pages/device-detail/images/noti-clear.png";
import openClose from "@/pages/device-detail/images/open-close.png";
import openFace from "@/pages/device-detail/images/open-face.png";
import openFri from "@/pages/device-detail/images/open-fri.png";
import alaKq from "@/pages/device-detail/images/ala-kq.png";
import openPsw from "@/pages/device-detail/images/open-psw.png";
import openSafe from "@/pages/device-detail/images/open-safe.png";
import openYaoshi2 from "@/pages/device-detail/images/open-yaoshi2.png";
import alaFace from "@/pages/device-detail/images/ala-face.png";
import refuse from "@/pages/device-detail/images/ala-refuse.png";
import alaAllopen from "@/pages/device-detail/images/ala-allopen.png";

import classnames from "classnames";
import './recode.less';


// 界面
const Recode = () => {
  const handleVal = "open";
  const handleVals = "alarm";

  function Counter({initialCount}) {
    const [show, setCount] = useState(initialCount);

    // 拿到数据，显示循环展示view容器，页面显示的条数根据后台返回显示
    const [recodeListOpen, setRecodeListOpen] = useState([]);
    const [recodeListAlarm, setRecodeListAlarm] = useState([]);

    useEffect(() => {
      const recodeList = async () => {
        Taro.request({
          url: 'https://admin.u-home-safe.com/wx/allOpen',
          method: 'POST',
          data: {
            mac: wx.getStorageSync('mac'),
          },
          header: {
            'content-type': 'application/json; charset=UTF-8'
          },
          success(res) {

            // 清洗数据，解决图片刷新的问题
            const cleanedData = (res.data || []).map(item => ({
              ...item,
              idp: item.idp && item.idp !== "00" ? item.idp : null,
              idv: item.idv && item.idv !== "00" ? item.idv : null,
              // 确保 content 和 time 有值
              imageKey: Date.now(), // 这会强制重新加载图片
              content: item.content || '未知记录',
              time: item.time || new Date().toLocaleString()
            }));
            setRecodeListOpen(cleanedData);

            // setRecodeListOpen(res.data);
          }
        });
      }

      const recodeListAlarmSt = async () => {
        Taro.request({
          url: 'https://admin.u-home-safe.com/wx/allAlarm',
          method: 'POST',
          data: {
            mac: wx.getStorageSync('mac'),
          },
          header: {
            'content-type': 'application/json; charset=UTF-8'
          },
          success(res) {

            const cleanedData = (res.data || []).map(item => ({
              ...item,
              idp: item.idp && item.idp !== "00" ? item.idp : null,
              idv: item.idv && item.idv !== "00" ? item.idv : null,
              // 确保 content 和 time 有值
              imageKey: Date.now(), // 这会强制重新加载图片
              content: item.content || '未知记录',
              time: item.time || new Date().toLocaleString()
            }));
            setRecodeListAlarm(cleanedData);

            // setRecodeListAlarm(res.data);
          }
        });
      }
      recodeList();
      recodeListAlarmSt();
    }, []); // 写入两个参数  数值改变时执行该函数

    function previewIdv(e) {
      let idv = e.currentTarget.dataset.id;
      console.log("++++++++++++视频预览+++++++++++++++", idv);
      wx.previewMedia({
        sources: [{url: idv, type: 'video'}],
      });

    }

    function previewIdp(e) {
      let idp = e.currentTarget.dataset.id;
      console.log("+++++++++++++++++++++++++++", idp);
      wx.previewImage({
        urls: [idp]
      })
    }

    // 真实环境
    if (show === "open") {
      return (
        <View>
          <view className="re-head">
            <view className={classnames('re-open-head', show)} onClick={() => setCount(handleVal)}>开门记录</view>
            <view className={classnames('re-alarm-head', show)} onClick={() => setCount(handleVals)}>报警记录</view>
          </view>
          <view className="re-lineHead"></view>
          <view className={classnames('re-lineColor', show)}></view>

          {
            recodeListOpen.length > 0 ? (
              <View className="devices-content">
                {
                  recodeListOpen.map((post) => {
                    let allImg = "";
                    let idp = "https://img.u-home-safe.com/" + post.idp + ".png";
                    let idv = "https://img.u-home-safe.com/" + post.idv + ".mp4";
                    if (post.content == "密码开箱") {
                      allImg = openPsw;
                    } else if (post.content == "指纹或密码开箱") {
                      allImg = open;
                    } else if (post.content == "远程开箱申请") {
                      allImg = openRemote;
                    } else if (post.content == "远程开箱成功") {
                      allImg = open;
                    } else if (post.content.substring(0, 5) == "添加掌静脉") {
                      allImg = apalm;
                    } else if (post.content.endsWith("掌静脉开箱")) {
                      allImg = opalm;
                    } else if (post.content == "指纹开箱") {
                      allImg = openFri;
                    } else if (post.content == "人脸识别开箱") {
                      allImg = openFace;
                    } else if (post.content == "应急钥匙开箱") {
                      allImg = openYaoshi2;
                    } else if (post.content == "备用钥匙开箱") {
                      allImg = openYaoshi2;
                    } else if (post.content == "安全模式开箱") {
                      allImg = openSafe;
                    } else if (post.content == "箱门已关") {
                      allImg = openClose;
                    } else if (post.content.substring(0, 4) == "添加人脸") {
                      allImg = addFace;
                    } else if (post.content.substring(0, 4) == "添加密码") {
                      allImg = addPsw;
                    } else if (post.content.substring(0, 4) == "添加指纹") {
                      allImg = addFri;
                    } else if (post.content == "删除人脸或设备恢复出厂设置") {
                      allImg = notiClear;
                    } else if (post.content == "删除密码或设备恢复出厂设置") {
                      allImg = notiClear;
                    } else if (post.content == "删除指纹或设备恢复出厂设置") {
                      allImg = notiClear;
                    } else if (post.content == "删除NFC卡或设备恢复出厂设置") {
                      allImg = notiClear;
                    } else if (post.content.substring(0, 4) == "删除指纹") {
                      allImg = delnc
                    } else if (post.content.substring(0, 4) == "删除密码") {
                      allImg = delnc
                    } else if (post.content.substring(0, 4) == "删除面容") {
                      allImg = delnc
                    } else if (post.content.substring(0, 6) == "恢复出厂设置") {
                      allImg = delnc
                    } else {
                      allImg = open
                    }
                    return (
                      <View key={post.id}>
                        <view className="re-re-contentYH">
                          <view className="re-re-content">
                            <view className="re-content-left">
                              <Image     src={allImg}/>
                            </view>
                            <view>
                              <view className="re-content">{post.content}</view>
                              <view className="re-time">{post.time}</view>
                            </view>
                          </view>

                          {/*视频和图片*/}
                          <view className="re-content-leftss">
                            {
                              post.idv !== "00" ? (
                                <view className="re-content-lefts"><Image  key={`${post.id}-${post.imageKey}`} src={idv} data-id={idv} onClick={previewIdv}/>
                                </view>
                              ) : (
                                <view>
                                </view>
                              )
                            }
                            {
                              post.idp !== "00" ? (
                                <view className="re-content-lefts"><Image  key={`${post.id}-${post.imageKey}`} src={idp} data-id={idp} onClick={previewIdp}/>
                                </view>
                              ) : (
                                <view>
                                </view>
                              )
                            }
                          </view>
                        </view>

                        <view className="re-line"></view>
                      </View>
                    )
                  })
                }
              </View>
            ) : (
              <view className="recode-null">
                <Image src={recodenull}/>
                <view>无记录</view>
              </view>
            )
          }

        </View>
      );
    }

    if (show === "alarm") {
      return (
        <View>
          <view className="re-head">
            <view className={classnames('re-open-head', show)} onClick={() => setCount(handleVal)}>开门记录</view>
            <view className={classnames('re-alarm-head', show)} onClick={() => setCount(handleVals)}>报警记录</view>
          </view>
          <view className="re-lineHead"></view>
          <view className={classnames('re-lineColor', show)}></view>

          {
            recodeListAlarm.length > 0 ? (
              <View className="devices-content">
                {
                  recodeListAlarm.map((posts) => {
                    let allImg = "";
                    let idp = "https://img.u-home-safe.com/" + posts.idp + ".png";
                    let idv = "https://img.u-home-safe.com/" + posts.idv + ".mp4";
                    if (posts.content == "拒绝远程开箱") {
                      allImg = refuse;
                    }
                    if (posts.content == "设备低电量告警") {
                      allImg = lev0;
                    }
                    if (posts.content == "设备震动告警") {
                      allImg = alaZd;
                    }
                    if (posts.content == "多次密码错误告警") {
                      allImg = alaPsw;
                    }
                    if (posts.content == "多次指纹错误告警") {
                      allImg = alaFri;
                    }
                    if (posts.content == "箱门常开提醒") {
                      allImg = alaAllopen;
                    }
                    if (posts.content == "胁迫指纹开箱") {
                      allImg = alaXpfri;
                    }
                    if (posts.content == "电量严重不足告警") {
                      allImg = lev0;
                    }
                    if (posts.content == "胁迫密码开箱") {
                      allImg = alaXppsw;
                    }
                    if (posts.content == "人脸多次识别错误告警" || posts.content == "人脸或掌静脉多次错误告警") {
                      allImg = alaFace;
                    }
                    if (posts.content == "保险柜异常") {
                      allImg = alaZd;
                    }
                    if (posts.content == "多次卡片错误告警") {
                      allImg = cardGj;
                    }
                    if (posts.content == "多次错误掌静脉告警") {
                      allImg = zjmGj;
                    }
                    if (posts.content == "空气质量差告警"){
                      allImg = alaKq
                    }
                    return (
                      <View key={posts.id}>
                        <view className="re-re-contentYH">
                          <view className="re-re-content">
                            <view className="re-content-left">
                              <Image className="conImg" src={allImg}/>
                            </view>
                            <view>
                              <view className="re-content">{posts.content}</view>
                              <view className="re-time">{posts.time}</view>
                            </view>
                          </view>

                          {/*视频和图片*/}
                          <view className="re-content-leftss">
                            {
                              posts.idv !== "00" ? (
                                <view className="re-content-lefts"><Image  key={`${posts.id}-${posts.imageKey}`} src={idv} data-id={idv} onClick={previewIdv}/>
                                </view>
                              ) : (
                                <view>
                                </view>
                              )
                            }
                            {
                              posts.idp !== "00" ? (
                                <view className="re-content-lefts"><Image  key={`${posts.id}-${posts.imageKey}`} src={idp} data-id={idp} onClick={previewIdp}/>
                                </view>
                              ) : (
                                <view>
                                </view>
                              )
                            }
                          </view>
                        </view>
                        <view className="re-line"></view>
                      </View>
                    )
                  })
                }
              </View>
            ) : (
              <view className="recode-null">
                <Image src={recodenull}/>
                <view>无记录</view>
              </view>
            )
          }
        </View>
      );
    }
  }

  return <view className="re">
    <view>
      <Counter initialCount={handleVal}/>
    </view>
  </view>
}

export default Recode;
