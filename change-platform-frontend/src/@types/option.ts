export interface IOption {
  id: string;
  name: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  value: any;
  backgroundColor?: string;
  color?: string;
  icon?: string;
  disabled?: boolean;
}
