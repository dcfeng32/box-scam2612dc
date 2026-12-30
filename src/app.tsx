import { FC, ComponentType } from 'react';
import { AuthProvider } from '@/models/auth';
import { DeviceStatusProvider } from '@/models/device-status';
import { GizwitsSdkProvider } from '@/models/sdk';
import { DevicesProvider } from '@/models/devices';

// import 'es6-promise/auto';
import 'promise-polyfill/src/polyfill';

import './app.less';

type Components = ComponentType | [ComponentType, { [key: string]: any }];

interface IProps {
  components: Components[];
}

const Compose: FC<IProps> = ({ components, children }) => (
  <>
    {components.reverse().reduce((acc, curr) => {
      const [Provider, props] = Array.isArray(curr) ? [curr[0], curr[1]] : [curr, {}];
      return <Provider {...props}>{acc}</Provider>;
    }, children)}
  </>
);

const App: FC = ({ children }) => (
  <Compose
    components={[AuthProvider, DeviceStatusProvider, GizwitsSdkProvider, DevicesProvider]}
  >
    {children}
  </Compose>
);

export default App;