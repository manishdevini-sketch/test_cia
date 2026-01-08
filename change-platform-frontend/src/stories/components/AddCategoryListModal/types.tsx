export interface ModalForm {
  selected: string[];
  selectedClassification: string | null;
}

export interface FormError {
  [key: string]: string | undefined;
}
