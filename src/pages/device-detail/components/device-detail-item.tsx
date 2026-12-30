import { FC, memo, ReactNode } from "react";
import classnames from "classnames";
import { Image, View, Text } from "@tarojs/components";

import rightIcon from "../images/right.png";
import rightGrayIcon from "../images/right_offline.png";
import "./device-detail-item.less";

interface IProps {
  name: ReactNode;
  gray?: boolean;
  icon?: string;
  arrow?: boolean;
}

const DeviceDetailItem: FC<IProps> = memo(({ children, icon, name, gray = false, arrow = false }) => (
  <View className={classnames("device-detail-item", { gray })}>
    {icon && <Image className="device-detail-item-icon" src={icon} />}
    <Text className="device-detail-item-name">{name}</Text>
    <View className="device-detail-item-value">
      {children}
    </View>
    {arrow && (
      <Image className="device-detail-item-right" src={gray ? rightGrayIcon : rightIcon} />
    )}
  </View>
));

export default DeviceDetailItem;
