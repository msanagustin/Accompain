export interface Feedback {
    record_id?: number,
    redcap_repeat_instrument?: string,
    redcap_repeat_instance?: number,

    fecha_usabilidad?: string,

    p_1a?: number,
    p_1b?: number,
    p_2?: number,
    p_3?: number,
    p_4?: number,
    p_5?: number,
    p_6?: number,
    p_7?: number,
    p_8?: number,
    p_9?: number,

    cuestionario_de_usabilidad_complete?: number
}