import classnames from "classnames";
import { ButtonProps, Image } from "@tarojs/components";
import Touchable from "../touchable";

import "./index.less";

interface IProps extends ButtonProps {
  icon: string;
  circle?: boolean;
  width?: number;
  height?: number;
  imgMode?: any;
}

const IconButton = ({ icon, circle = true, width = 80, height, imgMode = 'aspectFill', ...rest }: IProps) => {
  const imgHeight = height == null ? width : height
  return (
    <Touchable {...rest} className={classnames('icon-button', rest.className, { circle })} plain>
      <Image src={icon} style={{ width: `${width}rpx`, height: `${imgHeight}rpx` }} mode={imgMode} />
    </Touchable>
  );
}

export default IconButton;