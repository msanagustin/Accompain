export interface Message {
    record_id?: number,
    redcap_repeat_instrument?: string,
    redcap_repeat_instance?: number,

    id_mensaje?: string
    
    fecha_mensaje?: any,
    
    remitente?: string,
    asunto?: string,
    cuerpo_mensaje?: string,

    respuesta_mensaje?: string,
    confirmacion_mensaje?: string,
    
    mensaje_leido?: string,
    med_leido?: string,

    mensajes_complete?: number
}
