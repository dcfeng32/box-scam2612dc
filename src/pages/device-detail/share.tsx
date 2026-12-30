import del from "@/pages/device-detail/images/del.png";
import user from "@/pages/device-detail/images/user.png";
import {Image, View} from "@tarojs/components";
import {useEffect, useState} from "react";
import Taro, {useShareAppMessage} from "@tarojs/taro";
import './share.less';

import delbl from "./images/delbl.png";

const Share = () => {
  // 根据设备mac,查询所有绑定的用户
  const [userList, setUserList] = useState([]);
  useEffect(() => {
    const userListY = async () => {
      Taro.request({
        url: 'https://admin.u-home-safe.com/wx/userList',
        method: 'POST',
        header: {
          'content-type': 'application/json; charset=UTF-8'
        },
        data: {
          mac: wx.getStorageSync('mac')
        },
        success(res) {
          console.log("userList:", res)
          setUserList(res.data);
        }
      })
    }
    userListY();
  }, []);


  const [mainUserInfo, setMainUserInfo] = useState([]);
  useEffect(() => {
    const mainUserInfos = async () => {
      Taro.request({
        url: 'https://admin.u-home-safe.com/wx/mainuser',
        method: 'POST',
        header: {
          'content-type': 'application/json; charset=UTF-8'
        },
        data: {
          mac: wx.getStorageSync('mac')
        },
        success(res) {
          console.log("mainuser:", res)
          setMainUserInfo(res.data);
        }
      });
    }
    mainUserInfos();
  }, []);

  useShareAppMessage(res => {
    // 分享限制条件再其他页面处理 设备mac、时效、一次性点击，用户unionId  判断是否是主用户，
    console.log("click share");
    var msgId = new Date().getTime() + '-' + Math.floor(Math.random() * 100000);
    // 分享一次性标志
    Taro.request({
      url: 'https://admin.u-home-safe.com/wx/shareStatus',
      method: 'POST',
      header: {
        'content-type': 'application/json; charset=UTF-8'
      },
      data: {
        mac: wx.getStorageSync('mac'),
        msgId: msgId
      },
      success(rest) {
        console.log("save share msgId  succ");
      }
    })
    return {
      title: '设备共享',
      path: 'pages/device-detail/share-receive?mac=' + wx.getStorageSync('mac')
        + "&time=" + new Date() + "&status=0" + "&unionId=" + wx.getStorageSync('unionId')
        + "&deviceName=" + wx.getStorageSync('deviceName') + "&msgId=" + msgId
    }
  })

  {/*根据用户身份处理相应的逻辑  分享管理页面，显示当前设备已授权的好友 可以添加分享，删除已分享好友*/
  }
  const Userlist = (data: []) => {
    // 删除已分享的用户
    function delShareUser() {
      Taro.showModal({
        title: '提示',
        content: '确定要删除该分享用户吗？',
        confirmText: '删除',
        confirmColor: '#ff0000',
        success: (res) => {
          if (res.confirm) {
            console.log("delShareUser：", data)
            wx.setStorageSync('delUser', data.data)
            Taro.request({
              url: 'https://admin.u-home-safe.com/wx/delDevice',
              method: 'POST',
              header: {
                'content-type': 'application/json; charset=UTF-8'
              },
              data: {
                mac: wx.getStorageSync('mac'),
                unionId: wx.getStorageSync('delUser').unionId
              },
              success(res) {
                console.log("delShareUser:", res);

                // 刷新列表
                Taro.request({
                  url: 'https://admin.u-home-safe.com/wx/userList',
                  method: 'POST',
                  header: {
                    'content-type': 'application/json; charset=UTF-8'
                  },
                  data: {
                    mac: wx.getStorageSync('mac')
                  },
                  success(rest) {
                    console.log("del share user alter refresh userList:", rest)
                    setUserList(rest.data);
                  }
                });
              }
            });
          }
        }
      })
    }

    return (
      <view>
        <view className="sh-content">
          <view className="sh-edimg">
            {
              data.data.avatarUrl == null || data.data.avatarUrl == "" ? (
                <Image src={user}/>
              ) : (
                <Image src={data.data.avatarUrl}/>
              )
            }

            {
              data.data.nickName == null || data.data.nickName == ""? (
                <view className="sh-ednickName">微信用户</view>
              ) : (
                <view className="sh-ednickName">{data.data.nickName}</view>
              )
            }
          </view>

          {
            mainUser == true ? (<view className="sh-del" onClick={delShareUser}>
              <Image src={delbl}/>
            </view>) : (
              <view className="sh-del">
              </view>
            )
          }
        </view>
        <view className="sh-line"></view>
        <view className="sh-lines"></view>
      </view>
    )
  }

  const mainUser = wx.getStorageSync('mainUser');
  return (
    <View className="sh">
      <view className="sh-mainusertop"></view>
      {
        mainUserInfo.map((post) => {
          return (
            <view>
              <view className="sh-mainuser">
                <view className="sh-mainuserinfo">
                  {
                    post.avatarUrl == null || post.avatarUrl == "" ? (
                      <Image src={user}/>
                    ) : (
                      <Image src={post.avatarUrl}/>
                    )
                  }

                </view>
                <view className="sh-nicknamedesc">
                  <view className="sh-nickname">
                    {
                      post.nickName == null || post.nickName == "" ? ("微信用户") : (post.nickName)
                    }
                  </view>
                </view>
              </view>
            </view>
          )
        })
      }

      <view className="sh-edmain">
        <view className="sh-edtitle">
          共享成员
        </view>
        <view className="sh-edalluser">
          {
            userList.map((postUser) => {
              return (
                <Userlist data={postUser}/>
              )
            })
          }
        </view>
      </view>

      {
        mainUser == true ? (
          <view className="sh-sharefri">
            <button className="sh-share" openType="share">
              分享好友
            </button>
          </view>
        ) : (
          <view className="sh-sharefri">
            <button className="sh-share">
              分享无权限
            </button>
          </view>
        )
      }
    </View>
  );
}

export default Share;
