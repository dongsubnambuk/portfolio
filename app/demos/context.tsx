import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from "react";
import { demoReducer, initialDemos, type DemoAction, type DemoState } from "./state";

const Context = createContext<{ state: DemoState; send: Dispatch<DemoAction> } | null>(null);

// 사이트 최상단에 두어 프로젝트를 옮겨 다녀도 각 예시의 상태가 남는다.
export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, send] = useReducer(demoReducer, undefined, initialDemos);
  return <Context value={{ state, send }}>{children}</Context>;
}

export function useDemos() {
  const value = useContext(Context);
  if (!value) throw new Error("DemoProvider가 필요합니다.");
  return value;
}
