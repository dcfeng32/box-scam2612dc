import { useMemo } from "react";
import Taro from "@tarojs/taro";
import { View, Image, Text } from "@tarojs/components";

import './index.less';

interface IProps {
  icon: string;
  name: string;
}

const NavigationBar = ({ icon, name }: IProps) => {

  // 获取系统信息
  const systemInfo = useMemo(() => {
    return Taro.getSystemInfoSync()
  }, []);
  // 胶囊按钮位置信息
  const menuButtonInfo = useMemo(() => {
    return Taro.getMenuButtonBoundingClientRect();
  }, []);

  // 导航栏高度 = 状态栏到胶囊的间距（胶囊距上距离-状态栏高度） * 2 + 胶囊高度 + 状态栏高度
  const navBarHeight = (menuButtonInfo.top - systemInfo.statusBarHeight) * 2 + menuButtonInfo.height + systemInfo.statusBarHeight;
  const menuBottom = menuButtonInfo.top - systemInfo.statusBarHeight;
  const menuRight = systemInfo.screenWidth - menuButtonInfo.right;
  const menuHeight = menuButtonInfo.height;

  return (
    <View className="nav" style={{ height: navBarHeight }}>
      <View className="nav-main" style={{ height: navBarHeight }}>
        <View
          className="nav-title"
          style={{
            height: `${menuHeight}px`,
            bottom: `${menuBottom}px`,
            padding: `0 ${menuRight}px`,
          }}
        >
          <Image
            style={{ width: `${menuHeight}px`, height: `${menuHeight}px`, borderRadius: 8 }}
            src={icon}
          />
          <Text className="nav-title-text">{name}</Text>
        </View>
      </View>
    </View>
  );
}

export default NavigationBar;
