import {createContext, Dispatch, FC, useCallback, useContext, useEffect, useReducer, useRef} from "react";
import {getAllDeviceList, getAllDeviceListOld} from "@/services/open-api";
import {useAuth} from "./auth";
import {useGizwitsSdk} from "./sdk";
import {useDeviceStatus} from "./device-status";


interface IDeviceMap {
  [did: string]: IDevice;
}

interface IUpdatePayload {
  did: string;
  data: ICommonObj;
}

interface IRemovePayload {
  did: string;
}

type IPayload = IDevice[] | IUpdatePayload | IRemovePayload;

function setDevices(state, devices: IDevice[]) {
  return devices.reduce((pre, d) => {
    if (!d.did || d.is_disabled) {
      return pre;
    }
    return {...pre, [d.did]: {...(pre[d.did] || {}), ...d}};
  }, state);
}

function initDevices(_, devices: IDevice[]) {
  return setDevices({}, devices);
}

function update(state, {did, data}: IUpdatePayload) {
  if (!state[did]) {
    return state;
  }
  return {...state, [did]: {...state[did], ...data}};
}

function remove(state, {did}: IRemovePayload) {
  if (!state[did]) {
    return state;
  }
  return Object.keys(state).reduce((res, cur) => (
    cur === did ? res : {...res, [cur]: state[cur]}
  ), []);
}

const reducerMap: { [key: string]: any } = {
  setDevices,
  initDevices,
  update,
  remove,
}

const devicesContext = createContext<{
  deviceMap: IDeviceMap;
  dispatch: Dispatch<IAction<IPayload>>;
  fetchDeviceList: () => void;
}>({
  deviceMap: {}, dispatch: () => {
  }, fetchDeviceList: () => {
  }
});


export function reducer(state: IDeviceMap, action: IAction<IPayload>): IDeviceMap {
  // console.log("action.typeL:", action.type)
  const actionFn = reducerMap[action.type];
  if (!actionFn) {
    throw new Error(`Action '${action.type}' is not exist`);
  }
  return actionFn(state, action.payload);
}

export const DevicesProvider: FC = ({children}) => {
  const {data: auth} = useAuth();
  const {sdk} = useGizwitsSdk();
  const {dispatch: deviceStatusDispatch} = useDeviceStatus();
  const [deviceMap, dispatch] = useReducer(reducer, {});
  const subscribed = useRef<string[]>();

  const fetchDeviceList = useCallback(() => {
    if (sdk) {
      return sdk.getBindingList().then(res => {
        
        dispatch({type: 'initDevices', payload: res.data});
        deviceStatusDispatch({
          type: 'batchUpdate',
          payload: res.data?.map(d => ({did: d.did, attrs: {is_online: d.is_online}}))
        })
      });
    } else {
      return;
    }
  }, [deviceStatusDispatch, dispatch, sdk])

  useEffect(() => {
    if (auth?.token && sdk) {
      fetchDeviceList();
    } else {
      dispatch({type: 'initDevices', payload: []});
    }
  }, [auth?.token, sdk, fetchDeviceList]);

  const handleDeviceListChanged = useCallback((deviceList) => {
    console.debug('--------handleDeviceListChanged-------', deviceList)
    dispatch({type: 'initDevices', payload: deviceList});
    deviceStatusDispatch({
      type: 'batchUpdate',
      payload: deviceList.map(d => ({did: d.did, attrs: {is_online: d.is_online}}))
    })
  }, [deviceStatusDispatch, dispatch]);

  useEffect(() => {
    if (sdk) {
      sdk.addEventListener(
        "GizDeviceListNotifications",
        handleDeviceListChanged
      );
    }

    return () => {
      if (sdk) {
        sdk.removeEventListener("GizDeviceListNotifications", handleDeviceListChanged);
      }
    };
  }, [sdk, handleDeviceListChanged]);

  useEffect(() => {
    if (sdk) {
      const dids = Object.keys(deviceMap);
      const deviceList = Object.values(deviceMap);
      const unsubscribeDids = dids.filter(did => !subscribed.current?.includes(did));
      // console.log("----------useEffect sdk---------------", deviceList);
      subscribed.current = dids;
      if (unsubscribeDids.length > 0) {
        const unsubscribeDevices = deviceList.filter(device => unsubscribeDids.findIndex(did => did === device.did) > -1);
        unsubscribeDevices.map(d => sdk.subscribe(d));
      }
    }
  }, [sdk, deviceMap]);


  return (
    <devicesContext.Provider value={{deviceMap, dispatch, fetchDeviceList}}>
      {children}
    </devicesContext.Provider>
  );
};

export const useDevices = () => {
  return useContext(devicesContext);
};
