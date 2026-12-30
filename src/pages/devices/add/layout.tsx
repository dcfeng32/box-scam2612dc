import { FC, memo } from "react";
import { View, Button } from "@tarojs/components";

import './index.less';

interface IProps {
  btnText?: string;
  onBtnClick?: () => void;
}

const Layout: FC<IProps> = ({ btnText, onBtnClick, children }) => (
  <View className="layout">
    <View className="layout-content">{children}</View>
    <View className="layout-bottom">
      {onBtnClick && (
        <Button type="primary"  className="radius" style="height:45px;" onClick={onBtnClick}>{btnText}</Button>
      )}
    </View>
  </View>
);

export default memo<FC<IProps>>(Layout);
