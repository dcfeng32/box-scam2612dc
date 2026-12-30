import { FC } from "react";
import classnames from "classnames";
import { Button, ButtonProps } from "@tarojs/components";

import "./index.less";

const Touchable: FC<ButtonProps> = ({ children, ...rest }) => (
  <Button {...rest} className={classnames('touchable', rest.className)} plain>
    {children}
  </Button>
)

export default Touchable;