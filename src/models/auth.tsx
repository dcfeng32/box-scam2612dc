import { createContext, Dispatch, FC, useContext, useEffect, useReducer } from "react";
import Taro from "@tarojs/taro";

const AUTH_KEY = 'token';

type Payload = IAuth;

const initialState: IAuth | null = null;

function signin(_, payload: IAuth) {
  Taro.setStorage({ key: AUTH_KEY, data: JSON.stringify(payload) });
  return payload;
}

function signout() {
  Taro.removeStorage({ key: AUTH_KEY });
  return null;
}

const reducerMap: { [key: string]: any } = {
  signin,
  signout,
}

const authContext = createContext<{
  data: IAuth | null;
  dispatch: Dispatch<IAction<Payload>>;
}>({ data: initialState, dispatch: () => { } });

export function reducer(state: IAuth, action: IAction<Payload>): IAuth | null {
  const actionFn = reducerMap[action.type];
  if (!actionFn) {
    throw new Error('Action is not exist');
  }
  return actionFn(state, action.payload);
}

const init = (dispatch: Dispatch<IAction<Payload>>) => {
  const authStr = Taro.getStorageSync(AUTH_KEY);
  if (authStr) {
    Taro.checkSession({
      success: () => {
        dispatch({ type: 'signin', payload: JSON.parse(authStr) });
      },
      fail: () => {
        dispatch({ type: 'signout' });
      }
    });
  }
};

export const AuthProvider: FC = ({ children }) => {
  const [data, dispatch] = useReducer(reducer, initialState);

  // 初始化
  useEffect(() => {
    init(dispatch);
  }, []);

  return (
    <authContext.Provider value={{ data, dispatch }}>
      {children}
    </authContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(authContext);
};

export const getToken = () => {
  const authStr = Taro.getStorageSync(AUTH_KEY);
  if (authStr) {
    const auth = JSON.parse(authStr);
    return auth && auth.token;
  }
  return '';
}
