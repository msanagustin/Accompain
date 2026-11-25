export interface MedicationForm {
    id?: number;
    name: string;
    redcap_value: string;
    units?: number;
    selected?: boolean;
}