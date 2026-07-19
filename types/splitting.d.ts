declare module "splitting" {
  export default function Splitting(options?: { target?: string | Element | Element[]; by?: string; key?: string }): Array<{ el: Element }>;
}
