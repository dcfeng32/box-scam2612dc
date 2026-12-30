import { createContext, Dispatch, FC, useContext, useReducer } from "react";


interface IDeviceStatus {
  [did: string]: ICommonObj;
}

interface IUpdatePayload {
  did: string;
  attrs: ICommonObj;
}

type IPayload = IUpdatePayload | IUpdatePayload[];

function updateStatus(state, { did, attrs }: IUpdatePayload) {
  return {
    ...state,
    [did]: { ...(state[did] || {}), ...attrs },
  };
}

function batchUpdateStatus(state, data: IUpdatePayload[]) {
  return data.reduce((pre, d) => updateStatus(pre, d), state);
}

const reducerMap: { [key: string]: any } = {
  update: updateStatus,
  batchUpdate: batchUpdateStatus,
}

const deviceStatusContext = createContext<{
  deviceStatus: IDeviceStatus;
  dispatch: Dispatch<IAction<IPayload>>;
}>({ deviceStatus: {}, dispatch: () => { } });

export function reducer(state: IDeviceStatus, action: IAction<IPayload>): IDeviceStatus {
  const actionFn = reducerMap[action.type];
  if (!actionFn) {
    throw new Error(`Action '${action.type}' is not exist`);
  }
  return actionFn(state, action.payload);
}

export const DeviceStatusProvider: FC = ({ children }) => {
  const [deviceStatus, dispatch] = useReducer(reducer, {});

  return (
    <deviceStatusContext.Provider value={{ deviceStatus, dispatch }}>
      {children}
    </deviceStatusContext.Provider>
  );
};

export const useDeviceStatus = () => {
  return useContext(deviceStatusContext);
};
